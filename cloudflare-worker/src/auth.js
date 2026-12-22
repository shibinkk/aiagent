const SESSION_COOKIE = "sdet_session";
const OAUTH_STATE_COOKIE = "sdet_oauth_state";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100000;

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function toBase64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

export async function sha256Hex(str) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return toHex(digest);
}

export function randomTokenHex(byteLen = 24) {
  return toHex(crypto.getRandomValues(new Uint8Array(byteLen)));
}

export async function hashPassword(password, saltHex = null) {
  const saltBytes = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return { saltHex: toHex(saltBytes), hashHex: toHex(bits) };
}

export async function verifyPassword(password, saltHex, expectedHashHex) {
  if (!password || !saltHex || !expectedHashHex) return false;
  const { hashHex } = await hashPassword(password, saltHex);
  return timingSafeEqual(hashHex, expectedHashHex);
}

export function parseCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

export function buildSessionCookie(token, maxAge = SESSION_TTL_SEC) {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function buildClearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export function buildOAuthStateCookie(state) {
  return `${OAUTH_STATE_COOKIE}=${encodeURIComponent(state)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`;
}

export function readOAuthStateCookie(request) {
  return parseCookie(request, OAUTH_STATE_COOKIE);
}

export function buildClearOAuthStateCookie() {
  return `${OAUTH_STATE_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function createSession(db, userId) {
  const rawToken = randomTokenHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_TTL_SEC;

  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now).run();
  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, expiresAt, new Date().toISOString())
    .run();
  return rawToken;
}

export async function getSessionUser(request, db) {
  const rawToken = parseCookie(request, SESSION_COOKIE);
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = await sha256Hex(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const row = await db
    .prepare(
      `SELECT u.id, u.username, u.email, u.display_name, u.role_label, u.email_verified, u.is_admin, u.google_id
       FROM sessions s
       JOIN auth_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .bind(tokenHash, now)
    .first();
  return row || null;
}

export async function deleteSession(request, db) {
  const rawToken = parseCookie(request, SESSION_COOKIE);
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

export async function createAuthToken(db, userId, purpose, ttlSec = 3600) {
  const raw = randomTokenHex(24);
  const tokenHash = await sha256Hex(raw);
  const now = Math.floor(Date.now() / 1000);
  await db.prepare("DELETE FROM auth_tokens WHERE expires_at < ?").bind(now).run();
  await db
    .prepare("INSERT INTO auth_tokens (token_hash, user_id, purpose, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(tokenHash, userId, purpose, now + ttlSec, new Date().toISOString())
    .run();
  return raw;
}

export async function consumeAuthToken(db, rawToken, purpose) {
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = await sha256Hex(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const row = await db
    .prepare("SELECT token_hash, user_id FROM auth_tokens WHERE token_hash = ? AND purpose = ? AND used_at IS NULL AND expires_at > ?")
    .bind(tokenHash, purpose, now)
    .first();
  if (!row) return null;
  await db.prepare("UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?").bind(new Date().toISOString(), tokenHash).run();
  return row.user_id;
}

async function deriveAesKey(secret) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function encryptSecret(plaintext, secret) {
  if (!plaintext || !secret) return "";
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  const merged = new Uint8Array(iv.length + ct.byteLength);
  merged.set(iv, 0);
  merged.set(new Uint8Array(ct), iv.length);
  return toBase64(merged);
}

export async function decryptSecret(cipherB64, secret) {
  if (!cipherB64 || !secret) return "";
  const merged = fromBase64(cipherB64);
  if (merged.length < 13) return "";
  const iv = merged.slice(0, 12);
  const ct = merged.slice(12);
  const key = await deriveAesKey(secret);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(pt);
}

export function isBearerAuthorized(request, env) {
  const configured = env.INGEST_API_KEY;
  if (!configured || typeof configured !== "string" || configured.length < 16) return false;
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  return timingSafeEqual(auth.slice(7).trim(), configured);
}

export function verifySameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
