export const SKILL_VOCAB = [
  "Python", "Java", "JavaScript", "TypeScript", "C#", "Go", "Ruby", "SQL", "Bash",
  "Selenium", "Playwright", "Cypress", "Appium", "Puppeteer", "TestNG", "JUnit", "Pytest",
  "Cucumber", "BDD", "TDD", "Rest Assured", "Postman", "JMeter", "K6", "LoadRunner",
  "API Testing", "Automation Testing", "Manual Testing", "Regression Testing",
  "Performance Testing", "Security Testing", "Mobile Testing", "QA", "SDET",
  "React", "Next.js", "Vue", "Angular", "Node.js", "Express", "Django", "Flask", "FastAPI",
  "Spring Boot", ".NET", "GraphQL", "REST", "PostgreSQL", "MySQL", "MongoDB", "Redis",
  "Docker", "Kubernetes", "Jenkins", "GitHub Actions", "GitLab CI", "CI/CD", "Git",
  "AWS", "Azure", "GCP", "Cloudflare", "Terraform", "Linux", "Jira", "Confluence",
  "BrowserStack", "Sauce Labs", "Allure", "Extent Reports", "Kafka", "Spark", "Pandas",
  "Machine Learning", "Data Analysis", "Power BI", "Tableau", "Figma", "Product Management",
  "Agile", "Scrum", "HTML", "CSS", "Tailwind"
];

const ROLE_PATTERNS = [
  "SDET", "QA Automation Engineer", "QA Engineer", "Automation Test Engineer",
  "Software Tester", "Test Engineer", "Test Architect", "Quality Analyst",
  "Full Stack Developer", "Software Engineer", "Backend Developer", "Frontend Developer",
  "DevOps Engineer", "Data Analyst", "Data Engineer", "Product Manager", "UI/UX Designer"
];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const IGNORED_EMAIL_RE = /example\.com|noreply|no-reply|donotreply|sentry\.io|wixpress|schema\.org/i;
const SUBJECT_RE = /(?:subject(?:\s*line)?\s*[:\-]\s*)([^\n\r]{4,100})/i;
const SCAM_RE = /(registration fee|security deposit|refundable deposit|pay\s*(?:₹|rs\.?|inr|\$)\s*\d+|training fee|send money|upi payment|processing fee|pay\s+before\s+joining)/i;

export function extractHrInfo(text) {
  const blob = String(text || "");
  const emails = (blob.match(EMAIL_RE) || []).filter((e) => !IGNORED_EMAIL_RE.test(e));
  const hrEmail = emails[0] ? emails[0].toLowerCase() : "";
  const sm = blob.match(SUBJECT_RE);
  const subjectHint = sm ? sm[1].trim().replace(/^["']|["']$/g, "") : "";
  const sc = SCAM_RE.exec(blob);
  return {
    hrEmail,
    subjectHint,
    scamFlag: Boolean(sc),
    scamReason: sc ? `Mentions "${sc[1]}"` : "",
  };
}

export function extractSkillsFromText(text) {
  const lower = String(text || "").toLowerCase();
  const found = [];
  for (const skill of SKILL_VOCAB) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (re.test(lower)) found.push(skill);
  }
  return found;
}

export function extractResumeFields(text) {
  const raw = String(text || "").replace(/\r/g, "");
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);

  const emails = (raw.match(EMAIL_RE) || []).filter((e) => !IGNORED_EMAIL_RE.test(e));
  const email = emails[0] || "";

  const phoneMatch = raw.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0].trim() : "";

  const liMatch = raw.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?/i);
  const linkedin = liMatch ? (liMatch[0].startsWith("http") ? liMatch[0] : `https://${liMatch[0]}`) : "";

  let name = "";
  for (const l of lines.slice(0, 6)) {
    if (l.includes("@") || /\d{5,}/.test(l) || /resume|curriculum|vitae|profile|summary/i.test(l)) continue;
    const words = l.split(/\s+/);
    if (words.length >= 1 && words.length <= 4 && l.length <= 44 && /^[A-Za-z.\s'-]+$/.test(l)) {
      name = l;
      break;
    }
  }

  const skills = extractSkillsFromText(raw);

  let experienceYears = 0;
  const expMatch = raw.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)/i);
  if (expMatch) {
    experienceYears = Math.min(40, parseFloat(expMatch[1]) || 0);
  }

  const roles = ROLE_PATTERNS.filter((r) => raw.toLowerCase().includes(r.toLowerCase()));

  const education = [];
  const eduRe = /(B\.?\s?Tech|B\.?\s?E\.?|M\.?\s?Tech|M\.?\s?Sc|B\.?\s?Sc|BCA|MCA|MBA|Bachelor(?:'s)?|Master(?:'s)?|Ph\.?D)[^\n,]{0,60}/gi;
  let em;
  while ((em = eduRe.exec(raw)) !== null && education.length < 4) {
    education.push(em[0].trim());
  }

  const commonPlaces = ["Kozhikode", "Calicut", "Kochi", "Cochin", "Ernakulam", "Thrissur", "Trivandrum", "Thiruvananthapuram", "Bangalore", "Bengaluru", "Chennai", "Hyderabad", "Pune", "Mumbai", "Noida", "Gurgaon", "Remote"];
  const places = commonPlaces.filter((c) => raw.toLowerCase().includes(c.toLowerCase()));

  return {
    name,
    email,
    phone,
    linkedin,
    skills,
    experience_years: experienceYears,
    roles: roles.slice(0, 5),
    education,
    places: [...new Set(places)].slice(0, 6),
  };
}

export function safeJsonArray(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val !== "string" || !val.trim()) return fallback;
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function scoreJobForProfile(job, profile) {
  const blob = `${job.title || ""}\n${job.description || ""}\n${job.ai_summary || ""}`;
  const jobSkills = extractSkillsFromText(blob);
  const userSkills = safeJsonArray(profile?.skills_json, []).map((s) => String(s).trim()).filter(Boolean);
  const userSkillLower = new Set(userSkills.map((s) => s.toLowerCase()));
  const targetRoles = safeJsonArray(profile?.roles_json, []).map((r) => String(r).toLowerCase().trim()).filter(Boolean);
  const targetPlaces = safeJsonArray(profile?.places_json, []).map((p) => String(p).toLowerCase().trim()).filter(Boolean);
  const userExp = Number(profile?.experience_years) || 0;
  const workMode = String(profile?.work_mode || "any").toLowerCase();

  // 1. Skills score (60% weight)
  const matchedSkills = [];
  const missingSkills = [];
  for (const s of jobSkills) {
    if (userSkillLower.has(s.toLowerCase())) matchedSkills.push(s);
    else missingSkills.push(s);
  }
  let skillsScore = 62;
  if (jobSkills.length > 0) {
    skillsScore = Math.round((matchedSkills.length / Math.min(jobSkills.length, 8)) * 100);
    skillsScore = Math.max(20, Math.min(100, skillsScore));
  } else {
    const titleLower = String(job.title || "").toLowerCase();
    const roleHit = targetRoles.some((r) => titleLower.includes(r) || r.split(/\s+/).some((w) => w.length > 2 && titleLower.includes(w)));
    skillsScore = roleHit ? 78 : 48;
  }

  // Role boost inside skillsScore
  const titleLower = String(job.title || "").toLowerCase();
  if (targetRoles.some((r) => titleLower.includes(r))) {
    skillsScore = Math.min(100, skillsScore + 12);
  }

  // 2. Experience score (20% weight)
  let expScore = 82;
  const expMatch = blob.match(/(\d+)\s*(?:\+|to|\-)?\s*(\d+)?\s*(?:years?|yrs?)/i);
  if (expMatch && userExp > 0) {
    const minReq = parseFloat(expMatch[1]) || 0;
    if (userExp >= minReq) expScore = 96;
    else if (minReq - userExp <= 1.5) expScore = 76;
    else expScore = Math.max(35, 90 - (minReq - userExp) * 18);
  }

  // 3. Location / Work mode score (20% weight)
  const locLower = String(job.location || "").toLowerCase();
  let locScore = 70;
  if (locLower.includes("remote") && (workMode === "remote" || workMode === "any")) {
    locScore = 98;
  } else if (targetPlaces.length === 0) {
    locScore = 78;
  } else if (targetPlaces.some((p) => locLower.includes(p))) {
    locScore = 100;
  } else if (locLower.includes("india") || locLower.includes("hybrid")) {
    locScore = 72;
  } else {
    locScore = 45;
  }

  const totalScore = Math.round(skillsScore * 0.6 + expScore * 0.2 + locScore * 0.2);
  const summary = jobSkills.length
    ? `${totalScore}% fit — ${matchedSkills.length}/${jobSkills.length} listed skills matched${missingSkills.length ? `. Gaps: ${missingSkills.slice(0, 4).join(", ")}` : ". Strong skill alignment."}`
    : `${totalScore}% fit based on role title, experience (${userExp || 0}y), and location preference.`;

  return {
    score: Math.max(0, Math.min(100, totalScore)),
    skillsScore: Math.round(skillsScore),
    expScore: Math.round(expScore),
    locScore: Math.round(locScore),
    matchedSkills: matchedSkills.slice(0, 12),
    missingSkills: missingSkills.slice(0, 10),
    summary,
  };
}

export function generateCoverLetter(job, profile, match) {
  const name = profile?.display_name || "Candidate";
  const role = job?.title || "this role";
  const company = job?.company || "your team";
  const exp = Number(profile?.experience_years) || 0;
  const matched = (match?.matchedSkills || safeJsonArray(match?.matched_skills_json, [])).slice(0, 5);
  const userSkills = safeJsonArray(profile?.skills_json, []).slice(0, 5);
  const skillText = (matched.length ? matched : userSkills).join(", ") || "relevant technical skills";

  return `Dear Hiring Team at ${company},

I am excited to apply for the ${role} position. With ${exp ? `${exp}+ years of` : "hands-on"} experience in ${profile?.current_role || "software engineering"} and strong proficiency in ${skillText}, I can contribute immediately to your team's goals.

${profile?.headline ? `${profile.headline}\n\n` : ""}I have reviewed the role requirements and am confident my background aligns closely with what you are looking for. I would welcome the opportunity to discuss how I can add value at ${company}.

Best regards,
${name}${profile?.phone ? `\n${profile.phone}` : ""}${profile?.email ? `\n${profile.email}` : ""}${profile?.linkedin ? `\n${profile.linkedin}` : ""}`;
}

export function draftHrEmail(job, profile, match, resumeFilename = "") {
  const name = profile?.display_name || "Applicant";
  const title = job?.title || "Open Role";
  const company = job?.company || "";
  const hint = String(job?.subject_hint || "").trim();
  const subject = hint
    ? hint.replace(/\[?your\s*name\]?/gi, name).replace(/\[?role\]?/gi, title)
    : `Application for ${title} — ${name}`;

  const body = `${generateCoverLetter(job, profile, match)}${resumeFilename ? `\n\nAttachment: ${resumeFilename}` : ""}`;
  return {
    to: job?.hr_email || "",
    subject,
    body,
    scamFlag: Boolean(job?.scam_flag),
    scamReason: job?.scam_reason || "",
  };
}

export async function rescoreUserAgainstPool(db, userId) {
  const profile = await db.prepare("SELECT * FROM profiles WHERE user_id = ?").bind(userId).first();
  if (!profile) return { scored: 0 };

  const activeRes = await db
    .prepare("SELECT id FROM resumes WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1")
    .bind(userId)
    .first();
  const resumeId = activeRes?.id || null;
  const minScore = Number(profile.min_score) || 70;

  const jobsRes = await db.prepare("SELECT * FROM jobs WHERE COALESCE(is_active, 1) = 1 ORDER BY date_found DESC LIMIT 250").all();
  const existingRes = await db.prepare("SELECT id, job_id, status FROM user_matches WHERE user_id = ?").bind(userId).all();
  const existingMap = new Map((existingRes.results || []).map((r) => [r.job_id, r]));
  const now = new Date().toISOString();
  let count = 0;

  for (const job of jobsRes.results || []) {
    const scored = scoreJobForProfile(job, profile);
    const cover = generateCoverLetter(job, profile, scored);
    const prev = existingMap.get(job.id);
    if (prev) {
      // Never overwrite user's manual status (applied, replied, interview, offer, rejected) or notes
      await db
        .prepare(
          `UPDATE user_matches
           SET score = ?, skills_score = ?, exp_score = ?, loc_score = ?,
               matched_skills_json = ?, missing_skills_json = ?,
               ai_summary = CASE WHEN ai_summary = '' OR ai_summary IS NULL THEN ? ELSE ai_summary END,
               cover_letter = CASE WHEN cover_letter = '' OR cover_letter IS NULL THEN ? ELSE cover_letter END,
               updated_at = ?
           WHERE id = ? AND user_id = ?`
        )
        .bind(
          scored.score, scored.skillsScore, scored.expScore, scored.locScore,
          JSON.stringify(scored.matchedSkills), JSON.stringify(scored.missingSkills),
          scored.summary, cover, now, prev.id, userId
        )
        .run();
    } else {
      const initialStatus = scored.score >= minScore ? "pending_approval" : "scored";
      await db
        .prepare(
          `INSERT OR IGNORE INTO user_matches
           (user_id, job_id, score, skills_score, exp_score, loc_score, matched_skills_json, missing_skills_json, ai_summary, cover_letter, status, resume_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          userId, job.id, scored.score, scored.skillsScore, scored.expScore, scored.locScore,
          JSON.stringify(scored.matchedSkills), JSON.stringify(scored.missingSkills),
          scored.summary, cover, initialStatus, resumeId, now, now
        )
        .run();
    }
    count++;
  }
  return { scored: count };
}

export function buildIcsEvent(ev) {
  const fmt = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "20261222T090000Z";
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  };
  const start = fmt(ev.starts_at);
  const end = ev.ends_at
    ? fmt(ev.ends_at)
    : fmt(new Date(new Date(ev.starts_at).getTime() + 45 * 60000).toISOString());
  const escIcs = (s) => String(s || "").replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CareerFlow//Job Platform//EN",
    "BEGIN:VEVENT",
    `UID:event-${ev.id}@careerflow`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escIcs(`${ev.title}${ev.company ? ` — ${ev.company}` : ""}`)}`,
    `DESCRIPTION:${escIcs(`${ev.round_label ? `Round: ${ev.round_label}\n` : ""}${ev.meeting_link ? `Link: ${ev.meeting_link}\n` : ""}${ev.notes || ""}`)}`,
    ev.meeting_link ? `URL:${ev.meeting_link}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export async function sendTelegramMessage(env, chatId, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !chatId) return { ok: false, error: "Telegram not configured" };
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  return { ok: res.ok, status: res.status };
}

export async function sendSystemEmail(env, to, subject, text) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) {
    return { ok: false, reason: "Email provider not configured (set RESEND_API_KEY and MAIL_FROM secrets)." };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [to],
      subject,
      text,
    }),
  });
  return { ok: res.ok, status: res.status };
}

export async function sendViaGmail({ env, refreshToken, fromEmail, to, subject, body }) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !refreshToken) {
    return { ok: false, error: "Gmail is not connected." };
  }
  const tokRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!tokRes.ok) return { ok: false, error: "Could not refresh Gmail token. Please reconnect Gmail." };
  const tokData = await tokRes.json();
  const accessToken = tokData.access_token;

  const rfc822 = [
    `From: ${fromEmail || "me"}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    body,
  ].join("\r\n");

  const b64url = btoa(unescape(encodeURIComponent(rfc822)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: b64url }),
  });
  if (!sendRes.ok) {
    const errText = await sendRes.text();
    return { ok: false, error: `Gmail API error (${sendRes.status}): ${errText.slice(0, 180)}` };
  }
  const data = await sendRes.json();
  return { ok: true, id: data.id };
}
