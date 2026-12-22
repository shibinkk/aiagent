"""
tests/test_security_and_scoring.py
Automated P0 security & correctness regression checks matching the Change Plan.
"""

import io
import os
import subprocess
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


class TestScorerCorrectness(unittest.TestCase):
    def test_empty_resume_returns_unscored(self):
        from ai_engine.scorer import score_job
        res = score_job(None, "", {"title": "SDET", "company": "Acme", "description": "Python Playwright"})
        self.assertEqual(res["status"], "unscored")
        self.assertIsNone(res["score"])
        self.assertEqual(res["confidence"], "none")

    def test_resume_aware_scoring_returns_evidence(self):
        from ai_engine.scorer import score_job
        resume = "3 years SDET. Skills: Python, Playwright, SQL, API Testing, Git."
        job = {"title": "SDET Engineer", "company": "Acme", "location": "Remote", "description": "Need Python, Playwright, Cypress, SQL."}
        res = score_job(None, resume, job, preferred_locations=["Kochi", "Remote"])
        self.assertEqual(res["status"], "scored")
        self.assertIsInstance(res["score"], int)
        self.assertIn("Python", res["matched_requirements"])
        self.assertIn("Cypress", res["missing_requirements"])
        self.assertTrue(res["model_version"].startswith("heuristic/"))


class TestDashboardSecurity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.environ["SKIP_DB_INIT_ON_IMPORT"] = "1"
        os.environ["APP_ENV"] = "development"
        os.environ["ENABLE_EMBEDDED_SCHEDULER"] = "0"
        os.environ["DASHBOARD_AUTH_USER"] = "admin"
        os.environ["DASHBOARD_AUTH_PASS"] = "TestPass!123"
        from dashboard import app as mod
        cls.mod = mod
        cls.app = mod.app
        cls.app.config["TESTING"] = True

    def test_import_does_not_start_scheduler(self):
        self.assertFalse(self.mod._scheduler_started)

    def test_production_rejects_missing_secret(self):
        env = dict(os.environ)
        env["APP_ENV"] = "production"
        env.pop("SECRET_KEY", None)
        env.pop("FLASK_SECRET_KEY", None)
        env["SKIP_DB_INIT_ON_IMPORT"] = "1"
        proc = subprocess.run(
            [sys.executable, "-c", "import dashboard.app"],
            env=env,
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("SECRET_KEY", proc.stderr)

    def test_unauthenticated_blocked(self):
        client = self.app.test_client()
        self.assertEqual(client.get("/").status_code, 302)
        self.assertEqual(client.get("/api/stats").status_code, 401)
        self.assertEqual(client.get("/health").status_code, 200)

    def test_post_only_approval_and_csrf(self):
        client = self.app.test_client()
        # Login
        r = client.post("/login", data={"username": "admin", "password": "TestPass!123"})
        self.assertEqual(r.status_code, 302)

        # GET /approve/1 and /reject/1 must return 405
        self.assertEqual(client.get("/approve/1").status_code, 405)
        self.assertEqual(client.get("/reject/1").status_code, 405)
        self.assertEqual(client.get("/api/scrape_now").status_code, 405)

        # POST without CSRF token must return 403
        self.assertEqual(client.post("/api/locations", json={"location": "Pune"}).status_code, 403)

    def test_upload_rejects_bad_extension_and_spoofed_pdf(self):
        client = self.app.test_client()
        client.post("/login", data={"username": "admin", "password": "TestPass!123"})
        with client.session_transaction() as sess:
            csrf = sess["csrf_token"]

        bad_ext = client.post(
            "/api/resume/upload",
            data={"resume_file": (io.BytesIO(b"hello"), "evil.exe")},
            content_type="multipart/form-data",
            headers={"X-CSRF-Token": csrf},
        )
        self.assertEqual(bad_ext.status_code, 400)

        spoof_pdf = client.post(
            "/api/resume/upload",
            data={"resume_file": (io.BytesIO(b"NOT_A_REAL_PDF"), "fake.pdf")},
            content_type="multipart/form-data",
            headers={"X-CSRF-Token": csrf},
        )
        self.assertEqual(spoof_pdf.status_code, 400)


if __name__ == "__main__":
    unittest.main()
