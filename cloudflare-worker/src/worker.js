import { APP_CSS } from "./styles.js";
import {
  buildClearOAuthStateCookie,
  buildClearSessionCookie,
  buildOAuthStateCookie,
  buildSessionCookie,
  consumeAuthToken,
  createAuthToken,
  createSession,
  decryptSecret,
  deleteSession,
  encryptSecret,
  getSessionUser,
  hashPassword,
  isBearerAuthorized,
  randomTokenHex,
  readOAuthStateCookie,
  sha256Hex,
  timingSafeEqual,
  verifyPassword,
  verifySameOrigin,
} from "./auth.js";
import {
  analyzeResumeATS,
  buildCareerRoadmap,
  buildIcsEvent,
  buildInterviewPrep,
  compareResumes,
  draftHrEmail,
  extractHrInfo,
  extractJobPostDetails,
  extractResumeFields,
  extractSkillsFromText,
  generateCoverLetter,
  generateImprovedBullets,
  optimizeResumeForJob,
  rescoreUserAgainstPool,
  runCopilotReply,
  safeJsonArray,
  scoreJobForProfile,
  sendSystemEmail,
  sendTelegramMessage,
  sendViaGmail,
} from "./engine.js";
import {
  ANIMAL_AVATARS,
  renderAnalysisPage,
  renderApprovalsPage,
  renderAuthPage,
  renderCalendarPage,
  renderCopilotPage,
  renderEmailsPage,
  renderInterviewsPage,
  renderJobsPage,
  renderLayout,
  renderMatchesPage,
  renderOverviewPage,
  renderPrivacyPage,
  renderProfilePage,
  renderResumePage,
  renderRoadmapPage,
  renderSecurityPage,
  renderSettingsPage,
} from "./views.js";

function withSecurityHeaders(res, isPrivate = true) {
  const h = new Headers(res.headers);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Content-Security-Policy", "default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com blob:; worker-src 'self' blob: https://cdn.jsdelivr.net; connect-src 'self' https://cdn.jsdelivr.net https://tessdata.projectnaptha.com blob: data:; frame-ancestors 'none'; base-uri 'self';");
  if (isPrivate) h.set("Cache-Control", "no-store, private");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

async function ipHash(request) {
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "local";
  return (await sha256Hex(ip)).slice(0, 16);
}

async function checkRateLimit(db, key, maxAttempts = 12, windowSec = 900) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const row = await db.prepare("SELECT attempts, window_start FROM auth_rate_limits WHERE key = ?").bind(key).first();
    if (!row || now - Number(row.window_start) > windowSec) {
      await db.prepare("INSERT OR REPLACE INTO auth_rate_limits (key, attempts, window_start) VALUES (?, 1, ?)").bind(key, now).run();
      return true;
    }
    if (Number(row.attempts) >= maxAttempts) return false;
    await db.prepare("UPDATE auth_rate_limits SET attempts = attempts + 1 WHERE key = ?").bind(key).run();
    return true;
  } catch {
    return true;
  }
}

async function logAudit(db, userId, action, objectType = "", objectId = "", request = null, meta = {}) {
  try {
    const ih = request ? await ipHash(request) : "";
    await db.prepare("INSERT INTO audit_events (user_id, action, object_type, object_id, ip_hash, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(userId || null, action, objectType, String(objectId || ""), ih, JSON.stringify(meta || {}), new Date().toISOString())
      .run();
  } catch {}
}

async function logAppEvent(db, userId, matchId, eventType, details = {}) {
  try {
    await db.prepare("INSERT INTO application_events (user_id, match_id, event_type, details_json, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(userId, matchId, eventType, JSON.stringify(details || {}), new Date().toISOString())
      .run();
  } catch {}
}

function htmlRes(html, status = 200, extraHeaders = {}, isPrivate = true) {
  return withSecurityHeaders(
    new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...extraHeaders } }),
    isPrivate
  );
}

function jsonRes(data, status = 200, extraHeaders = {}) {
  return withSecurityHeaders(
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
    }),
    true
  );
}

function redirect(location, extraHeaders = {}) {
  return withSecurityHeaders(
    new Response(null, { status: 302, headers: { Location: location, ...extraHeaders } }),
    true
  );
}

async function bodyJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

async function ensureUserRecords(db, userId, { displayName = "", email = "", role = "" } = {}) {
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT OR IGNORE INTO profiles (user_id, display_name, email, current_role, roles_json, places_json, skills_json, education_json, updated_at)
       VALUES (?, ?, ?, ?, '[]', '[]', '[]', '[]', ?)`
    )
    .bind(userId, displayName, email, role, now)
    .run();
  await db
    .prepare("INSERT OR IGNORE INTO user_connections (user_id, telegram_min_score, telegram_digest, gmail_daily_limit, updated_at) VALUES (?, 75, 'instant', 15, ?)")
    .bind(userId, now)
    .run();
}

async function getUserStats(db, userId) {
  const rows = await db
    .prepare("SELECT status, score, COUNT(*) AS cnt FROM user_matches WHERE user_id = ? GROUP BY status")
    .bind(userId)
    .all();
  const by = {};
  let total = 0;
  for (const r of rows.results || []) {
    by[r.status] = Number(r.cnt || 0);
    total += Number(r.cnt || 0);
  }
  const agg = await db
    .prepare("SELECT AVG(score) AS avg_s, SUM(CASE WHEN score >= 75 THEN 1 ELSE 0 END) AS hi FROM user_matches WHERE user_id = ?")
    .bind(userId)
    .first();
  const hrRow = await db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM user_matches m JOIN jobs j ON j.id = m.job_id
       WHERE m.user_id = ? AND j.hr_email IS NOT NULL AND j.hr_email != ''`
    )
    .bind(userId)
    .first();
  return {
    total,
    avg_score: Number(agg?.avg_s || 0),
    high_fit: Number(agg?.hi || 0),
    pending: by.pending_approval || 0,
    applied: (by.applied || 0) + (by.replied || 0) + (by.interview || 0) + (by.offer || 0),
    replied: (by.replied || 0) + (by.interview || 0) + (by.offer || 0),
    interview: (by.interview || 0) + (by.offer || 0),
    offer: by.offer || 0,
    rejected: by.rejected || 0,
    hr_count: Number(hrRow?.cnt || 0),
  };
}

function buildMiniCalModel(year, month, activeDay, events) {
  const eventDays = new Set();
  let count = 0;
  for (const e of events) {
    const d = new Date(e.starts_at);
    if (!Number.isNaN(d.getTime()) && d.getFullYear() === year && d.getMonth() === month) {
      eventDays.add(d.getDate());
      count++;
    }
  }
  const title = new Date(year, month, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
  return { year, month, activeDay, eventDays, title, countText: `${count} event${count === 1 ? "" : "s"} this month` };
}

async function computeJobHash(title, company, platform) {
  return (await sha256Hex(`${(title || "").toLowerCase().trim()}|${(company || "").toLowerCase().trim()}|${(platform || "").toLowerCase().trim()}`)).slice(0, 32);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const db = env.DB;
    const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    const telegramEnabled = Boolean(env.TELEGRAM_BOT_TOKEN);
    const resendEnabled = Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

    try {
      // ── Public Assets & Info ──
      if (path === "/health") return jsonRes({ status: "ok", mode: "multi-user-d1" });
      if (path === "/assets/style.css") {
        return withSecurityHeaders(
          new Response(APP_CSS, { headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=300" } }),
          false
        );
      }
      const avMatch = path.match(/^\/avatars\/([a-z-]+)\.webp$/);
      if (avMatch && method === "GET") {
        const slug = avMatch[1];
        if (!ANIMAL_AVATARS.includes(slug)) return new Response("Not found", { status: 404 });
        const row = await db.prepare("SELECT mime, b64 FROM avatars WHERE slug = ?").bind(slug).first();
        if (!row?.b64) return new Response("Not found", { status: 404 });
        const bin = atob(row.b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return withSecurityHeaders(
          new Response(bytes, {
            headers: {
              "Content-Type": row.mime || "image/webp",
              "Cache-Control": "public, max-age=604800, immutable",
            },
          }),
          false
        );
      }
      if (path === "/privacy" && method === "GET") {
        return htmlRes(renderPrivacyPage(), 200, {}, false);
      }

      // ── Telegram Webhook (secret-protected) ──
      if (path === "/api/telegram/webhook" && method === "POST") {
        const expected = env.TELEGRAM_WEBHOOK_SECRET || "";
        const got = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
        if (!expected || !timingSafeEqual(got, expected)) return jsonRes({ ok: false }, 403);
        const upd = await bodyJson(request);
        const msg = upd.message;
        const text = String(msg?.text || "").trim();
        const chatId = msg?.chat?.id ? String(msg.chat.id) : "";
        const username = msg?.from?.username ? `@${msg.from.username}` : "";
        if (chatId && text.startsWith("/start ")) {
          const code = text.slice(7).trim().toUpperCase();
          const nowSec = Math.floor(Date.now() / 1000);
          const row = await db
            .prepare("SELECT user_id FROM user_connections WHERE telegram_link_code = ? AND telegram_code_expires > ?")
            .bind(code, nowSec)
            .first();
          if (row) {
            await db
              .prepare("UPDATE user_connections SET telegram_chat_id = ?, telegram_username = ?, telegram_link_code = NULL, telegram_code_expires = NULL, updated_at = ? WHERE user_id = ?")
              .bind(chatId, username, new Date().toISOString(), row.user_id)
              .run();
            await sendTelegramMessage(env, chatId, "✅ <b>Connected!</b> You will now receive job match alerts and interview reminders here.");
          } else {
            await sendTelegramMessage(env, chatId, "⚠️ Invalid or expired link code. Generate a new code in Settings → Telegram Alerts.");
          }
        }
        return jsonRes({ ok: true });
      }

      // ── Auth Pages & Flows ──
      if (path === "/login" && method === "GET") {
        if (await getSessionUser(request, db)) return redirect("/");
        return htmlRes(renderAuthPage({ mode: "login", googleEnabled }), 200, {}, false);
      }
      if (path === "/setup" && method === "GET") {
        return redirect("/signup");
      }
      if (path === "/signup" && method === "GET") {
        if (await getSessionUser(request, db)) return redirect("/");
        return htmlRes(renderAuthPage({ mode: "signup", googleEnabled }), 200, {}, false);
      }
      if (path === "/forgot" && method === "GET") {
        return htmlRes(renderAuthPage({ mode: "forgot" }), 200, {}, false);
      }
      if (path === "/reset" && method === "GET") {
        return htmlRes(renderAuthPage({ mode: "reset", token: url.searchParams.get("token") || "" }), 200, {}, false);
      }

      if (path === "/api/auth/signup" && method === "POST") {
        if (!verifySameOrigin(request)) return jsonRes({ error: "Invalid origin" }, 403);
        const form = await request.formData();
        const name = String(form.get("name") || "").trim();
        const email = String(form.get("email") || "").trim().toLowerCase();
        const password = String(form.get("password") || "");
        if (!name || !email.includes("@") || password.length < 8) {
          return htmlRes(renderAuthPage({ mode: "signup", googleEnabled, error: "Name, valid email, and password (8+ chars) are required." }), 400);
        }
        const exists = await db.prepare("SELECT id FROM auth_users WHERE email = ? OR username = ?").bind(email, email).first();
        if (exists) {
          return htmlRes(renderAuthPage({ mode: "signup", googleEnabled, error: "An account with this email already exists." }), 409);
        }
        const { saltHex, hashHex } = await hashPassword(password);
        const now = new Date().toISOString();
        const ins = await db
          .prepare("INSERT INTO auth_users (username, email, password_hash, password_salt, display_name, email_verified, is_admin, created_at) VALUES (?, ?, ?, ?, ?, 0, 0, ?)")
          .bind(email, email, hashHex, saltHex, name, now)
          .run();
        const userId = ins.meta.last_row_id;
        await ensureUserRecords(db, userId, { displayName: name, email });

        if (resendEnabled) {
          const vtok = await createAuthToken(db, userId, "verify", 86400);
          const link = `${url.origin}/api/auth/verify?token=${encodeURIComponent(vtok)}`;
          await sendSystemEmail(env, email, "Verify your CareerFlow email", `Hi ${name},\n\nVerify your email address:\n${link}`);
        }
        const sess = await createSession(db, userId);
        return redirect("/resume", { "Set-Cookie": buildSessionCookie(sess) });
      }

      if (path === "/api/auth/login" && method === "POST") {
        if (!verifySameOrigin(request)) return jsonRes({ error: "Invalid origin" }, 403);
        const rlKey = `login:${await ipHash(request)}`;
        if (!(await checkRateLimit(db, rlKey, 12, 900))) {
          return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Too many sign-in attempts. Please wait 15 minutes." }), 429);
        }
        const form = await request.formData();
        const ident = String(form.get("identifier") || form.get("username") || "").trim().toLowerCase();
        const password = String(form.get("password") || "");
        const user = await db
          .prepare("SELECT id, password_hash, password_salt FROM auth_users WHERE LOWER(username) = ? OR LOWER(email) = ?")
          .bind(ident, ident)
          .first();
        if (!user || !(await verifyPassword(password, user.password_salt, user.password_hash))) {
          await logAudit(db, user?.id || null, "login_failed", "user", "", request);
          return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Invalid email/username or password." }), 401);
        }
        await ensureUserRecords(db, user.id);
        await logAudit(db, user.id, "login", "user", user.id, request);
        const sess = await createSession(db, user.id);
        return redirect("/", { "Set-Cookie": buildSessionCookie(sess) });
      }

      if (path === "/api/auth/forgot" && method === "POST") {
        if (!verifySameOrigin(request)) return jsonRes({ error: "Invalid origin" }, 403);
        const form = await request.formData();
        const email = String(form.get("email") || "").trim().toLowerCase();
        const user = await db.prepare("SELECT id, display_name FROM auth_users WHERE LOWER(email) = ?").bind(email).first();
        if (user && resendEnabled) {
          const tok = await createAuthToken(db, user.id, "reset", 3600);
          const link = `${url.origin}/reset?token=${encodeURIComponent(tok)}`;
          await sendSystemEmail(env, email, "Reset your CareerFlow password", `Click to reset your password (expires in 1 hour):\n${link}`);
        }
        return htmlRes(
          renderAuthPage({
            mode: "forgot",
            notice: resendEnabled
              ? "If an account exists for that email, a reset link has been sent."
              : "Password reset email requires RESEND_API_KEY and MAIL_FROM secrets configured on the Worker.",
          })
        );
      }

      if (path === "/api/auth/reset" && method === "POST") {
        if (!verifySameOrigin(request)) return jsonRes({ error: "Invalid origin" }, 403);
        const form = await request.formData();
        const token = String(form.get("token") || "");
        const password = String(form.get("password") || "");
        if (password.length < 8) return htmlRes(renderAuthPage({ mode: "reset", token, error: "Password must be at least 8 characters." }), 400);
        const userId = await consumeAuthToken(db, token, "reset");
        if (!userId) return htmlRes(renderAuthPage({ mode: "forgot", error: "Reset link is invalid or expired." }), 400);
        const { saltHex, hashHex } = await hashPassword(password);
        await db.prepare("UPDATE auth_users SET password_hash = ?, password_salt = ? WHERE id = ?").bind(hashHex, saltHex, userId).run();
        await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run();
        return htmlRes(renderAuthPage({ mode: "login", googleEnabled, notice: "Password updated. Please sign in." }));
      }

      if (path === "/api/auth/verify" && method === "GET") {
        const userId = await consumeAuthToken(db, url.searchParams.get("token") || "", "verify");
        if (!userId) return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Verification link expired or invalid." }), 400);
        await db.prepare("UPDATE auth_users SET email_verified = 1 WHERE id = ?").bind(userId).run();
        return htmlRes(renderAuthPage({ mode: "login", googleEnabled, notice: "Email verified! You can sign in." }));
      }

      // Google Sign-In OAuth (identity-only scope: openid email profile)
      if (path === "/api/auth/google" && method === "GET") {
        if (!googleEnabled) return redirect("/login");
        const state = randomTokenHex(16);
        const params = new URLSearchParams({
          client_id: env.GOOGLE_CLIENT_ID,
          redirect_uri: `${url.origin}/api/auth/google/callback`,
          response_type: "code",
          scope: "openid email profile",
          state,
          prompt: "select_account",
        });
        return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, {
          "Set-Cookie": buildOAuthStateCookie(state),
        });
      }

      if (path === "/api/auth/google/callback" && method === "GET") {
        const expectedState = readOAuthStateCookie(request);
        const state = url.searchParams.get("state") || "";
        const code = url.searchParams.get("code") || "";
        if (!googleEnabled || !code || !expectedState || !timingSafeEqual(state, expectedState)) {
          return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Google Sign-In verification failed." }), 400);
        }
        const tokRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: `${url.origin}/api/auth/google/callback`,
            grant_type: "authorization_code",
            code,
          }),
        });
        if (!tokRes.ok) return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Google token exchange failed." }), 400);
        const tokData = await tokRes.json();
        const uRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokData.access_token}` },
        });
        if (!uRes.ok) return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Could not read Google profile." }), 400);
        const g = await uRes.json();
        const gEmail = String(g.email || "").toLowerCase();
        const gId = String(g.sub || "");
        const gName = String(g.name || gEmail.split("@")[0]);
        if (!gEmail || !gId) return htmlRes(renderAuthPage({ mode: "login", googleEnabled, error: "Google account missing email." }), 400);

        let user = await db.prepare("SELECT id FROM auth_users WHERE google_id = ? OR LOWER(email) = ?").bind(gId, gEmail).first();
        let userId;
        if (user) {
          userId = user.id;
          await db.prepare("UPDATE auth_users SET google_id = ?, email_verified = 1 WHERE id = ?").bind(gId, userId).run();
        } else {
          const randPw = await hashPassword(randomTokenHex(24));
          const ins = await db
            .prepare("INSERT INTO auth_users (username, email, google_id, password_hash, password_salt, display_name, email_verified, is_admin, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?)")
            .bind(gEmail, gEmail, gId, randPw.hashHex, randPw.saltHex, gName, new Date().toISOString())
            .run();
          userId = ins.meta.last_row_id;
        }
        await ensureUserRecords(db, userId, { displayName: gName, email: gEmail });
        const sess = await createSession(db, userId);
        const hdrs = new Headers();
        hdrs.append("Set-Cookie", buildClearOAuthStateCookie());
        hdrs.append("Set-Cookie", buildSessionCookie(sess));
        hdrs.set("Location", "/");
        return withSecurityHeaders(new Response(null, { status: 302, headers: hdrs }), true);
      }

      if (path === "/api/auth/logout" && method === "POST") {
        await deleteSession(request, db);
        return redirect("/login", { "Set-Cookie": buildClearSessionCookie() });
      }

      // ── Auth Gate ──
      const sessionUser = await getSessionUser(request, db);
      const bearerOk = isBearerAuthorized(request, env);
      const isApi = path.startsWith("/api/");
      const bearerPaths = ["/api/jobs/sync", "/api/job/create", "/api/jobs", "/api/stats"];

      if (!sessionUser && !(bearerOk && bearerPaths.includes(path))) {
        if (isApi) return jsonRes({ error: "Unauthorized" }, 401);
        return redirect("/login");
      }
      if (sessionUser && !bearerOk && ["POST", "PUT", "PATCH", "DELETE"].includes(method) && !verifySameOrigin(request)) {
        return jsonRes({ error: "Cross-origin request blocked" }, 403);
      }

      // ── Bearer / Scraper Ingest into Shared Pool ──
      if ((path === "/api/job/create" || path === "/api/jobs/sync") && method === "POST") {
        const d = await bodyJson(request);
        const list = path === "/api/jobs/sync" ? (Array.isArray(d.jobs) ? d.jobs.slice(0, 100) : []) : [d];
        let inserted = 0;
        for (const j of list) {
          const title = String(j.title || "").trim();
          const company = String(j.company || "").trim();
          if (!title || !company) continue;
          const platform = String(j.platform || "other").toLowerCase().trim();
          const desc = String(j.description || j.desc || "");
          const hr = extractHrInfo(`${desc}\n${j.ai_summary || ""}`);
          const hash = String(j.job_hash || (await computeJobHash(title, company, platform)));
          const r = await db
            .prepare(
              `INSERT OR IGNORE INTO jobs
               (job_hash, title, company, location, platform, job_url, description, salary, date_posted, date_found, ai_score, ai_summary, cover_letter, status, hr_email, subject_hint, scam_flag, scam_reason, is_active, source_type)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'feed')`
            )
            .bind(
              hash, title, company, String(j.location || "India / Remote"), platform,
              String(j.job_url || j.url || ""), desc, String(j.salary || "Not Disclosed"),
              String(j.date_posted || new Date().toISOString().slice(0, 10)),
              String(j.date_found || new Date().toISOString().slice(0, 19)),
              Number(j.ai_score) || 0, String(j.ai_summary || ""), String(j.cover_letter || ""),
              String(j.status || "found"), hr.hrEmail || null, hr.subjectHint || null,
              hr.scamFlag ? 1 : 0, hr.scamReason || null
            )
            .run();
          if (r.meta.changes > 0) inserted++;
        }
        return jsonRes({ success: true, received: list.length, inserted });
      }

      if (bearerOk && !sessionUser) {
        if (path === "/api/stats") return jsonRes(await getUserStats(db, 1));
        if (path === "/api/jobs") {
          const rows = await db.prepare("SELECT * FROM jobs ORDER BY date_found DESC LIMIT 200").all();
          return jsonRes(rows.results || []);
        }
      }

      // From here on, strictly user-scoped!
      const uid = sessionUser.id;
      await ensureUserRecords(db, uid, { displayName: sessionUser.display_name || sessionUser.username, email: sessionUser.email || "" });

      // ── User-Scoped APIs ──
      if (path === "/api/stats" && method === "GET") return jsonRes(await getUserStats(db, uid));

      if (path === "/api/profile" && method === "POST") {
        const d = await bodyJson(request);
        const now = new Date().toISOString();
        await db
          .prepare(
            `UPDATE profiles SET display_name = ?, current_role = ?, email = ?, phone = ?, headline = ?,
             experience_years = ?, work_mode = ?, roles_json = ?, places_json = ?, skills_json = ?,
             education_json = ?, min_score = ?, onboarding_done = 1, updated_at = ?
             WHERE user_id = ?`
          )
          .bind(
            String(d.display_name || "").trim(),
            String(d.current_role || "").trim(),
            String(d.email || "").trim(),
            String(d.phone || "").trim(),
            String(d.headline || "").trim(),
            Math.max(0, Math.min(40, Number(d.experience_years) || 0)),
            ["any", "remote", "hybrid", "onsite"].includes(d.work_mode) ? d.work_mode : "any",
            JSON.stringify(Array.isArray(d.roles) ? d.roles : []),
            JSON.stringify(Array.isArray(d.places) ? d.places : []),
            JSON.stringify(Array.isArray(d.skills) ? d.skills : []),
            JSON.stringify(Array.isArray(d.education) ? d.education : []),
            Math.max(40, Math.min(100, Number(d.min_score) || 70)),
            now,
            uid
          )
          .run();
        await db.prepare("UPDATE auth_users SET display_name = ?, role_label = ? WHERE id = ?").bind(String(d.display_name || sessionUser.username), String(d.current_role || ""), uid).run();
        const res = await rescoreUserAgainstPool(db, uid);
        return jsonRes({ success: true, rescored: res.scored });
      }

      if (path === "/api/profile/avatar" && method === "POST") {
        const d = await bodyJson(request);
        const slug = String(d.avatar || "").trim().toLowerCase();
        if (!ANIMAL_AVATARS.includes(slug)) return jsonRes({ error: "Invalid avatar" }, 400);
        await db.prepare("UPDATE profiles SET avatar = ?, updated_at = ? WHERE user_id = ?").bind(slug, new Date().toISOString(), uid).run();
        return jsonRes({ success: true, avatar: slug });
      }

      if (path === "/api/resume/extract" && method === "POST") {
        const d = await bodyJson(request);
        const text = String(d.text || "");
        return jsonRes({ extracted: extractResumeFields(text), ats: analyzeResumeATS(text) });
      }

      if (path === "/api/resume/save" && method === "POST") {
        const d = await bodyJson(request);
        const text = String(d.extracted_text || "");
        const targetRole = String(d.target_role || "").trim().slice(0, 80);
        const ats = analyzeResumeATS(text);
        const cntRow = await db.prepare("SELECT COUNT(*) AS cnt FROM resumes WHERE user_id = ?").bind(uid).first();
        const nextV = `v${Number(cntRow?.cnt || 0) + 1}`;
        await db.prepare("UPDATE resumes SET is_active = 0 WHERE user_id = ?").bind(uid).run();
        const ins = await db
          .prepare("INSERT INTO resumes (user_id, version_label, filename, size_kb, mime_type, extracted_text, extracted_json, target_role, ats_score, is_active, created_at) VALUES (?, ?, ?, ?, 'text/plain', ?, ?, ?, ?, 1, ?)")
          .bind(uid, nextV, String(d.filename || "resume.txt"), Number(d.size_kb) || 0, text, JSON.stringify(ats.fields), targetRole, ats.score, new Date().toISOString())
          .run();
        return jsonRes({ success: true, id: ins.meta.last_row_id, version: nextV, ats_score: ats.score });
      }

      const resAct = path.match(/^\/api\/resume\/(\d+)\/activate$/);
      if (resAct && method === "POST") {
        const rid = parseInt(resAct[1], 10);
        const own = await db.prepare("SELECT id FROM resumes WHERE id = ? AND user_id = ?").bind(rid, uid).first();
        if (!own) return jsonRes({ error: "Not found" }, 404);
        await db.prepare("UPDATE resumes SET is_active = 0 WHERE user_id = ?").bind(uid).run();
        await db.prepare("UPDATE resumes SET is_active = 1 WHERE id = ? AND user_id = ?").bind(rid, uid).run();
        return jsonRes({ success: true });
      }

      const resDl = path.match(/^\/api\/resume\/(\d+)\/download$/);
      if (resDl && method === "GET") {
        const rid = parseInt(resDl[1], 10);
        const own = await db.prepare("SELECT filename, version_label, extracted_text FROM resumes WHERE id = ? AND user_id = ?").bind(rid, uid).first();
        if (!own) return jsonRes({ error: "Not found" }, 404);
        const baseName = String(own.filename || own.version_label || "resume").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.[^.]+$/, "");
        return withSecurityHeaders(
          new Response(String(own.extracted_text || ""), {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Content-Disposition": `attachment; filename="${baseName || "resume"}.txt"`,
            },
          }),
          true
        );
      }

      const resItem = path.match(/^\/api\/resume\/(\d+)$/);
      if (resItem && method === "PUT") {
        const rid = parseInt(resItem[1], 10);
        const own = await db.prepare("SELECT id, filename FROM resumes WHERE id = ? AND user_id = ?").bind(rid, uid).first();
        if (!own) return jsonRes({ error: "Not found" }, 404);
        const d = await bodyJson(request);
        const text = String(d.extracted_text || "");
        const targetRole = String(d.target_role || "").trim().slice(0, 80);
        const filename = String(d.filename || own.filename || "resume.txt").trim().slice(0, 120);
        const ats = analyzeResumeATS(text);
        await db
          .prepare("UPDATE resumes SET extracted_text = ?, extracted_json = ?, target_role = ?, filename = ?, size_kb = ?, ats_score = ? WHERE id = ? AND user_id = ?")
          .bind(text, JSON.stringify(ats.fields), targetRole, filename, Math.round(text.length / 1024), ats.score, rid, uid)
          .run();
        return jsonRes({ success: true, id: rid, ats_score: ats.score, grade: ats.grade });
      }

      if (resItem && method === "DELETE") {
        const rid = parseInt(resItem[1], 10);
        const own = await db.prepare("SELECT id, is_active FROM resumes WHERE id = ? AND user_id = ?").bind(rid, uid).first();
        if (!own) return jsonRes({ error: "Not found" }, 404);
        if (own.is_active) return jsonRes({ error: "Cannot delete active resume" }, 400);
        await db.prepare("DELETE FROM resumes WHERE id = ? AND user_id = ?").bind(rid, uid).run();
        return jsonRes({ success: true });
      }

      if (path === "/api/resume/sync-profile" && method === "POST") {
        const d = await bodyJson(request);
        let text = String(d.text || "");
        if (!text.trim()) {
          const ar = await db.prepare("SELECT extracted_text FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
          text = ar?.extracted_text || "";
        }
        if (!text.trim()) return jsonRes({ error: "No resume text available to sync" }, 400);
        const ex = extractResumeFields(text);
        const prof = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        const mergeArr = (oldJson, incoming) => {
          const cur = safeJsonArray(oldJson, []);
          const seen = new Set(cur.map((x) => String(x).toLowerCase()));
          const out = [...cur];
          for (const v of incoming || []) {
            const s = String(v || "").trim();
            if (s && !seen.has(s.toLowerCase())) { seen.add(s.toLowerCase()); out.push(s); }
          }
          return JSON.stringify(out.slice(0, 40));
        };
        await db
          .prepare(
            `UPDATE profiles SET
             display_name = CASE WHEN display_name = '' OR display_name IS NULL THEN ? ELSE display_name END,
             email = CASE WHEN email = '' OR email IS NULL THEN ? ELSE email END,
             phone = CASE WHEN phone = '' OR phone IS NULL THEN ? ELSE phone END,
             current_role = CASE WHEN current_role = '' OR current_role IS NULL THEN ? ELSE current_role END,
             experience_years = CASE WHEN COALESCE(experience_years, 0) = 0 THEN ? ELSE experience_years END,
             skills_json = ?, roles_json = ?, places_json = ?, education_json = ?, onboarding_done = 1, updated_at = ?
             WHERE user_id = ?`
          )
          .bind(
            ex.name || "", ex.email || "", ex.phone || "", (ex.roles || [])[0] || "",
            ex.experience_years || 0,
            mergeArr(prof?.skills_json, ex.skills),
            mergeArr(prof?.roles_json, ex.roles),
            mergeArr(prof?.places_json, ex.places),
            mergeArr(prof?.education_json, ex.education),
            new Date().toISOString(), uid
          )
          .run();
        const res = await rescoreUserAgainstPool(db, uid);
        return jsonRes({ success: true, extracted_skills: (ex.skills || []).length, rescored: res.scored });
      }

      if (path === "/api/resume/bullets" && method === "POST") {
        const d = await bodyJson(request);
        const bullets = generateImprovedBullets(String(d.bullet || ""), String(d.role || ""), Array.isArray(d.keywords) ? d.keywords : []);
        return jsonRes({ bullets });
      }

      if (path === "/api/resume/compare" && method === "POST") {
        const d = await bodyJson(request);
        const a = await db.prepare("SELECT * FROM resumes WHERE id = ? AND user_id = ?").bind(parseInt(d.a_id || "0", 10), uid).first();
        const b = await db.prepare("SELECT * FROM resumes WHERE id = ? AND user_id = ?").bind(parseInt(d.b_id || "0", 10), uid).first();
        if (!a || !b) return jsonRes({ error: "Resume versions not found" }, 404);
        return jsonRes(compareResumes(a, b));
      }

      if (path === "/api/resume/optimize" && method === "POST") {
        const d = await bodyJson(request);
        const jobId = parseInt(d.job_id || "0", 10);
        const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(jobId).first();
        if (!job) return jsonRes({ error: "Job not found" }, 404);
        const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        let text = String(d.text || "");
        if (!text.trim()) {
          const ar = await db.prepare("SELECT extracted_text FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
          text = ar?.extracted_text || "";
        }
        return jsonRes(optimizeResumeForJob(text, job, profile));
      }

      if (path === "/api/copilot" && method === "POST") {
        const d = await bodyJson(request);
        const prompt = String(d.prompt || "").trim().slice(0, 600);
        if (!prompt) return jsonRes({ error: "Prompt required" }, 400);
        const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        const stats = await getUserStats(db, uid);
        const activeResume = await db.prepare("SELECT * FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
        const topMatches = (await db.prepare(
          `SELECT m.score, m.missing_skills_json, j.title, j.company FROM user_matches m JOIN jobs j ON j.id = m.job_id WHERE m.user_id = ? ORDER BY m.score DESC LIMIT 5`
        ).bind(uid).all()).results || [];
        const userSkills = new Set(safeJsonArray(profile?.skills_json, []).map((s) => String(s).toLowerCase()));
        const gapMap = new Map();
        for (const m of topMatches) {
          for (const g of safeJsonArray(m.missing_skills_json, [])) {
            if (!userSkills.has(String(g).toLowerCase())) gapMap.set(g, (gapMap.get(g) || 0) + 1);
          }
        }
        const skillGaps = [...gapMap.entries()].sort((a, b) => b[1] - a[1]).map(([skill, count]) => ({ skill, count }));
        const reply = runCopilotReply(prompt, { profile, stats, activeResume, topMatches, skillGaps });
        return jsonRes({ reply });
      }

      if (path === "/api/jobs/paste" && method === "POST") {
        const d = await bodyJson(request);
        const title = String(d.title || "").trim();
        const company = String(d.company || "").trim();
        const desc = String(d.description || "").trim();
        if (!title || !company || !desc) return jsonRes({ error: "Title, company, and description are required." }, 400);
        const hr = extractHrInfo(desc);
        const hash = await computeJobHash(title, company, "paste");
        const now = new Date().toISOString();
        await db
          .prepare(
            `INSERT OR IGNORE INTO jobs
             (job_hash, title, company, location, platform, job_url, description, salary, date_posted, date_found, ai_score, status, hr_email, subject_hint, scam_flag, scam_reason, submitted_by, is_active, source_type)
             VALUES (?, ?, ?, ?, 'paste', ?, ?, 'Not Disclosed', ?, ?, 0, 'found', ?, ?, ?, ?, ?, 1, 'paste')`
          )
          .bind(hash, title, company, String(d.location || "Remote / India"), String(d.job_url || ""), desc, now.slice(0, 10), now.slice(0, 19), hr.hrEmail || null, hr.subjectHint || null, hr.scamFlag ? 1 : 0, hr.scamReason || null, uid)
          .run();
        const job = await db.prepare("SELECT * FROM jobs WHERE job_hash = ?").bind(hash).first();
        if (!job) return jsonRes({ error: "Could not load job" }, 500);
        const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        const scored = scoreJobForProfile(job, profile);
        const cover = generateCoverLetter(job, profile, scored);
        const activeRes = await db.prepare("SELECT id FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
        await db
          .prepare(
            `INSERT OR REPLACE INTO user_matches
             (user_id, job_id, score, skills_score, exp_score, loc_score, matched_skills_json, missing_skills_json, ai_summary, cover_letter, status, resume_id, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            uid, job.id, scored.score, scored.skillsScore, scored.expScore, scored.locScore,
            JSON.stringify(scored.matchedSkills), JSON.stringify(scored.missingSkills),
            scored.summary, cover, scored.score >= (profile?.min_score || 70) ? "pending_approval" : "scored",
            activeRes?.id || null, now, now
          )
          .run();
        return jsonRes({ success: true, job_id: job.id, score: scored.score, hr_email: hr.hrEmail, scam_flag: hr.scamFlag });
      }

      if (path === "/api/jobs/rescore" && method === "POST") {
        return jsonRes(await rescoreUserAgainstPool(db, uid));
      }

      const matchMut = path.match(/^\/api\/match\/(\d+)$/);
      if (matchMut && method === "POST") {
        const matchId = parseInt(matchMut[1], 10);
        const d = await bodyJson(request);
        const own = await db.prepare("SELECT id FROM user_matches WHERE id = ? AND user_id = ?").bind(matchId, uid).first();
        if (!own) return jsonRes({ error: "Not found" }, 404);
        const now = new Date().toISOString();
        if (d.status) {
          const allowed = new Set(["found", "scored", "pending_approval", "applied", "replied", "interview", "offer", "rejected"]);
          if (!allowed.has(d.status)) return jsonRes({ error: "Invalid status" }, 400);
          await db
            .prepare(
              `UPDATE user_matches SET status = ?,
               date_applied = CASE WHEN ? IN ('applied','replied','interview','offer') AND date_applied IS NULL THEN ? ELSE date_applied END,
               date_replied = CASE WHEN ? IN ('replied','interview','offer') AND date_replied IS NULL THEN ? ELSE date_replied END,
               date_offer = CASE WHEN ? = 'offer' AND date_offer IS NULL THEN ? ELSE date_offer END,
               updated_at = ?
               WHERE id = ? AND user_id = ?`
            )
            .bind(d.status, d.status, now, d.status, now, d.status, now, now, matchId, uid)
            .run();
          await logAppEvent(db, uid, matchId, "status_changed", { status: d.status });
          await logAudit(db, uid, "match_status_changed", "user_match", matchId, request, { status: d.status });
        }
        if ("notes" in d || "follow_up_at" in d) {
          await db
            .prepare("UPDATE user_matches SET notes = ?, follow_up_at = ?, updated_at = ? WHERE id = ? AND user_id = ?")
            .bind(String(d.notes || ""), String(d.follow_up_at || ""), now, matchId, uid)
            .run();
        }
        return jsonRes({ success: true });
      }

      if (path === "/api/emails/draft" && method === "POST") {
        const d = await bodyJson(request);
        const jobId = parseInt(d.job_id || "0", 10);
        const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(jobId).first();
        if (!job) return jsonRes({ error: "Job not found" }, 404);
        const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        const match = await db.prepare("SELECT * FROM user_matches WHERE user_id = ? AND job_id = ?").bind(uid, jobId).first();
        const activeRes = await db.prepare("SELECT filename FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
        return jsonRes(draftHrEmail(job, profile, match, activeRes?.filename || "", { tone: d.tone, variantSeed: d.variantSeed }));
      }

      if (path === "/api/emails/parse-post" && method === "POST") {
        const d = await bodyJson(request);
        const text = String(d.text || "").trim();
        if (!text && !String(d.to_email || "").trim()) {
          return jsonRes({ error: "Paste a job post or upload a file containing job details." }, 400);
        }
        const parsed = extractJobPostDetails(text);
        if (d.title) parsed.title = String(d.title).trim();
        if (d.company) parsed.company = String(d.company).trim();
        if (d.location) parsed.location = String(d.location).trim();
        if (d.to_email) parsed.hrEmail = String(d.to_email).trim().toLowerCase();

        const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
        const activeRes = await db.prepare("SELECT id, filename FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();

        let savedJobId = null;
        if (d.saveJob !== false && parsed.title && parsed.company && parsed.hrEmail) {
          const hash = await computeJobHash(parsed.title, parsed.company, "paste");
          const now = new Date().toISOString();
          await db
            .prepare(
              `INSERT OR IGNORE INTO jobs
               (job_hash, title, company, location, platform, job_url, description, salary, date_posted, date_found, ai_score, status, hr_email, subject_hint, scam_flag, scam_reason, submitted_by, is_active, source_type)
               VALUES (?, ?, ?, ?, 'paste', ?, ?, 'Not Disclosed', ?, ?, 0, 'found', ?, ?, ?, ?, ?, 1, 'paste')`
            )
            .bind(
              hash, parsed.title, parsed.company, parsed.location, String(d.job_url || ""), parsed.cleanText || text,
              now.slice(0, 10), now.slice(0, 19), parsed.hrEmail, parsed.subjectHint || null,
              parsed.scamFlag ? 1 : 0, parsed.scamReason || null, uid
            )
            .run();
          const savedJob = await db.prepare("SELECT * FROM jobs WHERE job_hash = ?").bind(hash).first();
          if (savedJob) {
            savedJobId = savedJob.id;
            const scored = scoreJobForProfile(savedJob, profile);
            const cover = generateCoverLetter(savedJob, profile, scored);
            await db
              .prepare(
                `INSERT OR REPLACE INTO user_matches
                 (user_id, job_id, score, skills_score, exp_score, loc_score, matched_skills_json, missing_skills_json, ai_summary, cover_letter, status, resume_id, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
              )
              .bind(
                uid, savedJob.id, scored.score, scored.skillsScore, scored.expScore, scored.locScore,
                JSON.stringify(scored.matchedSkills), JSON.stringify(scored.missingSkills),
                scored.summary, cover, scored.score >= (profile?.min_score || 70) ? "pending_approval" : "scored",
                activeRes?.id || null, now, now
              )
              .run();
          }
        }

        const tempJob = {
          id: savedJobId,
          title: parsed.title,
          company: parsed.company,
          location: parsed.location,
          description: text,
          hr_email: parsed.hrEmail,
          subject_hint: parsed.subjectHint,
          scam_flag: parsed.scamFlag,
          scam_reason: parsed.scamReason,
        };
        const scoredTemp = scoreJobForProfile(tempJob, profile);
        const draft = draftHrEmail(tempJob, profile, scoredTemp, activeRes?.filename || "", {
          tone: d.tone || "professional",
          variantSeed: d.variantSeed || Math.floor(Math.random() * 1000000),
        });
        return jsonRes({ success: true, parsed, draft, savedJobId, score: scoredTemp.score });
      }

      if (path === "/api/emails/send" && method === "POST") {
        const d = await bodyJson(request);
        const to = String(d.to_email || "").trim().toLowerCase();
        const subject = String(d.subject || "").trim();
        const body = String(d.body || "");
        const jobId = d.job_id ? parseInt(d.job_id, 10) : null;
        if (!to.includes("@") || !subject || !body) return jsonRes({ error: "Recipient, subject, and body are required." }, 400);

        const conn = await db.prepare("SELECT * FROM user_connections WHERE user_id = ?").bind(uid).first();
        const todayStart = new Date().toISOString().slice(0, 10);
        const sentRow = await db.prepare("SELECT COUNT(*) AS cnt FROM user_emails WHERE user_id = ? AND status = 'sent' AND sent_at >= ?").bind(uid, todayStart).first();
        const limit = Number(conn?.gmail_daily_limit || 15);
        if (Number(sentRow?.cnt || 0) >= limit) return jsonRes({ error: `Daily limit reached (${limit}/day).` }, 429);

        if (jobId) {
          const dup = await db.prepare("SELECT id FROM user_emails WHERE user_id = ? AND job_id = ? AND status = 'sent'").bind(uid, jobId).first();
          if (dup) return jsonRes({ error: "Already sent an email for this job." }, 409);
        }

        const activeRes = await db.prepare("SELECT id FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
        const now = new Date().toISOString();

        if (conn?.gmail_refresh_enc && env.TOKEN_ENCRYPTION_KEY && googleEnabled) {
          const refreshToken = await decryptSecret(conn.gmail_refresh_enc, env.TOKEN_ENCRYPTION_KEY);
          const sent = await sendViaGmail({ env, refreshToken, fromEmail: conn.gmail_email, to, subject, body });
          if (sent.ok) {
            await db
              .prepare("INSERT INTO user_emails (user_id, job_id, to_email, subject, body, resume_id, status, provider, gmail_message_id, created_at, sent_at) VALUES (?, ?, ?, ?, ?, ?, 'sent', 'gmail', ?, ?, ?)")
              .bind(uid, jobId, to, subject, body, activeRes?.id || null, sent.id || "", now, now)
              .run();
            if (jobId) {
              await db.prepare("UPDATE user_matches SET status = 'applied', date_applied = COALESCE(date_applied, ?), updated_at = ? WHERE user_id = ? AND job_id = ?").bind(now, now, uid, jobId).run();
            }
            return jsonRes({ success: true, mode: "gmail" });
          }
          await db
            .prepare("INSERT INTO user_emails (user_id, job_id, to_email, subject, body, resume_id, status, provider, error_text, created_at) VALUES (?, ?, ?, ?, ?, ?, 'failed', 'gmail', ?, ?)")
            .bind(uid, jobId, to, subject, body, activeRes?.id || null, sent.error || "Send error", now)
            .run();
          return jsonRes({ error: sent.error || "Gmail send failed" }, 502);
        }

        await db
          .prepare("INSERT INTO user_emails (user_id, job_id, to_email, subject, body, resume_id, status, provider, created_at) VALUES (?, ?, ?, ?, ?, ?, 'draft', 'mailto', ?)")
          .bind(uid, jobId, to, subject, body, activeRes?.id || null, now)
          .run();
        return jsonRes({ success: true, mode: "draft" });
      }

      if (path === "/api/events" && method === "POST") {
        const d = await bodyJson(request);
        if (!d.title || !d.starts_at) return jsonRes({ error: "Title and start time are required." }, 400);
        const ins = await db
          .prepare(
            `INSERT INTO user_events (user_id, job_id, title, company, event_type, round_label, starts_at, meeting_link, notes, remind_1d, remind_1h, color_tone, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`
          )
          .bind(
            uid, d.job_id || null, String(d.title).trim(), String(d.company || "").trim(),
            d.event_type === "followup" ? "followup" : "interview", String(d.round_label || "").trim(),
            String(d.starts_at), String(d.meeting_link || "").trim(), String(d.notes || "").trim(),
            d.remind_1d ? 1 : 0, d.remind_1h ? 1 : 0,
            ["lavender", "peach", "coral", "mint", "sky"].includes(d.color_tone) ? d.color_tone : "lavender",
            new Date().toISOString()
          )
          .run();
        return jsonRes({ success: true, id: ins.meta.last_row_id });
      }

      const evDel = path.match(/^\/api\/events\/(\d+)$/);
      if (evDel && method === "DELETE") {
        await db.prepare("DELETE FROM user_events WHERE id = ? AND user_id = ?").bind(parseInt(evDel[1], 10), uid).run();
        return jsonRes({ success: true });
      }

      const evIcs = path.match(/^\/api\/events\/(\d+)\/ics$/);
      if (evIcs && method === "GET") {
        const ev = await db.prepare("SELECT * FROM user_events WHERE id = ? AND user_id = ?").bind(parseInt(evIcs[1], 10), uid).first();
        if (!ev) return jsonRes({ error: "Not found" }, 404);
        return withSecurityHeaders(
          new Response(buildIcsEvent(ev), {
            headers: {
              "Content-Type": "text/calendar; charset=utf-8",
              "Content-Disposition": `attachment; filename="event-${ev.id}.ics"`,
            },
          }),
          true
        );
      }

      if (path === "/api/connections/telegram/code" && method === "POST") {
        const code = randomTokenHex(4).toUpperCase();
        const expires = Math.floor(Date.now() / 1000) + 600;
        await db.prepare("UPDATE user_connections SET telegram_link_code = ?, telegram_code_expires = ?, updated_at = ? WHERE user_id = ?").bind(code, expires, new Date().toISOString(), uid).run();
        return jsonRes({ code, expires_in: 600 });
      }

      if (path === "/api/connections/telegram" && method === "POST") {
        const d = await bodyJson(request);
        await db
          .prepare("UPDATE user_connections SET telegram_min_score = ?, telegram_digest = ?, updated_at = ? WHERE user_id = ?")
          .bind(Math.max(40, Math.min(100, Number(d.min_score) || 75)), d.digest === "daily" ? "daily" : "instant", new Date().toISOString(), uid)
          .run();
        return jsonRes({ success: true });
      }

      if (path === "/api/connections/telegram" && method === "DELETE") {
        await db.prepare("UPDATE user_connections SET telegram_chat_id = NULL, telegram_username = NULL, updated_at = ? WHERE user_id = ?").bind(new Date().toISOString(), uid).run();
        return jsonRes({ success: true });
      }

      // Separate Gmail OAuth (gmail.send requested ONLY when user connects Gmail!)
      if (path === "/api/connections/gmail/connect" && method === "GET") {
        if (!googleEnabled || !env.TOKEN_ENCRYPTION_KEY) return redirect("/settings");
        const state = randomTokenHex(16);
        const params = new URLSearchParams({
          client_id: env.GOOGLE_CLIENT_ID,
          redirect_uri: `${url.origin}/api/connections/gmail/callback`,
          response_type: "code",
          scope: "https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email",
          access_type: "offline",
          prompt: "consent",
          state,
        });
        return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, {
          "Set-Cookie": buildOAuthStateCookie(state),
        });
      }

      if (path === "/api/connections/gmail/callback" && method === "GET") {
        const expected = readOAuthStateCookie(request);
        const state = url.searchParams.get("state") || "";
        const code = url.searchParams.get("code") || "";
        if (!googleEnabled || !env.TOKEN_ENCRYPTION_KEY || !code || !expected || !timingSafeEqual(state, expected)) {
          return redirect("/settings");
        }
        const tokRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: `${url.origin}/api/connections/gmail/callback`,
            grant_type: "authorization_code",
            code,
          }),
        });
        if (!tokRes.ok) return redirect("/settings");
        const tok = await tokRes.json();
        const uRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tok.access_token}` } });
        const gm = uRes.ok ? await uRes.json() : {};
        if (tok.refresh_token) {
          const enc = await encryptSecret(tok.refresh_token, env.TOKEN_ENCRYPTION_KEY);
          await db
            .prepare("UPDATE user_connections SET gmail_email = ?, gmail_refresh_enc = ?, gmail_connected_at = ?, updated_at = ? WHERE user_id = ?")
            .bind(String(gm.email || ""), enc, new Date().toISOString(), new Date().toISOString(), uid)
            .run();
        }
        return redirect("/settings", { "Set-Cookie": buildClearOAuthStateCookie() });
      }

      if (path === "/api/connections/gmail/disconnect" && method === "POST") {
        await db.prepare("UPDATE user_connections SET gmail_email = NULL, gmail_refresh_enc = NULL, gmail_connected_at = NULL, updated_at = ? WHERE user_id = ?").bind(new Date().toISOString(), uid).run();
        return jsonRes({ success: true });
      }

      if (path === "/api/account/delete" && method === "POST") {
        const d = await bodyJson(request);
        if (d.confirm !== "DELETE") return jsonRes({ error: "Confirmation required" }, 400);
        for (const tbl of ["sessions", "auth_tokens", "profiles", "resumes", "user_matches", "user_emails", "user_events", "user_connections"]) {
          await db.prepare(`DELETE FROM ${tbl} WHERE user_id = ?`).bind(uid).run();
        }
        await db.prepare("DELETE FROM auth_users WHERE id = ?").bind(uid).run();
        return jsonRes({ success: true }, 200, { "Set-Cookie": buildClearSessionCookie() });
      }

      // ── Authenticated HTML Views ──
      const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(uid).first();
      const stats = await getUserStats(db, uid);
      const wrap = (title, active, page) =>
        htmlRes(
          renderLayout({
            title,
            active,
            user: sessionUser,
            profile,
            pendingCount: stats.pending,
            emailCount: stats.hr_count,
            ...page,
          })
        );

      if (path === "/" && method === "GET") {
        const recent = await db
          .prepare(
            `SELECT m.id AS match_id, m.score, m.status, j.id AS job_id, j.title, j.company, j.location, j.platform, j.job_url, j.hr_email
             FROM user_matches m JOIN jobs j ON j.id = m.job_id
             WHERE m.user_id = ? ORDER BY m.score DESC, m.updated_at DESC LIMIT 8`
          )
          .bind(uid)
          .all();
        const events = await db
          .prepare("SELECT * FROM user_events WHERE user_id = ? AND starts_at >= ? ORDER BY starts_at ASC LIMIT 6")
          .bind(uid, new Date(Date.now() - 86400000).toISOString())
          .all();
        return wrap("Overview", "overview", renderOverviewPage({
          profile, user: sessionUser, stats, recentMatches: recent.results || [], upcomingEvents: events.results || [], hrCount: stats.hr_count,
        }));
      }

      if (path === "/jobs" && method === "GET") {
        const statusFilter = url.searchParams.get("status") || "";
        const platformFilter = (url.searchParams.get("platform") || "").toLowerCase();
        const minScore = parseInt(url.searchParams.get("min_score") || "0", 10) || 0;
        const sortBy = url.searchParams.get("sort") || "score";
        const clauses = ["m.user_id = ?"];
        const binds = [uid];
        if (statusFilter) { clauses.push("m.status = ?"); binds.push(statusFilter); }
        if (platformFilter) { clauses.push("LOWER(j.platform) = ?"); binds.push(platformFilter); }
        if (minScore > 0) { clauses.push("m.score >= ?"); binds.push(minScore); }
        const orderSql = sortBy === "date" ? "j.date_found DESC" : sortBy === "company" ? "LOWER(j.company) ASC" : "m.score DESC, j.date_found DESC";
        const res = await db
          .prepare(
            `SELECT m.id AS match_id, m.score, m.skills_score, m.exp_score, m.loc_score,
                    m.missing_skills_json, m.matched_skills_json, m.ai_summary, m.cover_letter,
                    m.status, m.notes, m.follow_up_at,
                    j.id AS job_id, j.title, j.company, j.location, j.platform, j.job_url, j.hr_email, j.scam_flag, j.scam_reason
             FROM user_matches m JOIN jobs j ON j.id = m.job_id
             WHERE ${clauses.join(" AND ")} ORDER BY ${orderSql} LIMIT 300`
          )
          .bind(...binds)
          .all();
        return wrap("Jobs", "jobs", renderJobsPage({
          matches: res.results || [], statusFilter, platformFilter, minScore, sortBy,
        }));
      }

      if (path === "/approvals" && method === "GET") {
        const res = await db
          .prepare(
            `SELECT m.id AS match_id, m.score, m.status, m.ai_summary, m.cover_letter, m.follow_up_at,
                    j.id AS job_id, j.title, j.company, j.job_url, j.hr_email
             FROM user_matches m JOIN jobs j ON j.id = m.job_id
             WHERE m.user_id = ? ORDER BY m.score DESC LIMIT 200`
          )
          .bind(uid)
          .all();
        const evs = await db.prepare("SELECT starts_at FROM user_events WHERE user_id = ?").bind(uid).all();
        const now = new Date();
        return wrap("Pipeline", "approvals", renderApprovalsPage({
          matches: res.results || [],
          miniCal: buildMiniCalModel(now.getFullYear(), now.getMonth(), now.getDate(), evs.results || []),
        }));
      }

      if (path === "/emails" && method === "GET") {
        const hrRes = await db
          .prepare(
            `SELECT j.id AS job_id, j.title, j.company, j.hr_email, j.subject_hint, j.scam_flag, j.scam_reason
             FROM user_matches m JOIN jobs j ON j.id = m.job_id
             WHERE m.user_id = ? AND j.hr_email IS NOT NULL AND j.hr_email != ''
             ORDER BY m.score DESC LIMIT 100`
          )
          .bind(uid)
          .all();
        const sentRes = await db.prepare("SELECT * FROM user_emails WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").bind(uid).all();
        const conn = await db.prepare("SELECT gmail_email, gmail_daily_limit FROM user_connections WHERE user_id = ?").bind(uid).first();
        const todayStart = new Date().toISOString().slice(0, 10);
        const st = await db.prepare("SELECT COUNT(*) AS cnt FROM user_emails WHERE user_id = ? AND status = 'sent' AND sent_at >= ?").bind(uid, todayStart).first();
        const activeRes = await db.prepare("SELECT filename FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1").bind(uid).first();
        return wrap("Email Assistant", "emails", renderEmailsPage({
          hrJobs: hrRes.results || [],
          sentEmails: sentRes.results || [],
          gmailEmail: conn?.gmail_email || "",
          sentToday: Number(st?.cnt || 0),
          dailyLimit: Number(conn?.gmail_daily_limit || 15),
          activeResume: activeRes,
          selectedJobId: parseInt(url.searchParams.get("job") || "0", 10) || 0,
        }));
      }

      if (path === "/calendar" && method === "GET") {
        const now = new Date();
        const mParam = url.searchParams.get("month") || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
        const [yy, mm] = mParam.split("-").map((n) => parseInt(n, 10));
        const year = yy || now.getFullYear();
        const month = Number.isFinite(mm) && mm >= 1 && mm <= 12 ? mm - 1 : now.getMonth();
        const activeDay = Math.max(1, Math.min(31, parseInt(url.searchParams.get("day") || String(now.getDate()), 10) || now.getDate()));
        const evRes = await db.prepare("SELECT * FROM user_events WHERE user_id = ? ORDER BY starts_at ASC").bind(uid).all();
        const events = evRes.results || [];
        const monthsBar = [];
        for (let i = -1; i <= 5; i++) {
          const d = new Date(year, month + i, 1);
          monthsBar.push({
            key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
            label: d.toLocaleString("en-US", { month: "short" }),
            active: d.getFullYear() === year && d.getMonth() === month,
          });
        }
        return wrap("Calendar", "calendar", renderCalendarPage({
          events,
          year,
          month,
          activeDay,
          monthLabel: new Date(year, month, 1).toLocaleString("en-US", { month: "long", year: "numeric" }),
          monthsBar,
          miniCal: buildMiniCalModel(year, month, activeDay, events),
        }));
      }

      if (path === "/analysis" && method === "GET") {
        const allM = await db
          .prepare(
            `SELECT m.status, m.resume_id, m.missing_skills_json, m.matched_skills_json, j.platform, j.description, j.title
             FROM user_matches m JOIN jobs j ON j.id = m.job_id WHERE m.user_id = ?`
          )
          .bind(uid)
          .all();
        const rows = allM.results || [];
        const srcMap = new Map();
        const resMap = new Map();
        const skillCounts = new Map();
        const gapCounts = new Map();
        const userSkills = new Set(safeJsonArray(profile?.skills_json, []).map((s) => String(s).toLowerCase()));
        const resList = (await db.prepare("SELECT id, version_label FROM resumes WHERE user_id = ?").bind(uid).all()).results || [];
        const resLabels = new Map(resList.map((r) => [r.id, r.version_label]));

        for (const r of rows) {
          const applied = ["applied", "replied", "interview", "offer"].includes(r.status);
          const replied = ["replied", "interview", "offer"].includes(r.status);
          const src = r.platform || "other";
          if (!srcMap.has(src)) srcMap.set(src, { source: src, applied: 0, replied: 0 });
          if (applied) srcMap.get(src).applied++;
          if (replied) srcMap.get(src).replied++;

          const rl = resLabels.get(r.resume_id) || "Default";
          if (!resMap.has(rl)) resMap.set(rl, { label: rl, applied: 0, replied: 0 });
          if (applied) resMap.get(rl).applied++;
          if (replied) resMap.get(rl).replied++;

          for (const sk of extractSkillsFromText(`${r.title || ""} ${r.description || ""}`)) {
            skillCounts.set(sk, (skillCounts.get(sk) || 0) + 1);
            if (!userSkills.has(sk.toLowerCase())) gapCounts.set(sk, (gapCounts.get(sk) || 0) + 1);
          }
        }
        const finalize = (arr) => arr.map((x) => ({ ...x, rate: x.applied ? Math.round((x.replied / x.applied) * 100) : 0 }));
        const topSort = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([skill, count]) => ({ skill, count }));

        return wrap("Analysis", "analysis", renderAnalysisPage({
          funnel: { matched: stats.total, applied: stats.applied, replied: stats.replied, interview: stats.interview, offer: stats.offer },
          bySource: finalize([...srcMap.values()]),
          byResume: finalize([...resMap.values()]),
          topSkills: topSort(skillCounts),
          skillGaps: topSort(gapCounts),
        }));
      }

      if (path === "/matches" && method === "GET") {
        const minScore = Number(profile?.min_score || 70);
        const res = await db
          .prepare(
            `SELECT m.id AS match_id, m.score, m.status, m.ai_summary, m.matched_skills_json, m.missing_skills_json,
                    j.id AS job_id, j.title, j.company, j.location, j.platform, j.job_url, j.hr_email
             FROM user_matches m JOIN jobs j ON j.id = m.job_id
             WHERE m.user_id = ? ORDER BY m.score DESC, m.updated_at DESC LIMIT 60`
          )
          .bind(uid)
          .all();
        return wrap("AI Job Matches", "matches", renderMatchesPage({ matches: res.results || [], minScore }));
      }

      if (path === "/interviews" && method === "GET") {
        const evs = (await db.prepare("SELECT * FROM user_events WHERE user_id = ? AND starts_at >= ? ORDER BY starts_at ASC LIMIT 12").bind(uid, new Date(Date.now() - 86400000).toISOString()).all()).results || [];
        const top = (await db.prepare("SELECT m.score, m.missing_skills_json, j.title, j.company FROM user_matches m JOIN jobs j ON j.id = m.job_id WHERE m.user_id = ? ORDER BY m.score DESC LIMIT 8").bind(uid).all()).results || [];
        return wrap("Interview Preparation", "interviews", renderInterviewsPage({ prep: buildInterviewPrep(profile, top), upcomingEvents: evs }));
      }

      if (path === "/roadmap" && method === "GET") {
        const allM = (await db.prepare("SELECT j.title, j.description FROM user_matches m JOIN jobs j ON j.id = m.job_id WHERE m.user_id = ? LIMIT 200").bind(uid).all()).results || [];
        const userSkills = new Set(safeJsonArray(profile?.skills_json, []).map((s) => String(s).toLowerCase()));
        const sc = new Map();
        const gc = new Map();
        for (const r of allM) {
          for (const sk of extractSkillsFromText(`${r.title || ""} ${r.description || ""}`)) {
            sc.set(sk, (sc.get(sk) || 0) + 1);
            if (!userSkills.has(sk.toLowerCase())) gc.set(sk, (gc.get(sk) || 0) + 1);
          }
        }
        const topSort = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([skill, count]) => ({ skill, count }));
        const funnel = { matched: stats.total, applied: stats.applied, replied: stats.replied, interview: stats.interview, offer: stats.offer };
        return wrap("Career Roadmap", "roadmap", renderRoadmapPage({ roadmap: buildCareerRoadmap(profile, topSort(gc), topSort(sc)), funnel }));
      }

      if (path === "/copilot" && method === "GET") {
        return wrap("AI Copilot", "copilot", renderCopilotPage({ profile }));
      }

      if (path === "/profile" && method === "GET") {
        return wrap("Profile & Preferences", "profile", renderProfilePage({ profile, user: sessionUser }));
      }

      if (path === "/security" && method === "GET") {
        let audits = [];
        try {
          audits = (await db.prepare("SELECT action, object_type, created_at FROM audit_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 25").bind(uid).all()).results || [];
        } catch {}
        return wrap("Privacy & Security", "security", renderSecurityPage({ user: sessionUser, resendEnabled, audits }));
      }

      if (path === "/resume" && method === "GET") {
        const resList = (await db.prepare("SELECT * FROM resumes WHERE user_id = ? ORDER BY id DESC").bind(uid).all()).results || [];
        const targetJobs = (await db.prepare(
          `SELECT j.id AS job_id, j.title, j.company, m.score, j.description
           FROM user_matches m JOIN jobs j ON j.id = m.job_id
           WHERE m.user_id = ? ORDER BY m.score DESC LIMIT 50`
        ).bind(uid).all()).results || [];
        const activeResume = resList.find((r) => r.is_active) || resList[0] || null;
        const activeText = activeResume?.extracted_text || "";
        const resLower = activeText.toLowerCase();
        const poolAll = new Map();
        const poolCounts = new Map();
        for (const tj of targetJobs) {
          for (const sk of extractSkillsFromText(`${tj.title || ""} ${tj.description || ""}`)) {
            poolAll.set(sk, (poolAll.get(sk) || 0) + 1);
            if (!resLower.includes(sk.toLowerCase())) poolCounts.set(sk, (poolCounts.get(sk) || 0) + 1);
          }
        }
        const poolGaps = [...poolCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([skill, count]) => ({ skill, count }));
        const poolTopKws = [...poolAll.entries()].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([s]) => s);
        const ats = analyzeResumeATS(activeText, poolTopKws.length ? poolTopKws : undefined);
        const enrichedResumes = [];
        for (const r of resList) {
          const rText = String(r.extracted_text || "");
          const words = rText.trim() ? rText.trim().split(/\s+/).length : 0;
          let sc = Number(r.ats_score || 0);
          if (sc === 0 && rText.trim()) {
            const ra = r.id === activeResume?.id ? ats : analyzeResumeATS(rText, poolTopKws.length ? poolTopKws : undefined);
            sc = ra.score;
            try { await db.prepare("UPDATE resumes SET ats_score = ? WHERE id = ? AND user_id = ?").bind(sc, r.id, uid).run(); } catch {}
          }
          enrichedResumes.push({ ...r, ats_score: sc, word_count: words });
        }
        const activeEnriched = enrichedResumes.find((r) => r.id === activeResume?.id) || enrichedResumes[0] || null;
        return wrap("Resume Intelligence", "resume", renderResumePage({
          profile, user: sessionUser, resumes: enrichedResumes, activeResume: activeEnriched, ats, targetJobs, poolGaps,
        }));
      }

      if (path === "/settings" && method === "GET") {
        const conn = await db.prepare("SELECT * FROM user_connections WHERE user_id = ?").bind(uid).first();
        return wrap("Integrations", "settings", renderSettingsPage({
          user: sessionUser, conn, googleEnabled, telegramEnabled, resendEnabled,
        }));
      }

      return isApi ? jsonRes({ error: "Not found" }, 404) : htmlRes("<h1>404 — Not found</h1>", 404);
    } catch (err) {
      console.error(JSON.stringify({ level: "error", path, method, error: String(err?.message || err) }));
      return path.startsWith("/api/") ? jsonRes({ error: "Internal server error" }, 500) : htmlRes("<h1>500 — Internal Server Error</h1>", 500);
    }
  },

  // Ready for Cloudflare Cron Triggers (1-day & 1-hour interview reminders)
  async scheduled(event, env) {
    const db = env.DB;
    const now = Date.now();
    const evs = await db
      .prepare(
        `SELECT e.*, c.telegram_chat_id, u.email AS user_email
         FROM user_events e
         JOIN auth_users u ON u.id = e.user_id
         LEFT JOIN user_connections c ON c.user_id = e.user_id
         WHERE e.starts_at >= ?`
      )
      .bind(new Date(now - 3600000).toISOString())
      .all();

    for (const ev of evs.results || []) {
      const diffMs = new Date(ev.starts_at).getTime() - now;
      if (ev.remind_1h && !ev.reminded_1h_at && diffMs > 0 && diffMs <= 3600000 * 1.15) {
        const msg = `⏰ Reminder (1 hour): ${ev.title}${ev.company ? ` @ ${ev.company}` : ""}\n${ev.meeting_link || ""}`;
        if (ev.telegram_chat_id && env.TELEGRAM_BOT_TOKEN) await sendTelegramMessage(env, ev.telegram_chat_id, msg);
        if (ev.user_email && env.RESEND_API_KEY) await sendSystemEmail(env, ev.user_email, `Reminder: ${ev.title}`, msg);
        await db.prepare("UPDATE user_events SET reminded_1h_at = ? WHERE id = ?").bind(new Date().toISOString(), ev.id).run();
      } else if (ev.remind_1d && !ev.reminded_1d_at && diffMs > 3600000 * 2 && diffMs <= 86400000 * 1.05) {
        const msg = `📅 Reminder (Tomorrow): ${ev.title}${ev.company ? ` @ ${ev.company}` : ""}\n${ev.starts_at.slice(0, 16).replace("T", " ")}`;
        if (ev.telegram_chat_id && env.TELEGRAM_BOT_TOKEN) await sendTelegramMessage(env, ev.telegram_chat_id, msg);
        if (ev.user_email && env.RESEND_API_KEY) await sendSystemEmail(env, ev.user_email, `Tomorrow: ${ev.title}`, msg);
        await db.prepare("UPDATE user_events SET reminded_1d_at = ? WHERE id = ?").bind(new Date().toISOString(), ev.id).run();
      }
    }
  },
};
