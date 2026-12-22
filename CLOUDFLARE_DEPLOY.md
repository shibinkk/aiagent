# Cloudflare Deployment — SDET Job Suite

The dashboard is deployed **live** on the Cloudflare Free plan using **Workers + D1** with login protection enabled.

- **Live URL:** https://shibin-job-agent.shibinkk17.workers.dev
- **Worker name:** `shibin-job-agent`
- **D1 database:** `shibin-job-agent-db` (`05d447e4-8e92-4ab8-ab31-8f571b1975f5`)
- **Config:** [wrangler.jsonc](wrangler.jsonc) → [cloudflare-worker/src/worker.js](cloudflare-worker/src/worker.js)

## First-Time Login Setup
1. Open https://shibin-job-agent.shibinkk17.workers.dev/setup
2. Enter your one-time **Setup Code** (`BOOTSTRAP_CODE` Worker secret), choose your username and password (8+ characters), and submit.
3. Once your account is created, `/setup` is permanently locked and every page/API route requires login.

## Security
- Passwords are hashed with **PBKDF2-SHA256** (100,000 iterations, random salt) via Web Crypto.
- Sessions are random 256-bit tokens stored as SHA-256 hashes in D1 with `HttpOnly; Secure; SameSite=Lax` cookies (7-day expiry).
- State-changing requests verify same-origin `Origin` headers.
- Every response sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store, private` on private routes.
- After you finish `/setup`, you can optionally remove `BOOTSTRAP_CODE` from the Worker secrets in the Cloudflare Dashboard.

## Redeploying Changes Locally
```bash
npx wrangler login
npx wrangler deploy
```

## Optional: Pushing Jobs from Your Local Python Agent
Your local `main.py` / `scraper/` can push newly scraped jobs to D1 by sending:
```
POST https://shibin-job-agent.shibinkk17.workers.dev/api/jobs/sync
Authorization: Bearer <INGEST_API_KEY>
Content-Type: application/json

{ "jobs": [ { "title": "...", "company": "...", "location": "...", "platform": "linkedin", "job_url": "...", "ai_score": 85 } ] }
```
*(Set or rotate `INGEST_API_KEY` anytime with `npx wrangler secret put INGEST_API_KEY` or in the Cloudflare Dashboard → Workers → `shibin-job-agent` → Settings → Variables & Secrets.)*
