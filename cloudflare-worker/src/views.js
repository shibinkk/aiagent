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

export const ANIMAL_AVATARS = [
  "beaver", "cat", "chameleon", "cheetah", "chicken", "cow", "dog", "duck",
  "eagle", "elephant", "fox", "giraffe", "goat", "gorilla", "hen",
  "hippopotamus", "horse", "kangaroo", "koala", "lion", "llama", "monkey",
  "owl", "panda", "penguin", "polar-bear", "puffer-fish", "rabbit",
  "rhinoceros", "sea-lion", "shark", "sloth", "weasel", "wild-boar", "zebra",
];

const ANIMAL_SET = new Set(ANIMAL_AVATARS);

export function resolveAvatarSlug(profile, user) {
  const chosen = String(profile?.avatar || "").trim().toLowerCase();
  if (chosen && ANIMAL_SET.has(chosen)) return chosen;
  const seed = String(user?.id ?? user?.username ?? user?.email ?? profile?.user_id ?? profile?.display_name ?? "careerflow");
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ANIMAL_AVATARS[(h >>> 0) % ANIMAL_AVATARS.length];
}

function avatarLabel(slug) {
  return String(slug || "").split("-").map((w) => (w ? w[0].toUpperCase() + w.slice(1) : "")).join(" ");
}

function initials(name) {
  const parts = String(name || "U").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const COMPANY_DOMAINS = {
  "accenture": "accenture.com",
  "adox solutions": "adoxsolutions.com",
  "alhind": "alhind.com",
  "appsure": "appsure.co.in",
  "blackhawk network": "blackhawknetwork.com",
  "cisco": "cisco.com",
  "coddle technologies": "coddletechnologies.com",
  "codeace": "codeace.com",
  "cybaze": "cybaze.com",
  "element8": "element8.ae",
  "element 8": "element8.ae",
  "envision next": "envisionnext.in",
  "foxiom": "foxiom.com",
  "git global": "gitglobaltech.com",
  "glaubetech": "glaubetech.com",
  "hancod": "hancod.com",
  "hivenest": "hivenesthq.com",
  "howincloud": "howincloud.com",
  "infosys": "infosys.com",
  "ionob": "ionob.com",
  "itc infotech": "itcinfotech.com",
  "leegality": "leegality.com",
  "logiology": "logiology.com",
  "mailercloud": "mailercloud.com",
  "mantle solutions": "mantlesolutions.com",
  "mercowis": "mercowis.com",
  "mictco": "mictco.com",
  "milestone technologies": "milestone.tech",
  "mojgenie": "mojgenie.com",
  "netsmart": "ntst.com",
  "neudesic": "neudesic.com",
  "nivid": "nividit.com",
  "noviindus": "noviindus.com",
  "omnissa": "omnissa.com",
  "oms business": "omsglobal.com",
  "ontash": "ontash.net",
  "perleybrook": "perleybrook.com",
  "playspots": "playspots.in",
  "potafo": "potafo.in",
  "primeqa": "primeqasolutions.com",
  "quadric": "quadric.io",
  "salesdock": "salesdock.nl",
  "santhisoft": "santhisoft.com",
  "se mentor": "sementor.com",
  "seamedia": "seamedia.in",
  "sinnonteq": "sinnonteq.com",
  "softobiz": "softobiz.com",
  "soxo": "soxo.in",
  "starapps": "starapps.in",
  "sysbreeze": "sysbreeze.com",
  "techalmas": "techalmas.com",
  "trogon media": "trogonmedia.com",
  "ust": "ust.com",
  "vertiscript": "vertiscript.com",
  "veuz concepts": "veuzconcepts.com",
  "vikn codes": "vikncodes.com",
  "winshine": "winshineinfotech.com",
  "xynosoft": "xynosoft.com",
  "zil money": "zilmoney.com",
  "zylu": "zylu.co",
  "tcs": "tcs.com",
  "tata consultancy": "tcs.com",
  "wipro": "wipro.com",
  "cognizant": "cognizant.com",
  "hcl": "hcltech.com",
  "tech mahindra": "techmahindra.com",
  "zoho": "zoho.com",
  "freshworks": "freshworks.com",
  "google": "google.com",
  "microsoft": "microsoft.com",
  "amazon": "amazon.com",
  "meta": "meta.com",
  "apple": "apple.com",
  "ibm": "ibm.com",
  "oracle": "oracle.com",
  "adobe": "adobe.com",
  "salesforce": "salesforce.com",
  "deloitte": "deloitte.com",
  "capgemini": "capgemini.com",
  "nvidia": "nvidia.com",
  "intel": "intel.com",
  "qualcomm": "qualcomm.com",
  "paypal": "paypal.com",
  "stripe": "stripe.com",
  "razorpay": "razorpay.com",
  "swiggy": "swiggy.com",
  "zomato": "zomato.com",
  "flipkart": "flipkart.com",
  "browserstack": "browserstack.com",
  "postman": "postman.com",
  "atlassian": "atlassian.com",
  "uber": "uber.com",
};

const COMPANY_DOMAIN_KEYS = Object.keys(COMPANY_DOMAINS).sort((a, b) => b.length - a.length);
const FREE_EMAIL_DOMAINS = new Set(["gmail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com", "icloud.com", "proton.me", "protonmail.com", "live.com", "rediffmail.com"]);

function resolveCompanyDomain(company, hrEmail = "") {
  const c = String(company || "").toLowerCase().trim();
  for (const k of COMPANY_DOMAIN_KEYS) {
    if (c.includes(k)) return { domain: COMPANY_DOMAINS[k], verified: true };
  }
  const em = String(hrEmail || "").toLowerCase().trim();
  const at = em.lastIndexOf("@");
  if (at > 0) {
    const dom = em.slice(at + 1).replace(/[^a-z0-9.-]/g, "");
    if (dom.includes(".") && !FREE_EMAIL_DOMAINS.has(dom)) return { domain: dom, verified: false };
  }
  return { domain: "", verified: false };
}

function renderCompanyBadge(company, hrEmail = "") {
  const { domain, verified } = resolveCompanyDomain(company, hrEmail);
  const onloadAttr = verified ? "" : ` onload="if(this.naturalWidth<=16){this.remove()}"`;
  const logoImg = domain
    ? `<img class="co-logo-img" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128" alt="" loading="lazy" decoding="async"${onloadAttr} onerror="this.remove()">`
    : "";
  return `<div class="init-circle ${colorIdx(company)}"><span>${esc(initials(company))}</span>${logoImg}</div>`;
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
<link rel="stylesheet" href="/assets/style.css?v=31">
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
  function cfMoveSidePill(linkEl, instant) {
    const sb = document.getElementById("sidebar");
    const pill = document.getElementById("side-active-pill");
    if (!sb || !pill) return;
    const target = linkEl || sb.querySelector(".side-link.active");
    if (!target || !sb.contains(target)) {
      pill.classList.remove("ready");
      sb.classList.remove("side-has-pill");
      return;
    }
    const sbRect = sb.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const y = Math.round(tRect.top - sbRect.top + sb.scrollTop);
    if (instant) {
      pill.style.transition = "none";
      pill.style.transform = "translate3d(0," + y + "px,0)";
      pill.offsetHeight;
      pill.style.transition = "";
    } else {
      pill.style.transform = "translate3d(0," + y + "px,0)";
    }
    pill.classList.add("ready");
    sb.classList.add("side-has-pill");
  }
  const _cfPrefetch = new Map();
  let _cfNavCtrl = null;
  let _cfSkelTimer = null;
  function cfPrefetch(href) {
    if (!href || _cfPrefetch.has(href)) return;
    const ts = Date.now();
    const p = fetch(href, { credentials: "same-origin", headers: { "X-CF-Soft-Nav": "1" } })
      .then((r) => (r.ok && !r.redirected && (r.headers.get("content-type") || "").includes("text/html") ? r.text() : null))
      .catch(() => null);
    _cfPrefetch.set(href, { ts, p });
    if (_cfPrefetch.size > 10) {
      const oldest = _cfPrefetch.keys().next().value;
      _cfPrefetch.delete(oldest);
    }
  }
  function cfSyncSidebarActive(pathname) {
    const sb = document.getElementById("sidebar");
    if (!sb) return null;
    const norm = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    let matched = null;
    sb.querySelectorAll(".side-link[href]").forEach((el) => {
      const eh = (el.getAttribute("href") || "").split("?")[0];
      const hit = eh === norm || (norm === "/interviews" && eh === "/calendar") || (norm === "/analysis" && eh === "/roadmap");
      el.classList.toggle("active", hit);
      if (hit) matched = el;
    });
    cfMoveSidePill(matched, false);
    return matched;
  }
  async function cfLoadScriptOnce(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    await new Promise((resolve) => {
      const sc = document.createElement("script");
      sc.src = src;
      sc.onload = resolve;
      sc.onerror = resolve;
      document.head.appendChild(sc);
    });
  }
  async function cfRunPageScripts(scripts) {
    document.querySelectorAll("script[data-cf-page]").forEach((el) => el.remove());
    for (const old of scripts) {
      if (old.src) {
        await cfLoadScriptOnce(old.src);
      } else if (old.textContent && old.textContent.trim()) {
        const sc = document.createElement("script");
        sc.setAttribute("data-cf-page", "1");
        sc.textContent = old.textContent;
        document.body.appendChild(sc);
      }
    }
  }
  async function cfNavigate(href, pushHist = true) {
    const mp = document.getElementById("main-pane");
    const body = document.querySelector(".page-body");
    if (!mp || !body || !window.DOMParser) { location.href = href; return; }
    if (_cfNavCtrl) _cfNavCtrl.abort();
    _cfNavCtrl = new AbortController();
    const ctrl = _cfNavCtrl;
    const targetPath = new URL(href, location.origin).pathname;
    const activeLink = cfSyncSidebarActive(targetPath);
    if (window.innerWidth <= 860) {
      document.getElementById("sidebar")?.classList.remove("open");
      document.getElementById("side-backdrop")?.classList.remove("open");
    }
    const pBar = document.getElementById("nav-progress");
    const bar = document.getElementById("nav-progress-bar");
    if (pBar && bar) { pBar.classList.add("active"); bar.style.width = "40%"; }
    body.classList.add("cf-leaving");
    clearTimeout(_cfSkelTimer);
    _cfSkelTimer = setTimeout(() => { if (_cfNavCtrl === ctrl) mp.classList.add("is-loading"); }, 180);
    try {
      let html = null;
      const cached = _cfPrefetch.get(href);
      if (cached && Date.now() - cached.ts < 20000) {
        html = await cached.p;
        _cfPrefetch.delete(href);
      }
      if (!html) {
        const res = await fetch(href, { credentials: "same-origin", signal: ctrl.signal, headers: { "X-CF-Soft-Nav": "1" } });
        if (res.redirected && res.url.includes("/login")) { location.href = res.url; return; }
        if (!res.ok || !(res.headers.get("content-type") || "").includes("text/html")) { location.href = href; return; }
        html = await res.text();
      }
      if (_cfNavCtrl !== ctrl) return;
      const doc = new DOMParser().parseFromString(html, "text/html");
      const nextBody = doc.querySelector(".page-body");
      if (!nextBody) { location.href = href; return; }
      clearTimeout(_cfSkelTimer);
      document.title = doc.title || document.title;
      const curCrumb = document.querySelector(".crumb");
      const nextCrumb = doc.querySelector(".crumb");
      if (curCrumb && nextCrumb) curCrumb.innerHTML = nextCrumb.innerHTML;
      const curSide = document.getElementById("sidebar");
      const nextSide = doc.getElementById("sidebar");
      if (curSide && nextSide) {
        curSide.querySelectorAll(".side-link[href]").forEach((el) => {
          const eh = el.getAttribute("href");
          const match = Array.from(nextSide.querySelectorAll(".side-link[href]")).find((n) => n.getAttribute("href") === eh);
          if (!match) return;
          const oldB = el.querySelector(".side-badge");
          const newB = match.querySelector(".side-badge");
          if (newB && oldB) oldB.textContent = newB.textContent;
          else if (newB && !oldB) el.appendChild(newB.cloneNode(true));
          else if (!newB && oldB) oldB.remove();
        });
      }
      body.classList.remove("cf-leaving");
      body.innerHTML = nextBody.innerHTML;
      body.scrollTop = 0;
      mp.classList.remove("is-loading");
      if (pushHist) history.pushState({ cfNav: true }, "", href);
      const nextScripts = Array.from(doc.querySelectorAll("body > script")).filter((s) => s.src || (s.textContent && !s.textContent.includes("function toggleSidebar()")));
      await cfRunPageScripts(nextScripts);
      if (activeLink) cfMoveSidePill(activeLink, false);
      finishNavProgress();
      _cfNavCtrl = null;
    } catch (err) {
      if (err && err.name === "AbortError") return;
      clearTimeout(_cfSkelTimer);
      location.href = href;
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
    const body = document.querySelector(".page-body");
    if (mp) mp.classList.remove("is-loading");
    if (body) body.classList.remove("cf-leaving");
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
  window.addEventListener("pageshow", () => { finishNavProgress(); cfMoveSidePill(null, true); });
  window.addEventListener("resize", () => cfMoveSidePill(null, true));
  window.addEventListener("popstate", () => cfNavigate(location.pathname + location.search, false));
  document.addEventListener("pointerenter", (e) => {
    const a = e.target.closest && e.target.closest("#sidebar a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/") || href.startsWith("//") || href === location.pathname + location.search) return;
    cfPrefetch(href);
  }, true);
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/") || href.startsWith("//") || a.target === "_blank" || href.includes("/ics") || href.startsWith("/api/") || href === "/privacy" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href === location.pathname + location.search) { e.preventDefault(); return; }
    if (document.getElementById("sidebar") && document.querySelector(".page-body")) {
      e.preventDefault();
      cfNavigate(href, true);
    } else {
      startNavProgress();
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    finishNavProgress();
    cfMoveSidePill(null, true);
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
  const avatarSlug = resolveAvatarSlug(profile, user);

  return `<!DOCTYPE html>
<html lang="en">
<head>${HEAD_TAGS}${GSAP_CDN}<title>${esc(title)} — CareerFlow</title></head>
<body>
  <div class="nav-progress" id="nav-progress"><div class="nav-progress-bar" id="nav-progress-bar"></div></div>
  <div class="side-backdrop" id="side-backdrop" onclick="toggleSidebar()"></div>
  <div class="app-outer">
    <div class="app-frame" id="app-frame">
      <aside class="sidebar" id="sidebar">
        <div class="side-active-pill" id="side-active-pill" aria-hidden="true"></div>
        <div class="side-top">
          <a href="/" class="brand-link">${BRAND_MARK}<span class="brand-name">CareerFlow</span></a>
          <button class="side-collapse" type="button" onclick="toggleSidebar()" title="Toggle sidebar" aria-label="Toggle sidebar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="3"/><line x1="9" y1="4" x2="9" y2="20"/></svg>
          </button>
        </div>

        <div class="side-scroll">
        <nav class="side-group">
          <div class="side-heading">Workspace</div>
          <a href="/" class="side-link ${active === "overview" ? "active" : ""}" title="Overview">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            <span class="side-link-text">Overview</span>
          </a>
          <a href="/jobs" class="side-link ${active === "jobs" ? "active" : ""}" title="Find Jobs">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            <span class="side-link-text">Find Jobs</span>
          </a>
          <a href="/matches" class="side-link ${active === "matches" ? "active" : ""}" title="AI Job Matches">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>
            <span class="side-link-text">AI Job Matches</span>
          </a>
          <a href="/approvals" class="side-link ${active === "approvals" ? "active" : ""}" title="Applications">
            <svg viewBox="0 0 24 24"><path d="M6 20V10M12 20V6M18 20v-8"/></svg>
            <span class="side-link-text">Applications</span> ${pendingCount > 0 ? `<span class="side-badge">${pendingCount}</span>` : ""}
          </a>
          <a href="/resume" class="side-link ${active === "resume" ? "active" : ""}" title="Resume Intelligence">
            <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><circle cx="11" cy="14" r="2"/><path d="M8 18c.5-1.5 2-2 3-2s2.5.5 3 2"/></svg>
            <span class="side-link-text">Resume Intelligence</span>
          </a>
          <a href="/emails" class="side-link ${active === "emails" ? "active" : ""}" title="Email Assistant">
            <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
            <span class="side-link-text">Email Assistant</span> ${emailCount > 0 ? `<span class="side-badge">${emailCount}</span>` : ""}
          </a>
          <a href="/calendar" class="side-link ${active === "calendar" || active === "interviews" ? "active" : ""}" title="Calendar & Reminders">
            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span class="side-link-text">Calendar &amp; Reminders</span>
          </a>
          <a href="/roadmap" class="side-link ${active === "roadmap" || active === "analysis" ? "active" : ""}" title="Career Roadmap">
            <svg viewBox="0 0 24 24"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>
            <span class="side-link-text">Career Roadmap</span>
          </a>
          <a href="/copilot" class="side-link ${active === "copilot" ? "active" : ""}" title="AI Copilot">
            <svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="13.5" r="1" fill="currentColor"/><circle cx="15" cy="13.5" r="1" fill="currentColor"/><path d="M9 16.5h6"/></svg>
            <span class="side-link-text">AI Copilot</span>
          </a>
        </nav>

        <nav class="side-group">
          <div class="side-heading">Settings</div>
          <a href="/settings" class="side-link ${active === "settings" ? "active" : ""}" title="Integrations">
            <svg viewBox="0 0 24 24"><path d="M9 3v4M15 3v4M7 7h10v3a5 5 0 01-10 0V7zM12 15v6"/></svg>
            <span class="side-link-text">Integrations</span>
          </a>
          <a href="/security" class="side-link ${active === "security" ? "active" : ""}" title="Privacy & Security">
            <svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9.5 12.5l1.8 1.8 3.5-3.6"/></svg>
            <span class="side-link-text">Privacy &amp; Security</span>
          </a>
        </nav>
        </div>

        <div class="side-footer">
          <a href="/profile" class="acct-card" title="${esc(displayName)}">
            <div class="acct-avatar"><img src="/avatars/${avatarSlug}.webp" alt="${esc(displayName)}" data-avatar-img></div>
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

export function renderOverviewPage({ profile, user, stats, recentMatches, upcomingEvents, hrCount }) {
  const name = profile?.display_name || "there";
  const firstName = name.split(/\s+/)[0];
  const avatarSlug = resolveAvatarSlug(profile, user);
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
      .slice(0, 4)
      .map((m) => {
        const url = safeUrl(m.job_url);
        return `<tr>
            <td>
              <div class="co-cell">
                ${renderCompanyBadge(m.company, m.hr_email)}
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
    : `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:24px;">No matched jobs yet. Go to <strong>Resume Intelligence</strong> to set up roles.</td></tr>`;

  const eventList = upcomingEvents.length
    ? `<div class="ov-sched-list">${upcomingEvents.slice(0, 4).map((e) => `<a class="ov-sched-item" href="/calendar"><div style="min-width:0;"><div style="font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(e.title)}</div><div class="co-sub">${esc(String(e.starts_at || "").slice(0, 10))}${e.company ? ` · ${esc(e.company)}` : ""}</div></div><span class="pill ${e.event_type === "interview" ? "lav" : "peach"} cap">${esc(e.event_type || "reminder")}</span></a>`).join("")}</div>`
    : `<div class="ov-sched-empty"><span>No upcoming interviews or reminders scheduled.</span><a href="/calendar" class="btn btn-light btn-xs">+ Schedule event</a></div>`;

  const content = `
    ${onboardBanner}
    <div class="head-row">
      <div class="head-title-wrap">
        <div class="head-avatar"><img src="/avatars/${avatarSlug}.webp" alt="${esc(name)}" data-avatar-img></div>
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

    <div class="ov-bottom-grid">
      <section class="card flush">
        <div class="card-head" style="padding:13px 18px;border-bottom:1px solid var(--line);">
          <div><div class="card-title">Recent Matches</div><div class="card-sub">Top priority roles scored for your profile</div></div>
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
        <div class="card-head" style="padding:13px 18px;border-bottom:1px solid var(--line);">
          <div><div class="card-title">Upcoming Schedule</div><div class="card-sub">Interviews &amp; reminders</div></div>
          <a href="/calendar" class="filter-pill">Calendar ›</a>
        </div>
        ${eventList}
      </section>
    </div>`;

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
                ${renderCompanyBadge(m.company, m.hr_email)}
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
              ${renderCompanyBadge(m.company, m.hr_email)}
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
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                ${renderCompanyBadge(j.company, j.hr_email)}
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(j.title)}</div>
                  <div class="card-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(j.company)} · <span class="mono">${esc(j.hr_email)}</span></div>
                </div>
              </div>
              <div class="row-actions">
                ${j.scam_flag ? `<span class="pill coral">⚠ Scam signal</span>` : ""}
                ${alreadySent ? `<span class="pill mint">Sent</span>` : `<button class="btn btn-dark btn-xs" type="button" onclick="loadDraft(${j.job_id})">Draft</button>`}
              </div>
            </div>
            ${j.subject_hint ? `<div style="font-size:11.5px;color:var(--lav-ink);">Format hint: <strong>${esc(j.subject_hint)}</strong></div>` : ""}
            ${j.scam_flag ? `<div style="font-size:11.5px;color:var(--coral-ink);">${esc(j.scam_reason)} — verify company before sending.</div>` : ""}
          </div>`;
      })
      .join("")
    : `<div class="empty"><strong>No jobs with HR emails yet</strong><p class="card-sub">Click <strong>+ Upload / Paste Job Post</strong> above to extract email details and auto-draft immediately.</p></div>`;

  const sentRows = sentEmails.length
    ? sentEmails
      .map((e) => `<tr>
          <td class="mono" style="font-size:11.5px;color:var(--muted);">${esc(String(e.sent_at || e.created_at || "").slice(0, 16).replace("T", " "))}</td>
          <td>${esc(e.to_email)}</td>
          <td>${esc(e.subject)}</td>
          <td><span class="pill ${e.status === "sent" ? "mint" : e.status === "failed" ? "coral" : "peach"} cap">${esc(e.status)}</span></td>
        </tr>`)
      .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:20px;">No emails drafted or sent yet.</td></tr>`;

  const content = `
    <input id="ea-file" type="file" accept=".txt,.md,.pdf,.docx,.png,.jpg,.jpeg,.webp" style="display:none;" onchange="handlePosterFile(this.files && this.files[0]);this.value='';">
    <div class="head-row">
      <div>
        <h1 class="head-title">Email Assistant</h1>
        <div class="head-sub">Upload or paste job posts from any site to extract HR details, draft a unique email every time, and send directly.</div>
      </div>
      <div class="head-actions">
        <span class="filter-pill">Today <span class="cnt">${sentToday}</span> / ${dailyLimit}</span>
        <button type="button" class="btn btn-dark" onclick="toggleEaUpload()">+ Upload / Paste Job Post</button>
        ${gmailEmail ? `<span class="pill mint">Gmail: ${esc(gmailEmail)}</span>` : `<a href="/settings" class="btn btn-light">Connect Gmail</a>`}
      </div>
    </div>

    ${!gmailEmail ? `<div class="alert warn">Direct Gmail sending (<code>gmail.send</code>) is not connected yet. You can still auto-draft unique emails here and click <strong>Open in Gmail</strong>, <strong>Mail App</strong>, or <strong>Copy</strong> — or connect Gmail in <a href="/settings">Integrations</a>.</div>` : ""}

    <div id="ea-upload-drawer" class="card drawer" style="flex-direction:column;gap:14px;">
      <div class="card-head">
        <div>
          <div class="card-title">Upload Job Post or Poster</div>
          <div class="card-sub">Supports poster images (auto-OCR), PDF, DOCX, TXT, or pasted text from LinkedIn, Naukri, Indeed, WhatsApp &amp; Telegram.</div>
        </div>
        <div class="row-actions">
          <button type="button" class="btn btn-light btn-sm" onclick="document.getElementById('ea-file').click()">↑ Choose File / Poster</button>
          <button type="button" class="btn btn-light btn-sm" onclick="toggleEaUpload()">Close</button>
        </div>
      </div>
      <div id="ea-poster-prev" style="display:none;align-items:center;gap:14px;padding:12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);">
        <img id="ea-poster-img" alt="Job poster preview" style="max-height:110px;max-width:140px;border-radius:8px;object-fit:contain;border:1px solid var(--line);background:var(--surface);flex-shrink:0;">
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;">
          <div class="card-sub" id="ea-poster-note" style="color:var(--ink-2);font-weight:500;">Poster attached.</div>
          <div id="ea-ocr-track" style="display:none;height:6px;border-radius:99px;background:var(--line);overflow:hidden;">
            <div id="ea-ocr-fill" style="height:100%;width:0%;border-radius:99px;background:linear-gradient(90deg,#10B981,#2DD4A8);transition:width 180ms ease;"></div>
          </div>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label class="label">Job Title (auto-detected if blank)</label><input id="ea-title" class="input" placeholder="e.g., QA Automation Engineer"></div>
        <div class="field"><label class="label">Company (auto-detected if blank)</label><input id="ea-company" class="input" placeholder="e.g., Acme Tech"></div>
        <div class="field"><label class="label">Location (optional)</label><input id="ea-loc" class="input" placeholder="Kochi / Remote"></div>
        <div class="field"><label class="label">HR Email override (optional)</label><input id="ea-email" class="input" type="email" placeholder="Auto-extracted from post text"></div>
        <div class="field field-wide"><label class="label">Job Description / Poster Text</label><textarea id="ea-text" class="textarea" style="min-height:120px;" placeholder="Paste the full job post text including HR email, required skills, and any subject-line instructions..."></textarea></div>
      </div>
      <div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;">
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ink-2);cursor:pointer;">
          <input id="ea-save-job" type="checkbox" checked> Also save this job to Jobs &amp; HR list
        </label>
        <button type="button" class="btn btn-dark" onclick="parseAndDraftPost()">✨ Extract &amp; Auto-Draft Unique Email</button>
      </div>
    </div>

    <div class="two-col">
      <div class="col-stack">
        <div class="card-title">Jobs with HR Email (${hrJobs.length})</div>
        ${jobCards}
      </div>

      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Draft Composer</div><div class="card-sub">Resume reference: ${esc(activeResume?.filename || "None uploaded yet")}</div></div>
          <div class="row-actions">
            <select id="em-tone" class="select select-inline" onchange="regenCurrentDraft()" aria-label="Email tone">
              <option value="professional">Professional</option>
              <option value="concise">Concise</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="direct">Direct</option>
            </select>
            <button type="button" class="btn btn-light btn-xs" onclick="regenCurrentDraft()" title="Generate a fresh unique version">↻ Regenerate</button>
          </div>
        </div>
        <div id="scam-warn" class="alert warn" style="display:none;"></div>
        <form onsubmit="sendEmail(event)" style="display:flex;flex-direction:column;gap:12px;">
          <input type="hidden" id="em-job-id" value="">
          <div class="field"><label class="label">To (HR Email)</label><input id="em-to" class="input" type="email" required placeholder="hr@company.com"></div>
          <div class="field"><label class="label">Subject (auto-follows post format)</label><input id="em-sub" class="input" required placeholder="Application for Role — Name"></div>
          <div class="field"><label class="label">Body</label><textarea id="em-body" class="textarea" style="min-height:220px;" required placeholder="Select a job on the left or upload a job post to auto-draft a unique email..."></textarea></div>
          <div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;margin-top:4px;">
            <div class="row-actions">
              <button type="button" class="btn btn-light btn-sm" onclick="copyDraftText()">Copy</button>
              <button type="button" class="btn btn-light btn-sm" onclick="openGmailWeb()">Open in Gmail</button>
              <button type="button" class="btn btn-light btn-sm" onclick="openMailto()">Mail App</button>
            </div>
            <button type="submit" class="btn btn-dark">${gmailEmail ? "Send via Gmail" : "Save Draft & Send"}</button>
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

  const scripts = `
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"></script>
  <script>
    var eaSeed = Math.floor(Math.random() * 100000);
    var eaLastPost = null;

    function toggleEaUpload() {
      var el = document.getElementById("ea-upload-drawer");
      if (el) el.classList.toggle("open");
    }
    async function loadTesseract() {
      if (window.Tesseract) return window.Tesseract;
      await new Promise(function (resolve, reject) {
        var sc = document.createElement("script");
        sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        sc.onload = resolve;
        sc.onerror = function () { reject(new Error("Could not load OCR engine")); };
        document.head.appendChild(sc);
      });
      return window.Tesseract;
    }
    function fileToDataUrl(file) {
      return new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onload = function () { resolve(fr.result); };
        fr.onerror = reject;
        fr.readAsDataURL(file);
      });
    }
    function loadImageEl(dataUrl) {
      return new Promise(function (resolve, reject) {
        var el = new Image();
        el.onload = function () { resolve(el); };
        el.onerror = reject;
        el.src = dataUrl;
      });
    }
    function preprocessPosterCanvas(el, yStartFrac, yEndFrac, targetWidth) {
      var sx = 0;
      var sy = Math.floor(el.naturalHeight * yStartFrac);
      var sw = el.naturalWidth;
      var sh = Math.max(20, Math.floor(el.naturalHeight * (yEndFrac - yStartFrac)));
      var scale = Math.max(1.5, Math.min(3.5, targetWidth / Math.max(1, sw)));
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(sw * scale);
      canvas.height = Math.round(sh * scale);
      var ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(el, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      // Ink-boosted grayscale: min(R,G,B) keeps bright RED/BLUE/GREEN headlines dark & crisp for OCR!
      var im = ctx.getImageData(0, 0, canvas.width, canvas.height);
      var d = im.data;
      for (var i = 0; i < d.length; i += 4) {
        var mn = Math.min(d[i], d[i + 1], d[i + 2]);
        var lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        var v = Math.min(mn * 0.85 + lum * 0.15, lum);
        // Gentle high-contrast stretch for clean black-on-white glyphs
        v = Math.max(0, Math.min(255, (v - 132) * 2.25 + 128));
        d[i] = d[i + 1] = d[i + 2] = v;
      }
      ctx.putImageData(im, 0, 0);
      return canvas.toDataURL("image/png");
    }
    async function handlePosterFile(file) {
      if (!file) return;
      var lower = file.name.toLowerCase();
      var prev = document.getElementById("ea-poster-prev");
      var img = document.getElementById("ea-poster-img");
      var note = document.getElementById("ea-poster-note");
      var track = document.getElementById("ea-ocr-track");
      var fill = document.getElementById("ea-ocr-fill");
      if (file.type.startsWith("image/") || /\\.(png|jpe?g|webp)$/i.test(lower)) {
        try {
          var dataUrl = await fileToDataUrl(file);
          if (img) img.src = dataUrl;
          if (prev) prev.style.display = "flex";
          if (track) track.style.display = "block";
          if (fill) fill.style.width = "10%";
          if (note) note.textContent = "Enhancing poster contrast for OCR (" + file.name + ")...";
          toast("Scanning job poster text...");
          var el = await loadImageEl(dataUrl);
          var fullPng = preprocessPosterCanvas(el, 0, 1, 1800);
          var footerPng = preprocessPosterCanvas(el, 0.80, 1, 2200);
          var T = await loadTesseract();
          var worker = await T.createWorker("eng", 1, {
            logger: function (m) {
              if (!m) return;
              if (m.status === "recognizing text" && typeof m.progress === "number" && fill && note) {
                var pct = Math.max(12, Math.min(82, Math.round(12 + m.progress * 70)));
                fill.style.width = pct + "%";
                note.textContent = "Scanning poster text (" + pct + "%)...";
              }
            }
          });
          // Pass 1: Sparse text mode handles graphic posters with big colored headlines
          await worker.setParameters({ tessedit_pageseg_mode: "11" });
          var r1 = await worker.recognize(fullPng);
          // Pass 2: Zoomed footer pass captures small HR emails & website links accurately
          if (fill) fill.style.width = "88%";
          if (note) note.textContent = "Reading footer email & contact details (88%)...";
          await worker.setParameters({ tessedit_pageseg_mode: "6" });
          var r2 = await worker.recognize(footerPng);
          await worker.terminate();

          var lines = [];
          var seen = {};
          (((r1 && r1.data && r1.data.text) || "") + "\\n" + ((r2 && r2.data && r2.data.text) || ""))
            .split(/\\r?\\n/)
            .forEach(function (ln) {
              var clean = ln.trim();
              if (!clean) return;
              var key = clean.toLowerCase().replace(/[^a-z0-9@._-]/g, "");
              if (key.length < 2 || seen[key]) return;
              seen[key] = true;
              lines.push(clean);
            });
          var ocrText = lines.join("\\n").trim();
          if (fill) fill.style.width = "100%";
          if (!ocrText) {
            if (note) note.textContent = "No readable text detected in " + file.name + ". Paste the HR email & details below manually.";
            toast("No text found in image");
            return;
          }
          document.getElementById("ea-title").value = "";
          document.getElementById("ea-company").value = "";
          document.getElementById("ea-email").value = "";
          document.getElementById("ea-text").value = ocrText;
          if (note) note.textContent = "Extracted poster text — auto-drafting unique email...";
          await parseAndDraftPost();
          var emFound = (document.getElementById("ea-email").value || "").trim();
          if (note) note.textContent = "Done! Extracted details from " + file.name + (emFound ? " (found " + emFound + ")" : " (double-check HR email if needed)") + " and drafted a unique email below.";
        } catch (err) {
          if (track) track.style.display = "none";
          if (note) note.textContent = "OCR failed (" + (err && err.message ? err.message : "offline") + "). Paste the text from the poster below and click Extract & Auto-Draft.";
          toast("OCR could not read image");
        }
        return;
      }
      if (prev) prev.style.display = "none";
      if (track) track.style.display = "none";
      toast("Reading " + file.name + "...");
      var text = "";
      try {
        if (lower.endsWith(".pdf")) {
          if (!window.pdfjsLib) { toast("PDF reader unavailable — paste text instead"); return; }
          var pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), useWorkerFetch: false, isEvalSupported: false }).promise;
          for (var i = 1; i <= Math.min(pdf.numPages, 4); i++) {
            var c = await (await pdf.getPage(i)).getTextContent();
            text += c.items.map(function (it) { return it.str; }).join(" ") + "\\n";
          }
        } else if (lower.endsWith(".docx")) {
          if (!window.mammoth) { toast("DOCX reader unavailable — paste text instead"); return; }
          text = (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value || "";
        } else {
          text = await file.text();
        }
      } catch (err) {
        toast("Could not read file: " + (err && err.message ? err.message : "error"));
        return;
      }
      if (!text.trim()) { toast("No text found in file"); return; }
      document.getElementById("ea-text").value = text.trim();
      await parseAndDraftPost();
    }

    function applyDraftToComposer(d, jobId) {
      document.getElementById("em-job-id").value = jobId || "";
      document.getElementById("em-to").value = d.to || "";
      document.getElementById("em-sub").value = d.subject || "";
      document.getElementById("em-body").value = d.body || "";
      var w = document.getElementById("scam-warn");
      if (d.scamFlag) { w.style.display = "block"; w.textContent = "⚠ Warning: " + d.scamReason + ". Verify the employer before replying or sending personal details."; }
      else w.style.display = "none";
    }

    async function parseAndDraftPost() {
      eaSeed += 1 + Math.floor(Math.random() * 17);
      var payload = {
        text: document.getElementById("ea-text").value.trim(),
        title: document.getElementById("ea-title").value.trim(),
        company: document.getElementById("ea-company").value.trim(),
        location: document.getElementById("ea-loc").value.trim(),
        to_email: document.getElementById("ea-email").value.trim(),
        saveJob: Boolean(document.getElementById("ea-save-job")?.checked),
        tone: document.getElementById("em-tone")?.value || "professional",
        variantSeed: eaSeed,
      };
      if (!payload.text && !payload.to_email) { toast("Paste a job post or upload a file first"); return; }
      var r = await fetch("/api/emails/parse-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      var d = await r.json();
      if (!r.ok) { toast(d.error || "Could not parse post"); return; }
      eaLastPost = payload;
      if (d.parsed) {
        if (d.parsed.cleanText) document.getElementById("ea-text").value = d.parsed.cleanText;
        if (!document.getElementById("ea-title").value && d.parsed.title) document.getElementById("ea-title").value = d.parsed.title;
        if (!document.getElementById("ea-company").value && d.parsed.company) document.getElementById("ea-company").value = d.parsed.company;
        if (!document.getElementById("ea-email").value && d.parsed.hrEmail) document.getElementById("ea-email").value = d.parsed.hrEmail;
      }
      applyDraftToComposer(d.draft, d.savedJobId || "");
      toast("Drafted unique email" + (d.parsed?.hrEmail ? " for " + d.parsed.hrEmail : "") + (d.score ? " · " + d.score + "% match" : ""));
    }

    async function loadDraft(jobId) {
      eaSeed += 1 + Math.floor(Math.random() * 17);
      eaLastPost = null;
      var tone = document.getElementById("em-tone")?.value || "professional";
      var r = await fetch("/api/emails/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: jobId, tone: tone, variantSeed: eaSeed }) });
      var d = await r.json();
      if (!r.ok) { toast(d.error || "Could not draft"); return; }
      applyDraftToComposer(d, jobId);
      toast("Fresh unique draft generated");
    }

    async function regenCurrentDraft() {
      var curId = parseInt(document.getElementById("em-job-id")?.value || "0", 10);
      if (curId) { await loadDraft(curId); return; }
      if (eaLastPost) {
        eaSeed += 1 + Math.floor(Math.random() * 17);
        eaLastPost.tone = document.getElementById("em-tone")?.value || "professional";
        eaLastPost.variantSeed = eaSeed;
        eaLastPost.saveJob = false;
        var r = await fetch("/api/emails/parse-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(eaLastPost) });
        var d = await r.json();
        if (r.ok && d.draft) { applyDraftToComposer(d.draft, ""); toast("Generated a new unique draft"); }
        return;
      }
      toast("Select a job or upload a job post first");
    }

    function copyDraftText() {
      var to = document.getElementById("em-to").value.trim();
      var sub = document.getElementById("em-sub").value.trim();
      var body = document.getElementById("em-body").value;
      if (!body && !sub) { toast("Nothing to copy yet"); return; }
      navigator.clipboard?.writeText("To: " + to + "\\nSubject: " + sub + "\\n\\n" + body);
      toast("Copied email to clipboard");
    }
    function openGmailWeb() {
      var to = document.getElementById("em-to").value.trim();
      var sub = document.getElementById("em-sub").value.trim();
      var body = document.getElementById("em-body").value;
      if (!to) { toast("Add an HR email address first"); return; }
      var url = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
      window.open(url, "_blank", "noopener");
      toast("Opened pre-filled Gmail compose");
    }
    function openMailto() {
      var to = document.getElementById("em-to").value.trim();
      var sub = document.getElementById("em-sub").value.trim();
      var body = document.getElementById("em-body").value;
      if (!to) { toast("Add an HR email address first"); return; }
      location.href = "mailto:" + encodeURIComponent(to) + "?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
    }
    async function sendEmail(e) {
      e.preventDefault();
      var payload = {
        job_id: parseInt(document.getElementById("em-job-id").value || "0", 10) || null,
        to_email: document.getElementById("em-to").value.trim(),
        subject: document.getElementById("em-sub").value.trim(),
        body: document.getElementById("em-body").value,
      };
      var r = await fetch("/api/emails/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      var d = await r.json();
      if (r.ok && d.mode === "gmail") { toast("Sent via Gmail!"); setTimeout(function () { location.reload(); }, 600); }
      else if (r.ok && d.mode === "draft") { toast("Draft saved — opening Gmail compose"); openGmailWeb(); setTimeout(function () { location.reload(); }, 800); }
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

export function renderResumePage({ profile, user, resumes = [], activeResume = null, ats = null, targetJobs = [], poolGaps = [] }) {
  const fields = ats?.fields || {};
  const hasResume = Boolean(activeResume?.extracted_text?.trim());
  const score = Math.max(0, Math.min(100, Number(ats?.score ?? 0)));
  const grade = ats?.grade || "Needs Work";
  const tone = score >= 80 ? "high" : score >= 55 ? "mid" : "low";
  const gradStops = tone === "high" ? ["#10B981", "#2DD4A8"] : tone === "mid" ? ["#FF8A00", "#FFB020"] : ["#FF1F5A", "#FF4D79"];
  const circ = 2 * Math.PI * 69;
  const dashOff = (circ - (score / 100) * circ).toFixed(2);
  const startDeg = 165;
  const midRad = ((startDeg + (score / 100) * 180) * Math.PI) / 180;
  const bxPct = (((90 + 70 * Math.cos(midRad)) / 180) * 100).toFixed(2);
  const byPct = (((90 + 70 * Math.sin(midRad)) / 180) * 100).toFixed(2);
  const b = ats?.breakdown || { contact: 0, sections: 0, keywords: 0, impact: 0, readability: 0 };
  const barRow = (lbl, val, max) => `<div class="ats-bar-row"><span>${lbl}</span><div class="ats-track"><div class="ats-fill" style="width:${Math.round((val / max) * 100)}%;"></div></div><span class="mono" style="text-align:right;font-weight:600;">${val}/${max}</span></div>`;

  const allFixes = ats?.missingInfo || [];
  const topFixes = allFixes.slice(0, 3);
  const extraFixes = allFixes.slice(3);
  const renderFix = (m) => `<div class="ri-fix-item"><span class="ri-fix-dot ${m.level}"></span><div><strong>${esc(m.item)}</strong><div class="card-sub">${esc(m.fix)}</div></div></div>`;
  const fixesHtml = allFixes.length
    ? `${topFixes.map(renderFix).join("")}${extraFixes.length ? `<details class="ri-more"><summary>Show ${extraFixes.length} more check${extraFixes.length === 1 ? "" : "s"} ▾</summary><div class="check-list">${extraFixes.map(renderFix).join("")}</div></details>` : ""}`
    : `<div class="check-item ok"><div><strong>Resume looks solid</strong><div class="card-sub">Run the Job Optimizer tab to tailor keywords before each application.</div></div></div>`;

  const skills = fields.skills || [];
  const certs = fields.certifications || [];
  const matchedKws = ats?.matchedKeywords || [];
  const missKws = poolGaps.length ? poolGaps : (ats?.missingKeywords || []).map((k) => ({ skill: k, count: 0 }));
  const kwTotal = matchedKws.length + missKws.length;
  const kwPct = kwTotal ? Math.round((matchedKws.length / kwTotal) * 100) : 0;

  // Quick-pick real lines/bullets from active resume for Bullet Rewriter
  const sampleBullets = String(activeResume?.extracted_text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 24 && l.length <= 180 && (/^[-•*▪◦]/.test(l) || /\b(worked|built|tested|developed|automated|created|managed|designed|led|implemented|reduced|improved)\b/i.test(l)))
    .slice(0, 5);

  const resRows = resumes
    .map((r) => {
      const sc = Number(r.ats_score || 0);
      const words = Number(r.word_count || 0) || (r.extracted_text ? String(r.extracted_text).trim().split(/\s+/).length : 0);
      return `<tr>
        <td><strong>${esc(r.version_label)}</strong>${r.target_role ? `<div class="co-sub">${esc(r.target_role)}</div>` : `<div class="co-sub">General</div>`}</td>
        <td class="mono" style="font-size:11.5px;">${esc(r.filename || "resume.txt")}</td>
        <td><span class="pill ${sc >= 80 ? "mint" : sc >= 60 ? "peach" : sc > 0 ? "coral" : "gray"}">${sc > 0 ? `${sc}/100` : "—"}</span></td>
        <td class="mono" style="font-size:12px;">${words}</td>
        <td>${r.is_active ? `<span class="pill mint">Active</span>` : `<span class="pill gray">Archived</span>`}</td>
        <td><div class="row-actions">
          <button class="btn btn-light btn-xs" type="button" onclick="openResumeEditor(${r.id})">Edit</button>
          <a class="btn btn-light btn-xs" href="/api/resume/${r.id}/download">Download</a>
          ${r.is_active ? "" : `<button class="btn btn-light btn-xs" type="button" onclick="activateResume(${r.id})">Activate</button>`}
          ${!r.is_active && resumes.length > 1 ? `<button class="btn btn-soft-danger btn-xs" type="button" onclick="deleteResume(${r.id})">Delete</button>` : ""}
        </div></td>
      </tr>`;
    })
    .join("") || `<tr><td colspan="6" style="color:var(--muted);text-align:center;padding:28px;">No resume versions yet.</td></tr>`;

  const verOpts = resumes.map((r) => `<option value="${r.id}">${esc(r.version_label)}${r.target_role ? ` — ${esc(r.target_role)}` : ""}</option>`).join("");
  const jobOpts = targetJobs.map((j) => `<option value="${j.job_id}">${esc(j.title)} — ${esc(j.company)} (${Math.round(j.score || 0)}%)</option>`).join("");

  const resumeMetaData = resumes.map((r) => ({
    id: r.id,
    label: r.version_label,
    filename: r.filename || "resume.txt",
    target_role: r.target_role || "",
    text: String(r.extracted_text || ""),
    is_active: Boolean(r.is_active),
  }));

  const overviewBody = hasResume
    ? `
      <div class="ri-grid-2">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">ATS Compatibility</div><div class="card-sub">${ats?.wordCount || 0} words · ${ats?.bulletCount || 0} bullets · ${ats?.metricCount || 0} metrics</div></div>
            <span class="pill ${score >= 80 ? "mint" : score >= 60 ? "peach" : "coral"}">${esc(grade)}</span>
          </div>
          <div class="ats-hero">
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
              <div class="ats-gauge" role="img" aria-label="ATS score ${score} out of 100">
                <svg class="ats-gauge-svg" viewBox="0 0 180 180">
                  <defs>
                    <linearGradient id="atsGreenGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="${gradStops[0]}"/>
                      <stop offset="100%" stop-color="${gradStops[1]}"/>
                    </linearGradient>
                  </defs>
                  <circle class="ats-gauge-halo" cx="90" cy="90" r="84"/>
                  <circle class="ats-gauge-track" cx="90" cy="90" r="69"/>
                  ${score > 0 ? `<circle class="ats-gauge-arc" cx="90" cy="90" r="69" stroke="url(#atsGreenGrad)" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOff}" transform="rotate(${startDeg} 90 90)"/>` : ""}
                </svg>
                <div class="ats-gauge-center">
                  <span class="ats-ring-lbl">ATS Score</span>
                  <span class="ats-ring-num">${score}<small>/100</small></span>
                </div>
                ${score > 0 ? `<span class="ats-badge-dot" style="left:${bxPct}%;top:${byPct}%;">${score}%</span>` : ""}
              </div>
              <div class="ats-caption">
                <strong>${esc(grade)} compatibility</strong>
                <span>${score >= 85 ? "Ready to apply to top matches" : "Optimize again to get your best score"}</span>
              </div>
            </div>
            <div class="ats-bars">
              ${barRow("Contact", b.contact, 20)}
              ${barRow("Structure", b.sections, 20)}
              ${barRow("Keywords", b.keywords, 25)}
              ${barRow("Impact", b.impact, 20)}
              ${barRow("Readability", b.readability, 15)}
            </div>
          </div>
          <div class="ri-contact-row">
            <span class="${fields.email ? "ok" : ""}">Email ${fields.email ? "✓" : "—"}</span>
            <span class="${fields.phone ? "ok" : ""}">Phone ${fields.phone ? "✓" : "—"}</span>
            <span class="${fields.linkedin ? "ok" : ""}">LinkedIn ${fields.linkedin ? "✓" : "—"}</span>
            <span class="${fields.github ? "ok" : ""}">GitHub ${fields.github ? "✓" : "—"}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><div class="card-title">Priority Fixes</div><div class="card-sub">Highest-impact improvements first</div></div>
            <span class="pill ${allFixes.length ? "peach" : "mint"}">${allFixes.length}</span>
          </div>
          <div class="check-list">${fixesHtml}</div>
        </div>
      </div>

      <div class="ri-grid-3">
        <div class="ri-mini-card">
          <div class="card-head"><div class="card-title">Skills</div><span class="pill lav">${skills.length}</span></div>
          <div class="chips">${skills.slice(0, 8).map((s) => `<span class="chip hit">${esc(s)}</span>`).join("") || `<span class="card-sub">None detected</span>`}${skills.length > 8 ? `<button type="button" class="chip" style="cursor:pointer;" onclick="riTab('keywords')">+${skills.length - 8} more</button>` : ""}</div>
        </div>
        <div class="ri-mini-card">
          <div class="card-head"><div class="card-title">Experience &amp; Education</div></div>
          <div style="font-size:13px;font-weight:600;">${fields.experience_years ? `${fields.experience_years}+ years experience` : "Experience years not stated"}</div>
          <div class="card-sub">${esc((fields.education || [])[0] || "Education not detected")}</div>
        </div>
        <div class="ri-mini-card">
          <div class="card-head"><div class="card-title">Certifications</div><span class="pill gray">${certs.length}</span></div>
          <div class="chips">${certs.slice(0, 4).map((c) => `<span class="chip">${esc(c)}</span>`).join("") || `<span class="card-sub">Add certs like ISTQB, AWS, or Postman to stand out.</span>`}</div>
        </div>
      </div>`
    : `
      <div class="ri-drop-empty" id="ri-dropzone">
        <div style="font-size:16px;font-weight:700;">Upload your resume to unlock Resume Intelligence</div>
        <div class="card-sub" style="max-width:440px;">Supports PDF, DOCX, and TXT. Parsed right in your browser—extracts skills, experience, education, certifications, ATS score, and missing keywords.</div>
        <div class="row-actions">
          <button type="button" class="btn btn-dark" onclick="document.getElementById('resume-file').click()">Upload PDF / DOCX</button>
          <button type="button" class="btn btn-light" onclick="openResumeEditor(0)">Paste Text Instead</button>
        </div>
      </div>`;

  const content = `
    <input id="resume-file" type="file" accept=".pdf,.docx,.txt" style="display:none;" onchange="parseUploadedResume()">
    <script type="application/json" id="ri-versions-data">${sjson(resumeMetaData)}</script>

    <div class="head-row">
      <div>
        <h1 class="head-title">Resume Intelligence</h1>
        <div class="head-sub">Clean ATS scoring, keyword gaps, bullet rewriter, job tailoring, and version control.</div>
      </div>
      <div class="head-actions">
        <button type="button" class="btn btn-light" onclick="openResumeEditor(${activeResume ? activeResume.id : 0})">${hasResume ? "Edit Text" : "Paste Resume"}</button>
        <button type="button" class="btn btn-dark" onclick="document.getElementById('resume-file').click()">↑ Upload PDF / DOCX</button>
      </div>
    </div>

    ${hasResume ? `
    <div class="ri-strip">
      <div class="ri-strip-left">
        <span class="pill mint">Active · ${esc(activeResume.version_label)}</span>
        <span class="ri-file">${esc(activeResume.filename || "resume.txt")}</span>
        <span class="ri-meta">${esc(activeResume.target_role || profile?.current_role || "General")} · ${ats?.wordCount || 0} words · ${skills.length} skills</span>
      </div>
      <div class="row-actions">
        <button type="button" class="btn btn-light btn-xs" onclick="syncResumeToProfile()">Sync Profile</button>
        <a class="btn btn-light btn-xs" href="/api/resume/${activeResume.id}/download">Download</a>
        <button type="button" class="btn btn-light btn-xs" onclick="openResumeEditor(0)">+ New Version</button>
      </div>
    </div>` : ""}

    <div class="ri-tabs" role="tablist">
      <button type="button" class="ri-tab active" data-ri="overview" onclick="riTab('overview')">Overview</button>
      <button type="button" class="ri-tab" data-ri="keywords" onclick="riTab('keywords')">Keywords</button>
      <button type="button" class="ri-tab" data-ri="bullets" onclick="riTab('bullets')">Bullets</button>
      <button type="button" class="ri-tab" data-ri="optimize" onclick="riTab('optimize')">Job Optimizer</button>
      <button type="button" class="ri-tab" data-ri="compare" onclick="riTab('compare')">Compare</button>
      <button type="button" class="ri-tab" data-ri="history" onclick="riTab('history')">History (${resumes.length})</button>
    </div>

    <section class="ri-panel active" id="ri-overview">${overviewBody}</section>

    <section class="ri-panel" id="ri-keywords">
      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Keyword Coverage vs. Your Matched Jobs</div><div class="card-sub">${matchedKws.length} matched · ${missKws.length} missing across your top roles</div></div>
          <div class="row-actions">
            <span class="pill ${kwPct >= 70 ? "mint" : kwPct >= 45 ? "peach" : "coral"}">${kwPct}% coverage</span>
            <button type="button" class="btn btn-dark btn-xs" onclick="riTab('optimize')">Optimize for Job →</button>
          </div>
        </div>
        <div class="ri-cov-bar"><div class="ri-cov-fill" style="width:${kwPct}%;"></div></div>
      </div>
      <div class="two-col">
        <div class="card">
          <div class="card-head"><div class="card-title">Matched in Resume</div><span class="pill mint">${matchedKws.length}</span></div>
          <div class="chips">${matchedKws.map((k) => `<span class="chip hit">${esc(k)}</span>`).join("") || `<span class="card-sub">No keywords matched yet.</span>`}</div>
        </div>
        <div class="card">
          <div class="card-head">
            <div class="card-title">Missing Keywords</div>
            <div class="row-actions">
              ${missKws.length ? `<button type="button" class="btn btn-light btn-xs" data-t="${esc(missKws.slice(0, 10).map((g) => g.skill).join(", "))}" onclick="copyText(this.dataset.t)">Copy Top 10</button>` : ""}
              <span class="pill coral">${missKws.length}</span>
            </div>
          </div>
          <div class="chips">${missKws.map((g) => `<span class="chip gap">${esc(g.skill)}${g.count ? ` · ${g.count}` : ""}</span>`).join("") || `<span class="card-sub">Great overlap with your job pool!</span>`}</div>
        </div>
      </div>
    </section>

    <section class="ri-panel" id="ri-bullets">
      <div class="ri-grid-2">
        <div class="card">
          <div class="card-head"><div><div class="card-title">Bullet Rewriter</div><div class="card-sub">Turn passive tasks into strong, measurable ATS bullets.</div></div></div>
          <div class="field"><label class="label">Draft Bullet Point</label><textarea id="br-in" class="textarea" style="min-height:92px;" placeholder="e.g., Worked on selenium automation scripts for regression testing"></textarea></div>
          <div class="form-grid">
            <div class="field"><label class="label">Target Role</label><input id="br-role" class="input" value="${esc(profile?.current_role || "SDET")}"></div>
            <div class="field"><label class="label">Keywords (comma separated)</label><input id="br-kws" class="input" placeholder="Playwright, CI/CD, SQL"></div>
          </div>
          <div><button type="button" class="btn btn-dark" onclick="genBullets()">Generate 3 Variants</button></div>
          ${sampleBullets.length ? `
          <div class="modal-sec" style="margin-bottom:2px;">Or pick a line from your resume</div>
          <div class="ri-pick-list">
            ${sampleBullets.map((line) => `<button type="button" class="ri-pick" data-line="${esc(line)}" onclick="pickBullet(this.dataset.line)">${esc(line.slice(0, 120))}${line.length > 120 ? "…" : ""}</button>`).join("")}
          </div>` : ""}
        </div>

        <div class="card">
          <div class="card-head"><div class="card-title">Improved Versions</div><span class="pill lav">3 styles</span></div>
          <div id="br-out" class="col-stack" style="gap:10px;">
            <div class="card-sub" style="padding:18px 0;">Enter or pick a bullet on the left, then click <strong>Generate 3 Variants</strong>.</div>
          </div>
        </div>
      </div>
    </section>

    <section class="ri-panel" id="ri-optimize">
      <div class="card">
        <div class="card-head"><div><div class="card-title">Job-Specific Optimizer</div><div class="card-sub">Pick a matched role to reveal exact keyword gaps, a tailored summary, and suggested bullets.</div></div></div>
        <div class="row-actions">
          <select id="opt-job" class="select" style="flex:1;min-width:240px;">${jobOpts || `<option value="">No matched jobs yet</option>`}</select>
          <button type="button" class="btn btn-dark" onclick="runJobOpt()">Optimize</button>
        </div>
        <div id="opt-out" class="col-stack" style="gap:12px;"></div>
      </div>
    </section>

    <section class="ri-panel" id="ri-compare">
      <div class="card">
        <div class="card-head"><div><div class="card-title">Compare Versions</div><div class="card-sub">Inspect ATS score delta, skills added/removed, and line differences.</div></div></div>
        ${resumes.length >= 2
          ? `<div class="row-actions">
              <select id="cmp-a" class="select" style="flex:1;min-width:180px;">${verOpts}</select>
              <span style="color:var(--muted);font-weight:700;">vs</span>
              <select id="cmp-b" class="select" style="flex:1;min-width:180px;">${verOpts}</select>
              <button type="button" class="btn btn-dark" onclick="runCompare()">Compare</button>
            </div>`
          : `<div class="alert info">Save at least <strong>2 resume versions</strong> (for different roles) using <strong>+ New Version</strong> or <strong>Job Optimizer</strong> to compare them here.</div>`}
        <div id="cmp-out" class="col-stack" style="gap:12px;"></div>
      </div>
    </section>

    <section class="ri-panel" id="ri-history">
      <section class="card flush">
        <div class="card-head" style="padding:16px 20px;border-bottom:1px solid var(--line);">
          <div><div class="card-title">Version History</div><div class="card-sub">Keep tailored copies per role and switch active anytime.</div></div>
          <button type="button" class="btn btn-light btn-sm" onclick="openResumeEditor(0)">+ New Version</button>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Version &amp; Role</th><th>File</th><th>ATS</th><th>Words</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${resRows}</tbody>
          </table>
        </div>
      </section>
    </section>`;

  const scripts = `
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"></script>
  <script>
    var riVersions = [];
    try { riVersions = JSON.parse(document.getElementById("ri-versions-data")?.textContent || "[]"); } catch (e) {}
    var riActiveId = ${activeResume ? activeResume.id : 0};

    function riTab(name) {
      var valid = ["overview", "keywords", "bullets", "optimize", "compare", "history"];
      if (!valid.includes(name)) name = "overview";
      document.querySelectorAll(".ri-tab").forEach(function (b) { b.classList.toggle("active", b.dataset.ri === name); });
      document.querySelectorAll(".ri-panel").forEach(function (p) { p.classList.toggle("active", p.id === "ri-" + name); });
      try { history.replaceState(history.state, "", location.pathname + location.search + "#" + name); } catch (e) {}
    }
    if (location.hash) riTab(location.hash.slice(1));

    var cmpB = document.getElementById("cmp-b");
    if (cmpB && cmpB.options.length > 1) cmpB.selectedIndex = 1;

    var dz = document.getElementById("ri-dropzone");
    if (dz) {
      dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("dragover"); });
      dz.addEventListener("dragleave", function () { dz.classList.remove("dragover"); });
      dz.addEventListener("drop", function (e) {
        e.preventDefault();
        dz.classList.remove("dragover");
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) readResumeFile(f);
      });
    }

    function openResumeEditor(id) {
      var rec = id ? riVersions.find(function (x) { return x.id === id; }) : (riVersions.find(function (x) { return x.is_active; }) || null);
      var isNew = id === 0 || !rec;
      var curText = rec ? rec.text : "";
      var curRole = rec ? rec.target_role : "";
      var curFile = isNew ? "resume.txt" : rec.filename;
      var wcnt = curText.trim() ? curText.trim().split(/\\s+/).length : 0;
      openModal(
        '<h2 class="modal-h">' + (isNew ? "New Resume Version" : "Edit " + escJs(rec.label)) + '</h2>'
        + '<div class="modal-sub">Update in place or save as a separate role-specific version.</div>'
        + '<div class="form-grid" style="margin-top:14px;">'
        + '<div class="field"><label class="label">Target Role</label><input id="ed-role" class="input" value="' + escJs(curRole) + '" placeholder="e.g., SDET, QA Engineer"></div>'
        + '<div class="field"><label class="label">Label / Filename</label><input id="ed-file" class="input" value="' + escJs(curFile) + '"></div>'
        + '<div class="field field-wide"><div class="card-head"><label class="label">Resume Text</label><span class="card-sub mono" id="ed-wc">' + wcnt + ' words</span></div>'
        + '<textarea id="ed-text" class="textarea" style="min-height:260px;font-family:var(--font-mono);font-size:12px;" oninput="updateEdWc()">' + escJs(curText) + '</textarea></div>'
        + '</div>'
        + '<div class="row-actions" style="justify-content:flex-end;margin-top:14px;">'
        + '<button class="btn btn-light" type="button" onclick="closeModal()">Cancel</button>'
        + (!isNew && rec ? '<button class="btn btn-light" type="button" onclick="saveResumeEdits(' + rec.id + ')">Save Changes</button>' : '')
        + '<button class="btn btn-dark" type="button" onclick="saveNewResumeFromEditor()">Save as New Version</button>'
        + '</div>'
      );
    }
    function updateEdWc() {
      var t = (document.getElementById("ed-text")?.value || "").trim();
      var el = document.getElementById("ed-wc");
      if (el) el.textContent = (t ? t.split(/\\s+/).length : 0) + " words";
    }
    async function saveResumeEdits(id) {
      var text = document.getElementById("ed-text")?.value || "";
      var role = (document.getElementById("ed-role")?.value || "").trim();
      var fname = (document.getElementById("ed-file")?.value || "resume.txt").trim();
      if (!text.trim()) { toast("Resume text cannot be empty"); return; }
      var r = await fetch("/api/resume/" + id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: text, target_role: role, filename: fname }) });
      var d = await r.json();
      if (r.ok) { toast("Updated · ATS " + d.ats_score + "/100"); closeModal(); setTimeout(function () { location.reload(); }, 350); }
      else toast(d.error || "Update failed");
    }
    async function saveNewResumeFromEditor() {
      var text = document.getElementById("ed-text")?.value || "";
      var role = (document.getElementById("ed-role")?.value || "").trim();
      var fname = (document.getElementById("ed-file")?.value || "resume.txt").trim();
      if (!text.trim()) { toast("Paste resume text first"); return; }
      var r = await fetch("/api/resume/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: text, target_role: role, filename: fname, size_kb: Math.round(text.length / 1024) }) });
      var d = await r.json();
      if (r.ok) { toast("Saved " + d.version + " · ATS " + d.ats_score + "/100"); closeModal(); setTimeout(function () { location.reload(); }, 350); }
      else toast(d.error || "Save failed");
    }

    async function parseUploadedResume() {
      var inp = document.getElementById("resume-file");
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      await readResumeFile(file);
      inp.value = "";
    }
    async function readResumeFile(file) {
      toast("Reading " + file.name + "...");
      var text = "";
      var lower = file.name.toLowerCase();
      try {
        if (lower.endsWith(".pdf")) {
          if (!window.pdfjsLib) { toast("PDF reader failed to load — refresh and try again"); return; }
          var buf = await file.arrayBuffer();
          var pdf = await pdfjsLib.getDocument({ data: buf, useWorkerFetch: false, isEvalSupported: false }).promise;
          for (var i = 1; i <= Math.min(pdf.numPages, 8); i++) {
            var page = await pdf.getPage(i);
            var content = await page.getTextContent();
            text += content.items.map(function (it) { return it.str; }).join(" ") + "\\n";
          }
        } else if (lower.endsWith(".docx")) {
          if (!window.mammoth) { toast("DOCX reader failed to load — refresh and try again"); return; }
          var dbuf = await file.arrayBuffer();
          var res = await mammoth.extractRawText({ arrayBuffer: dbuf });
          text = res.value || "";
        } else {
          text = await file.text();
        }
      } catch (err) {
        toast("Could not read file: " + (err && err.message ? err.message : "unknown error"));
        return;
      }
      if (!text.trim()) { toast("No readable text found (scanned image PDFs need OCR)"); return; }
      window._pendingExtract = { text: text, filename: file.name, sizeKb: Math.round(file.size / 1024) };
      var r = await fetch("/api/resume/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text }) });
      var d = await r.json();
      if (!r.ok) { toast("Analysis failed"); return; }
      var ex = d.extracted || {};
      var ats = d.ats || {};
      openModal(
        '<h2 class="modal-h">Review Extracted Resume</h2>'
        + '<div class="modal-sub">' + escJs(file.name) + ' · ATS <strong>' + (ats.score || 0) + '/100 (' + escJs(ats.grade || "") + ')</strong></div>'
        + '<div class="field" style="margin-top:12px;"><label class="label">Target Role (optional)</label><input id="up-role" class="input" value="' + escJs((ex.roles && ex.roles[0]) || "") + '" placeholder="e.g., SDET, QA Engineer"></div>'
        + '<div class="modal-sec">Skills (' + ((ex.skills || []).length) + ')</div><div class="chips">' + ((ex.skills || []).slice(0, 14).map(function (s) { return '<span class="chip hit">' + escJs(s) + '</span>'; }).join("") || '<span class="card-sub">None found</span>') + '</div>'
        + '<div class="modal-sec">Certifications (' + ((ex.certifications || []).length) + ')</div><div class="chips">' + ((ex.certifications || []).map(function (c) { return '<span class="chip">' + escJs(c) + '</span>'; }).join("") || '<span class="card-sub">None detected</span>') + '</div>'
        + '<div class="row-actions" style="justify-content:flex-end;margin-top:16px;">'
        + '<button class="btn btn-light" type="button" onclick="closeModal()">Cancel</button>'
        + '<button class="btn btn-dark" type="button" onclick="commitUpload(false)">Save Version</button>'
        + '<button class="btn btn-dark" type="button" onclick="commitUpload(true)">Save &amp; Sync Profile</button>'
        + '</div>'
      );
    }
    async function commitUpload(syncProf) {
      var meta = window._pendingExtract;
      if (!meta) return;
      var role = (document.getElementById("up-role")?.value || "").trim();
      var r = await fetch("/api/resume/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: meta.text, target_role: role, filename: meta.filename, size_kb: meta.sizeKb }) });
      if (!r.ok) { toast("Save failed"); return; }
      var d = await r.json();
      if (syncProf) await fetch("/api/resume/sync-profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: meta.text }) });
      toast("Saved " + d.version + " · ATS " + d.ats_score + "/100");
      closeModal();
      setTimeout(function () { location.reload(); }, 400);
    }
    async function syncResumeToProfile() {
      var r = await fetch("/api/resume/sync-profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      var d = await r.json();
      if (r.ok) toast("Synced " + d.extracted_skills + " skills & rescored " + d.rescored + " jobs");
      else toast(d.error || "Sync failed");
    }

    async function activateResume(id) {
      var r = await fetch("/api/resume/" + id + "/activate", { method: "POST" });
      if (r.ok) { toast("Active resume switched"); setTimeout(function () { location.reload(); }, 300); }
    }
    async function deleteResume(id) {
      if (!confirm("Delete this archived resume version?")) return;
      var r = await fetch("/api/resume/" + id, { method: "DELETE" });
      if (r.ok) { toast("Version deleted"); setTimeout(function () { location.reload(); }, 300); }
    }

    function pickBullet(line) {
      var el = document.getElementById("br-in");
      if (el) { el.value = line; el.focus(); }
    }
    async function genBullets() {
      var bullet = (document.getElementById("br-in")?.value || "").trim();
      if (!bullet) { toast("Enter or pick a bullet first"); return; }
      var role = (document.getElementById("br-role")?.value || "").trim();
      var keywords = (document.getElementById("br-kws")?.value || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      var r = await fetch("/api/resume/bullets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bullet: bullet, role: role, keywords: keywords }) });
      var d = await r.json();
      if (!r.ok) { toast("Could not generate bullets"); return; }
      document.getElementById("br-out").innerHTML = (d.bullets || []).map(function (b) {
        return '<div class="bullet-card"><div class="card-head"><span class="pill lav">' + escJs(b.style) + '</span>'
          + '<div class="row-actions"><button class="btn btn-light btn-xs" type="button" data-t="' + escJs(b.text) + '" onclick="copyText(this.dataset.t)">Copy</button>'
          + (riActiveId ? '<button class="btn btn-dark btn-xs" type="button" data-t="' + escJs(b.text) + '" onclick="appendToActive(this.dataset.t)">+ Add to Active</button>' : '')
          + '</div></div><div style="font-size:13px;line-height:1.5;">• ' + escJs(b.text) + '</div></div>';
      }).join("");
    }
    function copyText(t) { navigator.clipboard?.writeText(t); toast("Copied"); }
    async function appendToActive(t) {
      var rec = riVersions.find(function (x) { return x.id === riActiveId; });
      if (!rec) return;
      var nextText = (rec.text.trim() ? rec.text.trim() + "\\n" : "") + "• " + t;
      var r = await fetch("/api/resume/" + rec.id, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: nextText, target_role: rec.target_role, filename: rec.filename }) });
      if (r.ok) { rec.text = nextText; toast("Appended to " + rec.label); }
      else toast("Could not append bullet");
    }

    async function runJobOpt() {
      var jobId = parseInt(document.getElementById("opt-job")?.value || "0", 10);
      if (!jobId) { toast("Select a job first"); return; }
      var rec = riVersions.find(function (x) { return x.is_active; });
      var r = await fetch("/api/resume/optimize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: jobId, text: rec ? rec.text : "" }) });
      var d = await r.json();
      if (!r.ok) { toast(d.error || "Optimization failed"); return; }
      window._lastOpt = d;
      document.getElementById("opt-out").innerHTML =
        '<div class="alert ' + (d.atsScore >= 75 ? "ok" : "warn") + '">ATS match for <strong>' + escJs(d.job.title) + '</strong> @ ' + escJs(d.job.company) + ': <strong>' + d.atsScore + '/100 (' + escJs(d.grade) + ')</strong></div>'
        + '<div class="two-col">'
        + '<div class="ri-mini-card"><div class="label">Matched (' + d.matchedKeywords.length + ')</div><div class="chips">' + (d.matchedKeywords.map(function (k) { return '<span class="chip hit">' + escJs(k) + '</span>'; }).join("") || '<span class="card-sub">None</span>') + '</div></div>'
        + '<div class="ri-mini-card"><div class="label">Missing (' + d.missingKeywords.length + ')</div><div class="chips">' + (d.missingKeywords.map(function (k) { return '<span class="chip gap">' + escJs(k) + '</span>'; }).join("") || '<span class="card-sub">Full overlap!</span>') + '</div></div></div>'
        + '<div class="bullet-card"><div class="card-head"><span class="label">Tailored Summary</span><button class="btn btn-light btn-xs" type="button" data-t="' + escJs(d.suggestedSummary) + '" onclick="copyText(this.dataset.t)">Copy</button></div><div style="font-size:13px;line-height:1.5;">' + escJs(d.suggestedSummary) + '</div></div>'
        + '<div class="bullet-card"><div class="label">Suggested Bullets</div>' + d.suggestedBullets.map(function (b) { return '<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;font-size:13px;"><span>• ' + escJs(b) + '</span><button class="btn btn-light btn-xs" type="button" data-t="' + escJs(b) + '" onclick="copyText(this.dataset.t)">Copy</button></div>'; }).join("") + '</div>'
        + '<div class="row-actions" style="justify-content:space-between;"><span class="card-sub">' + escJs(d.tip) + '</span><button type="button" class="btn btn-dark" onclick="applyOptToNewVersion()">Save Tailored Version</button></div>';
    }
    async function applyOptToNewVersion() {
      var d = window._lastOpt;
      if (!d) return;
      var rec = riVersions.find(function (x) { return x.is_active; });
      var base = rec ? rec.text.trim() : "";
      var tailored = "SUMMARY\\n" + d.suggestedSummary + "\\n\\nTAILORED HIGHLIGHTS (" + d.job.company + ")\\n" + d.suggestedBullets.map(function (b) { return "• " + b; }).join("\\n") + "\\n\\n" + base;
      var r = await fetch("/api/resume/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ extracted_text: tailored, target_role: d.job.title, filename: "tailored-" + d.job.id + ".txt", size_kb: Math.round(tailored.length / 1024) }) });
      if (r.ok) { var res = await r.json(); toast("Saved tailored " + res.version + "!"); location.hash = "history"; setTimeout(function () { location.reload(); }, 400); }
    }

    async function runCompare() {
      var a = parseInt(document.getElementById("cmp-a")?.value || "0", 10);
      var b = parseInt(document.getElementById("cmp-b")?.value || "0", 10);
      if (!a || !b || a === b) { toast("Pick two different versions"); return; }
      var r = await fetch("/api/resume/compare", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ a_id: a, b_id: b }) });
      var d = await r.json();
      if (!r.ok) { toast(d.error || "Compare failed"); return; }
      var dt = function (n, suf) { return n >= 0 ? '<span class="pill mint">+' + n + suf + '</span>' : '<span class="pill coral">' + n + suf + '</span>'; };
      document.getElementById("cmp-out").innerHTML =
        '<div class="ri-grid-3">'
        + '<div class="stat-tile lav"><div><div class="tile-num">' + d.a.ats + ' → ' + d.b.ats + '</div><div class="tile-sub">ATS ' + dt(d.atsDelta, ' pts') + '</div></div></div>'
        + '<div class="stat-tile peach"><div><div class="tile-num">' + d.a.words + ' → ' + d.b.words + '</div><div class="tile-sub">Words ' + dt(d.wordsDelta, '') + '</div></div></div>'
        + '<div class="stat-tile mint"><div><div class="tile-num">+' + d.skillsAdded.length + ' / -' + d.skillsRemoved.length + '</div><div class="tile-sub">Skills Delta</div></div></div></div>'
        + '<div class="two-col">'
        + '<div class="ri-mini-card"><div class="label">Added Skills</div><div class="chips">' + (d.skillsAdded.map(function (s) { return '<span class="chip hit">+' + escJs(s) + '</span>'; }).join("") || '<span class="card-sub">None</span>') + '</div></div>'
        + '<div class="ri-mini-card"><div class="label">Removed Skills</div><div class="chips">' + (d.skillsRemoved.map(function (s) { return '<span class="chip gap">-' + escJs(s) + '</span>'; }).join("") || '<span class="card-sub">None</span>') + '</div></div></div>'
        + '<div class="diff-grid">'
        + '<div class="ri-mini-card"><div class="label">Removed from ' + escJs(d.a.label) + '</div>' + (d.removedLines.map(function (l) { return '<div class="diff-line rem">− ' + escJs(l) + '</div>'; }).join("") || '<span class="card-sub">No removed lines</span>') + '</div>'
        + '<div class="ri-mini-card"><div class="label">Added in ' + escJs(d.b.label) + '</div>' + (d.addedLines.map(function (l) { return '<div class="diff-line add">+ ' + escJs(l) + '</div>'; }).join("") || '<span class="card-sub">No added lines</span>') + '</div></div>';
    }
  </script>`;

  return { content, scripts };
}

export function renderProfilePage({ profile, user }) {
  const roles = safeJsonArr(profile?.roles_json);
  const places = safeJsonArr(profile?.places_json);
  const skills = safeJsonArr(profile?.skills_json);
  const edu = safeJsonArr(profile?.education_json);
  const avatarSlug = resolveAvatarSlug(profile, user);

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Profile &amp; Preferences</h1>
        <div class="head-sub">Manage your avatar, target roles, preferred locations, skills, and minimum match threshold.</div>
      </div>
      <a href="/resume" class="btn btn-light">Open Resume Intelligence →</a>
    </div>

    <div class="avatar-bar">
      <div class="avatar-bar-left">
        <div class="avatar-preview"><img id="profile-avatar-img" src="/avatars/${avatarSlug}.webp" alt="${esc(avatarLabel(avatarSlug))}" data-avatar-img></div>
        <div>
          <div style="font-weight:700;font-size:14px;">Profile Avatar</div>
          <div class="card-sub">Currently using <strong id="profile-avatar-label">${esc(avatarLabel(avatarSlug))}</strong> · 35 animal icons available.</div>
        </div>
      </div>
      <button type="button" class="btn btn-light" onclick="openAvatarPicker()">Change Avatar</button>
    </div>

    <div class="card">
      <form onsubmit="saveProfile(event)" style="display:flex;flex-direction:column;gap:14px;">
        <div class="card-head">
          <div><div class="card-title">Job Matching Preferences</div><div class="card-sub">Saving automatically rescores the entire job pool for you.</div></div>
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
    </div>`;

  const scripts = `<script>
    var CF_AVATARS = ${sjson(ANIMAL_AVATARS)};
    var cfCurAvatar = ${sjson(avatarSlug)};
    function cfAvatarLabel(s) { return String(s || "").split("-").map(w => w ? w[0].toUpperCase() + w.slice(1) : "").join(" "); }
    function openAvatarPicker() {
      const cells = CF_AVATARS.map(slug =>
        '<button type="button" class="avatar-opt' + (slug === cfCurAvatar ? ' selected' : '') + '" data-av="' + slug + '" onclick="pickAvatar(this.dataset.av)">'
        + '<img src="/avatars/' + slug + '.webp" alt="' + escJs(cfAvatarLabel(slug)) + '" loading="lazy">'
        + '<span>' + escJs(cfAvatarLabel(slug)) + '</span></button>'
      ).join("");
      openModal('<h2 class="modal-h">Choose Your Profile Avatar</h2>'
        + '<div class="modal-sub">Pick any animal icon — it updates across your sidebar and dashboard instantly.</div>'
        + '<div class="avatar-grid">' + cells + '</div>');
    }
    async function pickAvatar(slug) {
      const r = await fetch("/api/profile/avatar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar: slug }) });
      if (!r.ok) { toast("Could not update avatar"); return; }
      cfCurAvatar = slug;
      const src = "/avatars/" + slug + ".webp";
      document.querySelectorAll("img[data-avatar-img]").forEach(img => { img.src = src; img.alt = cfAvatarLabel(slug); });
      const lbl = document.getElementById("profile-avatar-label");
      if (lbl) lbl.textContent = cfAvatarLabel(slug);
      closeModal();
      toast("Avatar updated to " + cfAvatarLabel(slug));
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
      if (r.ok) toast("Profile saved & job pool rescored!");
      else toast("Save failed");
    }
  </script>`;

  return { content, scripts };
}

export function renderMatchesPage({ matches = [], minScore = 70 }) {
  const cards = matches.length
    ? matches.map((m) => {
      const url = safeUrl(m.job_url);
      const hit = safeJsonArr(m.matched_skills_json).slice(0, 5);
      const miss = safeJsonArr(m.missing_skills_json).slice(0, 4);
      const sc = Math.round(m.score || 0);
      return `<div class="match-card">
        <div class="card-head">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            ${renderCompanyBadge(m.company, m.hr_email)}
            <div style="min-width:0;">
              ${url ? `<a class="co-title" href="${esc(url)}" target="_blank" rel="noopener">${esc(m.title)}</a>` : `<span class="co-title">${esc(m.title)}</span>`}
              <div class="co-sub">${esc(m.company)} · ${esc(m.location || "Remote")}</div>
            </div>
          </div>
          <span class="pill ${sc >= 85 ? "mint" : sc >= 70 ? "lav" : "peach"}">${sc}% Fit</span>
        </div>
        <div class="card-sub">${esc(m.ai_summary || "Matched based on skills, experience, and location.")}</div>
        <div class="chips">${hit.map((s) => `<span class="chip hit">${esc(s)}</span>`).join("")}${miss.map((s) => `<span class="chip gap">-${esc(s)}</span>`).join("")}</div>
        <div class="row-actions" style="justify-content:space-between;margin-top:auto;">
          ${statusPill(m.status)}
          <div class="row-actions">
            <a href="/resume" class="btn btn-light btn-xs">Optimize Resume</a>
            ${m.hr_email ? `<a href="/emails?job=${m.job_id}" class="btn btn-soft-mint btn-xs">Draft Email</a>` : `<a href="/jobs" class="btn btn-dark btn-xs">View Role</a>`}
          </div>
        </div>
      </div>`;
    }).join("")
    : `<div class="empty"><strong>No high-fit matches yet</strong><p class="card-sub">Update your skills and target roles in <a href="/profile">Profile &amp; Preferences</a>, then rescore the pool.</p></div>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">AI Job Matches</h1>
        <div class="head-sub">Top ${matches.length} roles ranked by fit score (threshold ${minScore}% · Skills 60%, Experience 20%, Location 20%).</div>
      </div>
      <div class="head-actions">
        <a href="/jobs" class="btn btn-light">Browse All Jobs</a>
        <a href="/resume" class="btn btn-dark">Resume Intelligence</a>
      </div>
    </div>
    <div class="match-card-grid">${cards}</div>`;

  return { content, scripts: "" };
}

export function renderInterviewsPage({ prep, upcomingEvents = [] }) {
  const techCards = (prep?.tech || []).map((t) => `<div class="prep-card"><div class="prep-q">${esc(t.q)}</div><div class="prep-hint">💡 ${esc(t.hint)}</div></div>`).join("");
  const behCards = (prep?.behavioral || []).map((t) => `<div class="prep-card"><div class="prep-q">${esc(t.q)}</div><div class="prep-hint">⭐ ${esc(t.hint)}</div></div>`).join("");
  const evHtml = upcomingEvents.length
    ? upcomingEvents.slice(0, 6).map((e) => `<div class="prep-card" style="flex-direction:row;align-items:center;justify-content:space-between;gap:10px;">
        <div><strong>${esc(e.title)}</strong><div class="card-sub">${esc(e.company || "Reminder")} · ${esc(String(e.starts_at || "").slice(0, 16).replace("T", " "))}</div></div>
        <a href="/api/events/${e.id}/ics" class="btn btn-light btn-xs">.ics</a>
      </div>`).join("")
    : `<div class="card-sub">No interviews scheduled yet. Add one in your Calendar.</div>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Interview Preparation</h1>
        <div class="head-sub">Role-tailored questions for <strong>${esc(prep?.role || "your target role")}</strong>, STAR prompts, and upcoming rounds.</div>
      </div>
      <div class="head-actions">
        <a href="/calendar" class="btn btn-dark">Open Full Calendar</a>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-head"><div class="card-title">Technical Practice</div><span class="pill lav">${(prep?.tech || []).length} prompts</span></div>
        <div class="col-stack" style="gap:10px;">${techCards}</div>
      </div>
      <div class="col-stack">
        <div class="card">
          <div class="card-head"><div class="card-title">Behavioral &amp; STAR Prompts</div><span class="pill mint">${(prep?.behavioral || []).length} prompts</span></div>
          <div class="col-stack" style="gap:10px;">${behCards}</div>
        </div>
        <div class="card">
          <div class="card-head"><div class="card-title">Upcoming Interviews</div><a href="/calendar" class="kpi-action">Schedule +</a></div>
          <div class="col-stack" style="gap:8px;">${evHtml}</div>
        </div>
      </div>
    </div>`;

  return { content, scripts: "" };
}

export function renderRoadmapPage({ roadmap, funnel }) {
  const stageCards = (roadmap?.stages || []).map((st) => `
    <div class="stage-card ${st.tone}">
      <div class="card-head"><span class="pill gray">${esc(st.phase)}</span></div>
      <div><div class="card-title" style="font-size:16px;">${esc(st.title)}</div><div class="card-sub" style="margin-top:3px;">${esc(st.goal)}</div></div>
      <div class="col-stack" style="gap:8px;">
        ${st.items.map((it) => `<div class="stage-task"><div><strong>${esc(it.skill)}</strong>${it.count ? ` <span class="card-sub">(${it.count} jobs)</span>` : ""}<div class="card-sub">${esc(it.task)}</div></div></div>`).join("")}
      </div>
    </div>`).join("");

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Career Roadmap</h1>
        <div class="head-sub">A personalized 6-week plan generated directly from the real skill gaps in your matched jobs.</div>
      </div>
      <div class="head-actions">
        <a href="/analysis" class="btn btn-light">Full Analytics Funnel</a>
        <a href="/copilot" class="btn btn-dark">Ask AI Copilot</a>
      </div>
    </div>

    <section class="tile-row-4">
      <div class="stat-tile lav"><div><div class="tile-num">${roadmap?.curCount || 0}</div><div class="tile-sub">Skills on Profile</div></div></div>
      <div class="stat-tile peach"><div><div class="tile-num">${funnel?.matched || 0}</div><div class="tile-sub">Matched Roles</div></div></div>
      <div class="stat-tile coral"><div><div class="tile-num">${funnel?.interview || 0}</div><div class="tile-sub">Interviews</div></div></div>
      <div class="stat-tile mint"><div><div class="tile-num">${funnel?.offer || 0}</div><div class="tile-sub">Offers</div></div></div>
    </section>

    <div class="roadmap-grid">${stageCards}</div>

    <div class="card">
      <div class="card-head"><div class="card-title">Top In-Demand Skills Across Your Pool</div></div>
      <div class="chips">${(roadmap?.demandTop || []).map((s) => `<span class="chip hit">${esc(s.skill)} · ${s.count} jobs</span>`).join("") || `<span class="card-sub">Score jobs in Find Jobs to populate market demand.</span>`}</div>
    </div>`;

  return { content, scripts: "" };
}

export function renderCopilotPage({ profile }) {
  const firstName = (profile?.display_name || "there").split(/\s+/)[0];
  const cards = [
    {
      title: "ATS Score Check",
      desc: "Check your active resume score & top fixes.",
      prompt: "How is my ATS score?",
      icon: `<svg viewBox="0 0 24 24"><path d="M9 11l3 3 8-8"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
    },
    {
      title: "Rewrite Bullets",
      desc: "Turn tasks into measurable impact lines.",
      prompt: "Improve my resume bullet: worked on playwright regression tests",
      icon: `<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    },
    {
      title: "Skill Gap Analysis",
      desc: "Spot missing skills across matched roles.",
      prompt: "What skill gaps should I learn?",
      icon: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>`,
    },
    {
      title: "Interview Prep",
      desc: "Get technical & STAR practice questions.",
      prompt: "Give me interview questions",
      icon: `<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`,
    },
    {
      title: "Draft HR Email",
      desc: "Generate a ready-to-send outreach note.",
      prompt: "Draft an outreach email",
      icon: `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
    },
    {
      title: "Pipeline Snapshot",
      desc: "Summarize matches, replies & next steps.",
      prompt: "Give me a summary of my job pipeline",
      icon: `<svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>`,
    },
  ];
  const orbHtml = (sm = false) => `<div class="cp-orb-wrap${sm ? " sm" : ""}" aria-hidden="true"><div class="cp-orb"><span class="cp-orb-shine"></span></div></div>`;
  const cardsHtml = cards
    .map(
      (c) => `<button type="button" class="cp-card" data-prompt="${esc(c.prompt)}" onclick="cpAsk(this.dataset.prompt)">
        <span class="cp-card-ico">${c.icon}</span>
        <div>
          <div class="cp-card-title">${esc(c.title)}</div>
          <div class="cp-card-desc">${esc(c.desc)}</div>
        </div>
      </button>`
    )
    .join("");

  const content = `
    <div class="cp-shell" id="cp-shell">
      <div class="cp-top-bar">
        <div class="cp-top-brand">${orbHtml(true)}<span>AI Copilot</span></div>
        <button type="button" class="btn btn-light btn-xs" onclick="cpReset()">+ New Chat</button>
      </div>

      <div class="cp-stage">
        <div class="cp-hero">
          ${orbHtml(false)}
          <h1 class="cp-title">Welcome, ${esc(firstName)}</h1>
          <p class="cp-sub">Ask anything about your resume, matches, or interviews.<br>Not sure where to start?</p>
        </div>
        <div class="cp-grid">${cardsHtml}</div>
      </div>

      <div class="cp-log" id="cp-log" role="log" aria-live="polite"></div>

      <form class="cp-composer" onsubmit="cpSend(event)">
        <textarea id="cp-in" class="cp-textarea" rows="2" placeholder="Write your message ..." onkeydown="cpKey(event)"></textarea>
        <div class="cp-composer-bar">
          <div class="cp-tools">
            <button type="button" class="cp-ico-btn" onclick="cpReset()" title="New chat" aria-label="New chat">
              <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <a class="cp-ico-btn" href="/resume" title="Open Resume Intelligence" aria-label="Open Resume Intelligence">
              <svg viewBox="0 0 24 24"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
            </a>
            <a class="cp-ico-btn" href="/jobs" title="Browse jobs" aria-label="Browse jobs">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            </a>
          </div>
          <button type="submit" class="cp-send-btn" title="Send message" aria-label="Send message">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
      </form>
    </div>`;

  const scripts = `<script>
    function cpFormatText(raw) {
      var safe = escJs(raw);
      return safe.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");
    }
    function cpAdd(text, who) {
      var shell = document.getElementById("cp-shell");
      var log = document.getElementById("cp-log");
      if (!log || !shell) return null;
      shell.classList.add("has-chat");
      var row = document.createElement("div");
      row.className = "cp-msg-row " + who;
      if (who === "bot") {
        row.innerHTML = '<div class="cp-orb-wrap sm" aria-hidden="true"><div class="cp-orb"><span class="cp-orb-shine"></span></div></div><div class="cp-msg bot">' + cpFormatText(text) + '</div>';
      } else {
        row.innerHTML = '<div class="cp-msg user">' + escJs(text) + '</div>';
      }
      log.appendChild(row);
      log.scrollTop = log.scrollHeight;
      return row;
    }
    function cpAddTyping() {
      var log = document.getElementById("cp-log");
      if (!log) return null;
      var row = document.createElement("div");
      row.className = "cp-msg-row bot";
      row.innerHTML = '<div class="cp-orb-wrap sm" aria-hidden="true"><div class="cp-orb"><span class="cp-orb-shine"></span></div></div><div class="cp-msg bot"><span class="cp-typing"><i></i><i></i><i></i></span></div>';
      log.appendChild(row);
      log.scrollTop = log.scrollHeight;
      return row;
    }
    function cpReset() {
      var shell = document.getElementById("cp-shell");
      var log = document.getElementById("cp-log");
      var inp = document.getElementById("cp-in");
      if (log) log.innerHTML = "";
      if (shell) shell.classList.remove("has-chat");
      if (inp) { inp.value = ""; inp.focus(); }
    }
    async function cpAsk(q) {
      var prompt = String(q || "").trim();
      if (!prompt) return;
      cpAdd(prompt, "user");
      var typing = cpAddTyping();
      try {
        var r = await fetch("/api/copilot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: prompt }) });
        var d = await r.json();
        if (typing) typing.remove();
        cpAdd(r.ok ? (d.reply || "Done.") : (d.error || "Could not respond."), "bot");
      } catch (err) {
        if (typing) typing.remove();
        cpAdd("Network error — please try again.", "bot");
      }
    }
    function cpKey(e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        cpSend(e);
      }
    }
    function cpSend(e) {
      e.preventDefault();
      var inp = document.getElementById("cp-in");
      if (!inp) return;
      var q = (inp.value || "").trim();
      if (!q) return;
      inp.value = "";
      cpAsk(q);
    }
  </script>`;

  return { content, scripts };
}

export function renderSecurityPage({ user, resendEnabled, audits = [] }) {
  const auditRows = audits.length
    ? audits.map((a) => `<tr>
        <td class="mono" style="font-size:11.5px;color:var(--muted);">${esc(String(a.created_at || "").slice(0, 19).replace("T", " "))}</td>
        <td><strong>${esc(a.action)}</strong></td>
        <td><span class="pill gray">${esc(a.object_type || "account")}</span></td>
      </tr>`).join("")
    : `<tr><td colspan="3" style="color:var(--muted);padding:20px;text-align:center;">No security events recorded yet.</td></tr>`;

  const content = `
    <div class="head-row">
      <div>
        <h1 class="head-title">Privacy &amp; Security</h1>
        <div class="head-sub">Account verification, recent activity audit log, DPDP Act policy, and permanent account erasure.</div>
      </div>
      <a href="/settings" class="btn btn-light">Manage Integrations</a>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-head"><div class="card-title">Account Security</div><span class="pill ${user?.email_verified ? "mint" : "peach"}">${user?.email_verified ? "Email Verified" : "Unverified"}</span></div>
        <div class="card-sub">Signed in as: <strong>${esc(user?.email || user?.username || "")}</strong></div>
        <div class="card-sub">${resendEnabled ? "Email verification & reset links are active." : "Set RESEND_API_KEY and MAIL_FROM secrets to enable outbound verification emails."}</div>
        <div class="row-actions">
          <a href="/privacy" class="btn btn-light">Privacy Policy</a>
        </div>
      </div>

      <div class="card" style="border-color:var(--coral);background:var(--coral-soft);">
        <div class="card-head"><div class="card-title" style="color:var(--coral-ink);">Delete Account &amp; Data</div></div>
        <p class="card-sub" style="color:var(--coral-ink);">Permanently erases your profile, resumes, job matches, emails, calendar events, and connections.</p>
        <form onsubmit="deleteAccount(event)" class="row-actions">
          <input id="del-confirm" class="input" style="max-width:200px;background:var(--surface);" placeholder="Type DELETE to confirm" required>
          <button type="submit" class="btn btn-soft-danger" style="background:var(--coral-ink);border-color:var(--coral-ink);color:var(--surface);">Delete Forever</button>
        </form>
      </div>
    </div>

    <section class="card flush">
      <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);"><div class="card-title">Recent Security Activity</div></div>
      <table class="table"><thead><tr><th>Timestamp (UTC)</th><th>Event</th><th>Target</th></tr></thead><tbody>${auditRows}</tbody></table>
    </section>`;

  const scripts = `<script>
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
