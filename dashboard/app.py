"""
dashboard/app.py
Flask web dashboard for the AI Job Search Agent — SDET Job Suite.
"""

import os
import secrets
import sys
import threading
import uuid
import yaml  # type: ignore
from pathlib import Path
from functools import wraps

# Ensure project root is on path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from flask import Flask, render_template, jsonify, request, redirect, url_for, session, abort, send_from_directory
from werkzeug.security import check_password_hash
from tracker.database import (
    init_db,
    get_jobs, get_job_by_id, get_stats_summary, get_pending_approvals,
    update_job_status, approve_job, reject_job, get_daily_stats,
    get_monthly_activity, insert_job, increment_stat,
    clean_and_backfill_jobs, log_audit_event, log_application_event
)
from dotenv import load_dotenv

load_dotenv()

APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
IS_PROD = APP_ENV == "production"
MAX_UPLOAD_BYTES = max(1, int(os.getenv("MAX_UPLOAD_MB", "5"))) * 1024 * 1024

_secret = os.getenv("SECRET_KEY") or os.getenv("FLASK_SECRET_KEY") or ""
if IS_PROD and (len(_secret) < 32 or _secret in {"dev-secret-key-change-me", "change_this_to_a_random_string"}):
    raise RuntimeError("SECRET_KEY (32+ random chars) is required when APP_ENV=production")
if not _secret:
    _secret = secrets.token_hex(32)

app = Flask(__name__)
app.secret_key = _secret
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_BYTES
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = IS_PROD
app.config["TEMPLATES_AUTO_RELOAD"] = not IS_PROD
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

# Initialize SQLite schema safely (no scheduler started on import!)
if os.getenv("SKIP_DB_INIT_ON_IMPORT") != "1":
    init_db()
    clean_and_backfill_jobs()


def _auth_enabled() -> bool:
    return bool(IS_PROD or (os.getenv("DASHBOARD_AUTH_USER") and (os.getenv("DASHBOARD_AUTH_PASS_HASH") or os.getenv("DASHBOARD_AUTH_PASS"))))


def _verify_credentials(username: str, password: str) -> bool:
    expected_user = os.getenv("DASHBOARD_AUTH_USER", "")
    pass_hash = os.getenv("DASHBOARD_AUTH_PASS_HASH", "")
    plain_pass = os.getenv("DASHBOARD_AUTH_PASS", "")
    if not expected_user or not secrets.compare_digest(username, expected_user):
        return False
    if pass_hash:
        return check_password_hash(pass_hash, password)
    if plain_pass and not IS_PROD:
        return secrets.compare_digest(password, plain_pass)
    return False


def _get_csrf_token() -> str:
    tok = session.get("csrf_token")
    if not tok:
        tok = secrets.token_hex(24)
        session["csrf_token"] = tok
    return tok


def _verify_csrf() -> bool:
    if not _auth_enabled():
        return True
    expected = session.get("csrf_token", "")
    supplied = request.headers.get("X-CSRF-Token") or request.form.get("csrf_token") or ""
    return bool(expected and supplied and secrets.compare_digest(expected, supplied))


@app.before_request
def enforce_auth_and_csrf():
    public_endpoints = {"health", "login", "static", "serve_avatar"}
    if request.endpoint in public_endpoints:
        return None
    if not _auth_enabled():
        return None
    if not session.get("auth_user"):
        if request.path.startswith("/api/"):
            return jsonify({"error": "Unauthorized"}), 401
        return redirect(url_for("login"))
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.endpoint != "logout":
        if not _verify_csrf():
            return jsonify({"error": "Invalid CSRF token"}), 403
    return None


@app.after_request
def add_header(response):
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.route("/login", methods=["GET", "POST"])
def login():
    if not _auth_enabled():
        return redirect(url_for("index"))
    error = ""
    if request.method == "POST":
        u = (request.form.get("username") or "").strip()
        p = request.form.get("password") or ""
        if _verify_credentials(u, p):
            session.clear()
            session["auth_user"] = u
            session["csrf_token"] = secrets.token_hex(24)
            log_audit_event("login", "user", u, actor=u)
            return redirect(url_for("index"))
        log_audit_event("login_failed", "user", u, actor="anonymous")
        error = "Invalid username or password."
    return (
        f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Sign in</title>'
        f'<style>body{{font-family:system-ui,sans-serif;background:#ECEEF3;display:grid;place-items:center;min-height:100vh;margin:0;}}'
        f'form{{background:#fff;padding:32px;border-radius:18px;border:1px solid #E3E6EE;width:320px;display:flex;flex-direction:column;gap:12px;}}'
        f'input,button{{height:38px;border-radius:10px;border:1px solid #DCE0E8;padding:0 12px;font:inherit;}}'
        f'button{{background:#111318;color:#fff;border:none;border-radius:999px;font-weight:600;cursor:pointer;}}</style></head>'
        f'<body><form method="POST"><h2 style="margin:0;">Dashboard Sign In</h2>'
        f'{f"<div style=\"color:#B44137;font-size:13px;\">{error}</div>" if error else ""}'
        f'<input name="username" placeholder="Username" required autocomplete="username">'
        f'<input name="password" type="password" placeholder="Password" required autocomplete="current-password">'
        f'<button type="submit">Sign In</button></form></body></html>',
        (401 if error else 200),
    )


@app.route("/logout", methods=["POST"])
def logout():
    actor = session.get("auth_user", "local")
    session.clear()
    log_audit_event("logout", "user", actor, actor=actor)
    return redirect(url_for("login"))

_scraping_in_progress = False


def _get_config() -> dict:
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    cfg: dict = {}
    cfg_path = os.path.join(root, "config.yaml")
    if os.path.exists(cfg_path):
        with open(cfg_path, "r", encoding="utf-8") as f:
            cfg = yaml.safe_load(f) or {}
    local_path = os.path.join(root, "config.local.yaml")
    if os.path.exists(local_path):
        with open(local_path, "r", encoding="utf-8") as f:
            local_cfg = yaml.safe_load(f) or {}
        for k, v in local_cfg.items():
            if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                cfg[k].update(v)
            else:
                cfg[k] = v
    return cfg


def _get_active_resume_text(config: dict) -> str:
    from resume.resume_parser import extract_resume_text
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    rel = config.get("resume", {}).get("path", "resume/resume.pdf")
    full = os.path.abspath(os.path.join(root, rel))
    if not full.startswith(root):
        return ""
    return extract_resume_text(full) if os.path.exists(full) else ""


def _save_config(config: dict):
    cfg_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "config.yaml"))
    with open(cfg_path, "w", encoding="utf-8") as f:
        yaml.dump(config, f, sort_keys=False, allow_unicode=True)


def _safe_int(val: object, default: int) -> int:
    """Safely cast YAML/config/env values to int with type narrowing for Pyrefly."""
    if isinstance(val, (int, float, str)):
        try:
            return int(val)
        except (ValueError, TypeError):
            return default
    return default


def _run_bg_scrape(quick: bool = True):
    """
    Runs job scraping in the background.
    If quick=True (button click): searches top priority roles & locations with lower count
    so it finishes in ~10-15 seconds rather than minutes.
    If quick=False (scheduled auto-find): searches top roles and locations, saves new jobs,
    scores them, sends Telegram alerts for matches, and queues high matches for approval.
    """
    global _scraping_in_progress
    try:
        from scraper import scrape_all_platforms
        from filter import filter_jobs
        from notifier.telegram_bot import send_job_alert
        from tracker.database import add_to_approval_queue

        config = _get_config()
        if not config:
            config = {
                "job_search": {
                    "roles": ["SDET", "QA Automation Engineer"],
                    "locations": ["Kochi", "Bangalore"],
                    "results_per_platform": 10
                },
                "platforms": {"linkedin": True, "indeed": True, "glassdoor": False, "naukri": False, "internshala": False}
            }

        scrape_cfg = dict(config)
        raw_js = config.get("job_search")
        job_search = dict(raw_js) if isinstance(raw_js, dict) else {}
        scrape_cfg["job_search"] = job_search

        roles = job_search.get("roles", ["SDET", "QA Automation Engineer"])
        locs = job_search.get("locations", ["Kochi", "Bangalore"])

        if quick:
            scrape_cfg["job_search"]["roles"] = roles[:2] if isinstance(roles, list) else ["SDET", "QA Automation Engineer"]  # type: ignore[index]
            scrape_cfg["job_search"]["locations"] = locs[:2] if isinstance(locs, list) else ["Kochi", "Bangalore"]  # type: ignore[index]
            scrape_cfg["job_search"]["results_per_platform"] = 10
        else:
            # Scheduled background scrape: limit to top 3 roles & top 3 locations so it finishes in ~35s
            scrape_cfg["job_search"]["roles"] = roles[:3] if isinstance(roles, list) else ["SDET", "QA Automation Engineer"]  # type: ignore[index]
            scrape_cfg["job_search"]["locations"] = locs[:3] if isinstance(locs, list) else ["Kochi", "Bangalore"]  # type: ignore[index]
            scrape_cfg["job_search"]["results_per_platform"] = 15

        raw_jobs = scrape_all_platforms(scrape_cfg)
        filtered = filter_jobs(raw_jobs, scrape_cfg)

        from ai_engine.scorer import score_job
        from ai_engine.cover_letter import generate_cover_letter

        threshold = _safe_int(config.get("ai", {}).get("score_threshold"), 65)
        require_approval = config.get("apply", {}).get("require_approval", True)
        auto_apply = config.get("apply", {}).get("auto_apply", False)
        notify_telegram = config.get("notifications", {}).get("telegram", True)

        new_jobs = []
        new_high_matches = []
        active_resume_text = _get_active_resume_text(config)
        pref_locs = config.get("job_search", {}).get("locations", [])

        for job in filtered:
            # Score job against the REAL active resume (never fabricate fallback scores)
            try:
                res = score_job(None, active_resume_text, job, preferred_locations=pref_locs)
                if res.get("status") == "scored" and res.get("score") is not None:
                    job["ai_score"] = res["score"]
                    job["ai_summary"] = res.get("summary", "")
                    job["cover_letter"] = generate_cover_letter(None, active_resume_text, job)
                    job["status"] = "scored"
                else:
                    job["ai_score"] = 0
                    job["ai_summary"] = res.get("summary", "Unscored — no active resume available.")
                    job["cover_letter"] = ""
                    job["status"] = "unscored"
            except Exception as se:
                print(f"Scoring error: {se}")
                job["ai_score"] = 0
                job["ai_summary"] = "Evaluation error."
                job["status"] = "evaluation_error"

            job_id = insert_job(job)
            if job_id:
                increment_stat("jobs_found")
                increment_stat("jobs_scored")
                job["id"] = job_id
                score = job.get("ai_score") or 0
                new_jobs.append(job)

                # Queue high match for review / approval
                if score >= 88 or (score >= threshold and require_approval):
                    try:
                        add_to_approval_queue(job_id)
                        update_job_status(job_id, "pending_approval")
                    except Exception as qe:
                        print(f"Approval queue error: {qe}")

                # Auto-apply if enabled in config
                if auto_apply and score >= threshold:
                    _trigger_apply_async(job_id)

                # Send instant alert to Telegram for matching jobs
                if notify_telegram and score >= threshold:
                    try:
                        send_job_alert(job)
                        new_high_matches.append(job)
                    except Exception as ex:
                        print(f"Telegram alert error: {ex}")

        # At every scheduled cycle break (e.g. 6 hours), always send an interval status update to Telegram
        if not quick and notify_telegram:
            try:
                from notifier.telegram_bot import send_cycle_summary
                from tracker.database import get_stats_summary
                current_stats = get_stats_summary()
                int_hours = _safe_int(config.get("scheduler", {}).get("scrape_interval_hours"), 6)
                send_cycle_summary(
                    new_jobs_count=len(new_jobs),
                    total_scanned=len(filtered),
                    top_matches=new_high_matches,
                    stats=current_stats,
                    interval_hours=int_hours
                )
            except Exception as se:
                print(f"Telegram cycle summary error: {se}")

    except Exception as e:
        print(f"Background scrape error: {e}")
    finally:
        _scraping_in_progress = False


# ── Optional Embedded Scheduler (NEVER runs automatically on import) ────────
_scheduler_started = False
if os.getenv("ENABLE_EMBEDDED_SCHEDULER") == "1":
    try:
        from apscheduler.schedulers.background import BackgroundScheduler
        from datetime import datetime, timedelta
        scheduler = BackgroundScheduler(daemon=True)
        _cfg = _get_config()
        _interval_hours = _safe_int(_cfg.get("scheduler", {}).get("scrape_interval_hours"), 6)
        scheduler.add_job(
            func=lambda: _run_bg_scrape(quick=False),
            trigger="interval",
            hours=_interval_hours,
            next_run_time=datetime.now() + timedelta(seconds=20),
            id="scheduled_job_scrape",
            replace_existing=True
        )
        scheduler.start()
        _scheduler_started = True
        from notifier.telegram_bot import start_polling as _start_tg_polling
        _start_tg_polling()
        print(f"Embedded scheduler started (every {_interval_hours}h).")
    except Exception as e:
        print(f"Could not start embedded scheduler: {e}")


@app.context_processor
def inject_globals():
    try:
        pending = get_pending_approvals()
        return {"pending_count": len(pending), "csrf_token": _get_csrf_token()}
    except Exception:
        return {"pending_count": 0, "csrf_token": ""}


# ── Page Routes ───────────────────────────────────────────────────────────────
@app.route("/")
def index():
    try:
        stats = get_stats_summary()
        recent_jobs = get_jobs(limit=10)
        pending = get_pending_approvals()
    except Exception as e:
        init_db()
        stats = get_stats_summary()
        recent_jobs = []
        pending = []

    config = _get_config()
    locations = config.get("job_search", {}).get("locations", ["Kozhikode", "Kochi", "Trivandrum", "Chennai", "Bangalore", "Remote"])
    auto_apply = config.get("apply", {}).get("auto_apply", False)

    return render_template(
        "index.html",
        stats=stats,
        recent_jobs=recent_jobs,
        pending_count=len(pending),
        locations=locations,
        auto_apply=auto_apply
    )


@app.route("/jobs")
def jobs():
    status_filter = request.args.get("status", None)
    platform_filter = request.args.get("platform", None)
    all_jobs = get_jobs(status=status_filter, limit=500)
    if platform_filter:
        all_jobs = [j for j in all_jobs if j.get("platform") == platform_filter]
    return render_template("jobs.html", jobs=all_jobs, status_filter=status_filter)


@app.route("/approvals")
def approvals():
    pending = get_pending_approvals()
    return render_template("approvals.html", jobs=pending)


@app.route("/resume")
def resume_page():
    config = _get_config()
    candidate = config.get("candidate", {
        "name": "Shibin K K",
        "phone": "9072765136",
        "email": "shibinkk17@gmail.com",
        "current_role": "SDET | QA Automation Engineer",
        "current_company": "Gritstone Technologies",
        "location": "Kozhikode, Kerala"
    })

    resume_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "resume", "resume.pdf"))
    has_pdf = os.path.exists(resume_file)
    pdf_size = os.path.getsize(resume_file) if has_pdf else 0

    from resume.resume_parser import extract_resume_text
    resume_text = extract_resume_text(resume_file) if has_pdf else ""
    auto_apply = bool(config.get("apply", {}).get("auto_apply", False))

    return render_template(
        "resume.html",
        candidate=candidate,
        has_pdf=has_pdf,
        pdf_size=round(pdf_size / 1024, 1),
        resume_text=resume_text,
        auto_apply=auto_apply
    )


@app.route("/health")
def health():
    return jsonify({"status": "ok", "scheduler_embedded": _scheduler_started})


@app.route("/approve/<int:queue_id>", methods=["POST"])
def approve(queue_id: int):
    """POST-only approval mutation with audit logging."""
    approve_job(queue_id)
    log_audit_event("approve", "approval_queue", str(queue_id), actor=session.get("auth_user", "local"))
    try:
        from tracker.database import get_connection as _gc
        conn = _gc()
        row = conn.execute(
            "SELECT job_id FROM approval_queue WHERE id=?", (queue_id,)
        ).fetchone()
        conn.close()
        if row:
            log_application_event(row["job_id"], "approved", {"queue_id": queue_id})
            if _get_config().get("apply", {}).get("auto_apply", False):
                _trigger_apply_async(row["job_id"])
    except Exception as ex:
        print(f"Auto-apply trigger error: {ex}")
    return redirect(url_for("approvals"))


def _trigger_apply_async(job_id: int):
    """
    Fire-and-forget: runs apply_to_job() in a daemon thread.
    Updates job status to 'applied' on success, sends Telegram confirmation.
    """
    def _do_apply():
        try:
            job = get_job_by_id(job_id)
            if not job:
                return
            from applicator.linkedin_apply import apply_to_job
            resume_path = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "resume", "resume.pdf")
            )
            cover_letter = job.get("cover_letter") or ""
            if not cover_letter:
                try:
                    from ai_engine.cover_letter import generate_cover_letter
                    cover_letter = generate_cover_letter(None, "", job)
                except Exception:
                    cover_letter = ""

            success = apply_to_job(
                job,
                resume_path=resume_path,
                cover_letter=cover_letter,
            )
            if success:
                update_job_status(job_id, "applied")
                increment_stat("jobs_applied")
                try:
                    from notifier.telegram_bot import send_applied_notification
                    send_applied_notification(job)
                except Exception:
                    pass
                print(f"[Auto-Apply] ✅ Applied to {job.get('title')} @ {job.get('company')}")
            else:
                print(f"[Auto-Apply] ⚠️ Could not auto-apply to {job.get('title')} — not LinkedIn Easy Apply or login failed.")
        except Exception as e:
            print(f"[Auto-Apply] Error: {e}")

    t = threading.Thread(target=_do_apply, daemon=True)
    t.start()


@app.route("/reject/<int:queue_id>", methods=["POST"])
def reject(queue_id: int):
    """POST-only rejection mutation with audit logging."""
    reject_job(queue_id)
    log_audit_event("reject", "approval_queue", str(queue_id), actor=session.get("auth_user", "local"))
    return redirect(url_for("approvals"))


# ── API Endpoints ─────────────────────────────────────────────────────────────
@app.route("/api/stats")
def api_stats():
    return jsonify(get_stats_summary())


@app.route("/api/monthly_stats")
def api_monthly_stats():
    """Returns dynamic, aggregated monthly activity for application charts."""
    return jsonify(get_monthly_activity())


@app.route("/api/jobs")
def api_jobs():
    status = request.args.get("status")
    return jsonify(get_jobs(status=status, limit=200))


@app.route("/api/job/create", methods=["POST"])
def api_create_job():
    data = request.get_json() or {}
    title = data.get("title", "").strip()
    company = data.get("company", "").strip()
    if not title or not company:
        return jsonify({"error": "Title and company are required"}), 400
    job = {
        "title": title,
        "company": company,
        "location": data.get("loc", "India / Remote"),
        "platform": (data.get("platform") or "other").lower(),
        "job_url": data.get("url", ""),
        "description": data.get("desc", ""),
        "salary": data.get("salary", "Competitive"),
        "status": "found",
        "ai_score": 85
    }
    job_id = insert_job(job)
    if job_id:
        increment_stat("jobs_found")
        return jsonify({"success": True, "job_id": job_id})
    return jsonify({"error": "Failed to insert job"}), 500


@app.route("/api/job/<int:job_id>/status", methods=["POST"])
def update_status(job_id: int):
    data = request.get_json() or {}
    new_status = data.get("status")
    if new_status:
        update_job_status(job_id, new_status)
        return jsonify({"success": True})
    return jsonify({"error": "No status provided"}), 400


@app.route("/api/job/<int:job_id>/apply", methods=["POST"])
def api_apply_job(job_id: int):
    """
    Trigger auto-apply for a specific job via the dashboard.
    Returns immediately; apply runs in a background thread.
    """
    job = get_job_by_id(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    platform = (job.get("platform") or "").lower()
    job_url = job.get("job_url", "")

    if "linkedin" not in platform and "linkedin.com" not in job_url:
        return jsonify({
            "status": "skipped",
            "message": "Auto-apply only supports LinkedIn Easy Apply jobs. Open the job link to apply manually."
        }), 200

    _trigger_apply_async(job_id)
    return jsonify({
        "status": "started",
        "message": f"Applying to {job.get('title')} @ {job.get('company')} — Chrome will open automatically."
    })


@app.route("/api/scrape_now", methods=["POST"])
def api_scrape_now():
    global _scraping_in_progress
    if _scraping_in_progress:
        return jsonify({"status": "running", "message": "Job search is currently active in the background."})
    _scraping_in_progress = True
    t = threading.Thread(target=lambda: _run_bg_scrape(quick=True), daemon=True)
    t.start()
    return jsonify({"status": "started", "message": "Quick search started! Fresh jobs arriving in ~12 seconds."})


@app.route("/api/scrape_status")
def api_scrape_status():
    global _scraping_in_progress
    return jsonify({"running": _scraping_in_progress})


# ── Dynamic Locations Management (Add / Remove) ───────────────────────────────
@app.route("/api/locations", methods=["GET", "POST"])
def api_locations():
    config = _get_config()
    locations = config.setdefault("job_search", {}).setdefault("locations", [])

    if request.method == "POST":
        data = request.get_json() or {}
        new_loc = data.get("location", "").strip()
        if new_loc and new_loc not in locations:
            locations.append(new_loc)
            _save_config(config)
        return jsonify({"success": True, "locations": locations})

    return jsonify({"locations": locations})


@app.route("/api/locations/remove", methods=["POST"])
def api_remove_location():
    config = _get_config()
    locations = config.setdefault("job_search", {}).setdefault("locations", [])
    data = request.get_json() or {}
    rem_loc = data.get("location", "").strip()

    if rem_loc in locations:
        locations.remove(rem_loc)
        _save_config(config)

    return jsonify({"success": True, "locations": locations})


# ── Secure Resume Upload & Candidate Info Management ─────────────────────────
_ALLOWED_RESUME_EXTS = {".pdf", ".docx"}
_MAGIC_SIGNATURES = {
    ".pdf": b"%PDF",
    ".docx": b"PK\x03\x04",
}


@app.route("/api/resume/upload", methods=["POST"])
def api_upload_resume():
    if "resume_file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    file = request.files["resume_file"]
    orig_name = (file.filename or "").strip()
    if not orig_name:
        return jsonify({"error": "No file selected"}), 400

    ext = Path(orig_name).suffix.lower()
    if ext not in _ALLOWED_RESUME_EXTS:
        return jsonify({"error": "Only PDF and DOCX files are allowed."}), 400

    head = file.stream.read(8)
    file.stream.seek(0)
    if not head.startswith(_MAGIC_SIGNATURES[ext]):
        return jsonify({"error": "File content does not match its extension."}), 400

    save_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "resumes"))
    os.makedirs(save_dir, exist_ok=True)
    storage_key = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(save_dir, storage_key)
    file.save(save_path)

    from resume.resume_parser import extract_resume_text
    extracted = extract_resume_text(save_path) if ext == ".pdf" else ""
    cfg = _get_config()
    cfg.setdefault("resume", {})["path"] = f"resumes/{storage_key}"
    _save_config(cfg)
    log_audit_event("resume_upload", "resume", storage_key, actor=session.get("auth_user", "local"), metadata={"ext": ext})

    return jsonify({
        "success": True,
        "storage_key": storage_key,
        "message": f"Resume validated & stored securely! ({len(extracted)} characters parsed)",
        "preview": extracted[:400],
    })


@app.route("/api/resume/info", methods=["POST"])
def api_update_candidate_info():
    data = request.get_json() or {}
    config = _get_config()
    cand = config.setdefault("candidate", {})

    for key in ("name", "phone", "email", "linkedin", "current_role", "current_company", "location"):
        if key in data and data[key] is not None:
            cand[key] = str(data[key]).strip()

    _save_config(config)
    return jsonify({"success": True, "candidate": cand})


@app.route("/api/settings/auto_apply", methods=["POST"])
def api_toggle_auto_apply():
    data = request.get_json() or {}
    config = _get_config()
    enabled = bool(data.get("enabled", False))
    config.setdefault("apply", {})["auto_apply"] = enabled
    config["apply"]["require_approval"] = not enabled
    _save_config(config)
    return jsonify({"success": True, "auto_apply": enabled})


AVATARS_DIR = Path(__file__).resolve().parent / "avatars"


def _list_animal_avatars() -> list[str]:
    if not AVATARS_DIR.is_dir():
        return []
    return sorted(p.name for p in AVATARS_DIR.glob("*.png"))


@app.route("/avatars/<filename>")
def serve_avatar(filename: str):
    safe_name = Path(filename).name
    if safe_name != filename or not safe_name.endswith(".png") or safe_name not in set(_list_animal_avatars()):
        abort(404)
    return send_from_directory(AVATARS_DIR, safe_name)


@app.context_processor
def inject_default_avatar():
    avatars = _list_animal_avatars()
    if not avatars:
        return {"default_avatar_url": ""}
    cfg = _get_config()
    seed = str(
        session.get("auth_user")
        or os.getenv("DASHBOARD_AVATAR")
        or cfg.get("candidate", {}).get("name")
        or "careerflow"
    )
    chosen_env = (cfg.get("candidate", {}).get("avatar") or os.getenv("DASHBOARD_AVATAR") or "").strip()
    if chosen_env and chosen_env in avatars:
        pick = chosen_env
    else:
        pick = avatars[sum(ord(c) * (i + 1) for i, c in enumerate(seed)) % len(avatars)]
    return {"default_avatar_url": url_for("serve_avatar", filename=pick)}


if __name__ == "__main__":
    host = os.getenv("DASHBOARD_HOST", "127.0.0.1")
    port = _safe_int(os.getenv("DASHBOARD_PORT"), 5000)
    print(f"\nDashboard running at http://{host}:{port}\n")
    app.run(host=host, port=port, debug=False)
