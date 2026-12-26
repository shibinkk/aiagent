export const APP_CSS = `
:root {
  --outer-bg: #ECEDF2;
  --sidebar-bg: #F5F6F9;
  --surface: #FFFFFF;
  --surface-2: #F8F9FB;
  --surface-hover: #F1F2F6;
  --ink: #111318;
  --ink-2: #4A4F5C;
  --muted: #848A99;
  --faint: #B0B5C2;
  --line: #ECEEF3;
  --line-strong: #DCE0E8;

  /* Exact pastel tokens inspired by the 3 reference screenshots */
  --lav: #E6E2FF;
  --lav-soft: #F3F1FF;
  --lav-ink: #5744B8;
  --peach: #FFECCB;
  --peach-soft: #FFF6E6;
  --peach-ink: #A36413;
  --coral: #FADAD5;
  --coral-soft: #FDF0EE;
  --coral-ink: #B44137;
  --mint: #D1F2E4;
  --mint-soft: #EAF9F2;
  --mint-ink: #1C7A58;
  --sky: #DCEEFF;
  --sky-soft: #EFF6FF;
  --sky-ink: #245F9E;

  --btn-dark: #111318;
  --btn-dark-hover: #252831;
  --btn-dark-ink: #FFFFFF;

  --font-sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  --r-sm: 10px;
  --r-md: 14px;
  --r-lg: 18px;
  --r-xl: 22px;
  --r-pill: 9999px;

  --shadow-shell: 0 24px 60px -24px rgba(17, 19, 24, 0.14), 0 2px 10px rgba(17, 19, 24, 0.04);
  --shadow-pill: 0 2px 6px rgba(17, 19, 24, 0.06);
  --shadow-card: 0 1px 3px rgba(17, 19, 24, 0.03);
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --t: 180ms var(--ease);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-sans);
  font-size: 13.5px;
  line-height: 1.48;
  color: var(--ink);
  background: #ECEEF3;
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}
.tabular { font-variant-numeric: tabular-nums; }
.mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }

/* ── Top Navigation Progress Hairline ── */
.nav-progress {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 2.5px;
  z-index: 900;
  pointer-events: none;
  opacity: 0;
  transition: opacity 160ms ease;
}
.nav-progress.active { opacity: 1; }
.nav-progress-bar {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #6E5CE6, #3D8FE0, #2EB585);
  transition: width 360ms cubic-bezier(0.16, 1, 0.3, 1);
  border-radius: 0 3px 3px 0;
}

/* ── Full-Screen Gray Canvas + Inset White Rounded Sheet (matches demo image) ── */
.app-outer {
  padding: 0;
  min-height: 100vh;
  background: #ECEEF3;
}
.app-frame {
  display: flex;
  height: 100vh;
  width: 100%;
  max-width: none;
  margin: 0;
  background: #ECEEF3;
  overflow: hidden;
}

/* ── Left Sidebar (GPU-Smooth Flex Width, Fixed x=36px Icon Axis) ── */
.sidebar {
  position: relative;
  width: 244px;
  flex-shrink: 0;
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  background: #ECEEF3;
  border-right: none;
  padding: 0 0 10px;
  display: flex;
  flex-direction: column;
  contain: layout style;
  will-change: width;
  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
html.side-collapsed .sidebar { width: 72px; }
html.no-side-anim .sidebar,
html.no-side-anim .sidebar * { transition: none !important; }

.side-top {
  height: 58px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px 4px 20px;
  border-bottom: none;
  position: sticky;
  top: 0;
  background: #ECEEF3;
  z-index: 6;
  transition: padding 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.side-scroll {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 12px 8px;
  flex: 1 0 auto;
  z-index: 2;
}
.side-active-pill {
  position: absolute;
  top: 0;
  left: 12px;
  right: 12px;
  height: 36px;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--shadow-pill);
  pointer-events: none;
  z-index: 1;
  opacity: 0;
  transform: translate3d(0, 0, 0);
  will-change: transform, opacity;
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}
.side-active-pill.ready { opacity: 1; }
.sidebar.side-has-pill .side-link.active {
  background: transparent;
  box-shadow: none;
}
.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--ink);
  min-width: 0;
  max-width: 170px;
  overflow: hidden;
  white-space: nowrap;
  opacity: 1;
  transform: translateX(0);
  transition: opacity 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1), max-width 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.brand-hex {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.brand-name { font-size: 14px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
.side-collapse {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 160ms ease, color 160ms ease, border-color 160ms ease, transform 140ms ease;
}
.side-collapse:hover { background: var(--surface); border-color: var(--line); color: var(--ink); }
.side-collapse:active { transform: scale(0.92); }
.side-collapse svg { transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1); }
html.side-collapsed .side-collapse svg { transform: rotate(180deg); }

.brand-name, .side-heading, .side-link-text, .side-badge, .side-kbd, .acct-meta {
  transition: opacity 170ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
html.side-collapsed .brand-link {
  opacity: 0;
  max-width: 0;
  transform: translateX(-8px);
  pointer-events: none;
}
html.side-collapsed .side-top { justify-content: center; padding: 10px 0 4px; gap: 0; }
html.side-collapsed .side-heading,
html.side-collapsed .side-link-text,
html.side-collapsed .acct-meta {
  opacity: 0;
  transform: translateX(-6px);
  pointer-events: none;
}
html.side-collapsed .side-badge,
html.side-collapsed .side-kbd {
  opacity: 0;
  transform: scale(0.75);
  pointer-events: none;
}

.side-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(17, 19, 24, 0.28);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  z-index: 190;
  opacity: 0;
  pointer-events: none;
  transition: opacity 240ms ease;
}
.side-backdrop.open { opacity: 1; pointer-events: auto; }

.side-group { display: flex; flex-direction: column; gap: 2px; }
.side-heading {
  font-size: 11px;
  font-weight: 600;
  color: var(--faint);
  height: 18px;
  line-height: 14px;
  padding: 0 16px 4px;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
}
.side-link {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 36px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  color: var(--ink-2);
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  transition: background-color 150ms ease, color 150ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
  border: none;
  background: transparent;
  cursor: pointer;
  width: 100%;
  text-align: left;
  font-family: inherit;
  white-space: nowrap;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}
.side-link svg {
  width: 16px;
  height: 16px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
  opacity: 0.78;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease;
}
.side-link:hover { background: rgba(255, 255, 255, 0.56); color: var(--ink); }
.side-link:hover svg { opacity: 1; transform: scale(1.06); }
.side-link:active { transform: scale(0.985); }
.side-link.active {
  background: var(--surface);
  color: var(--ink);
  font-weight: 600;
  box-shadow: var(--shadow-pill);
}
.sidebar.side-has-pill .side-link.active:hover { background: transparent; }
.side-link.active svg { opacity: 1; }
.side-link-text { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.side-badge {
  margin-left: auto;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: var(--r-pill);
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.side-kbd {
  margin-left: auto;
  font-size: 10px;
  color: var(--faint);
  background: #ECEEF3;
  padding: 2px 5px;
  border-radius: 5px;
  font-weight: 600;
  flex-shrink: 0;
}

.side-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 12px 0;
  border-top: 1px solid var(--line);
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}
.acct-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 7px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--ink);
  overflow: hidden;
  white-space: nowrap;
  transition: background-color 150ms ease, transform 150ms ease;
}
.acct-card:hover { background: rgba(255, 255, 255, 0.72); }
.acct-card:active { transform: scale(0.985); }
.acct-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--lav);
  color: var(--lav-ink);
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
  overflow: hidden;
  border: 1.5px solid rgba(17, 19, 24, 0.06);
}
.acct-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.acct-meta { min-width: 0; flex: 1; line-height: 1.25; }
.acct-name { font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.acct-role { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ── Inset Fixed-Frame White Rounded Panel (Internal Scroll Only) ── */
.main-pane {
  flex: 1 1 0%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #f6f7fa;
  border-radius: 24px;
  border: 1px solid #E3E6EE;
  margin: 12px 12px 12px 0;
  height: calc(100vh - 24px);
  overflow: hidden;
  contain: layout style;
  box-shadow: 0 4px 20px -8px rgba(17, 19, 24, 0.06);
}

.topbar {
  flex-shrink: 0;
  z-index: 40;
  height: 50px;
  margin: 12px 20px 6px;
  padding: 0 14px 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #FFFFFF;
  box-shadow: 0 2px 10px -4px rgba(17, 19, 24, 0.04);
  gap: 12px;
}
.crumb { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--muted); }
.crumb strong { color: var(--ink); font-weight: 600; }
.top-icons { display: flex; align-items: center; gap: 8px; }
.circle-btn {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-2);
  display: grid;
  place-items: center;
  cursor: pointer;
  text-decoration: none;
  transition: background var(--t), border-color var(--t), color var(--t);
  position: relative;
}
.circle-btn:hover { background: var(--surface-2); border-color: var(--line-strong); color: var(--ink); }
.circle-btn svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.mobile-toggle { display: none; }

.page-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px 24px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  width: 100%;
  scrollbar-width: thin;
  scrollbar-color: #D5D9E2 transparent;
}
.sidebar { scrollbar-width: thin; scrollbar-color: #D5D9E2 transparent; }
.page-body::-webkit-scrollbar, .sidebar::-webkit-scrollbar { width: 6px; height: 6px; }
.page-body::-webkit-scrollbar-track, .sidebar::-webkit-scrollbar-track { background: transparent; }
.page-body::-webkit-scrollbar-thumb, .sidebar::-webkit-scrollbar-thumb { background: #D5D9E2; border-radius: 99px; }
.page-body::-webkit-scrollbar-thumb:hover, .sidebar::-webkit-scrollbar-thumb:hover { background: #B8BECB; }

/* ── Page Heading Row ── */
.head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.head-title-wrap { display: flex; align-items: center; gap: 12px; }
.head-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--lav), var(--sky));
  color: var(--ink);
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  flex-shrink: 0;
  overflow: hidden;
  border: 2px solid var(--surface);
  box-shadow: 0 2px 10px -2px rgba(17, 19, 24, 0.14);
}
.head-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* ── Animal Profile Avatar Picker ── */
.avatar-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 18px;
  border-radius: var(--r-lg);
  border: 1px solid var(--line);
  background: var(--surface);
  flex-wrap: wrap;
}
.avatar-bar-left { display: flex; align-items: center; gap: 14px; }
.avatar-preview {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--lav-soft);
  border: 2px solid var(--line-strong);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.avatar-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.avatar-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
  max-height: 360px;
  overflow-y: auto;
  padding: 4px 2px;
}
.avatar-opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border-radius: 14px;
  border: 1.5px solid var(--line);
  background: var(--surface-2);
  color: var(--ink-2);
  cursor: pointer;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  transition: transform 150ms var(--ease), border-color 150ms ease, background 150ms ease, box-shadow 150ms ease;
}
.avatar-opt img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; display: block; }
.avatar-opt:hover { transform: translateY(-2px); border-color: var(--lav-ink); background: var(--lav-soft); color: var(--ink); }
.avatar-opt.selected { border-color: var(--btn-dark); background: var(--lav-soft); color: var(--ink); box-shadow: 0 0 0 2px var(--lav); }
@media (max-width: 560px) { .avatar-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.head-title { font-size: 24px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.2; }
.head-sub { font-size: 12.5px; color: var(--muted); margin-top: 2px; }
.head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

/* ── Unified 3-Tier Button & Control Sizing (exact match with inputs) ── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 38px;
  padding: 0 18px;
  border-radius: var(--r-pill);
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.005em;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid transparent;
  text-decoration: none;
  transition: background var(--t), border-color var(--t), transform var(--t), box-shadow var(--t);
  white-space: nowrap;
  flex-shrink: 0;
  vertical-align: middle;
}
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 1.85; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
.btn-dark { background: var(--btn-dark); border-color: var(--btn-dark); color: var(--btn-dark-ink); }
.btn-dark:hover { background: var(--btn-dark-hover); border-color: var(--btn-dark-hover); box-shadow: 0 4px 12px rgba(17, 19, 24, 0.14); }
.btn-light { background: var(--surface); color: var(--ink); border-color: var(--line-strong); }
.btn-light:hover { background: var(--surface-2); border-color: #C7CCD8; }
.btn-soft-danger { background: var(--coral-soft); border-color: #F4D5D0; color: var(--coral-ink); }
.btn-soft-danger:hover { background: var(--coral); }
.btn-soft-mint { background: var(--mint-soft); border-color: #CEEADF; color: var(--mint-ink); }
.btn-soft-mint:hover { background: var(--mint); }
.btn-sm { height: 34px; padding: 0 14px; font-size: 12.5px; }
.btn-xs { height: 30px; padding: 0 12px; font-size: 12px; }
.btn-block { width: 100%; height: 40px; }

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color var(--t), color var(--t), background var(--t);
}
.filter-pill:hover { border-color: #C7CCD8; background: var(--surface-2); color: var(--ink); }
.filter-pill .cnt {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: var(--r-pill);
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* ── Overview: Top 3 Sparkline KPI Cards (Image 2) ── */
.kpi-row-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.kpi-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  box-shadow: var(--shadow-card);
  min-height: 104px;
}
.kpi-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.kpi-label { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600; color: var(--ink-2); }
.kpi-label svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.7; }
.kpi-label.lav svg { color: var(--lav-ink); }
.kpi-label.sky svg { color: var(--sky-ink); }
.kpi-label.mint svg { color: var(--mint-ink); }
.kpi-action { font-size: 11.5px; color: var(--muted); text-decoration: none; font-weight: 500; }
.kpi-action:hover { color: var(--ink); }
.kpi-foot { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; }
.kpi-big { font-size: 26px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; font-variant-numeric: tabular-nums; }
.kpi-sub { font-size: 11.5px; color: var(--muted); margin-top: 4px; }
.act-split { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; }
.act-item { display: flex; flex-direction: column; gap: 3px; }
.act-num { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
.act-tag { font-size: 11px; color: var(--muted); display: inline-flex; align-items: center; gap: 5px; }
.dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
.dot.mint { background: #2EB585; }
.dot.coral { background: #E36B5E; }
.dot.lav { background: #7D6AE8; }
.dot.peach { background: #E6A43B; }
.dot.sky { background: #3D8FE0; }

/* ── Overview: 4 Pastel Horizontal Tiles (Image 2) ── */
.tile-row-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.stat-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 15px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: var(--ink);
  transition: transform var(--t), border-color var(--t);
}
.stat-tile:hover { transform: translateY(-1px); border-color: var(--line-strong); }
.stat-tile.lav { background: var(--lav-soft); border-color: #E7E3FA; }
.stat-tile.peach { background: var(--peach-soft); border-color: #F6E6CA; }
.stat-tile.coral { background: var(--coral-soft); border-color: #F5DDD9; }
.stat-tile.mint { background: var(--mint-soft); border-color: #D6EFE3; }
.tile-ico {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--surface);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}
.tile-ico svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.7; }
.stat-tile.lav .tile-ico { color: var(--lav-ink); }
.stat-tile.peach .tile-ico { color: var(--peach-ink); }
.stat-tile.coral .tile-ico { color: var(--coral-ink); }
.stat-tile.mint .tile-ico { color: var(--mint-ink); }
.tile-num { font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.2; }
.tile-sub { font-size: 11.5px; color: var(--muted); }
.tile-chev { margin-left: auto; color: var(--faint); font-size: 15px; }

/* ── Generic Cards & Panels ── */
.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex-shrink: 0;
  box-shadow: var(--shadow-card);
}
.card.flush { padding: 0; gap: 0; overflow: hidden; }
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.card-title { font-size: 14.5px; font-weight: 700; letter-spacing: -0.015em; }
.card-sub { font-size: 12px; color: var(--muted); }

/* ── Clean Tables ── */
.table-wrap { overflow-x: auto; }
.table { width: 100%; border-collapse: collapse; font-size: 13px; }
.table th {
  text-align: left;
  padding: 10px 18px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--faint);
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
.table td {
  padding: 12px 18px;
  border-bottom: 1px solid #F2F4F7;
  vertical-align: middle;
}
.table tbody tr:hover td { background: #FAFBFD; }
.table tbody tr:last-child td { border-bottom: none; }

.co-cell { display: flex; align-items: center; gap: 10px; min-width: 210px; }
.init-circle {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid var(--line);
}
.init-circle .co-logo-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 4px;
  background: #FFFFFF;
  border-radius: inherit;
  display: block;
}
.init-circle.c0 { background: var(--lav); color: var(--lav-ink); }
.init-circle.c1 { background: var(--peach); color: var(--peach-ink); }
.init-circle.c2 { background: var(--mint); color: var(--mint-ink); }
.init-circle.c3 { background: var(--coral); color: var(--coral-ink); }
.init-circle.c4 { background: var(--sky); color: var(--sky-ink); }
.co-title { font-weight: 600; color: var(--ink); text-decoration: none; display: inline-block; }
.co-title:hover { color: var(--lav-ink); }
.co-sub { font-size: 11.5px; color: var(--muted); }

/* ── Pastel Status Pills ── */
.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: var(--r-pill);
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}
.pill.mint { background: var(--mint-soft); color: var(--mint-ink); }
.pill.peach { background: var(--peach-soft); color: var(--peach-ink); }
.pill.coral { background: var(--coral-soft); color: var(--coral-ink); }
.pill.lav { background: var(--lav-soft); color: var(--lav-ink); }
.pill.sky { background: var(--sky-soft); color: var(--sky-ink); }
.pill.gray { background: #F2F3F7; color: var(--ink-2); }
.pill.cap { text-transform: capitalize; }

/* ── Calendar & Schedule Split (Image 1 Exact Match) ── */
.cal-split {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) 300px;
  gap: 22px;
  align-items: start;
}
.month-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.month-pill {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  text-decoration: none;
  transition: background var(--t), color var(--t);
}
.month-pill:hover { background: var(--surface-hover); color: var(--ink); }
.month-pill.active { background: var(--btn-dark); color: var(--btn-dark-ink); }

.timeline { display: flex; flex-direction: column; border-top: 1px solid var(--line); }
.tday-row {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  align-items: start;
}
.tday-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
}
.tday-num.today { background: var(--btn-dark); color: var(--btn-dark-ink); }
.tday-events { display: flex; flex-wrap: wrap; gap: 10px; }
.tday-empty { font-size: 12px; color: var(--faint); padding-top: 4px; }

.ev-card {
  flex: 1 1 200px;
  max-width: 260px;
  border-radius: 14px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none;
  color: var(--ink);
  transition: transform var(--t);
}
.ev-card:hover { transform: translateY(-2px); }
.ev-card.lavender { background: var(--lav); }
.ev-card.peach { background: var(--peach); }
.ev-card.coral { background: var(--coral); }
.ev-card.mint { background: var(--mint); }
.ev-card.sky { background: var(--sky); }
.ev-top { display: flex; align-items: center; gap: 8px; }
.ev-code {
  background: #fff;
  padding: 3px 7px;
  border-radius: 8px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--ink);
}
.ev-time { font-size: 11px; font-weight: 600; color: var(--ink-2); }
.ev-inner {
  background: rgba(255, 255, 255, 0.88);
  border-radius: 10px;
  padding: 8px 10px;
  line-height: 1.3;
}
.ev-title { font-size: 12.5px; font-weight: 600; color: var(--ink); }
.ev-sub { font-size: 11px; color: var(--muted); }
.ev-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.ev-chip {
  background: rgba(255, 255, 255, 0.9);
  padding: 2px 8px;
  border-radius: var(--r-pill);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-2);
  text-decoration: none;
}

/* ── Mini Monthly Calendar (Image 1 & Image 3) ── */
.mini-cal {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 16px;
}
.mini-cal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 13.5px;
  font-weight: 700;
}
.mini-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  text-align: center;
}
.mini-dow { font-size: 10.5px; font-weight: 600; color: var(--faint); padding-bottom: 6px; }
.mini-day {
  position: relative;
  height: 30px;
  display: grid;
  place-items: center;
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 50%;
  color: var(--ink-2);
  text-decoration: none;
}
.mini-day.muted { color: #D0D4DE; }
.mini-day.active { background: var(--btn-dark); color: var(--btn-dark-ink); font-weight: 700; }
.mini-dot {
  position: absolute;
  bottom: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--lav-ink);
}
.mini-day.active .mini-dot { background: #fff; }
.mini-meta { margin-top: 10px; font-size: 11.5px; color: var(--muted); display: flex; align-items: center; gap: 6px; }

.upcoming-list { display: flex; flex-direction: column; gap: 8px; }
.up-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  text-decoration: none;
  color: var(--ink);
}
.up-card.lavender { background: var(--lav); }
.up-card.mint { background: var(--mint); }
.up-card.peach { background: var(--peach); }
.up-card.coral { background: var(--coral); }
.up-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
.up-days {
  background: #fff;
  padding: 3px 8px;
  border-radius: var(--r-pill);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink-2);
  white-space: nowrap;
}

/* ── Approvals / Pipeline (Image 3 Exact Match) ── */
.pipe-split {
  display: grid;
  grid-template-columns: 290px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.strip-card {
  border-radius: 14px;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid var(--line);
}
.strip-card.mint { background: var(--mint-soft); border-color: #D7EFE3; }
.strip-card.peach { background: var(--peach-soft); border-color: #F5E6CB; }
.strip-card.lav { background: var(--lav-soft); border-color: #E7E3FA; }
.strip-ticks { display: flex; gap: 3px; align-items: center; }
.tick { width: 3.5px; height: 22px; border-radius: 3px; background: rgba(17, 19, 24, 0.08); }
.strip-card.mint .tick.on { background: #2EB585; }
.strip-card.peach .tick.on { background: #D98B26; }
.strip-card.lav .tick.on { background: #7D6AE8; }

.pipe-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.pipe-col {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 260px;
}
.pipe-col-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #F2F4F7;
  font-size: 12.5px;
  font-weight: 700;
}
.pipe-person {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 8px;
  border-radius: 11px;
  border: 1px solid transparent;
  cursor: pointer;
  background: transparent;
  width: 100%;
  text-align: left;
  font-family: inherit;
  transition: background var(--t), border-color var(--t);
}
.pipe-person:hover { background: var(--surface-2); border-color: var(--line); }
.pipe-person-meta { min-width: 0; flex: 1; line-height: 1.25; }
.pipe-person-name { font-size: 12.5px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pipe-person-sub { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ── Forms & Inputs ── */
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
.col-stack { display: flex; flex-direction: column; gap: 16px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 5px; }
.field-wide { grid-column: span 2; }
.label { font-size: 11.5px; font-weight: 600; color: var(--ink-2); }
.input, .select, .textarea {
  width: 100%;
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
  background-color: var(--surface-2);
  color: var(--ink);
  font-size: 13px;
  font-family: inherit;
  outline: none;
  transition: border-color var(--t), background-color var(--t), box-shadow var(--t);
}
.input { height: 38px; padding: 0 12px; }
.select {
  height: 38px;
  padding: 0 36px 0 12px;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 11px center;
  background-size: 14px 14px;
}
.select:hover { border-color: var(--line-strong); background-color: var(--surface); }
.textarea { padding: 10px 12px; min-height: 150px; resize: vertical; line-height: 1.55; }
.input:focus, .select:focus, .textarea:focus {
  border-color: var(--btn-dark);
  background-color: var(--surface);
  box-shadow: 0 0 0 3px rgba(17, 19, 24, 0.06);
}
.select-inline {
  width: auto;
  min-width: 124px;
  height: 34px;
  padding: 0 32px 0 13px;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: var(--r-pill);
  background-color: var(--surface);
  background-position: right 10px center;
  background-size: 13px 13px;
}

input[type="file"] {
  font-family: inherit;
  font-size: 12.5px;
  color: var(--muted);
}
input[type="file"]::file-selector-button {
  height: 34px;
  padding: 0 14px;
  margin-right: 10px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background var(--t), border-color var(--t);
}
input[type="file"]::file-selector-button:hover { background: var(--surface-2); border-color: #C7CCD8; }

.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--r-pill);
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-2);
}
.chip.gap { background: var(--coral-soft); border-color: #F4D5D0; color: var(--coral-ink); }
.chip.hit { background: var(--mint-soft); border-color: #CEEADF; color: var(--mint-ink); }
.chip button { border: none; background: none; color: var(--muted); cursor: pointer; font-size: 12px; }
.chip button:hover { color: var(--coral-ink); }

.tabs { display: inline-flex; gap: 5px; flex-wrap: wrap; align-items: center; }
.tab-pill {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
  background: var(--surface-2);
  border: 1px solid transparent;
  transition: background var(--t), color var(--t), border-color var(--t);
  white-space: nowrap;
}
.tab-pill:hover { color: var(--ink); border-color: var(--line); }
.tab-pill.active { background: var(--btn-dark); color: var(--btn-dark-ink); }

.search-box { position: relative; width: 220px; }
.search-box svg { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); width: 14px; height: 14px; stroke: var(--faint); fill: none; stroke-width: 1.8; pointer-events: none; }
.search-box .input { height: 34px; padding: 0 12px 0 34px; border-radius: var(--r-pill); font-size: 12.5px; background-color: var(--surface); }

/* ── Skeleton Shimmer & Progressive Loading ── */
@keyframes cfShimmer {
  0% { background-position: -220% 0; }
  100% { background-position: 220% 0; }
}
@keyframes cfFadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.skel {
  background: linear-gradient(90deg, #F1F3F7 25%, #E6E9F0 45%, #F1F3F7 65%);
  background-size: 220% 100%;
  animation: cfShimmer 1.35s ease-in-out infinite;
  border-radius: 10px;
}
.skel-overlay {
  display: none;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  flex-direction: column;
  gap: 16px;
  padding: 14px 26px 40px;
  width: 100%;
}
.main-pane.is-loading .skel-overlay { display: flex; }
.main-pane.is-loading .page-body { display: none; }
.page-body { transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.page-body.cf-leaving { opacity: 0.42; transform: translateY(4px); pointer-events: none; }
.skel-row-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.skel-row-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.page-body > * {
  animation: cfFadeUp 230ms var(--ease) both;
}
.page-body > *:nth-child(2) { animation-delay: 25ms; }
.page-body > *:nth-child(3) { animation-delay: 50ms; }
.page-body > *:nth-child(4) { animation-delay: 75ms; }
.page-body > *:nth-child(5) { animation-delay: 100ms; }
.table tbody tr {
  animation: cfFadeUp 200ms var(--ease) both;
}
.table tbody tr:nth-child(1) { animation-delay: 20ms; }
.table tbody tr:nth-child(2) { animation-delay: 35ms; }
.table tbody tr:nth-child(3) { animation-delay: 50ms; }
.table tbody tr:nth-child(4) { animation-delay: 65ms; }
.table tbody tr:nth-child(5) { animation-delay: 80ms; }
.table tbody tr:nth-child(n+6) { animation-delay: 95ms; }

.row-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.drawer { display: none; }
.drawer.open { display: flex; }

.upload-zone {
  border: 1.5px dashed var(--line-strong);
  border-radius: var(--r-md);
  padding: 20px;
  background: var(--lav-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.alert {
  padding: 10px 14px;
  border-radius: var(--r-sm);
  font-size: 12.5px;
  font-weight: 500;
  border: 1px solid transparent;
}
.alert.err { background: var(--coral-soft); color: var(--coral-ink); border-color: #F4D5D0; }
.alert.ok { background: var(--mint-soft); color: var(--mint-ink); border-color: #CEEADF; }
.alert.warn { background: var(--peach-soft); color: var(--peach-ink); border-color: #F3DFBD; }
.alert.info { background: var(--sky-soft); color: var(--sky-ink); border-color: #D2E5FA; }

/* ── Analysis Funnel Bars ── */
.funnel-list { display: flex; flex-direction: column; gap: 10px; }
.funnel-row { display: grid; grid-template-columns: 105px 1fr 48px; align-items: center; gap: 10px; font-size: 12.5px; }
.funnel-track { height: 12px; background: #F1F3F7; border-radius: 99px; overflow: hidden; }
.funnel-fill { height: 100%; border-radius: 99px; }

/* ── Modal & Toast ── */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(17, 19, 24, 0.35);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 300;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease;
}
.modal-backdrop.open { opacity: 1; pointer-events: auto; }
.modal-box {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-xl);
  width: 100%;
  max-width: 620px;
  max-height: 88vh;
  overflow-y: auto;
  padding: 24px 26px;
  box-shadow: var(--shadow-shell);
  position: relative;
}
.modal-x {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  cursor: pointer;
}
.modal-x:hover { color: var(--ink); background: var(--surface-2); }
.modal-h { font-size: 18px; font-weight: 700; padding-right: 36px; }
.modal-sub { font-size: 12.5px; color: var(--muted); margin-top: 2px; }
.modal-sec { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin: 14px 0 6px; }
.modal-pre { background: var(--surface-2); border: 1px solid var(--line); border-radius: var(--r-sm); padding: 11px 13px; font-size: 12.5px; white-space: pre-wrap; max-height: 180px; overflow-y: auto; }

.toast {
  position: fixed;
  bottom: 22px;
  right: 22px;
  padding: 10px 18px;
  border-radius: var(--r-pill);
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  font-size: 12.5px;
  font-weight: 600;
  box-shadow: var(--shadow-shell);
  transform: translateY(14px);
  opacity: 0;
  pointer-events: none;
  transition: transform 220ms var(--ease), opacity 220ms var(--ease);
  z-index: 400;
}
.toast.show { transform: translateY(0); opacity: 1; }

/* ── Clean Minimal Split Auth Pages (Fixed Constant Height + Flat Vector Clipart) ── */
@keyframes cfFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes cfFloatSlow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
}
@keyframes cfFormIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.auth-wrap {
  min-height: 100vh;
  padding: 28px 20px;
  display: grid;
  place-items: center;
  background:
    radial-gradient(640px circle at 12% 14%, rgba(167, 152, 245, 0.18), transparent 55%),
    radial-gradient(560px circle at 88% 82%, rgba(120, 187, 250, 0.16), transparent 55%),
    radial-gradient(480px circle at 82% 14%, rgba(157, 232, 198, 0.14), transparent 55%),
    #ECEEF3;
}
.auth-frame {
  width: 100%;
  max-width: 980px;
  height: 604px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--surface);
  border-radius: 28px;
  border: 1px solid #E2E5EE;
  box-shadow: 0 32px 80px -30px rgba(17, 19, 24, 0.16), 0 4px 18px rgba(17, 19, 24, 0.04);
  overflow: hidden;
  animation: cfFadeUp 340ms var(--ease) both;
}
.auth-side {
  background: #F8F9FC;
  padding: 36px 40px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-right: 1px solid var(--line);
}
.auth-art-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin: auto 0;
  text-align: center;
}
.auth-art-svg {
  width: 100%;
  max-width: 310px;
  height: auto;
  overflow: visible;
}
.art-float { animation: cfFloat 3.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.art-float-slow { animation: cfFloatSlow 4.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.auth-tagline {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink-2);
  line-height: 1.4;
  max-width: 260px;
}
.auth-form-pane {
  padding: 32px 46px 26px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  background: #FFFFFF;
  height: 100%;
}
.auth-seg {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  background: #F3F4F8;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  gap: 4px;
  margin-bottom: 20px;
  flex-shrink: 0;
}
.auth-seg-thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc(50% - 6px);
  height: calc(100% - 8px);
  border-radius: var(--r-pill);
  background: #FFFFFF;
  box-shadow: 0 2px 8px rgba(17, 19, 24, 0.08);
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
  z-index: 0;
}
.auth-seg[data-mode="signup"] .auth-seg-thumb {
  transform: translateX(calc(100% + 4px));
}
.auth-seg a {
  position: relative;
  z-index: 1;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: var(--r-pill);
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
  background: transparent;
  transition: color 200ms ease, transform 140ms ease;
}
.auth-seg a:hover:not(.active) { color: var(--ink); }
.auth-seg a:active { transform: scale(0.97); }
.auth-seg a.active { color: var(--ink); }
.auth-form-inner {
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1 1 auto;
  min-height: 0;
  animation: cfFormIn 260ms var(--ease) both;
}
.auth-head-copy {
  transition: opacity 180ms ease, transform 220ms var(--ease);
}
.auth-head-copy.is-swapping {
  opacity: 0;
  transform: translateY(-4px);
}
.auth-panels {
  position: relative;
  overflow: hidden;
  margin: 0 -12px;
  padding: 2px 0 18px;
}
.auth-panels-track {
  display: flex;
  width: 200%;
  align-items: flex-start;
  transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.auth-panels-track[data-active="signup"] {
  transform: translateX(-50%);
}
.auth-panel {
  width: 50%;
  flex: 0 0 50%;
  padding: 0 12px;
  transition: opacity 260ms ease;
}
.auth-panel.is-inactive {
  opacity: 0;
  pointer-events: none;
}
.auth-form-pane h1 { font-size: 25px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.2; }
.auth-form-pane p.lead { font-size: 13px; color: var(--muted); margin-top: 4px; line-height: 1.45; }
.input-ico-wrap { position: relative; display: flex; align-items: center; }
.input-ico-wrap > svg.lead-ico {
  position: absolute;
  left: 13px;
  width: 16px;
  height: 16px;
  stroke: var(--faint);
  fill: none;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
  transition: stroke 160ms ease;
}
.input-ico-wrap:focus-within > svg.lead-ico { stroke: var(--ink); }
.input-ico-wrap .input {
  height: 42px;
  padding-left: 40px;
  padding-right: 40px;
  border-radius: 12px;
  font-size: 13.5px;
  transition: border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease;
}
.pw-eye {
  position: absolute;
  right: 6px;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease, transform 120ms ease;
}
.pw-eye:hover { background: var(--surface-hover); color: var(--ink); }
.pw-eye:active { transform: scale(0.92); }
.pw-eye svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.8; }

.auth-submit {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 44px;
  border-radius: var(--r-pill);
  border: 1px solid var(--btn-dark);
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  font-size: 13.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  margin-top: 2px;
  transition: transform 180ms var(--ease), box-shadow 220ms var(--ease), background 180ms ease;
}
.auth-submit::after {
  content: '';
  position: absolute;
  top: 0;
  left: -120%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transform: skewX(-20deg);
  transition: left 520ms var(--ease);
}
.auth-submit:hover { background: var(--btn-dark-hover); transform: translateY(-1.5px); box-shadow: 0 10px 24px -8px rgba(17, 19, 24, 0.38); }
.auth-submit:hover::after { left: 150%; }
.auth-submit:active { transform: translateY(0) scale(0.985); box-shadow: 0 4px 12px -4px rgba(17, 19, 24, 0.3); }

.oauth-btn {
  width: 100%;
  height: 42px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-decoration: none;
  cursor: pointer;
  transition: background 180ms ease, border-color 180ms ease, box-shadow 200ms var(--ease), transform 160ms var(--ease);
}
.oauth-btn:hover { background: var(--surface-2); border-color: #C7CCD8; transform: translateY(-1px); box-shadow: 0 6px 16px -8px rgba(17, 19, 24, 0.14); }
.oauth-btn:active { transform: scale(0.985); }
.auth-divider { display: flex; align-items: center; gap: 10px; font-size: 11px; color: var(--faint); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.auth-links { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); gap: 8px; flex-wrap: wrap; }
.auth-links a { color: var(--ink); font-weight: 600; text-decoration: none; }
.auth-links a:hover { text-decoration: underline; }
.auth-foot-note { margin-top: auto; text-align: center; font-size: 11.5px; color: var(--faint); padding-top: 12px; }
.auth-foot-note a { color: var(--muted); font-weight: 500; text-decoration: none; }
.auth-foot-note a:hover { color: var(--ink); text-decoration: underline; }
.auth-note-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%) translateY(14px);
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  padding: 10px 18px;
  border-radius: var(--r-pill);
  font-size: 12.5px;
  font-weight: 600;
  opacity: 0;
  pointer-events: none;
  transition: opacity 200ms ease, transform 220ms var(--ease);
  z-index: 500;
}
.auth-note-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
@media (max-width: 860px) {
  .auth-frame { height: auto; min-height: 0; }
  .auth-form-pane { padding: 30px 24px; }
}
.auth-links { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
.auth-links a { color: var(--ink); font-weight: 600; text-decoration: none; }
.auth-links a:hover { text-decoration: underline; }

/* ── Empty State ── */
.empty {
  border: 1px dashed var(--line-strong);
  border-radius: var(--r-lg);
  padding: 40px 24px;
  text-align: center;
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

/* ── Responsive ── */
@media (max-width: 1120px) {
  .kpi-row-3 { grid-template-columns: 1fr 1fr; }
  .tile-row-4 { grid-template-columns: 1fr 1fr; }
  .cal-split, .pipe-split { grid-template-columns: 1fr; }
  .pipe-cols { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 860px) {
  .app-outer { padding: 0; }
  .app-frame { display: block; border-radius: 0; height: auto; min-height: 100vh; overflow: visible; }
  html.side-collapsed .sidebar { width: 248px; }
  html.side-collapsed .brand-link { opacity: 1; max-width: 170px; transform: none; pointer-events: auto; }
  html.side-collapsed .side-heading, html.side-collapsed .side-link-text, html.side-collapsed .side-badge, html.side-collapsed .side-kbd, html.side-collapsed .acct-meta { opacity: 1; transform: none; pointer-events: auto; }
  html.side-collapsed .side-top { justify-content: space-between; padding: 12px 14px 4px 20px; gap: 8px; }
  .sidebar {
    position: fixed;
    left: 0; top: 0; bottom: 0;
    width: 248px;
    height: 100vh;
    border-radius: 0;
    z-index: 200;
    transform: translateX(-100%);
    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    box-shadow: var(--shadow-shell);
  }
  .main-pane { margin: 0; border-radius: 0; border: none; height: auto; min-height: 100vh; overflow: visible; box-shadow: none; }
  .sidebar.open { transform: translateX(0); }
  .mobile-toggle { display: grid; }
  .topbar { position: sticky; margin: 10px 12px 0; padding: 0 12px; border-radius: 14px; top: 10px; }
  .page-body, .skel-overlay { overflow-y: visible; padding: 18px 16px 36px; }
  .kpi-row-3, .tile-row-4, .skel-row-3, .skel-row-4, .two-col, .form-grid, .pipe-cols, .auth-frame { grid-template-columns: 1fr; }
  .field-wide { grid-column: span 1; }
  .auth-side { display: none; }
  .search-box { width: 100%; }
}
/* ── Theme Toggle Icon & Complete Dark Mode ── */
.theme-toggle .ico-sun { display: none; }
.theme-toggle .ico-moon { display: block; }
html[data-theme="dark"] .theme-toggle .ico-sun { display: block; }
html[data-theme="dark"] .theme-toggle .ico-moon { display: none; }
.auth-theme-btn {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 120;
  background: var(--surface);
  border-color: var(--line-strong);
  box-shadow: 0 4px 14px -4px rgba(17, 19, 24, 0.12);
}

html[data-theme="dark"] {
  color-scheme: dark;
  --outer-bg: #000000;
  --sidebar-bg: #000000;
  --surface: #101010;
  --surface-2: #181818;
  --surface-hover: #202020;
  --ink: #F5F5F5;
  --ink-2: #C4C4C4;
  --muted: #8A8A8A;
  --faint: #5C5C5C;
  --line: #222222;
  --line-strong: #323232;

  --lav: rgba(139, 122, 239, 0.2);
  --lav-soft: rgba(139, 122, 239, 0.11);
  --lav-ink: #C2B7FF;
  --peach: rgba(235, 169, 64, 0.2);
  --peach-soft: rgba(235, 169, 64, 0.11);
  --peach-ink: #F7C97E;
  --coral: rgba(227, 107, 94, 0.2);
  --coral-soft: rgba(227, 107, 94, 0.11);
  --coral-ink: #F5A39B;
  --mint: rgba(46, 181, 133, 0.2);
  --mint-soft: rgba(46, 181, 133, 0.11);
  --mint-ink: #72DFB6;
  --sky: rgba(75, 155, 240, 0.2);
  --sky-soft: rgba(75, 155, 240, 0.11);
  --sky-ink: #8EC5FA;

  --btn-dark: #F5F5F5;
  --btn-dark-hover: #FFFFFF;
  --btn-dark-ink: #050505;

  --shadow-shell: 0 24px 60px -20px rgba(0, 0, 0, 0.85), 0 2px 10px rgba(0, 0, 0, 0.55);
  --shadow-pill: 0 2px 10px rgba(0, 0, 0, 0.55);
  --shadow-card: 0 1px 3px rgba(0, 0, 0, 0.45);
}

html[data-theme="dark"] body,
html[data-theme="dark"] .app-outer,
html[data-theme="dark"] .app-frame,
html[data-theme="dark"] .sidebar,
html[data-theme="dark"] .side-top { background: var(--outer-bg); }
html[data-theme="dark"] .side-kbd { background: var(--surface-2); color: var(--muted); }
html[data-theme="dark"] .side-link:hover,
html[data-theme="dark"] .acct-card:hover { background: rgba(255, 255, 255, 0.06); }
html[data-theme="dark"] .side-link.active { background: var(--surface-2); color: var(--ink); }
html[data-theme="dark"] .side-active-pill { background: var(--surface-2); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.55); border: 1px solid #262626; }
html[data-theme="dark"] .sidebar.side-has-pill .side-link.active,
html[data-theme="dark"] .sidebar.side-has-pill .side-link.active:hover { background: transparent; box-shadow: none; }
html[data-theme="dark"] .main-pane { background: #080808; border-color: #1F1F1F; box-shadow: 0 8px 34px -14px rgba(0, 0, 0, 0.8); }
html[data-theme="dark"] .topbar { background: var(--surface); border-color: var(--line); box-shadow: 0 2px 14px -4px rgba(0, 0, 0, 0.55); }
html[data-theme="dark"] .page-body,
html[data-theme="dark"] .sidebar { scrollbar-color: #2A2A2A transparent; }
html[data-theme="dark"] .page-body::-webkit-scrollbar-thumb,
html[data-theme="dark"] .sidebar::-webkit-scrollbar-thumb { background: #2A2A2A; }
html[data-theme="dark"] .page-body::-webkit-scrollbar-thumb:hover,
html[data-theme="dark"] .sidebar::-webkit-scrollbar-thumb:hover { background: #3D3D3D; }

html[data-theme="dark"] .btn-light:hover,
html[data-theme="dark"] .filter-pill:hover,
html[data-theme="dark"] input[type="file"]::file-selector-button:hover { border-color: #444444; }
html[data-theme="dark"] .btn-soft-danger { border-color: rgba(227, 107, 94, 0.28); }
html[data-theme="dark"] .btn-soft-mint { border-color: rgba(46, 181, 133, 0.28); }
html[data-theme="dark"] .stat-tile.lav,
html[data-theme="dark"] .strip-card.lav { border-color: rgba(139, 122, 239, 0.25); }
html[data-theme="dark"] .stat-tile.peach,
html[data-theme="dark"] .strip-card.peach { border-color: rgba(235, 169, 64, 0.25); }
html[data-theme="dark"] .stat-tile.coral { border-color: rgba(227, 107, 94, 0.25); }
html[data-theme="dark"] .stat-tile.mint,
html[data-theme="dark"] .strip-card.mint { border-color: rgba(46, 181, 133, 0.25); }
html[data-theme="dark"] .tick { background: rgba(255, 255, 255, 0.1); }
html[data-theme="dark"] .chip.hit { border-color: rgba(46, 181, 133, 0.3); }
html[data-theme="dark"] .chip.gap { border-color: rgba(227, 107, 94, 0.3); }
html[data-theme="dark"] .alert.err { border-color: rgba(227, 107, 94, 0.3); }
html[data-theme="dark"] .alert.ok { border-color: rgba(46, 181, 133, 0.3); }
html[data-theme="dark"] .alert.warn { border-color: rgba(235, 169, 64, 0.3); }
html[data-theme="dark"] .alert.info { border-color: rgba(75, 155, 240, 0.3); }

html[data-theme="dark"] .table td,
html[data-theme="dark"] .pipe-col-head { border-bottom-color: var(--line); }
html[data-theme="dark"] .table tbody tr:hover td { background: rgba(255, 255, 255, 0.03); }
html[data-theme="dark"] .pill.gray,
html[data-theme="dark"] .funnel-track { background: var(--surface-2); }
html[data-theme="dark"] .ev-code,
html[data-theme="dark"] .ev-inner,
html[data-theme="dark"] .ev-chip,
html[data-theme="dark"] .up-days { background: rgba(16, 16, 16, 0.9); color: var(--ink); }
html[data-theme="dark"] .mini-day.muted { color: #4A4A4A; }
html[data-theme="dark"] .mini-day.active .mini-dot { background: #000000; }
html[data-theme="dark"] .tile-ico { background: var(--surface); box-shadow: none; }
html[data-theme="dark"] .select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23999999' stroke-width='2.1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}
html[data-theme="dark"] .input:focus,
html[data-theme="dark"] .select:focus,
html[data-theme="dark"] .textarea:focus { box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.08); }
html[data-theme="dark"] .skel {
  background: linear-gradient(90deg, #141414 25%, #222222 45%, #141414 65%);
  background-size: 220% 100%;
}
html[data-theme="dark"] .modal-backdrop { background: rgba(0, 0, 0, 0.78); }

html[data-theme="dark"] .auth-wrap {
  background:
    radial-gradient(640px circle at 12% 14%, rgba(255, 255, 255, 0.045), transparent 55%),
    radial-gradient(560px circle at 88% 82%, rgba(255, 255, 255, 0.03), transparent 55%),
    #000000;
}
html[data-theme="dark"] .auth-frame { border-color: var(--line); box-shadow: 0 34px 86px -26px rgba(0, 0, 0, 0.88); }
html[data-theme="dark"] .auth-side { background: #0A0A0A; border-right-color: var(--line); }
html[data-theme="dark"] .auth-form-pane { background: var(--surface); }
html[data-theme="dark"] .auth-seg { background: #1A1A1A; border-color: var(--line); }
html[data-theme="dark"] .auth-seg-thumb { background: #2A2A2A; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5); }
html[data-theme="dark"] .auth-submit::after { background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.14), transparent); }
html[data-theme="dark"] .auth-submit:hover { box-shadow: 0 10px 24px -8px rgba(255, 255, 255, 0.2); }
html[data-theme="dark"] .oauth-btn:hover { border-color: #444444; box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.6); }
html[data-theme="dark"] .auth-theme-btn { box-shadow: 0 4px 16px -4px rgba(0, 0, 0, 0.6); }
html[data-theme="dark"] .auth-art-svg ellipse[fill="#EEF0F7"] { fill: #181818; }
html[data-theme="dark"] .auth-art-svg ellipse[fill="#E6F6F0"] { fill: #141E1A; }
html[data-theme="dark"] .auth-art-svg ellipse[fill="#EDEAFD"] { fill: #1C1924; }
html[data-theme="dark"] .auth-art-svg line[stroke="#111318"] { stroke: #4A4A4A; }
html[data-theme="dark"] .auth-art-svg path[stroke="#1E2330"],
html[data-theme="dark"] .auth-art-svg line[stroke="#1E2330"] { stroke: #8A8A8A; }
html[data-theme="dark"] .auth-art-svg rect[fill="#1E2330"],
html[data-theme="dark"] .auth-art-svg path[fill="#1E2330"] { fill: #2A2A2A; }
html[data-theme="dark"] .auth-art-svg rect[fill="#111318"] { fill: #3A3A3A; }
html[data-theme="dark"] .auth-art-svg rect[fill="#FFFFFF"] { fill: #161616; stroke: #2E2E2E; }
html[data-theme="dark"] .auth-art-svg path[fill="#FFFFFF"] { fill: #1E1E1E; stroke: #363636; }
html[data-theme="dark"] .acct-avatar { border-color: rgba(255, 255, 255, 0.12); }
html[data-theme="dark"] .head-avatar { border-color: var(--surface-2); box-shadow: 0 2px 12px -2px rgba(0, 0, 0, 0.45); }
html[data-theme="dark"] .avatar-opt.selected { border-color: var(--lav-ink); box-shadow: 0 0 0 2px rgba(194, 183, 255, 0.28); }
html[data-theme="dark"] .init-circle { border-color: rgba(255, 255, 255, 0.14); }

/* ── Resume Intelligence (Clean Bento UI) ── */
.ri-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
  flex-wrap: wrap;
}
.ri-strip-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.ri-file { font-weight: 700; font-size: 13.5px; color: var(--ink); }
.ri-meta { font-size: 12px; color: var(--muted); }
.ri-tabs {
  display: inline-flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  max-width: 100%;
  gap: 4px;
  padding: 4px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-pill);
  align-self: flex-start;
  scrollbar-width: none;
}
.ri-tabs::-webkit-scrollbar { display: none; }
.ri-tab {
  height: 32px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease, box-shadow 150ms ease;
  white-space: nowrap;
  flex-shrink: 0;
}
.ri-tab:hover:not(.active) { color: var(--ink); }
.ri-tab.active { background: var(--surface); color: var(--ink); box-shadow: var(--shadow-pill); }
.ri-panel { display: none; flex-direction: column; gap: 16px; animation: cfFadeUp 200ms var(--ease) both; }
.ri-panel.active { display: flex; }

.ri-grid-2 { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 16px; align-items: start; }
.ri-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.ri-mini-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ri-contact-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
}
.ri-contact-row span.ok { color: var(--mint-ink); font-weight: 600; }
.ri-fix-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 12.5px;
}
.ri-fix-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }
.ri-fix-dot.err { background: #E36B5E; }
.ri-fix-dot.warn { background: #E6A43B; }
.ri-fix-dot.info { background: #3D8FE0; }
.ri-more summary {
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  padding: 6px 4px 0;
  list-style: none;
  user-select: none;
}
.ri-more summary:hover { color: var(--ink); }
.ri-more .check-list { margin-top: 8px; }
.ri-pick-list { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.ri-pick {
  text-align: left;
  padding: 8px 11px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--ink-2);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
}
.ri-pick:hover { border-color: var(--line-strong); background: var(--surface); color: var(--ink); }
.ri-cov-bar { height: 10px; border-radius: 99px; background: var(--surface-2); overflow: hidden; }
.ri-cov-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #6E5CE6, #2EB585); transition: width 400ms var(--ease); }

.ats-hero {
  display: grid;
  grid-template-columns: 184px minmax(0, 1fr);
  gap: 22px;
  align-items: center;
}
.ats-gauge {
  position: relative;
  width: 176px;
  height: 176px;
  margin: 0 auto;
  flex-shrink: 0;
}
.ats-gauge-svg { width: 100%; height: 100%; display: block; overflow: visible; }
.ats-gauge-halo { fill: none; stroke: var(--line); stroke-width: 1.2; }
.ats-gauge-track { fill: none; stroke: #ECEEF2; stroke-width: 18; }
.ats-gauge-arc {
  fill: none;
  stroke-width: 18;
  stroke-linecap: round;
  transition: stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1);
  animation: cfArcDraw 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes cfArcDraw {
  from { stroke-dashoffset: 433.54; }
}
.ats-gauge-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.ats-ring-lbl { font-size: 11px; font-weight: 500; color: var(--muted); margin-bottom: 2px; }
.ats-ring-num { font-size: 32px; font-weight: 700; line-height: 1.05; letter-spacing: -0.03em; color: var(--ink); font-variant-numeric: tabular-nums; display: inline-flex; align-items: baseline; gap: 1px; }
.ats-ring-num small { font-size: 13px; font-weight: 600; color: var(--muted); letter-spacing: 0; }
.ats-badge-dot {
  position: absolute;
  min-width: 36px;
  height: 36px;
  padding: 0 5px;
  border-radius: 50%;
  background: #FFFFFF;
  color: #111318;
  font-size: 10.5px;
  font-weight: 700;
  display: grid;
  place-items: center;
  transform: translate(-50%, -50%);
  box-shadow: 0 4px 14px -2px rgba(17, 19, 24, 0.14), 0 0 0 1px rgba(17, 19, 24, 0.05);
  pointer-events: none;
  font-variant-numeric: tabular-nums;
  animation: cfFadeUp 360ms 280ms var(--ease) both;
}
.ats-caption {
  text-align: center;
  margin-top: 2px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ats-caption strong { font-size: 12.5px; font-weight: 600; color: var(--ink); }
.ats-caption span { font-size: 11.5px; color: var(--muted); }
html[data-theme="dark"] .ats-gauge-track { stroke: #1F1F1F; }
html[data-theme="dark"] .ats-badge-dot { background: #181818; color: #F5F5F5; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.1); }
.ats-bars { display: flex; flex-direction: column; gap: 10px; }
.ats-bar-row { display: grid; grid-template-columns: 116px 1fr 44px; align-items: center; gap: 10px; font-size: 12px; color: var(--ink-2); }
.ats-track { height: 7px; border-radius: 99px; background: var(--surface-2); overflow: hidden; }
.ats-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #6E5CE6, #2EB585); }

.check-list { display: flex; flex-direction: column; gap: 8px; }
.check-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 12.5px;
}
.check-item.ok { border-color: rgba(46, 181, 133, 0.3); background: var(--mint-soft); }

.bullet-card {
  padding: 13px 15px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.diff-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.diff-line { padding: 7px 10px; border-radius: 8px; font-size: 12px; line-height: 1.45; margin-bottom: 6px; }
.diff-line.add { background: var(--mint-soft); color: var(--mint-ink); border: 1px solid rgba(46, 181, 133, 0.25); }
.diff-line.rem { background: var(--coral-soft); color: var(--coral-ink); border: 1px solid rgba(227, 107, 94, 0.25); }
.ri-drop-empty {
  border: 1.5px dashed var(--line-strong);
  border-radius: var(--r-xl);
  padding: 46px 24px;
  text-align: center;
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.ri-drop-empty.dragover { border-color: var(--lav-ink); background: var(--lav-soft); }

.roadmap-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.stage-card {
  border-radius: var(--r-lg);
  padding: 18px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.stage-card.lav { background: var(--lav-soft); border-color: var(--lav); }
.stage-card.peach { background: var(--peach-soft); border-color: var(--peach); }
.stage-card.mint { background: var(--mint-soft); border-color: var(--mint); }
.stage-task {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 11px;
  padding: 10px 12px;
  font-size: 12.5px;
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.prep-card {
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.prep-q { font-weight: 700; font-size: 13.5px; color: var(--ink); }
.prep-hint { font-size: 12.5px; color: var(--ink-2); line-height: 1.5; }

/* ── AI Copilot (Clean Centered Hero + Animated Aurora Orb + 3x2 Cards) ── */
@keyframes cpOrbSpin {
  0% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(180deg) scale(1.08); }
  100% { transform: rotate(360deg) scale(1); }
}
@keyframes cpOrbSpinRev {
  0% { transform: rotate(360deg) scale(1.04); }
  50% { transform: rotate(180deg) scale(0.96); }
  100% { transform: rotate(0deg) scale(1.04); }
}
@keyframes cpOrbFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes cpHaloPulse {
  0%, 100% { opacity: 0.45; transform: scale(1); }
  50% { opacity: 0.78; transform: scale(1.1); }
}
@keyframes cpDotBounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
}

.cp-shell {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: 4px 0 2px;
}
.cp-top-bar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 2px 4px;
  flex-shrink: 0;
}
.cp-shell.has-chat .cp-top-bar { display: flex; }
.cp-top-brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; font-size: 14px; color: var(--ink); }

.cp-stage {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 24px;
}
.cp-shell.has-chat .cp-stage { display: none; }

.cp-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding-top: 6px;
}
.cp-orb-wrap {
  position: relative;
  width: 68px;
  height: 68px;
  display: grid;
  place-items: center;
  margin-bottom: 4px;
  animation: cpOrbFloat 4.6s ease-in-out infinite;
}
.cp-orb-wrap::before {
  content: "";
  position: absolute;
  inset: -10px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(46, 214, 155, 0.34), rgba(16, 185, 129, 0.08) 55%, transparent 72%);
  filter: blur(8px);
  animation: cpHaloPulse 3.8s ease-in-out infinite;
  pointer-events: none;
}
.cp-orb {
  position: relative;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  overflow: hidden;
  background: radial-gradient(circle at 28% 24%, #0E3B33 0%, #0A2722 52%, #134E42 100%);
  box-shadow: 0 12px 28px -8px rgba(16, 120, 88, 0.42), inset 0 2px 10px rgba(255, 255, 255, 0.25);
}
.cp-orb::before {
  content: "";
  position: absolute;
  inset: -38%;
  background:
    radial-gradient(circle at 30% 30%, rgba(110, 245, 195, 0.92), transparent 52%),
    radial-gradient(circle at 72% 68%, rgba(28, 204, 146, 0.85), transparent 50%),
    radial-gradient(circle at 65% 25%, rgba(16, 94, 78, 0.95), transparent 55%);
  filter: blur(7px);
  animation: cpOrbSpin 8.5s linear infinite;
}
.cp-orb::after {
  content: "";
  position: absolute;
  inset: -30%;
  background:
    conic-gradient(from 40deg, transparent 0deg, rgba(167, 255, 224, 0.72) 80deg, transparent 155deg, rgba(45, 212, 168, 0.58) 240deg, transparent 320deg);
  mix-blend-mode: screen;
  filter: blur(5px);
  animation: cpOrbSpinRev 11s linear infinite;
}
.cp-orb-shine {
  position: absolute;
  top: 7px;
  left: 11px;
  width: 24px;
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.52), rgba(255, 255, 255, 0));
  transform: rotate(-22deg);
  z-index: 2;
  pointer-events: none;
}
.cp-orb-wrap.sm { width: 28px; height: 28px; margin: 0; animation: none; }
.cp-orb-wrap.sm::before { inset: -4px; filter: blur(4px); }
.cp-orb-wrap.sm .cp-orb { width: 26px; height: 26px; }
.cp-orb-wrap.sm .cp-orb-shine { top: 3px; left: 5px; width: 10px; height: 5px; }

.cp-title {
  font-size: clamp(24px, 2.8vw, 31px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--ink);
}
.cp-sub {
  font-size: 13px;
  line-height: 1.5;
  color: var(--muted);
  max-width: 440px;
}

.cp-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.cp-card {
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  font-family: inherit;
  color: var(--ink);
  box-shadow: var(--shadow-card);
  transition: transform 180ms var(--ease), border-color 180ms ease, box-shadow 200ms var(--ease);
}
.cp-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: 0 10px 24px -14px rgba(17, 19, 24, 0.16);
}
.cp-card:active { transform: translateY(0) scale(0.99); }
.cp-card-ico {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: background 180ms ease, color 180ms ease, transform 180ms var(--ease);
}
.cp-card:hover .cp-card-ico { background: var(--mint-soft); border-color: rgba(46, 181, 133, 0.25); color: var(--mint-ink); transform: scale(1.04); }
.cp-card-ico svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.cp-card-title { font-size: 13.5px; font-weight: 700; letter-spacing: -0.015em; color: var(--ink); }
.cp-card-desc { font-size: 12px; color: var(--muted); line-height: 1.4; }

.cp-log {
  display: none;
  flex: 1 1 auto;
  min-height: 220px;
  overflow-y: auto;
  flex-direction: column;
  gap: 12px;
  padding: 6px 4px 10px;
  scrollbar-width: thin;
}
.cp-shell.has-chat .cp-log { display: flex; }
.cp-msg-row { display: flex; align-items: flex-start; gap: 10px; animation: cfFadeUp 200ms var(--ease) both; }
.cp-msg-row.user { justify-content: flex-end; }
.cp-msg {
  max-width: 78%;
  padding: 11px 15px;
  border-radius: 16px;
  font-size: 13px;
  line-height: 1.55;
  white-space: pre-wrap;
}
.cp-msg.bot { background: var(--surface); border: 1px solid var(--line); color: var(--ink); border-bottom-left-radius: 5px; box-shadow: var(--shadow-card); }
.cp-msg.user { background: var(--btn-dark); color: var(--btn-dark-ink); border-bottom-right-radius: 5px; }
.cp-typing { display: inline-flex; align-items: center; gap: 4px; padding: 2px 2px; }
.cp-typing i { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); animation: cpDotBounce 1.2s ease-in-out infinite; }
.cp-typing i:nth-child(2) { animation-delay: 0.16s; }
.cp-typing i:nth-child(3) { animation-delay: 0.32s; }

.cp-composer {
  flex-shrink: 0;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 4px 18px -10px rgba(17, 19, 24, 0.08);
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.cp-composer:focus-within {
  border-color: var(--line-strong);
  box-shadow: 0 0 0 3px rgba(46, 181, 133, 0.12), 0 8px 24px -12px rgba(17, 19, 24, 0.12);
}
.cp-textarea {
  width: 100%;
  min-height: 46px;
  max-height: 130px;
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.48;
  padding: 0 2px;
}
.cp-textarea::placeholder { color: var(--faint); }
.cp-composer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.cp-tools { display: inline-flex; align-items: center; gap: 4px; }
.cp-ico-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
  text-decoration: none;
  transition: background 150ms ease, color 150ms ease;
}
.cp-ico-btn:hover { background: var(--surface-2); color: var(--ink); }
.cp-ico-btn svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.cp-send-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: none;
  background: var(--btn-dark);
  color: var(--btn-dark-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 150ms var(--ease), background 150ms ease, opacity 150ms ease;
}
.cp-send-btn:hover { background: var(--btn-dark-hover); transform: translateY(-1px) scale(1.03); }
.cp-send-btn:active { transform: scale(0.94); }
.cp-send-btn svg { width: 15px; height: 15px; }
@media (max-width: 900px) { .cp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .cp-grid { grid-template-columns: 1fr; } .cp-msg { max-width: 88%; } }

.match-card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.match-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform var(--t), border-color var(--t), box-shadow var(--t);
}
.match-card:hover { transform: translateY(-2px); border-color: var(--line-strong); box-shadow: var(--shadow-pill); }

html[data-theme="dark"] .ri-tab.active { background: var(--surface); color: var(--ink); }
html[data-theme="dark"] .stage-task { background: rgba(16, 16, 16, 0.9); }
@media (max-width: 1020px) {
  .roadmap-grid, .match-card-grid, .ri-grid-2, .ri-grid-3 { grid-template-columns: 1fr; }
  .ats-hero, .diff-grid { grid-template-columns: 1fr; }
  .ats-bar-row { grid-template-columns: 110px 1fr 42px; }
}

.ov-bottom-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr); gap: 14px; align-items: stretch; flex-shrink: 0; }
.ov-sched-list { display: flex; flex-direction: column; gap: 8px; padding: 12px 16px 16px; flex: 1; }
.ov-sched-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--surface-2); text-decoration: none; color: var(--ink); transition: border-color 150ms ease, background 150ms ease; }
.ov-sched-item:hover { border-color: var(--line-strong); background: var(--surface-hover); }
.ov-sched-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; padding: 22px 16px; color: var(--muted); font-size: 12.5px; }
@media (max-width: 1080px) { .ov-bottom-grid { grid-template-columns: 1fr; } }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;
