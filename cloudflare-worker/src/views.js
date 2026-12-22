export function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sjson(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function safeUrl(url) {
  if (!url) return "";
  try {
    const p = new URL(url);
    return p.protocol === "https:" || p.protocol === "http:" ? p.href : "";
  } catch {
    return "";
  }
}

function safeJsonArr(val) {
  if (Array.isArray(val)) return val;
  if (typeof val !== "string" || !val.trim()) return [];
  try {
    const p = JSON.parse(val);
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

function initials(name) {
  const parts = String(name || "U").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function colorIdx(name) {
  const s = String(name || "A");
  return `c${(s.charCodeAt(0) || 65) % 5}`;
}

function statusPill(status) {
  const map = {
    found: ["gray", "Matched"],
    scored: ["lav", "Scored"],
    pending_approval: ["peach", "In Review"],
    applied: ["mint", "Applied"],
    replied: ["sky", "Replied"],
    interview: ["lav", "Interview"],
    offer: ["mint", "Offer"],
    rejected: ["coral", "Rejected"],
  };
  const [cls, label] = map[status] || ["gray", status || "Matched"];
  return `<span class="pill ${cls}">${esc(label)}</span>`;
}

function statusOpts(cur) {
  return [
    ["found", "Matched"],
    ["scored", "Scored"],
    ["pending_approval", "In Review"],
    ["applied", "Applied"],
    ["replied", "Replied"],
    ["interview", "Interview"],
    ["offer", "Offer"],
    ["rejected", "Rejected"],
  ]
    .map(([v, l]) => `<option value="${v}"${cur === v ? " selected" : ""}>${l}</option>`)
    .join("");
}

function renderMiniCalendar({ year, month, activeDay, eventDays, title, countText }) {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const startDow = (first.getDay() + 6) % 7; // Mon = 0
  const cells = [];

  for (let i = startDow - 1; i >= 0; i--) {
    cells.push(`<span class="mini-day muted">${prevDays - i}</span>`);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isAct = d === activeDay;
    const hasEv = eventDays.has(d);
    const qm = `${year}-${String(month + 1).padStart(2, "0")}`;
    cells.push(`<a class="mini-day${isAct ? " active" : ""}" href="/calendar?month=${qm}&day=${d}">${d}${hasEv ? `<span class="mini-dot"></span>` : ""}</a>`);
  }
  const rem = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= rem; i++) cells.push(`<span class="mini-day muted">${i}</span>`);

  return `<div class="mini-cal">
    <div class="mini-cal-head">
      <a class="circle-btn" style="width:26px;height:26px;" href="/calendar?month=${prevMonthKey(year, month)}" aria-label="Previous month">‹</a>
      <span>${esc(title)}</span>
      <a class="circle-btn" style="width:26px;height:26px;" href="/calendar?month=${nextMonthKey(year, month)}" aria-label="Next month">›</a>
    </div>
    <div class="mini-grid">
      <span class="mini-dow">Mo</span><span class="mini-dow">Tu</span><span class="mini-dow">We</span><span class="mini-dow">Th</span><span class="mini-dow">Fr</span><span class="mini-dow">Sa</span><span class="mini-dow">Su</span>
      ${cells.join("")}
    </div>
    <div class="mini-meta"><span class="dot lav"></span>${esc(countText)}</div>
  </div>`;
}

function prevMonthKey(y, m) {
  const d = new Date(y, m - 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function nextMonthKey(y, m) {
  const d = new Date(y, m + 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const HEAD_TAGS = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css?v=14">
<script>try{if(localStorage.getItem("cf-theme")==="dark"){document.documentElement.setAttribute("data-theme","dark");}if(window.innerWidth>860&&localStorage.getItem("cf-side-collapsed")==="1"){document.documentElement.classList.add("side-collapsed","no-side-anim");}}catch(e){}</script>`;

const GSAP_CDN = `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>`;

const COMMON_JS = `
  function toast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2700);
  }
  function escJs(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.getAttribute("data-theme") === "dark";
    if (isDark) html.removeAttribute("data-theme");
    else html.setAttribute("data-theme", "dark");
    try { localStorage.setItem("cf-theme", isDark ? "light" : "dark"); } catch (e) {}
    document.querySelectorAll(".theme-toggle").forEach((b) => {
      b.setAttribute("aria-label", isDark ? "Switch to dark mode" : "Switch to light mode");
      b.setAttribute("title", isDark ? "Dark mode" : "Light mode");
    });
  }
  function toggleSidebar() {
    if (window.innerWidth <= 860) {
      const sb = document.getElementById("sidebar");
      const bd = document.getElementById("side-backdrop");
      const open = sb?.classList.toggle("open");
      if (bd) bd.classList.toggle("open", Boolean(open));
    } else {
      document.documentElement.classList.remove("no-side-anim");
      const collapsed = document.documentElement.classList.toggle("side-collapsed");
      try { localStorage.setItem("cf-side-collapsed", collapsed ? "1" : "0"); } catch (e) {}
    }
  }
  function startNavProgress() {
    const p = document.getElementById("nav-progress");
    const b = document.getElementById("nav-progress-bar");
    const mp = document.getElementById("main-pane");
    if (p && b) {
      p.classList.add("active");
      b.style.width = "35%";
      setTimeout(() => { b.style.width = "72%"; }, 110);
      setTimeout(() => { b.style.width = "90%"; }, 360);
    }
    if (mp) mp.classList.add("is-loading");
  }
  function finishNavProgress() {
    const p = document.getElementById("nav-progress");
    const b = document.getElementById("nav-progress-bar");
    const mp = document.getElementById("main-pane");
    if (mp) mp.classList.remove("is-loading");
    if (p && b) {
      b.style.width = "100%";
      setTimeout(() => { p.classList.remove("active"); b.style.width = "0%"; }, 180);
    }
  }
  function openModal(innerHtml) {
    const m = document.getElementById("modal");
    const b = document.getElementById("modal-body");
    if (!m || !b) return;
    b.innerHTML = innerHtml;
    m.classList.add("open");
    const box = m.querySelector(".modal-box");
    if (window.gsap && box) gsap.fromTo(box, { y: 12, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.24, ease: "power3.out" });
  }
  function closeModal() {
    const m = document.getElementById("modal");
    if (m) m.classList.remove("open");
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  window.addEventListener("pageshow", finishNavProgress);
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/") || href.startsWith("//") || a.target === "_blank" || href.includes("/ics") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (href === location.pathname + location.search) return;
    startNavProgress();
  });
  document.addEventListener("DOMContentLoaded", () => {
    finishNavProgress();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.remove("no-side-anim");
    }));
  });
`;

const BRAND_MARK = `<div class="brand-hex"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="7" width="3" height="10" rx="1.5"/><rect x="10.5" y="5" width="3" height="14" rx="1.5"/><rect x="16" y="9" width="3" height="6" rx="1.5"/></svg></div>`;

export function renderAuthPage({ mode = "login", error = "", notice = "", googleEnabled = false, token = "" }) {
  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";
  const heading = isSignup
    ? "Create your account"
    : isForgot
      ? "Reset password"
      : isReset
        ? "New password"
        : "Welcome back";
  const lead = isSignup
    ? "Get started with CareerFlow."
    : isForgot
      ? "Enter your email to reset your password."
      : isReset
        ? "Choose a password with at least 8 characters."
        : "Sign in to continue.";

  const mailIco = '<svg class="lead-ico" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  const userIco = '<svg class="lead-ico" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>';
  const lockIco = '<svg class="lead-ico" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>';
  const eyeBtn = '<button class="pw-eye" type="button" onclick="togglePw(this)" aria-label="Show password"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></button>';
  const gIcon = '<svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c.9-2.9 3.6-4.9 6.8-4.9z"/></svg>';

  const clipartSvg = `<svg class="auth-art-svg" viewBox="0 0 360 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="180" cy="142" rx="142" ry="96" fill="#EEF0F7"/>
    <ellipse cx="110" cy="184" rx="70" ry="38" fill="#E6F6F0"/>
    <ellipse cx="255" cy="118" rx="58" ry="42" fill="#EDEAFD"/>
    <g class="art-float">
      <rect x="206" y="42" width="56" height="36" rx="11" fill="#2EB585"/>
      <polygon points="218,78 228,78 214,88" fill="#2EB585"/>
      <circle cx="222" cy="60" r="3.4" fill="#FFFFFF"/>
      <circle cx="234" cy="60" r="3.4" fill="#FFFFFF"/>
      <circle cx="246" cy="60" r="3.4" fill="#FFFFFF"/>
    </g>
    <g class="art-float-slow">
      <rect x="74" y="64" width="44" height="34" rx="9" fill="#FFFFFF" stroke="#E2E5EE" stroke-width="1.5"/>
      <rect x="82" y="74" width="18" height="4" rx="2" fill="#7D6AE8"/>
      <rect x="82" y="83" width="28" height="4" rx="2" fill="#DCEEFF"/>
    </g>
    <line x1="286" y1="104" x2="286" y2="238" stroke="#1E2330" stroke-width="4" stroke-linecap="round"/>
    <path d="M266 104 H306 L298 76 H274 Z" fill="#FFFFFF" stroke="#E2E5EE" stroke-width="1.5"/>
    <rect x="272" y="234" width="28" height="5" rx="2.5" fill="#1E2330"/>
    <path d="M126 168 L138 238" stroke="#1E2330" stroke-width="5" stroke-linecap="round"/>
    <path d="M164 168 L152 238" stroke="#1E2330" stroke-width="5" stroke-linecap="round"/>
    <rect x="116" y="138" width="48" height="34" rx="10" fill="#F29E8E"/>
    <path d="M150 112 C150 96 184 96 186 112 L192 162 H144 Z" fill="#2EB585"/>
    <path d="M166 112 L171 142 L166 150 L161 142 Z" fill="#111318"/>
    <circle cx="166" cy="88" r="19" fill="#F4C5A6"/>
    <path d="M147 86 C148 67 178 63 185 81 C182 77 166 75 153 84 Z" fill="#3D2B24"/>
    <circle cx="160" cy="89" r="2" fill="#1E2330"/>
    <circle cx="172" cy="89" r="2" fill="#1E2330"/>
    <path d="M162 96 Q166 100 170 96" stroke="#1E2330" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M154 162 L182 166 L192 216" stroke="#111318" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M168 164 L204 164 L182 222" stroke="#1E2330" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="195" cy="222" rx="9" ry="5" fill="#2EB585"/>
    <ellipse cx="180" cy="228" rx="9" ry="5" fill="#6E5CE6"/>
    <rect x="64" y="156" width="234" height="9" rx="4.5" fill="#E3B68D"/>
    <path d="M84 165 L74 238" stroke="#1E2330" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M268 165 L278 238" stroke="#1E2330" stroke-width="5.5" stroke-linecap="round"/>
    <rect x="192" y="122" width="52" height="34" rx="4" fill="#1E2330"/>
    <rect x="196" y="126" width="44" height="26" rx="2" fill="#343A4D"/>
    <rect x="180" y="153" width="66" height="4" rx="2" fill="#111318"/>
    <rect x="92" y="144" width="38" height="12" rx="3" fill="#FFFFFF" stroke="#DCE0E8" stroke-width="1.5"/>
    <rect x="98" y="137" width="32" height="7" rx="2" fill="#7D6AE8"/>
    <path d="M254 156 L258 138 H274 L278 156 Z" fill="#1E2330"/>
    <path d="M266 138 C258 124 252 118 258 112 C264 114 268 126 266 138 Z" fill="#2EB585"/>
    <path d="M266 138 C274 124 282 118 276 112 C270 114 266 126 266 138 Z" fill="#5ED1A7"/>
    <line x1="40" y1="238" x2="322" y2="238" stroke="#111318" stroke-width="3" stroke-linecap="round"/>
    <line x1="330" y1="238" x2="342" y2="238" stroke="#111318" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

  const segTabs = (!isForgot && !isReset)
    ? `<div class="auth-seg" id="auth-seg" data-mode="${isSignup ? "signup" : "login"}"><span class="auth-seg-thumb" aria-hidden="true"></span><a href="/login" data-tab="login" class="${!isSignup ? "active" : ""}" onclick="return switchAuthMode('login', event)">Sign in</a><a href="/signup" data-tab="signup" class="${isSignup ? "active" : ""}" onclick="return switchAuthMode('signup', event)">Create account</a></div>`
    : "";

  const googleBtn = (!isForgot && !isReset)
    ? (googleEnabled
      ? `<a class="oauth-btn" href="/api/auth/google">${gIcon}Continue with Google</a><div class="auth-divider">or</div>`
      : `<button type="button" class="oauth-btn" onclick="showAuthToast('Google sign-in is not enabled yet')">${gIcon}Continue with Google</button><div class="auth-divider">or</div>`)
    : "";

  const loginFormHtml = `<form method="POST" action="/api/auth/login" style="display:flex;flex-direction:column;gap:13px;" onsubmit="this.querySelector('button[type=submit]').textContent='Signing in…'">
      <div class="field"><label class="label">Email or username</label><div class="input-ico-wrap">${mailIco}<input class="input" name="identifier" required autocomplete="username" placeholder="you@example.com"></div></div>
      <div class="field">
        <div style="display:flex;justify-content:space-between;align-items:center;"><label class="label">Password</label><a href="/forgot" style="font-size:11.5px;font-weight:600;color:var(--lav-ink);text-decoration:none;">Forgot password?</a></div>
        <div class="input-ico-wrap">${lockIco}<input class="input" type="password" name="password" required autocomplete="current-password" placeholder="Enter your password">${eyeBtn}</div>
      </div>
      <button type="submit" class="auth-submit">Sign in</button>
    </form>`;

  const signupFormHtml = `<form method="POST" action="/api/auth/signup" style="display:flex;flex-direction:column;gap:12px;" onsubmit="this.querySelector('button[type=submit]').textContent='Creating…'">
      <div class="field"><label class="label">Full name</label><div class="input-ico-wrap">${userIco}<input class="input" name="name" required autocomplete="name" placeholder="Your name"></div></div>
      <div class="field"><label class="label">Email</label><div class="input-ico-wrap">${mailIco}<input class="input" type="email" name="email" required autocomplete="email" placeholder="you@example.com"></div></div>
      <div class="field"><label class="label">Password</label><div class="input-ico-wrap">${lockIco}<input class="input" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="Minimum 8 characters">${eyeBtn}</div></div>
      <button type="submit" class="auth-submit">Create account</button>
    </form>`;

  let formInner = "";
  if (isForgot) {
    formInner = `<form method="POST" action="/api/auth/forgot" style="display:flex;flex-direction:column;gap:13px;">
      <div class="field"><label class="label">Email</label><div class="input-ico-wrap">${mailIco}<input class="input" type="email" name="email" required placeholder="you@example.com"></div></div>
      <button type="submit" class="auth-submit">Send reset link</button>
    </form>
    <div class="auth-links"><a href="/login">← Back to sign in</a></div>`;
  } else if (isReset) {
    formInner = `<form method="POST" action="/api/auth/reset" style="display:flex;flex-direction:column;gap:13px;">
      <input type="hidden" name="token" value="${esc(token)}">
      <div class="field"><label class="label">New password</label><div class="input-ico-wrap">${lockIco}<input class="input" type="password" name="password" minlength="8" required placeholder="Minimum 8 characters">${eyeBtn}</div></div>
      <button type="submit" class="auth-submit">Update password</button>
    </form>
    <div class="auth-links"><a href="/login">← Back to sign in</a></div>`;
  } else {
    formInner = `<div class="auth-panels">
      <div class="auth-panels-track" id="auth-panels-track" data-active="${isSignup ? "signup" : "login"}">
        <div class="auth-panel${isSignup ? " is-inactive" : ""}" id="auth-panel-login"${isSignup ? ' inert aria-hidden="true"' : ""}>${loginFormHtml}</div>
        <div class="auth-panel${!isSignup ? " is-inactive" : ""}" id="auth-panel-signup"${!isSignup ? ' inert aria-hidden="true"' : ""}>${signupFormHtml}</div>
      </div>
    </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>${HEAD_TAGS}<title>${esc(heading)} — CareerFlow</title></head>
<body>
  <div class="auth-wrap">
    <button class="circle-btn theme-toggle auth-theme-btn" type="button" onclick="toggleAuthTheme()" aria-label="Toggle dark mode" title="Toggle theme"><svg class="ico-moon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg><svg class="ico-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></button>
    <div class="auth-frame">
      <aside class="auth-side">
        <a href="/login" class="brand-link">${BRAND_MARK}<span class="brand-name">CareerFlow</span></a>
        <div class="auth-art-wrap">
          ${clipartSvg}
          <p class="auth-tagline">Find and track your next role, effortlessly.</p>
        </div>
        <div></div>
      </aside>

      <main class="auth-form-pane">
        ${segTabs}
        <div class="auth-form-inner">
          <div class="auth-head-copy" id="auth-head-copy">
            <h1 id="auth-heading">${esc(heading)}</h1>
            <p class="lead" id="auth-lead">${esc(lead)}</p>
          </div>
          ${error ? `<div class="alert err" id="auth-alert">${esc(error)}</div>` : ""}
          ${notice ? `<div class="alert ok" id="auth-notice">${esc(notice)}</div>` : ""}
          ${googleBtn}
          ${formInner}
        </div>
        <div class="auth-foot-note"><a href="/privacy">Privacy Policy</a></div>
      </main>
    </div>
  </div>
  <div class="auth-note-toast" id="auth-toast"></div>
  <script>
    function togglePw(btn){const inp=btn.parentElement.querySelector('input');if(!inp)return;const show=inp.type==='password';inp.type=show?'text':'password';btn.setAttribute('aria-label',show?'Hide password':'Show password');btn.style.color=show?'var(--ink)':'';}
    function toggleAuthTheme(){const h=document.documentElement;const d=h.getAttribute('data-theme')==='dark';if(d)h.removeAttribute('data-theme');else h.setAttribute('data-theme','dark');try{localStorage.setItem('cf-theme',d?'light':'dark');}catch(e){}}
    function showAuthToast(msg){const t=document.getElementById('auth-toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(showAuthToast._t);showAuthToast._t=setTimeout(()=>t.classList.remove('show'),2400);}
    function switchAuthMode(target, ev){
      if(ev&&(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||ev.button!==0))return true;
      const seg=document.getElementById('auth-seg');
      const track=document.getElementById('auth-panels-track');
      if(!seg||!track)return true;
      if(ev)ev.preventDefault();
      if(seg.dataset.mode===target)return false;
      const isSu=target==='signup';
      seg.dataset.mode=target;
      seg.querySelectorAll('a[data-tab]').forEach(a=>a.classList.toggle('active',a.dataset.tab===target));
      track.dataset.active=target;
      const pLogin=document.getElementById('auth-panel-login');
      const pSignup=document.getElementById('auth-panel-signup');
      if(pLogin&&pSignup){
        pLogin.classList.toggle('is-inactive',isSu);
        pSignup.classList.toggle('is-inactive',!isSu);
        if(isSu){pLogin.setAttribute('inert','');pLogin.setAttribute('aria-hidden','true');pSignup.removeAttribute('inert');pSignup.removeAttribute('aria-hidden');}
        else{pSignup.setAttribute('inert','');pSignup.setAttribute('aria-hidden','true');pLogin.removeAttribute('inert');pLogin.removeAttribute('aria-hidden');}
      }
      const alertEl=document.getElementById('auth-alert');
      if(alertEl)alertEl.style.display='none';
      const hc=document.getElementById('auth-head-copy');
      const h1=document.getElementById('auth-heading');
      const lead=document.getElementById('auth-lead');
      if(hc&&h1&&lead){
        hc.classList.add('is-swapping');
        clearTimeout(switchAuthMode._t);
        switchAuthMode._t=setTimeout(()=>{
          h1.textContent=isSu?'Create your account':'Welcome back';
          lead.textContent=isSu?'Get started with CareerFlow.':'Sign in to continue.';
          hc.classList.remove('is-swapping');
        },110);
      }
      document.title=(isSu?'Create your account':'Welcome back')+' — CareerFlow';
      try{history.replaceState(null,'',isSu?'/signup':'/login');}catch(e){}
      return false;
    }
  </script>
</body>
</html>`;
}

export function renderPrivacyPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>${HEAD_TAGS}<title>Privacy Policy — CareerFlow</title></head>
<body>
  <div class="auth-wrap">
    <main class="card" style="max-width:740px;width:100%;padding:32px;border-radius:22px;">
      <a href="/login" class="brand-link">${BRAND_MARK}<span class="brand-name">CareerFlow</span></a>
      <h1 style="font-size:24px;font-weight:700;">Privacy Policy</h1>
      <p style="color:var(--muted);font-size:13px;">Effective December 2026 · Aligned with India's Digital Personal Data Protection (DPDP) Act principles.</p>
      <div class="card-sub" style="line-height:1.7;color:var(--ink-2);font-size:13px;display:flex;flex-direction:column;gap:10px;">
        <p><strong>1. Data we store:</strong> Your email/username, hashed password, optional Google identity ID, profile preferences, resume text and extracted metadata, per-user job matches, drafted/sent email logs, calendar events, and optional Telegram chat link.</p>
        <p><strong>2. Data isolation:</strong> Every user record carries a <code>user_id</code> and every server query checks the authenticated session before reading or updating data.</p>
        <p><strong>3. Google Sign-In &amp; Gmail:</strong> Sign-In requests only identity scopes (<code>openid email profile</code>). Sending HR emails via Gmail (<code>gmail.send</code>) is requested separately only when you choose to connect Gmail. Refresh tokens are encrypted at rest with AES-GCM-256.</p>
        <p><strong>4. Deletion &amp; Control:</strong> You can delete your account and all associated data permanently at any time from <strong>Settings → Delete Account</strong>.</p>
      </div>
      <div><a href="/login" class="btn btn-dark btn-sm">← Back</a></div>
    </main>
  </div>
</body>
</html>`;
}

export function renderLayout({ title, active, user, profile, pendingCount = 0, emailCount = 0, content, scripts = "" }) {
  const displayName = profile?.display_name || user?.display_name || user?.username || "Account";
  const roleLabel = profile?.current_role || user?.role_label || "Job Seeker";

  return `<!DOCTYPE html>
<html lang="en">
<head>${HEAD_TAGS}${GSAP_CDN}<title>${esc(title)} — CareerFlow</title></head>
<body>
  <div class="nav-progress" id="nav-progress"><div class="nav-progress-bar" id="nav-progress-bar"></div></div>
  <div class="side-backdrop" id="side-backdrop" onclick="toggleSidebar()"></div>
  <div class="app-outer">
    <div class="app-frame" id="app-frame">
      <aside class="sidebar" id="sidebar">
        <div class="side-top">
          <a href="/" class="brand-link">${BRAND_MARK}<span class="brand-name">CareerFlow</span></a>
          <button class="side-collapse" type="button" onclick="toggleSidebar()" title="Toggle sidebar" aria-label="Toggle sidebar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="3"/><line x1="9" y1="4" x2="9" y2="20"/></svg>
          </button>
        </div>

        <div class="side-scroll">
        <nav class="side-group">
          <div class="side-heading">Main menu</div>
          <a href="/" class="side-link ${active === "overview" ? "active" : ""}" title="Overview">
            <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>
            <span class="side-link-text">Overview</span> <span class="side-kbd">⌘1</span>
          </a>
          <a href="/jobs" class="side-link ${active === "jobs" ? "active" : ""}" title="Jobs & Pool">
            <svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            <span class="side-link-text">Jobs &amp; Pool</span>
          </a>
          <a href="/approvals" class="side-link ${active === "approvals" ? "active" : ""}" title="Pipeline">
            <svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
            <span class="side-link-text">Pipeline</span> ${pendingCount > 0 ? `<span class="side-badge">${pendingCount}</span>` : ""}
          </a>
          <a href="/emails" class="side-link ${active === "emails" ? "active" : ""}" title="HR Emails">
            <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
            <span class="side-link-text">HR Emails</span> ${emailCount > 0 ? `<span class="side-badge">${emailCount}</span>` : ""}
          </a>
          <a href="/calendar" class="side-link ${active === "calendar" ? "active" : ""}" title="Calendar">
            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span class="side-link-text">Calendar</span>
          </a>
          <a href="/analysis" class="side-link ${active === "analysis" ? "active" : ""}" title="Analysis">
            <svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
            <span class="side-link-text">Analysis</span>
          </a>
        </nav>

        <nav class="side-group">
          <div class="side-heading">Profile</div>
          <a href="/resume" class="side-link ${active === "resume" ? "active" : ""}" title="Profile & Resume">
            <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
            <span class="side-link-text">Profile &amp; Resume</span>
          </a>
        </nav>
        </div>

        <div class="side-footer">
          <a href="/settings" class="side-link ${active === "settings" ? "active" : ""}" title="Settings & Alerts">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.77 1 1.4 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
            <span class="side-link-text">Settings &amp; Alerts</span>
          </a>
          <div class="side-heading" style="padding:4px 6px 2px;">Account</div>
          <a href="/resume" class="acct-card" title="${esc(displayName)}">
            <div class="acct-avatar">${esc(initials(displayName))}</div>
            <div class="acct-meta">
              <div class="acct-name">${esc(displayName)}</div>
              <div class="acct-role">${esc(roleLabel)}</div>
            </div>
          </a>
          <form method="POST" action="/api/auth/logout">
            <button type="submit" class="side-link" title="Sign out">
              <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              <span class="side-link-text">Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <div class="main-pane" id="main-pane">
        <header class="topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="circle-btn mobile-toggle" type="button" onclick="toggleSidebar()" aria-label="Menu">
              <svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
            </button>
            <div class="crumb"><span>Workspace</span><span>›</span><strong>${esc(title)}</strong></div>
          </div>
          <div class="top-icons">
            <button class="circle-btn theme-toggle" type="button" onclick="toggleTheme()" aria-label="Toggle dark mode" title="Toggle theme">
              <svg class="ico-moon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
              <svg class="ico-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
            </button>
            <a class="circle-btn" href="/calendar" title="Upcoming reminders">
              <svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
            </a>
            <a class="circle-btn" href="/emails" title="HR Emails">
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
            </a>
            <a class="circle-btn" href="/jobs" title="Search jobs">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            </a>
          </div>
        </header>

        <div class="skel-overlay" aria-hidden="true">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div style="display:flex;flex-direction:column;gap:8px;flex:1;">
              <div class="skel" style="height:26px;width:220px;"></div>
              <div class="skel" style="height:14px;width:360px;max-width:85%;"></div>
            </div>
            <div class="skel" style="height:36px;width:130px;border-radius:999px;"></div>
          </div>
          <div class="skel-row-3">
            <div class="skel" style="height:118px;border-radius:18px;"></div>
            <div class="skel" style="height:118px;border-radius:18px;"></div>
            <div class="skel" style="height:118px;border-radius:18px;"></div>
          </div>
          <div class="skel-row-4">
            <div class="skel" style="height:64px;border-radius:14px;"></div>
            <div class="skel" style="height:64px;border-radius:14px;"></div>
            <div class="skel" style="height:64px;border-radius:14px;"></div>
            <div class="skel" style="height:64px;border-radius:14px;"></div>
          </div>
          <div class="skel" style="height:260px;border-radius:18px;"></div>
        </div>

        <main class="page-body">${content}</main>
      </div>
    </div>
  </div>

  <div class="modal-backdrop" id="modal" onclick="closeModal()">
    <div class="modal-box" onclick="event.stopPropagation()">
      <button class="modal-x" type="button" onclick="closeModal()" aria-label="Close">✕</button>
      <div id="modal-body"></div>
    </div>
  </div>
  <div class="toast" id="toast"></div>
  <script>${COMMON_JS}</script>
  ${scripts}
</body>
</html>`;
}

export function renderOverviewPage({ profile, stats, recentMatches, upcomingEvents, hrCount }) {
  const name = profile?.display_name || "there";
  const firstName = name.split(/\s+/)[0];
  const needsOnboarding = !profile?.onboarding_done && stats.total === 0;
  const total = stats.total || 0;
  const avg = Math.round(stats.avg_score || 0);

  const onboardBanner = needsOnboarding
    ? `<div class="alert info" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <span><strong>Welcome!</strong> Upload your resume or add your target roles so we can score the shared job pool for your profile.</span>
        <a href="/resume" class="btn btn-dark btn-sm">Setup Profile →</a>
      </div>`
    : "";

  const recentRows = recentMatches.length
    ? recentMatches
      .map((m) => {
        const url = safeUrl(m.job_url);
        return `<tr>
            <td>
              <div class="co-cell">
                <div class="init-circle ${colorIdx(m.company)}">${esc(initials(m.company))}</div>
                <div>
                  ${url ? `<a class="co-title" href="${esc(url)}" target="_blank" rel="noopener">${esc(m.title)}</a>` : `<span class="co-title">${esc(m.title)}</span>`}
                  <div class="co-sub">${esc(m.company)} · ${esc(m.location || "Remote")}</div>
                </div>
              </div>
            </td>
            <td><span class="pill gray cap">${esc(m.platform || "feed")}</span></td>
            <td><strong>${Math.round(m.score || 0)}%</strong></td>
            <td>${statusPill(m.status)}</td>
          </tr>`;
      })
      .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:28px;">No matched jobs yet. Go to <strong>Profile &amp; Resume</strong> to set up roles and score the pool.</td></tr>`;

  const eventRows = upcomingEvents.length
    ? upcomingEvents
      .slice(0, 4)
      .map((e) => `<tr>
          <td class="mono" style="font-size:12px;color:var(--muted);">${esc(String(e.starts_at || "").slice(0, 10))}</td>
          <td><strong>${esc(e.title)}</strong>${e.company ? ` <span style="color:var(--muted);">· ${esc(e.company)}</span>` : ""}</td>
          <td><span class="pill ${e.event_type === "interview" ? "lav" : "peach"} cap">${esc(e.event_type || "reminder")}</span></td>
          <td><a class="pill gray" href="/calendar" style="text-decoration:none;">View ›</a></td>
        </tr>`)
      .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:24px;">No upcoming interviews or reminders scheduled.</td></tr>`;

  const content = `
    ${onboardBanner}
    <div class="head-row">
      <div class="head-title-wrap">
        <div class="head-avatar">${esc(initials(name))}</div>
        <div>
          <h1 class="head-title">${esc(firstName)}</h1>
          <div class="head-sub">${esc(firstName)}, here is a snapshot of your job pipeline, matches, and upcoming events.</div>
        </div>
      </div>
      <div class="head-actions">
        <a href="/jobs" class="filter-pill">Matches <span class="cnt">${total}</span></a>
        <a href="/calendar" class="btn btn-dark">+ Add interview</a>
      </div>
    </div>

    <section class="kpi-row-3">
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label lav"><svg viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/></svg>Pipeline</span>
          <a href="/analysis" class="kpi-action">Analysis</a>
        </div>
        <div class="kpi-foot">
          <div><div class="kpi-big">+${stats.high_fit || 0}</div><div class="kpi-sub">High-fit matches</div></div>
          <svg width="86" height="40" viewBox="0 0 86 40" fill="none">
            <defs><linearGradient id="lgLav" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8B7AEF" stop-opacity="0.45"/><stop offset="100%" stop-color="#8B7AEF" stop-opacity="0.02"/></linearGradient></defs>
            <path d="M2 34 L18 28 L34 30 L50 18 L66 20 L84 6 L84 38 L2 38 Z" fill="url(#lgLav)"/>
            <path d="M2 34 L18 28 L34 30 L50 18 L66 20 L84 6" stroke="#6E5CE6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label sky"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/></svg>Match Score</span>
          <a href="/jobs" class="kpi-action">Check Jobs</a>
        </div>
        <div class="kpi-foot">
          <div><div class="kpi-big">${avg}%</div><div class="kpi-sub">Average fit score</div></div>
          <svg width="86" height="40" viewBox="0 0 86 40" fill="none">
            <rect x="6" y="18" width="8" height="20" rx="4" fill="#B6DCFF"/>
            <rect x="20" y="10" width="8" height="28" rx="4" fill="#78BBFA"/>
            <rect x="34" y="22" width="8" height="16" rx="4" fill="#D5EAFF"/>
            <rect x="48" y="6" width="8" height="32" rx="4" fill="#4B9BF0"/>
            <rect x="62" y="14" width="8" height="24" rx="4" fill="#9DCEFC"/>
            <rect x="76" y="12" width="8" height="26" rx="4" fill="#78BBFA"/>
          </svg>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label mint"><svg viewBox="0 0 24 24"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>Activity</span>
          <a href="/approvals" class="kpi-action">Check Status</a>
        </div>
        <div class="act-split">
          <div class="act-item"><span class="act-num">${stats.applied || 0}</span><span class="act-tag"><i class="dot mint"></i>Applied</span></div>
          <div class="act-item"><span class="act-num">${stats.replied || 0}</span><span class="act-tag"><i class="dot coral"></i>Replied</span></div>
          <div class="act-item"><span class="act-num">${upcomingEvents.length}</span><span class="act-tag"><i class="dot lav"></i>Events</span></div>
        </div>
      </div>
    </section>

    <section class="tile-row-4">
      <a href="/approvals" class="stat-tile lav">
        <div class="tile-ico"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg></div>
        <div><div class="tile-num">${stats.pending || 0}/${total}</div><div class="tile-sub">Pending review</div></div>
        <span class="tile-chev">›</span>
      </a>
      <a href="/emails" class="stat-tile peach">
        <div class="tile-ico"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></div>
        <div><div class="tile-num">${hrCount}</div><div class="tile-sub">Jobs w/ HR email</div></div>
        <span class="tile-chev">›</span>
      </a>
      <a href="/jobs?status=interview" class="stat-tile coral">
        <div class="tile-ico"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg></div>
        <div><div class="tile-num">${stats.interview || 0}/${total}</div><div class="tile-sub">Interviews</div></div>
        <span class="tile-chev">›</span>
      </a>
      <a href="/analysis" class="stat-tile mint">
        <div class="tile-ico"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg></div>
        <div><div class="tile-num">${stats.offer || 0}/${total}</div><div class="tile-sub">Offers</div></div>
        <span class="tile-chev">›</span>
      </a>
    </section>

    <section class="card flush">
      <div class="card-head" style="padding:16px 20px;border-bottom:1px solid var(--line);">
        <div><div class="card-title">Recent Matches</div><div class="card-sub">Highest priority roles scored for your profile</div></div>
        <a href="/jobs" class="filter-pill">View all ›</a>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Role &amp; Company</th><th>Source</th><th>Score</th><th>Status</th></tr></thead>
          <tbody>${recentRows}</tbody>
        </table>
      </div>
    </section>

    <section class="card flush">
      <div class="card-head" style="padding:16px 20px;border-bottom:1px solid var(--line);">
        <div><div class="card-title">Upcoming Schedule</div><div class="card-sub">Interviews &amp; follow-up reminders</div></div>
        <a href="/calendar" class="filter-pill">Open Calendar ›</a>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Date</th><th>Event</th><th>Type</th><th>Action</th></tr></thead>
          <tbody>${eventRows}</tbody>
        </table>
      </div>
    </section>`;

  return { content, scripts: "" };
}

export function renderJobsPage({ matches, statusFilter, platformFilter, minScore, sortBy }) {
  const tabs = [
    ["", "All"],
    ["pending_approval", "In Review"],
    ["scored", "Scored"],
    ["applied", "Applied"],
    ["replied", "Replied"],
    ["interview", "Interview"],
    ["offer", "Offer"],
    ["rejected", "Rejected"],
  ]
    .map(([v, l]) => {
      const q = new URLSearchParams();
      if (v) q.set("status", v);
      if (platformFilter) q.set("platform", platformFilter);
      return `<a href="/jobs${q.toString() ? "?" + q.toString() : ""}" class="tab-pill${statusFilter === v ? " active" : ""}">${l}</a>`;
    })
    .join("");

  const rows = matches.length
    ? matches
      .map((m) => {
        const url = safeUrl(m.job_url);
        const missing = safeJsonArr(m.missing_skills_json);
        const matched = safeJsonArr(m.matched_skills_json);
        const payload = {
          matchId: m.match_id,
          jobId: m.job_id,
          title: m.title,
          company: m.company,
          score: Math.round(m.score || 0),
          skills: Math.round(m.skills_score || 0),
          exp: Math.round(m.exp_score || 0),
          loc: Math.round(m.loc_score || 0),
          matched,
          missing,
          summary: m.ai_summary || "",
          cover: m.cover_letter || "",
          notes: m.notes || "",
          follow_up_at: m.follow_up_at || "",
          hr_email: m.hr_email || "",
          scam_flag: Boolean(m.scam_flag),
          scam_reason: m.scam_reason || "",
        };
        return `<tr class="jrow" data-text="${esc(`${m.title} ${m.company} ${m.location} ${m.platform}`.toLowerCase())}">
            <td>
              <div class="co-cell">
                <div class="init-circle ${colorIdx(m.company)}">${esc(initials(m.company))}</div>
                <div>
                  ${url ? `<a class="co-title" href="${esc(url)}" target="_blank" rel="noopener">${esc(m.title)}</a>` : `<span class="co-title">${esc(m.title)}</span>`}
                  ${m.hr_email ? `<span class="pill mint" style="margin-left:6px;padding:1px 7px;font-size:10px;">HR Email</span>` : ""}
                  ${m.scam_flag ? `<span class="pill coral" style="margin-left:4px;padding:1px 7px;font-size:10px;">⚠ Check scam</span>` : ""}
                  <div class="co-sub">${esc(m.company)} · ${esc(m.location || "Remote")}</div>
                </div>
              </div>
            </td>
            <td><span class="pill gray cap">${esc(m.platform || "paste")}</span></td>
            <td>
              <strong>${Math.round(m.score || 0)}%</strong>
              <div class="co-sub">S:${Math.round(m.skills_score || 0)} · E:${Math.round(m.exp_score || 0)} · L:${Math.round(m.loc_score || 0)}</div>
            </td>
            <td>
              <select class="select select-inline" data-match-id="${m.match_id}" onchange="changeMatchStatus(this)">${statusOpts(m.status)}</select>
            </td>
            <td>
              <div class="row-actions">
                <script type="application/json" id="md-${m.match_id}">${sjson(payload)}</script>
                <button class="btn btn-light btn-xs" type="button" onclick="openMatch(${m.match_id})">Breakdown</button>
                ${m.hr_email ? `<a class="btn btn-soft-mint btn-xs" href="/emails?job=${m.job_id}">Draft Email</a>` : ""}
              </div>
            </td>
          </tr>`;
      })
      .join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:40px;">No jobs match these filters. Try <strong>Paste Job Post</strong> or click <strong>Rescore Pool</strong>.</td></tr>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Jobs &amp; Matching Pool</h1>
        <div class="head-sub">${matches.length} roles scored against your profile (Skills 60% · Experience 20% · Location 20%).</div>
      </div>
      <div class="head-actions">
        <button class="btn btn-light" type="button" onclick="rescorePool(this)">↻ Rescore Pool</button>
        <button class="btn btn-dark" type="button" onclick="togglePaste()">+ Paste Job Post</button>
      </div>
    </div>

    <div id="paste-drawer" class="card drawer" style="flex-direction:column;background:var(--lav-soft);border-color:var(--lav);">
      <div class="card-head">
        <div><div class="card-title">Paste a Job Post</div><div class="card-sub">For LinkedIn or sites that forbid automated scraping — we extract HR email, subject format, scam flags &amp; match score automatically.</div></div>
        <button class="btn btn-light btn-sm" type="button" onclick="togglePaste()">Close</button>
      </div>
      <form onsubmit="submitPaste(event)" class="form-grid">
        <div class="field"><label class="label">Job Title</label><input id="p-title" class="input" required placeholder="QA Automation Engineer"></div>
        <div class="field"><label class="label">Company</label><input id="p-company" class="input" required placeholder="Company name"></div>
        <div class="field"><label class="label">Location</label><input id="p-loc" class="input" placeholder="Kochi / Remote"></div>
        <div class="field"><label class="label">Source URL (optional)</label><input id="p-url" class="input" type="url" placeholder="https://..."></div>
        <div class="field field-wide"><label class="label">Full Job Description (include any HR email or Subject format)</label><textarea id="p-desc" class="textarea" required placeholder="Paste the full posting text here..."></textarea></div>
        <div class="field field-wide" style="flex-direction:row;gap:8px;">
          <button type="submit" class="btn btn-dark">Save &amp; Score Role</button>
        </div>
      </form>
    </div>

    <div class="head-row">
      <div class="tabs">${tabs}</div>
      <div class="head-actions">
        <select id="f-plat" class="select select-inline" onchange="applyFilter()">
          <option value="">All Sources</option>
          ${["linkedin", "indeed", "naukri", "glassdoor", "internshala", "paste", "other"].map((p) => `<option value="${p}"${platformFilter === p ? " selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}
        </select>
        <select id="f-min" class="select select-inline" onchange="applyFilter()">
          <option value="0"${!minScore ? " selected" : ""}>Any Score</option>
          ${[60, 75, 85].map((n) => `<option value="${n}"${minScore === n ? " selected" : ""}>${n}%+</option>`).join("")}
        </select>
        <select id="f-sort" class="select select-inline" onchange="applyFilter()">
          ${[["score", "Highest Fit"], ["date", "Newest"], ["company", "Company A–Z"]].map(([v, l]) => `<option value="${v}"${sortBy === v ? " selected" : ""}>${l}</option>`).join("")}
        </select>
        <div class="search-box">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>
          <input id="jq" class="input" placeholder="Search..." oninput="filterRows()">
        </div>
      </div>
    </div>

    <section class="card flush">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Role &amp; Company</th><th>Source</th><th>Fit Breakdown</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;

  const scripts = `<script>
    function togglePaste() { document.getElementById("paste-drawer").classList.toggle("open"); }
    function applyFilter() {
      const p = new URLSearchParams(location.search);
      const pl = document.getElementById("f-plat").value;
      const ms = document.getElementById("f-min").value;
      const s = document.getElementById("f-sort").value;
      if (pl) p.set("platform", pl); else p.delete("platform");
      if (ms && ms !== "0") p.set("min_score", ms); else p.delete("min_score");
      if (s && s !== "score") p.set("sort", s); else p.delete("sort");
      location.href = "/jobs" + (p.toString() ? "?" + p.toString() : "");
    }
    function filterRows() {
      const q = (document.getElementById("jq").value || "").toLowerCase().trim();
      document.querySelectorAll(".jrow").forEach(tr => { tr.style.display = (tr.dataset.text || "").includes(q) ? "" : "none"; });
    }
    async function submitPaste(e) {
      e.preventDefault();
      const body = {
        title: document.getElementById("p-title").value.trim(),
        company: document.getElementById("p-company").value.trim(),
        location: document.getElementById("p-loc").value.trim(),
        job_url: document.getElementById("p-url").value.trim(),
        description: document.getElementById("p-desc").value.trim(),
      };
      const r = await fetch("/api/jobs/paste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (r.ok) {
        toast("Scored " + d.score + "%" + (d.hr_email ? " · HR email found!" : ""));
        setTimeout(() => location.reload(), 650);
      } else toast(d.error || "Failed to save");
    }
    async function rescorePool(btn) {
      btn.disabled = true; btn.textContent = "Scoring...";
      const r = await fetch("/api/jobs/rescore", { method: "POST" });
      const d = await r.json();
      btn.disabled = false; btn.textContent = "↻ Rescore Pool";
      if (r.ok) { toast("Rescored " + d.scored + " roles"); setTimeout(() => location.reload(), 450); }
      else toast("Rescore failed");
    }
    async function changeMatchStatus(el) {
      const r = await fetch("/api/match/" + el.dataset.matchId, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: el.value }) });
      toast(r.ok ? "Updated to " + el.value.replace("_", " ") : "Update failed");
    }
    function openMatch(id) {
      const d = JSON.parse(document.getElementById("md-" + id).textContent);
      const hitChips = (d.matched || []).map(s => '<span class="chip hit">' + escJs(s) + '</span>').join("");
      const gapChips = (d.missing || []).map(s => '<span class="chip gap">' + escJs(s) + '</span>').join("");
      openModal('<h2 class="modal-h">' + escJs(d.title) + '</h2>'
        + '<div class="modal-sub">' + escJs(d.company) + (d.hr_email ? " · HR: " + escJs(d.hr_email) : "") + '</div>'
        + (d.scam_flag ? '<div class="alert warn" style="margin-top:12px;">⚠ Possible scam signal: ' + escJs(d.scam_reason) + '</div>' : '')
        + '<div class="tile-row-4" style="grid-template-columns:repeat(3,1fr);margin-top:14px;">'
        + '<div class="stat-tile lav" style="padding:10px;"><div><div class="tile-num">' + d.skills + '%</div><div class="tile-sub">Skills</div></div></div>'
        + '<div class="stat-tile mint" style="padding:10px;"><div><div class="tile-num">' + d.exp + '%</div><div class="tile-sub">Experience</div></div></div>'
        + '<div class="stat-tile peach" style="padding:10px;"><div><div class="tile-num">' + d.loc + '%</div><div class="tile-sub">Location</div></div></div>'
        + '</div>'
        + (hitChips ? '<div class="modal-sec">Matched skills</div><div class="chips">' + hitChips + '</div>' : '')
        + (gapChips ? '<div class="modal-sec">Missing skills</div><div class="chips">' + gapChips + '</div>' : '')
        + '<div class="modal-sec">Match summary</div><div class="modal-pre">' + escJs(d.summary || "No summary.") + '</div>'
        + '<div class="modal-sec">Draft cover letter</div><div class="modal-pre">' + escJs(d.cover || "No draft yet.") + '</div>'
        + '<div class="modal-sec">Notes &amp; follow-up</div>'
        + '<textarea id="mn-notes" class="textarea" style="min-height:76px;">' + escJs(d.notes || "") + '</textarea>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px;flex-wrap:wrap;">'
        + '<input type="date" id="mn-fu" class="input" style="max-width:180px;" value="' + escJs((d.follow_up_at || "").slice(0, 10)) + '">'
        + '<button class="btn btn-dark" type="button" onclick="saveNotes(' + id + ')">Save Notes</button></div>');
    }
    async function saveNotes(id) {
      const notes = document.getElementById("mn-notes").value;
      const follow_up_at = document.getElementById("mn-fu").value;
      const r = await fetch("/api/match/" + id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes, follow_up_at }) });
      if (r.ok) toast("Notes & follow-up saved");
    }
  </script>`;

  return { content, scripts };
}

export function renderApprovalsPage({ matches, miniCal }) {
  const pending = matches.filter((m) => m.status === "pending_approval");
  const applied = matches.filter((m) => ["applied", "replied", "interview", "offer"].includes(m.status));
  const followup = matches.filter((m) => Boolean(m.follow_up_at));
  const total = Math.max(1, pending.length + applied.length);

  const ticks = (ratio, n = 16) => {
    const on = Math.round(ratio * n);
    return `<div class="strip-ticks">${Array.from({ length: n }, (_, i) => `<span class="tick${i < on ? " on" : ""}"></span>`).join("")}</div>`;
  };

  const colItems = (arr) =>
    arr.length
      ? arr
        .slice(0, 14)
        .map((m) => {
          const p = {
            id: m.match_id,
            job_id: m.job_id,
            title: m.title,
            company: m.company,
            score: Math.round(m.score || 0),
            status: m.status,
            summary: m.ai_summary || "",
            cover: m.cover_letter || "",
            url: safeUrl(m.job_url),
            hr_email: m.hr_email || "",
          };
          return `<button type="button" class="pipe-person" onclick="openPipe(${m.match_id})">
              <div class="init-circle ${colorIdx(m.company)}">${esc(initials(m.company))}</div>
              <div class="pipe-person-meta">
                <div class="pipe-person-name">${esc(m.company)}</div>
                <div class="pipe-person-sub">${esc(m.title)} · ${Math.round(m.score || 0)}%</div>
              </div>
              <span style="color:var(--faint);">›</span>
              <script type="application/json" id="pp-${m.match_id}">${sjson(p)}</script>
            </button>`;
        })
        .join("")
      : `<div style="font-size:12px;color:var(--faint);padding:12px 4px;">No roles in this column.</div>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Pipeline &amp; Approvals</h1>
        <div class="head-sub">Review shortlisted matches, track applied roles, and stay ahead of follow-ups.</div>
      </div>
      <div class="head-actions">
        <a href="/jobs" class="btn btn-dark">Browse All Jobs</a>
      </div>
    </div>

    <div class="pipe-split">
      <div class="col-stack">
        ${renderMiniCalendar(miniCal)}
        <div class="strip-card mint">
          <div><div class="tile-num">${applied.length}/${total}</div><div class="tile-sub">Applied / Active</div></div>
          ${ticks(applied.length / total)}
        </div>
        <div class="strip-card peach">
          <div><div class="tile-num">${pending.length}/${total}</div><div class="tile-sub">Pending Review</div></div>
          ${ticks(pending.length / total)}
        </div>
        <div class="strip-card lav">
          <div><div class="tile-num">${followup.length}/${total}</div><div class="tile-sub">Follow-up Scheduled</div></div>
          ${ticks(followup.length / total)}
        </div>
      </div>

      <div class="pipe-cols">
        <div class="pipe-col">
          <div class="pipe-col-head"><span>Pending Review</span><span class="pill peach">${pending.length}</span></div>
          ${colItems(pending)}
        </div>
        <div class="pipe-col">
          <div class="pipe-col-head"><span>Applied &amp; Active</span><span class="pill mint">${applied.length}</span></div>
          ${colItems(applied)}
        </div>
        <div class="pipe-col">
          <div class="pipe-col-head"><span>Follow-up Due</span><span class="pill lav">${followup.length}</span></div>
          ${colItems(followup)}
        </div>
      </div>
    </div>`;

  const scripts = `<script>
    function openPipe(id) {
      const d = JSON.parse(document.getElementById("pp-" + id).textContent);
      openModal('<h2 class="modal-h">' + escJs(d.title) + '</h2>'
        + '<div class="modal-sub">' + escJs(d.company) + ' · ' + d.score + '% fit</div>'
        + '<div class="modal-sec">AI Match Summary</div><div class="modal-pre">' + escJs(d.summary || "No summary.") + '</div>'
        + '<div class="modal-sec">Cover Letter Draft</div><div class="modal-pre">' + escJs(d.cover || "No draft.") + '</div>'
        + '<div class="row-actions" style="margin-top:16px;justify-content:flex-end;">'
        + (d.url ? '<a class="btn btn-light" target="_blank" rel="noopener" href="' + escJs(d.url) + '">Open Post</a>' : '')
        + (d.hr_email ? '<a class="btn btn-soft-mint" href="/emails?job=' + d.job_id + '">Draft HR Email</a>' : '')
        + '<button class="btn btn-soft-danger" type="button" data-st="rejected" onclick="setPipe(' + id + ',this.dataset.st)">Reject</button>'
        + '<button class="btn btn-dark" type="button" data-st="applied" onclick="setPipe(' + id + ',this.dataset.st)">Approve &amp; Mark Applied</button>'
        + '</div>');
    }
    async function setPipe(id, status) {
      const r = await fetch("/api/match/" + id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      if (r.ok) { toast("Marked as " + status); closeModal(); setTimeout(() => location.reload(), 300); }
    }
  </script>`;

  return { content, scripts };
}

export function renderEmailsPage({ hrJobs, sentEmails, gmailEmail, sentToday, dailyLimit, activeResume, selectedJobId }) {
  const jobCards = hrJobs.length
    ? hrJobs
      .map((j) => {
        const alreadySent = sentEmails.some((e) => e.job_id === j.job_id && e.status === "sent");
        return `<div class="card" style="padding:14px 16px;gap:8px;${selectedJobId === j.job_id ? "border-color:var(--ink);" : ""}">
            <div class="card-head">
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="init-circle ${colorIdx(j.company)}">${esc(initials(j.company))}</div>
                <div>
                  <div style="font-weight:700;font-size:13.5px;">${esc(j.title)}</div>
                  <div class="card-sub">${esc(j.company)} · <span class="mono">${esc(j.hr_email)}</span></div>
                </div>
              </div>
              <div class="row-actions">
                ${j.scam_flag ? `<span class="pill coral">⚠ Scam signal</span>` : ""}
                ${alreadySent ? `<span class="pill mint">Sent</span>` : `<button class="btn btn-dark btn-xs" type="button" onclick="loadDraft(${j.job_id})">One-Click Draft</button>`}
              </div>
            </div>
            ${j.subject_hint ? `<div style="font-size:11.5px;color:var(--lav-ink);">Format hint: <strong>${esc(j.subject_hint)}</strong></div>` : ""}
            ${j.scam_flag ? `<div style="font-size:11.5px;color:var(--coral-ink);">${esc(j.scam_reason)} — verify company before sending.</div>` : ""}
          </div>`;
      })
      .join("")
    : `<div class="empty"><strong>No jobs with HR emails yet</strong><p class="card-sub">Paste a job posting containing an HR email on the <a href="/jobs">Jobs</a> page to unlock one-click drafting.</p></div>`;

  const sentRows = sentEmails.length
    ? sentEmails
      .map((e) => `<tr>
          <td class="mono" style="font-size:11.5px;color:var(--muted);">${esc(String(e.sent_at || e.created_at || "").slice(0, 16).replace("T", " "))}</td>
          <td>${esc(e.to_email)}</td>
          <td>${esc(e.subject)}</td>
          <td><span class="pill ${e.status === "sent" ? "mint" : e.status === "failed" ? "coral" : "peach"} cap">${esc(e.status)}</span></td>
        </tr>`)
      .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:20px;">No HR emails drafted or sent yet.</td></tr>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">HR Emails</h1>
        <div class="head-sub">One-click email drafting with subject-format detection, duplicate blocking &amp; scam warnings.</div>
      </div>
      <div class="head-actions">
        <span class="filter-pill">Today <span class="cnt">${sentToday}</span> / ${dailyLimit}</span>
        ${gmailEmail ? `<span class="pill mint">Gmail: ${esc(gmailEmail)}</span>` : `<a href="/settings" class="btn btn-light">Connect Gmail</a>`}
      </div>
    </div>

    ${!gmailEmail ? `<div class="alert warn">Gmail send access (<code>gmail.send</code>) is not connected yet. You can still draft emails here and click <strong>Open in Gmail / Copy</strong>, or connect Gmail separately in <a href="/settings">Settings</a>.</div>` : ""}

    <div class="two-col">
      <div class="col-stack">
        <div class="card-title">Jobs with HR Email (${hrJobs.length})</div>
        ${jobCards}
      </div>

      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Draft Composer</div><div class="card-sub">Resume reference: ${esc(activeResume?.filename || "None uploaded yet")}</div></div>
        </div>
        <div id="scam-warn" class="alert warn" style="display:none;"></div>
        <form onsubmit="sendEmail(event)" style="display:flex;flex-direction:column;gap:12px;">
          <input type="hidden" id="em-job-id" value="">
          <div class="field"><label class="label">To (HR Email)</label><input id="em-to" class="input" type="email" required placeholder="hr@company.com"></div>
          <div class="field"><label class="label">Subject (auto-follows post format)</label><input id="em-sub" class="input" required placeholder="Application for Role — Name"></div>
          <div class="field"><label class="label">Body</label><textarea id="em-body" class="textarea" style="min-height:210px;" required placeholder="Select a job on the left and click One-Click Draft..."></textarea></div>
          <div class="row-actions" style="justify-content:space-between;margin-top:4px;">
            <button type="button" class="btn btn-light" onclick="copyMailto()">Copy / Mailto</button>
            <button type="submit" class="btn btn-dark">${gmailEmail ? "Send via Gmail" : "Save Draft & Open Mailto"}</button>
          </div>
        </form>
      </div>
    </div>

    <section class="card flush">
      <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);"><div class="card-title">Draft &amp; Send History</div></div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Date</th><th>To</th><th>Subject</th><th>Status</th></tr></thead>
          <tbody>${sentRows}</tbody>
        </table>
      </div>
    </section>`;

  const scripts = `<script>
    async function loadDraft(jobId) {
      const r = await fetch("/api/emails/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: jobId }) });
      const d = await r.json();
      if (!r.ok) { toast(d.error || "Could not draft"); return; }
      document.getElementById("em-job-id").value = jobId;
      document.getElementById("em-to").value = d.to || "";
      document.getElementById("em-sub").value = d.subject || "";
      document.getElementById("em-body").value = d.body || "";
      const w = document.getElementById("scam-warn");
      if (d.scamFlag) { w.style.display = "block"; w.textContent = "⚠ Warning: " + d.scamReason + ". Verify the employer before replying or sending personal details."; }
      else w.style.display = "none";
      toast("Draft generated");
    }
    function copyMailto() {
      const to = document.getElementById("em-to").value.trim();
      const sub = document.getElementById("em-sub").value.trim();
      const body = document.getElementById("em-body").value;
      if (!to) return;
      navigator.clipboard?.writeText("To: " + to + "\\nSubject: " + sub + "\\n\\n" + body);
      toast("Copied draft — opening mail client");
      location.href = "mailto:" + encodeURIComponent(to) + "?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
    }
    async function sendEmail(e) {
      e.preventDefault();
      const payload = {
        job_id: parseInt(document.getElementById("em-job-id").value || "0", 10) || null,
        to_email: document.getElementById("em-to").value.trim(),
        subject: document.getElementById("em-sub").value.trim(),
        body: document.getElementById("em-body").value,
      };
      const r = await fetch("/api/emails/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (r.ok && d.mode === "gmail") { toast("Sent via Gmail!"); setTimeout(() => location.reload(), 600); }
      else if (r.ok && d.mode === "draft") { toast("Draft saved — opening mailto"); copyMailto(); setTimeout(() => location.reload(), 800); }
      else toast(d.error || "Send failed");
    }
    ${selectedJobId ? `loadDraft(${selectedJobId});` : ""}
  </script>`;

  return { content, scripts };
}

export function renderCalendarPage({ events, year, month, activeDay, monthLabel, monthsBar, miniCal }) {
  const byDay = new Map();
  for (const ev of events) {
    const dt = new Date(ev.starts_at);
    if (dt.getFullYear() === year && dt.getMonth() === month) {
      const d = dt.getDate();
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d).push(ev);
    }
  }

  const daysShown = [...byDay.keys()].sort((a, b) => a - b);
  const timelineDays = daysShown.length ? daysShown : [activeDay];
  const timelineHtml = timelineDays
    .map((d) => {
      const list = byDay.get(d) || [];
      return `<div class="tday-row">
        <div class="tday-num${d === activeDay ? " today" : ""}">${d}</div>
        <div class="tday-events">
          ${list.length
          ? list
            .map((ev) => {
              const tm = new Date(ev.starts_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
              const tone = ["lavender", "peach", "coral", "mint", "sky"].includes(ev.color_tone) ? ev.color_tone : "lavender";
              const ml = safeUrl(ev.meeting_link);
              return `<div class="ev-card ${tone}">
                    <div class="ev-top">
                      <span class="ev-code">${esc(ev.event_type === "followup" ? "Follow" : ev.round_label || "Intv")}</span>
                      <span class="ev-time">${esc(tm)}</span>
                    </div>
                    <div class="ev-inner">
                      <div class="ev-title">${esc(ev.title)}</div>
                      <div class="ev-sub">${esc(ev.company || "Personal reminder")}</div>
                    </div>
                    <div class="ev-chips">
                      <span class="ev-chip">Confirmed</span>
                      ${ev.remind_1h ? `<span class="ev-chip">1h alert</span>` : ""}
                      ${ml ? `<a class="ev-chip" target="_blank" rel="noopener" href="${esc(ml)}">Join</a>` : ""}
                      <a class="ev-chip" href="/api/events/${ev.id}/ics">.ics</a>
                      <button type="button" class="ev-chip" style="border:none;cursor:pointer;" onclick="delEvent(${ev.id})">✕</button>
                    </div>
                  </div>`;
            })
            .join("")
          : `<span class="tday-empty">No interviews or reminders on day ${d}.</span>`}
        </div>
      </div>`;
    })
    .join("");

  const upcomingHtml = events
    .filter((e) => new Date(e.starts_at).getTime() >= Date.now() - 86400000)
    .slice(0, 4)
    .map((e, i) => {
      const daysLeft = Math.max(0, Math.ceil((new Date(e.starts_at).getTime() - Date.now()) / 86400000));
      const tones = ["lavender", "mint", "peach", "coral"];
      return `<div class="up-card ${tones[i % tones.length]}">
        <div class="up-left">
          <span class="ev-code">${esc(e.event_type === "followup" ? "FU" : "IV")}</span>
          <div style="min-width:0;">
            <div class="ev-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(e.title)}</div>
            <div class="ev-sub">${esc(String(e.starts_at || "").slice(0, 10))}</div>
          </div>
        </div>
        <span class="up-days">${daysLeft === 0 ? "Today" : `${daysLeft}d left`}</span>
      </div>`;
    })
    .join("") || `<div class="card-sub">No upcoming events yet.</div>`;

  const monthPills = monthsBar
    .map((m) => `<a href="/calendar?month=${m.key}" class="month-pill${m.active ? " active" : ""}">${esc(m.label)}</a>`)
    .join("");

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Calendar &amp; Reminders</h1>
        <div class="head-sub">Schedule interviews, round details, meeting links, and automated follow-up alerts.</div>
      </div>
      <div class="head-actions">
        <button class="btn btn-dark" type="button" onclick="openAddEvent()">+ Add interview</button>
      </div>
    </div>

    <div class="cal-split">
      <div class="col-stack">
        <div class="month-bar">${monthPills}</div>
        <div class="timeline">${timelineHtml}</div>
      </div>

      <div class="col-stack">
        ${renderMiniCalendar(miniCal)}
        <div class="card" style="padding:16px;gap:10px;">
          <div class="card-head"><div class="card-title">Upcoming events</div></div>
          <div class="upcoming-list">${upcomingHtml}</div>
        </div>
      </div>
    </div>`;

  const scripts = `<script>
    function openAddEvent() {
      const defDate = new Date().toISOString().slice(0, 10);
      openModal('<h2 class="modal-h">Schedule Interview or Reminder</h2>'
        + '<form onsubmit="saveEvent(event)" class="form-grid" style="margin-top:14px;">'
        + '<div class="field field-wide"><label class="label">Title</label><input id="ev-title" class="input" required placeholder="Technical Round 1 — SDET"></div>'
        + '<div class="field"><label class="label">Company</label><input id="ev-co" class="input" placeholder="Company name"></div>'
        + '<div class="field"><label class="label">Type</label><select id="ev-type" class="select"><option value="interview">Interview</option><option value="followup">Follow-up reminder</option></select></div>'
        + '<div class="field"><label class="label">Date</label><input id="ev-date" type="date" class="input" required value="' + defDate + '"></div>'
        + '<div class="field"><label class="label">Time</label><input id="ev-time" type="time" class="input" required value="10:00"></div>'
        + '<div class="field"><label class="label">Round label</label><input id="ev-round" class="input" placeholder="R1 / HR / Final"></div>'
        + '<div class="field"><label class="label">Card color</label><select id="ev-tone" class="select"><option value="lavender">Lavender</option><option value="peach">Peach</option><option value="mint">Mint</option><option value="coral">Coral</option><option value="sky">Sky</option></select></div>'
        + '<div class="field field-wide"><label class="label">Meeting link</label><input id="ev-link" type="url" class="input" placeholder="https://meet.google.com/..."></div>'
        + '<div class="field field-wide"><label class="label">Notes</label><textarea id="ev-notes" class="textarea" style="min-height:76px;"></textarea></div>'
        + '<div class="field field-wide" style="flex-direction:row;gap:14px;align-items:center;">'
        + '<label style="font-size:12px;"><input type="checkbox" id="ev-r1d" checked> Remind 1 day before</label>'
        + '<label style="font-size:12px;"><input type="checkbox" id="ev-r1h" checked> Remind 1 hour before</label>'
        + '</div>'
        + '<div class="field field-wide"><button type="submit" class="btn btn-dark">Save Event</button></div>'
        + '</form>');
    }
    async function saveEvent(e) {
      e.preventDefault();
      const date = document.getElementById("ev-date").value;
      const time = document.getElementById("ev-time").value || "10:00";
      const body = {
        title: document.getElementById("ev-title").value.trim(),
        company: document.getElementById("ev-co").value.trim(),
        event_type: document.getElementById("ev-type").value,
        round_label: document.getElementById("ev-round").value.trim(),
        color_tone: document.getElementById("ev-tone").value,
        starts_at: new Date(date + "T" + time).toISOString(),
        meeting_link: document.getElementById("ev-link").value.trim(),
        notes: document.getElementById("ev-notes").value.trim(),
        remind_1d: document.getElementById("ev-r1d").checked,
        remind_1h: document.getElementById("ev-r1h").checked,
      };
      const r = await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.ok) { toast("Event scheduled"); closeModal(); setTimeout(() => location.reload(), 350); }
      else toast("Failed to save event");
    }
    async function delEvent(id) {
      if (!confirm("Delete this event?")) return;
      const r = await fetch("/api/events/" + id, { method: "DELETE" });
      if (r.ok) { toast("Deleted"); setTimeout(() => location.reload(), 250); }
    }
  </script>`;

  return { content, scripts };
}

export function renderAnalysisPage({ funnel, bySource, byResume, topSkills, skillGaps }) {
  const maxFunnel = Math.max(1, funnel.matched);
  const fRows = [
    ["Matched", funnel.matched, "#7D6AE8"],
    ["Applied", funnel.applied, "#3D8FE0"],
    ["Replied", funnel.replied, "#E6A43B"],
    ["Interview", funnel.interview, "#2EB585"],
    ["Offer", funnel.offer, "var(--ink)"],
  ]
    .map(([l, v, c]) => `<div class="funnel-row">
      <span style="font-weight:600;">${l}</span>
      <div class="funnel-track"><div class="funnel-fill" style="width:${Math.round((v / maxFunnel) * 100)}%;background:${c};"></div></div>
      <span class="mono" style="text-align:right;font-weight:600;">${v}</span>
    </div>`)
    .join("");

  const srcRows = bySource.map((s) => `<tr>
    <td><span class="pill gray cap">${esc(s.source)}</span></td>
    <td class="mono">${s.applied}</td>
    <td class="mono">${s.replied}</td>
    <td class="mono"><strong>${s.rate}%</strong></td>
  </tr>`).join("") || `<tr><td colspan="4" style="color:var(--muted);">No applications tracked yet.</td></tr>`;

  const resRows = byResume.map((r) => `<tr>
    <td><strong>${esc(r.label)}</strong></td>
    <td class="mono">${r.applied}</td>
    <td class="mono">${r.replied}</td>
    <td class="mono"><strong>${r.rate}%</strong></td>
  </tr>`).join("") || `<tr><td colspan="4" style="color:var(--muted);">No resume versions tracked yet.</td></tr>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Analysis</h1>
        <div class="head-sub">Conversion funnel, reply rates by source &amp; resume version, and skill gaps from matched jobs.</div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-head"><div class="card-title">Hiring Funnel</div><span class="pill lav">Live</span></div>
        <div class="funnel-list">${fRows}</div>
        <div class="card-sub">Mark jobs as <strong>Replied</strong> or <strong>Offer</strong> from Jobs or Pipeline to update reply rates.</div>
      </div>

      <div class="card">
        <div class="card-head"><div class="card-title">Most Requested Skills &amp; Gaps</div></div>
        <div class="modal-sec" style="margin-top:0;">Top requested in your matched roles</div>
        <div class="chips">${topSkills.map((s) => `<span class="chip hit">${esc(s.skill)} · ${s.count}</span>`).join("") || `<span class="card-sub">Score jobs to see skill demand.</span>`}</div>
        <div class="modal-sec">Your skill gaps</div>
        <div class="chips">${skillGaps.map((s) => `<span class="chip gap">${esc(s.skill)} · ${s.count}</span>`).join("") || `<span class="card-sub">No gaps detected yet.</span>`}</div>
      </div>
    </div>

    <div class="two-col">
      <section class="card flush">
        <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);"><div class="card-title">Reply Rate by Source</div></div>
        <table class="table"><thead><tr><th>Source</th><th>Applied</th><th>Replied</th><th>Reply %</th></tr></thead><tbody>${srcRows}</tbody></table>
      </section>
      <section class="card flush">
        <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);"><div class="card-title">Reply Rate by Resume Version</div></div>
        <table class="table"><thead><tr><th>Resume</th><th>Applied</th><th>Replied</th><th>Reply %</th></tr></thead><tbody>${resRows}</tbody></table>
      </section>
    </div>`;

  return { content, scripts: "" };
}

export function renderResumePage({ profile, resumes, activeResume }) {
  const roles = safeJsonArr(profile?.roles_json);
  const places = safeJsonArr(profile?.places_json);
  const skills = safeJsonArr(profile?.skills_json);
  const edu = safeJsonArr(profile?.education_json);

  const resRows = resumes
    .map((r) => `<tr>
      <td><strong>${esc(r.version_label)}</strong></td>
      <td class="mono" style="font-size:11.5px;">${esc(r.filename || "text")}</td>
      <td class="mono">${Math.round(r.size_kb || 0)} KB</td>
      <td>${r.is_active ? `<span class="pill mint">Active</span>` : `<span class="pill gray">Archived</span>`}</td>
    </tr>`)
    .join("") || `<tr><td colspan="4" style="color:var(--muted);">No resume uploaded yet.</td></tr>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Profile &amp; Resume</h1>
        <div class="head-sub">Upload PDF or DOCX to extract details — review every field before saving so your edits are never overwritten.</div>
      </div>
    </div>

    <div class="upload-zone">
      <div>
        <div style="font-weight:700;font-size:14px;">Upload Resume (PDF or DOCX)</div>
        <div class="card-sub">Parsed in your browser and previewed side-by-side before updating your profile.</div>
      </div>
      <div class="row-actions">
        <input id="resume-file" type="file" accept=".pdf,.docx,.txt" style="font-size:12px;">
        <button type="button" class="btn btn-dark" onclick="parseUploadedResume()">Extract &amp; Review</button>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <form onsubmit="saveProfile(event)" style="display:flex;flex-direction:column;gap:12px;">
          <div class="card-head">
            <div><div class="card-title">Profile Preferences</div><div class="card-sub">Used to score every job in the shared pool</div></div>
            <button type="submit" class="btn btn-dark">Save Profile</button>
          </div>
          <div class="form-grid">
            <div class="field"><label class="label">Full Name</label><input id="pf-name" class="input" value="${esc(profile?.display_name || "")}"></div>
            <div class="field"><label class="label">Current Role</label><input id="pf-role" class="input" value="${esc(profile?.current_role || "")}"></div>
            <div class="field"><label class="label">Contact Email</label><input id="pf-email" class="input" value="${esc(profile?.email || "")}"></div>
            <div class="field"><label class="label">Phone</label><input id="pf-phone" class="input" value="${esc(profile?.phone || "")}"></div>
            <div class="field"><label class="label">Experience (years)</label><input id="pf-exp" type="number" step="0.5" min="0" max="40" class="input" value="${esc(profile?.experience_years || 0)}"></div>
            <div class="field"><label class="label">Work Mode</label><select id="pf-mode" class="select">
              ${[["any", "Any"], ["remote", "Remote"], ["hybrid", "Hybrid"], ["onsite", "Onsite"]].map(([v, l]) => `<option value="${v}"${(profile?.work_mode || "any") === v ? " selected" : ""}>${l}</option>`).join("")}
            </select></div>
            <div class="field field-wide"><label class="label">Short Headline / Summary</label><input id="pf-head" class="input" value="${esc(profile?.headline || "")}" placeholder="QA Automation Engineer skilled in Playwright & Python"></div>
            <div class="field field-wide"><label class="label">Target Roles (comma separated)</label><input id="pf-roles" class="input" value="${esc(roles.join(", "))}" placeholder="SDET, QA Automation Engineer"></div>
            <div class="field field-wide"><label class="label">Preferred Places (comma separated)</label><input id="pf-places" class="input" value="${esc(places.join(", "))}" placeholder="Kochi, Kozhikode, Bangalore, Remote"></div>
            <div class="field field-wide"><label class="label">Skills (comma separated)</label><input id="pf-skills" class="input" value="${esc(skills.join(", "))}" placeholder="Python, Playwright, SQL, API Testing"></div>
            <div class="field"><label class="label">Education</label><input id="pf-edu" class="input" value="${esc(edu.join("; "))}"></div>
            <div class="field"><label class="label">Minimum Score Alert (%)</label><input id="pf-min" type="number" min="40" max="100" class="input" value="${esc(profile?.min_score || 70)}"></div>
          </div>
        </form>
      </div>

      <div class="col-stack">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">Active Resume Text</div><div class="card-sub">${esc(activeResume?.filename || "Paste or upload above")}</div></div>
            <button type="button" class="btn btn-light" onclick="extractFromTextarea()">Extract from Text</button>
          </div>
          <textarea id="rt-box" class="textarea" style="min-height:220px;">${esc(activeResume?.extracted_text || "")}</textarea>
          <div style="display:flex;justify-content:flex-end;"><button type="button" class="btn btn-dark" onclick="saveNewResumeVersion()">Save as New Version</button></div>
        </div>

        <section class="card flush">
          <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);"><div class="card-title">Resume Versions</div></div>
          <table class="table"><thead><tr><th>Version</th><th>File</th><th>Size</th><th>Status</th></tr></thead><tbody>${resRows}</tbody></table>
        </section>
      </div>
    </div>`;

  const scripts = `
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"></script>
  <script>
    async function parseUploadedResume() {
      const inp = document.getElementById("resume-file");
      const file = inp.files?.[0];
      if (!file) { toast("Choose a PDF, DOCX, or TXT file first"); return; }
      toast("Reading " + file.name + "...");
      let text = "";
      try {
        if (file.name.toLowerCase().endsWith(".pdf")) {
          if (window.pdfjsLib) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
            const buf = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
            for (let i = 1; i <= Math.min(pdf.numPages, 6); i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              text += content.items.map(it => it.str).join(" ") + "\\n";
            }
          }
        } else if (file.name.toLowerCase().endsWith(".docx")) {
          if (window.mammoth) {
            const buf = await file.arrayBuffer();
            const res = await mammoth.extractRawText({ arrayBuffer: buf });
            text = res.value || "";
          }
        } else {
          text = await file.text();
        }
      } catch (err) {
        toast("Could not parse file: " + err.message);
        return;
      }
      if (!text.trim()) { toast("No text extracted from file"); return; }
      document.getElementById("rt-box").value = text;
      await reviewExtraction(text, file.name, Math.round(file.size / 1024));
    }

    async function extractFromTextarea() {
      const text = document.getElementById("rt-box").value;
      if (!text.trim()) { toast("Paste resume text first"); return; }
      await reviewExtraction(text, "pasted-resume.txt", Math.round(text.length / 1024));
    }

    async function reviewExtraction(text, filename, sizeKb) {
      const r = await fetch("/api/resume/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const d = await r.json();
      if (!r.ok) { toast("Extraction failed"); return; }
      window._pendingExtract = { extracted: d.extracted, text, filename, sizeKb };
      const ex = d.extracted;
      const row = (id, label, val) => '<label style="display:flex;gap:8px;align-items:flex-start;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);">'
        + '<input type="checkbox" id="ex-' + id + '"' + (val ? ' checked' : '') + ' style="margin-top:3px;">'
        + '<div style="flex:1;"><div style="font-size:11px;font-weight:700;color:var(--muted);">' + label + '</div><div style="font-size:12.5px;">' + escJs(val || "(not found)") + '</div></div></label>';
      openModal('<h2 class="modal-h">Review Extracted Details</h2>'
        + '<div class="modal-sub">Only checked fields will update your profile — nothing is overwritten silently.</div>'
        + '<div style="display:flex;flex-direction:column;gap:8px;margin:14px 0;">'
        + row("name", "Full Name", ex.name)
        + row("email", "Email", ex.email)
        + row("phone", "Phone", ex.phone)
        + row("exp", "Experience (years)", ex.experience_years ? String(ex.experience_years) : "")
        + row("roles", "Target Roles", (ex.roles || []).join(", "))
        + row("skills", "Skills", (ex.skills || []).join(", "))
        + row("places", "Locations", (ex.places || []).join(", "))
        + row("edu", "Education", (ex.education || []).join("; "))
        + '</div>'
        + '<div class="row-actions" style="justify-content:flex-end;">'
        + '<button class="btn btn-light" type="button" onclick="closeModal()">Cancel</button>'
        + '<button class="btn btn-dark" type="button" onclick="applyExtracted()">Apply Selected Fields</button></div>');
    }

    async function applyExtracted() {
      const p = window._pendingExtract;
      if (!p) return;
      const ex = p.extracted;
      if (document.getElementById("ex-name")?.checked && ex.name) document.getElementById("pf-name").value = ex.name;
      if (document.getElementById("ex-email")?.checked && ex.email) document.getElementById("pf-email").value = ex.email;
      if (document.getElementById("ex-phone")?.checked && ex.phone) document.getElementById("pf-phone").value = ex.phone;
      if (document.getElementById("ex-exp")?.checked && ex.experience_years) document.getElementById("pf-exp").value = ex.experience_years;
      if (document.getElementById("ex-roles")?.checked && ex.roles?.length) document.getElementById("pf-roles").value = ex.roles.join(", ");
      if (document.getElementById("ex-skills")?.checked && ex.skills?.length) document.getElementById("pf-skills").value = ex.skills.join(", ");
      if (document.getElementById("ex-places")?.checked && ex.places?.length) document.getElementById("pf-places").value = ex.places.join(", ");
      if (document.getElementById("ex-edu")?.checked && ex.education?.length) document.getElementById("pf-edu").value = ex.education.join("; ");
      closeModal();
      toast("Selected fields copied to form — click Save Profile to confirm");
    }

    async function saveProfile(e) {
      e.preventDefault();
      const splitCsv = (id) => document.getElementById(id).value.split(",").map(s => s.trim()).filter(Boolean);
      const body = {
        display_name: document.getElementById("pf-name").value.trim(),
        current_role: document.getElementById("pf-role").value.trim(),
        email: document.getElementById("pf-email").value.trim(),
        phone: document.getElementById("pf-phone").value.trim(),
        experience_years: parseFloat(document.getElementById("pf-exp").value) || 0,
        work_mode: document.getElementById("pf-mode").value,
        headline: document.getElementById("pf-head").value.trim(),
        roles: splitCsv("pf-roles"),
        places: splitCsv("pf-places"),
        skills: splitCsv("pf-skills"),
        education: document.getElementById("pf-edu").value.split(";").map(s => s.trim()).filter(Boolean),
        min_score: parseInt(document.getElementById("pf-min").value, 10) || 70,
      };
      const r = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.ok) { toast("Profile saved & job pool rescored!"); }
      else toast("Save failed");
    }

    async function saveNewResumeVersion() {
      const text = document.getElementById("rt-box").value;
      const meta = window._pendingExtract || {};
      const r = await fetch("/api/resume/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: text, filename: meta.filename || "resume.txt", size_kb: meta.sizeKb || Math.round(text.length / 1024) }) });
      if (r.ok) { toast("Saved new resume version"); setTimeout(() => location.reload(), 400); }
    }
  </script>`;

  return { content, scripts };
}

export function renderSettingsPage({ user, conn, googleEnabled, telegramEnabled, resendEnabled }) {
  const tgLinked = Boolean(conn?.telegram_chat_id);
  const gmLinked = Boolean(conn?.gmail_refresh_enc);

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Settings, Connections &amp; Privacy</h1>
        <div class="head-sub">Manage Telegram alerts, optional Gmail sending, email verification, and account deletion.</div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Telegram Alerts</div><div class="card-sub">Receive instant or daily digest alerts for matching roles</div></div>
          <span class="pill ${tgLinked ? "mint" : "gray"}">${tgLinked ? "Linked" : "Not linked"}</span>
        </div>
        ${!telegramEnabled ? `<div class="alert info">Bot token not yet set on Worker (<code>TELEGRAM_BOT_TOKEN</code>). Linking codes can still be generated now.</div>` : ""}
        ${tgLinked
      ? `<div class="alert ok">Linked to chat <strong>${esc(conn.telegram_username || conn.telegram_chat_id)}</strong></div>`
      : `<div id="tg-code-box" class="alert info" style="display:none;"></div>`}
        <div class="form-grid">
          <div class="field"><label class="label">Minimum Score (%)</label><input id="tg-min" type="number" min="40" max="100" class="input" value="${esc(conn?.telegram_min_score || 75)}"></div>
          <div class="field"><label class="label">Digest Mode</label><select id="tg-dig" class="select">
            <option value="instant"${(conn?.telegram_digest || "instant") === "instant" ? " selected" : ""}>Instant alerts</option>
            <option value="daily"${conn?.telegram_digest === "daily" ? " selected" : ""}>Daily digest</option>
          </select></div>
        </div>
        <div class="row-actions">
          <button type="button" class="btn btn-dark" onclick="genTgCode()">Generate Link Code</button>
          <button type="button" class="btn btn-light" onclick="saveTgSettings()">Save Settings</button>
          ${tgLinked ? `<button type="button" class="btn btn-soft-danger" onclick="unlinkTg()">Unlink</button>` : ""}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Gmail Sending &amp; Calendar</div><div class="card-sub">Requested separately from Sign-In (<code>gmail.send</code> scope)</div></div>
          <span class="pill ${gmLinked ? "mint" : "gray"}">${gmLinked ? "Connected" : "Optional"}</span>
        </div>
        ${gmLinked
      ? `<div class="alert ok">Connected Gmail: <strong>${esc(conn.gmail_email || "")}</strong> (encrypted with AES-GCM)</div>
             <button type="button" class="btn btn-soft-danger" onclick="disconnectGmail()">Disconnect Gmail</button>`
      : (googleEnabled
        ? `<a href="/api/connections/gmail/connect" class="btn btn-dark">Connect Gmail (send HR emails)</a>`
        : `<div class="alert info">Set <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>, and <code>TOKEN_ENCRYPTION_KEY</code> in Worker secrets to enable OAuth Gmail sending.</div>`)}
        <div class="card-sub" style="margin-top:4px;">Public use of <code>gmail.send</code> requires Google OAuth verification and our <a href="/privacy">Privacy Policy</a>.</div>
        <div class="card-sub">Calendar events can always be exported via <strong>.ics</strong> on the Calendar page; optional Google Calendar OAuth sync can be enabled separately later.</div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-head"><div class="card-title">Account Security</div><span class="pill ${user?.email_verified ? "mint" : "peach"}">${user?.email_verified ? "Email Verified" : "Unverified"}</span></div>
        <div class="card-sub">Account: <strong>${esc(user?.email || user?.username || "")}</strong></div>
        <div class="card-sub">${resendEnabled ? "Verification & password reset emails are active via Resend." : "Email provider not configured yet (set RESEND_API_KEY and MAIL_FROM secrets to send verification/reset emails)."}</div>
        <a href="/privacy" class="btn btn-light" style="align-self:flex-start;">View Privacy Policy</a>
      </div>

      <div class="card" style="border-color:var(--coral);background:var(--coral-soft);">
        <div class="card-head"><div class="card-title" style="color:var(--coral-ink);">Delete Account &amp; Data</div></div>
        <p class="card-sub" style="color:var(--coral-ink);">Permanently deletes your account, profile, resumes, matches, emails, calendar events, and connections (DPDP Act right to erasure).</p>
        <form onsubmit="deleteAccount(event)" class="row-actions">
          <input id="del-confirm" class="input" style="max-width:200px;background:var(--surface);" placeholder="Type DELETE to confirm" required>
          <button type="submit" class="btn btn-soft-danger" style="background:var(--coral-ink);border-color:var(--coral-ink);color:var(--surface);">Delete Forever</button>
        </form>
      </div>
    </div>`;

  const scripts = `<script>
    async function genTgCode() {
      const r = await fetch("/api/connections/telegram/code", { method: "POST" });
      const d = await r.json();
      if (r.ok) {
        const box = document.getElementById("tg-code-box");
        if (box) { box.style.display = "block"; box.innerHTML = "Send this to your Telegram bot within 10 minutes: <strong>/start " + escJs(d.code) + "</strong>"; }
        toast("Code generated: " + d.code);
      }
    }
    async function saveTgSettings() {
      const r = await fetch("/api/connections/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ min_score: parseInt(document.getElementById("tg-min").value, 10) || 75, digest: document.getElementById("tg-dig").value }) });
      if (r.ok) toast("Telegram preferences saved");
    }
    async function unlinkTg() {
      const r = await fetch("/api/connections/telegram", { method: "DELETE" });
      if (r.ok) { toast("Telegram unlinked"); setTimeout(() => location.reload(), 300); }
    }
    async function disconnectGmail() {
      const r = await fetch("/api/connections/gmail/disconnect", { method: "POST" });
      if (r.ok) { toast("Gmail disconnected"); setTimeout(() => location.reload(), 300); }
    }
    async function deleteAccount(e) {
      e.preventDefault();
      if (document.getElementById("del-confirm").value.trim() !== "DELETE") { toast("Type DELETE exactly to confirm"); return; }
      const r = await fetch("/api/account/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "DELETE" }) });
      if (r.ok) { location.href = "/signup"; }
      else toast("Deletion failed");
    }
  </script>`;

  return { content, scripts };
}
