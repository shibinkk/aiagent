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
  "SDET", "QA Automation Engineer", "QA Engineer", "QA Tester", "Automation Test Engineer",
  "Manual Tester", "Automation Tester", "Mobile App Tester", "Software Tester",
  "Test Engineer", "Test Analyst", "Test Architect", "Quality Analyst", "Quality Engineer",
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
  const ghMatch = raw.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/i);
  const github = ghMatch ? (ghMatch[0].startsWith("http") ? ghMatch[0] : `https://${ghMatch[0]}`) : "";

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

  const certifications = [];
  const certRe = /(?:ISTQB|AWS\s+Certified|Azure\s+(?:Fundamentals|Developer|Administrator|Solutions)|GCP\s+Certified|Google\s+Cloud\s+Certified|CKA|CKAD|CSPO|CSM|Scrum\s+Master|PMP|RHCSA|CEH|CompTIA|Oracle\s+Certified|Salesforce\s+Certified|Postman\s+API|Playwright\s+Cert|Selenium\s+Cert)[^\n,;]{0,55}/gi;
  let cm;
  while ((cm = certRe.exec(raw)) !== null && certifications.length < 8) {
    const val = cm[0].trim();
    if (!certifications.some((x) => x.toLowerCase() === val.toLowerCase())) certifications.push(val);
  }
  const certLineIdx = lines.findIndex((l) => /^certifications?|^licenses?\s*&?\s*cert/i.test(l));
  if (certLineIdx >= 0 && certifications.length < 8) {
    for (const l of lines.slice(certLineIdx + 1, certLineIdx + 6)) {
      if (/^(education|experience|skills|projects?|summary|work|employment)/i.test(l)) break;
      const clean = l.replace(/^[-•*▪]\s*/, "").trim();
      if (clean.length >= 4 && clean.length <= 80 && !certifications.some((x) => x.toLowerCase() === clean.toLowerCase())) {
        certifications.push(clean);
      }
    }
  }

  return {
    name,
    email,
    phone,
    linkedin,
    github,
    skills,
    experience_years: experienceYears,
    roles: roles.slice(0, 5),
    education,
    certifications: certifications.slice(0, 8),
    places: [...new Set(places)].slice(0, 6),
  };
}

const ACTION_VERBS = [
  "automated", "built", "designed", "developed", "engineered", "led", "reduced",
  "improved", "implemented", "created", "launched", "optimized", "streamlined",
  "delivered", "architected", "accelerated", "migrated", "integrated", "executed",
  "validated", "identified", "resolved", "scaled", "maintained", "configured",
  "mentored", "collaborated", "spearheaded", "achieved", "boosted", "cut", "saved"
];

export function analyzeResumeATS(text, targetKeywords = []) {
  const raw = String(text || "").replace(/\r/g, "").trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => /^[-•*▪◦]\s+\S/.test(l) || /^\d+[.)]\s+\S/.test(l));
  const fields = extractResumeFields(raw);

  // 1. Contact & Links (0-20)
  let contact = 0;
  if (fields.email) contact += 7;
  if (fields.phone) contact += 6;
  if (fields.linkedin) contact += 4;
  if (fields.github) contact += 3;

  // 2. Sections & Structure (0-20)
  const sectionDefs = [
    ["Summary", /\b(summary|objective|profile|about)\b/i],
    ["Skills", /\b(skills|technologies|tech stack|tools|competencies)\b/i],
    ["Experience", /\b(experience|employment|work history|career)\b/i],
    ["Education", /\b(education|academic|degree|university|college)\b/i],
    ["Projects", /\b(projects?|portfolio)\b/i],
    ["Certifications", /\b(certifications?|licenses?|credentials?)\b/i],
  ];
  const foundSections = [];
  const missingSections = [];
  for (const [label, re] of sectionDefs) {
    if (re.test(raw)) foundSections.push(label);
    else missingSections.push(label);
  }
  const sections = Math.min(20, Math.round((foundSections.length / 5) * 20));

  // 3. Keyword Coverage (0-25)
  const resumeSkillsLower = new Set(fields.skills.map((s) => s.toLowerCase()));
  const pool = (Array.isArray(targetKeywords) && targetKeywords.length > 0
    ? [...new Set(targetKeywords.map((k) => String(k).trim()).filter(Boolean))]
    : ["Python", "SQL", "Playwright", "Selenium", "API Testing", "Postman", "Git", "CI/CD", "Jira", "Agile"]
  ).slice(0, 20);
  const matchedKeywords = [];
  const missingKeywords = [];
  for (const kw of pool) {
    const kwl = kw.toLowerCase();
    if (resumeSkillsLower.has(kwl) || lower.includes(kwl)) matchedKeywords.push(kw);
    else missingKeywords.push(kw);
  }
  const keywords = pool.length ? Math.round((matchedKeywords.length / pool.length) * 25) : 15;

  // 4. Action Verbs & Quantified Metrics (0-20)
  const actionVerbCount = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(raw)).length;
  const metricMatches = raw.match(/\b\d+(?:\.\d+)?\s*(?:%|\+|x|ms|s|hrs?|hours?|days?|k|m|\btests?|\bcases?|\busers?|\breleases?)/gi) || [];
  const metricCount = metricMatches.length;
  const impact = Math.min(20, Math.min(10, actionVerbCount * 2) + Math.min(10, metricCount * 2));

  // 5. Readability & Length (0-15)
  let readability = 0;
  if (wordCount >= 200 && wordCount <= 950) readability += 10;
  else if (wordCount >= 100 && wordCount <= 1250) readability += 6;
  else if (wordCount > 0) readability += 2;
  if (bullets.length >= 4) readability += 5;
  else if (bullets.length >= 1) readability += 3;

  const score = Math.max(0, Math.min(100, contact + sections + keywords + impact + readability));
  const grade = score >= 85 ? "Excellent" : score >= 70 ? "Strong" : score >= 55 ? "Fair" : "Needs Work";

  const missingInfo = [];
  if (!fields.email) missingInfo.push({ level: "err", item: "Email address", fix: "Add a professional email in the header." });
  if (!fields.phone) missingInfo.push({ level: "err", item: "Phone number", fix: "Add a reachable phone number with country code." });
  if (!fields.linkedin) missingInfo.push({ level: "warn", item: "LinkedIn URL", fix: "Include your linkedin.com/in/... profile link." });
  if (!fields.github) missingInfo.push({ level: "info", item: "GitHub / Portfolio link", fix: "Link code samples or test frameworks on GitHub." });
  if (missingSections.includes("Summary")) missingInfo.push({ level: "warn", item: "Professional Summary", fix: "Add a 2–3 line summary targeting your desired role." });
  if (missingSections.includes("Certifications")) missingInfo.push({ level: "info", item: "Certifications", fix: "Add relevant certs (e.g., ISTQB, AWS, Postman API)." });
  if (missingSections.includes("Projects")) missingInfo.push({ level: "info", item: "Projects section", fix: "Showcase 1–2 automation or engineering projects." });
  if (metricCount < 2) missingInfo.push({ level: "warn", item: "Quantified achievements", fix: "Add numbers (e.g., 'reduced regression time by 45%')." });
  if (actionVerbCount < 4) missingInfo.push({ level: "warn", item: "Action verbs", fix: "Start bullets with strong verbs like Built, Automated, Reduced." });
  if (wordCount < 180) missingInfo.push({ level: "warn", item: "Resume too short", fix: "Expand experience bullets and project details (aim for 300–750 words)." });
  if (bullets.length < 3) missingInfo.push({ level: "warn", item: "Bullet formatting", fix: "Use concise bullet points (- or •) instead of dense paragraphs." });

  const tips = missingInfo.slice(0, 4).map((m) => m.fix);
  if (!tips.length) tips.push("Your resume structure looks strong—tailor keywords per target job before applying.");

  return {
    score,
    grade,
    breakdown: { contact, sections, keywords, impact, readability },
    fields,
    wordCount,
    bulletCount: bullets.length,
    actionVerbCount,
    metricCount,
    foundSections,
    missingSections,
    matchedKeywords,
    missingKeywords,
    missingInfo,
    tips,
  };
}

export function generateImprovedBullets(rawBullet, targetRole = "", keywords = []) {
  const clean = String(rawBullet || "")
    .replace(/^[-•*▪◦]\s*/, "")
    .replace(/^(?:i\s+|was\s+)?(?:responsible\s+for|worked\s+on|helped\s+with|handled|did|involved\s+in|tasked\s+with)\s+/i, "")
    .trim();
  const core = clean ? clean.charAt(0).toLowerCase() + clean.slice(1).replace(/\.+$/, "") : "automated end-to-end regression test suites";
  const kwList = (Array.isArray(keywords) ? keywords : []).filter(Boolean).slice(0, 3);
  const kwText = kwList.length ? kwList.join(", ") : "modern CI/CD tooling";
  const roleHint = targetRole ? ` for ${targetRole} workflows` : "";
  const hasNum = /\d/.test(core);

  return [
    {
      style: "Impact-Led",
      text: `Automated and streamlined ${core}${roleHint}, cutting manual execution time by ${hasNum ? "over 40%" : "[X%]"} and improving release confidence.`,
    },
    {
      style: "Tool & Stack Highlighted",
      text: `Engineered ${core} leveraging ${kwText}, raising regression coverage to [90%+] while catching critical defects pre-production.`,
    },
    {
      style: "Leadership & Quality",
      text: `Spearheaded ${core}, collaborating with developers and product teams to reduce defect escape rate by [30%] across bi-weekly sprints.`,
    },
  ];
}

export function compareResumes(resA, resB) {
  const textA = String(resA?.extracted_text || "");
  const textB = String(resB?.extracted_text || "");
  const atsA = analyzeResumeATS(textA);
  const atsB = analyzeResumeATS(textB);
  const setA = new Set(atsA.fields.skills.map((s) => s.toLowerCase()));
  const setB = new Set(atsB.fields.skills.map((s) => s.toLowerCase()));
  const skillsAdded = atsB.fields.skills.filter((s) => !setA.has(s.toLowerCase()));
  const skillsRemoved = atsA.fields.skills.filter((s) => !setB.has(s.toLowerCase()));
  const commonSkills = atsB.fields.skills.filter((s) => setA.has(s.toLowerCase()));

  const linesA = new Set(textA.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 8));
  const linesB = new Set(textB.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 8));
  const addedLines = [...linesB].filter((l) => !linesA.has(l)).slice(0, 12);
  const removedLines = [...linesA].filter((l) => !linesB.has(l)).slice(0, 12);

  return {
    a: { id: resA?.id, label: resA?.version_label || "Version A", role: resA?.target_role || "General", ats: atsA.score, words: atsA.wordCount, skills: atsA.fields.skills.length },
    b: { id: resB?.id, label: resB?.version_label || "Version B", role: resB?.target_role || "General", ats: atsB.score, words: atsB.wordCount, skills: atsB.fields.skills.length },
    atsDelta: atsB.score - atsA.score,
    wordsDelta: atsB.wordCount - atsA.wordCount,
    skillsAdded,
    skillsRemoved,
    commonSkills,
    addedLines,
    removedLines,
  };
}

export function optimizeResumeForJob(resumeText, job, profile) {
  const jobBlob = `${job?.title || ""}\n${job?.description || ""}\n${job?.ai_summary || ""}`;
  const jobSkills = extractSkillsFromText(jobBlob);
  const ats = analyzeResumeATS(resumeText, jobSkills);
  const topMissing = ats.missingKeywords.slice(0, 5);
  const matched = ats.matchedKeywords.slice(0, 6);
  const exp = Number(profile?.experience_years) || ats.fields.experience_years || 0;
  const name = profile?.display_name || ats.fields.name || "Engineer";
  const summary = `Results-driven ${job?.title || profile?.current_role || "Software Engineer"}${exp ? ` with ${exp}+ years of experience` : ""} specializing in ${(matched.length ? matched : jobSkills.slice(0, 3)).join(", ") || "software quality & automation"}. Proven track record delivering reliable releases aligned with ${job?.company || "fast-moving engineering"}'s goals.`;
  const bullets = [
    `Designed and executed scalable solutions using ${(matched[0] || topMissing[0] || "Python")} and ${(topMissing[1] || matched[1] || "CI/CD")}, aligned with ${job?.company || "company"} product quality standards.`,
    `Strengthened coverage across ${topMissing.slice(0, 2).join(" & ") || "core regression flows"}, reducing defect turnaround time by [35%].`,
    `Collaborated across Agile sprints using Jira and Git to validate ${(job?.title || "product")} releases with zero critical rollbacks.`,
  ];
  return {
    job: { id: job?.id, title: job?.title || "", company: job?.company || "" },
    atsScore: ats.score,
    grade: ats.grade,
    matchedKeywords: matched,
    missingKeywords: topMissing,
    suggestedSummary: summary,
    suggestedBullets: bullets,
    tip: topMissing.length
      ? `Only add ${topMissing.slice(0, 3).join(", ")} if you have real hands-on experience—truthfulness beats keyword stuffing.`
      : `Great match! All core keywords from ${job?.title || "this role"} already appear in your resume.`,
    candidate: name,
  };
}

export function buildInterviewPrep(profile, matches = []) {
  const skills = safeJsonArray(profile?.skills_json, []).slice(0, 6);
  const role = profile?.current_role || safeJsonArray(profile?.roles_json, [])[0] || "Software / QA Engineer";
  const isQa = /qa|sdet|test|quality|automation/i.test(role) || skills.some((s) => /playwright|selenium|cypress|appium|pytest|testng|jmeter/i.test(s));
  const tech = isQa
    ? [
        { q: "How do you reduce flaky end-to-end tests in Playwright/Selenium?", hint: "Talk about auto-waiting, stable locators (role/data-testid), isolated test data, network mocking, and retry diagnostics." },
        { q: "Walk through how you design an API + UI test pyramid.", hint: "Cover fast unit/API contract tests at base, lean critical-path E2E tests at top, and CI parallelization." },
        { q: "How do you integrate automated suites into CI/CD pipelines?", hint: "Mention smoke suite on PR, full nightly regression, Allure/HTML reports, artifacts on failure, and Slack/Telegram alerts." },
        { q: "Explain how you validate edge cases & negative flows in REST APIs.", hint: "Auth/401/403, schema validation, rate limits, idempotency, malformed payloads, and boundary values." },
      ]
    : [
        { q: `Walk through the architecture of your most impactful ${role} project.`, hint: "State constraints, trade-offs, bottlenecks, and measurable outcome." },
        { q: "How do you debug a production issue with limited logs?", hint: "Reproduce, isolate layer, correlate metrics/traces, rollback/mitigate first, then post-mortem." },
        { q: "Describe a performance optimization you shipped.", hint: "Baseline metric, profiling evidence, change made, and before/after numbers." },
        { q: "How do you ensure code quality across fast sprints?", hint: "Automated tests, code review standards, CI checks, and observability." },
      ];
  const behavioral = [
    { q: "Tell me about a time a critical bug slipped or nearly slipped to production.", hint: "Use STAR: Situation → Task → Action you led → Result & prevention added." },
    { q: "Describe a disagreement with a developer or PM about release readiness.", hint: "Show evidence-based communication, risk framing, and collaborative compromise." },
    { q: "What's a process you improved that saved the team real time?", hint: "Lead with hours/percentage saved and how the team adopted it." },
  ];
  const topCompanies = (matches || []).slice(0, 5).map((m) => ({ title: m.title, company: m.company, score: Math.round(m.score || 0), missing: safeJsonArray(m.missing_skills_json, []).slice(0, 3) }));
  return { role, skills, tech, behavioral, topCompanies };
}

export function buildCareerRoadmap(profile, skillGaps = [], topSkills = []) {
  const curSkills = safeJsonArray(profile?.skills_json, []);
  const coreGaps = (skillGaps || []).slice(0, 4);
  const stretchGaps = (skillGaps || []).slice(4, 8);
  return {
    stages: [
      {
        phase: "Weeks 1–2",
        title: "Close Core Skill Gaps",
        tone: "lav",
        goal: "Build hands-on confidence in the top requested skills missing from your profile.",
        items: coreGaps.length
          ? coreGaps.map((g) => ({ skill: g.skill, count: g.count, task: `Build a small mini-project or test suite demonstrating ${g.skill}` }))
          : [{ skill: "Resume Metrics", count: 0, task: "Quantify 5 resume bullets with measurable outcomes (% faster, defects caught)." }],
      },
      {
        phase: "Weeks 3–4",
        title: "Portfolio & High-Demand Stack",
        tone: "peach",
        goal: "Publish visible proof on GitHub so recruiters verify your depth fast.",
        items: stretchGaps.length
          ? stretchGaps.map((g) => ({ skill: g.skill, count: g.count, task: `Integrate ${g.skill} into your flagship repo README` }))
          : [{ skill: "CI/CD Demo", count: 0, task: "Add a GitHub Actions workflow badge showing live passing checks." }],
      },
      {
        phase: "Weeks 5–6",
        title: "Interview & Outreach Sprint",
        tone: "mint",
        goal: "Convert high-fit matches into offers with tailored resumes and direct HR follow-ups.",
        items: [
          { skill: "Tailored Resumes", count: 0, task: "Create a dedicated resume version for your top 2 target roles." },
          { skill: "Mock Interviews", count: 0, task: "Practice 3 STAR stories and 4 core technical answers in Interview Prep." },
          { skill: "Direct Outreach", count: 0, task: "Send personalized HR emails for every 80%+ match with an HR contact." },
        ],
      },
    ],
    curCount: curSkills.length,
    demandTop: (topSkills || []).slice(0, 6),
  };
}

export function runCopilotReply(prompt, { profile, stats, activeResume, topMatches = [], skillGaps = [] }) {
  const q = String(prompt || "").toLowerCase().trim();
  const name = (profile?.display_name || "there").split(/\s+/)[0];
  const ats = analyzeResumeATS(activeResume?.extracted_text || "");
  const top = topMatches[0];
  const gaps = skillGaps.slice(0, 4).map((g) => g.skill);

  if (/ats|resume|score|improve|bullet/.test(q)) {
    const bulletTip = q.includes("bullet")
      ? `\n\nSample rewritten bullets:\n` + generateImprovedBullets(prompt, profile?.current_role || "", safeJsonArray(profile?.skills_json, [])).map((b, i) => `${i + 1}. [${b.style}] ${b.text}`).join("\n")
      : "";
    return `Your active resume (**${activeResume?.filename || "No file yet"}**) scores **${ats.score}/100 (${ats.grade})** for ATS compatibility.\n\n• Found sections: ${ats.foundSections.join(", ") || "None"}\n• Missing items: ${ats.missingInfo.slice(0, 3).map((m) => m.item).join(", ") || "Looking great!"}\n• Action verbs: ${ats.actionVerbCount} · Quantified metrics: ${ats.metricCount}\n\nOpen **Resume Intelligence** to run job-specific optimization or rewrite bullets.` + bulletTip;
  }
  if (/gap|learn|roadmap|skill/.test(q)) {
    return gaps.length
      ? `Based on your **${stats?.total || 0}** matched roles, your highest-impact skill gaps are:\n\n${skillGaps.slice(0, 5).map((g, i) => `${i + 1}. **${g.skill}** (requested in ${g.count} jobs)`).join("\n")}\n\nCheck **Career Roadmap** for a 6-week plan to close these gaps.`
      : `Your profile currently covers the core skills found in your matches. Add more target jobs in **Find Jobs** to uncover fresh market demand.`;
  }
  if (/interview|prep|question|star/.test(q)) {
    const prep = buildInterviewPrep(profile, topMatches);
    return `Here are 3 high-probability questions for **${prep.role}**:\n\n` + prep.tech.slice(0, 2).concat(prep.behavioral.slice(0, 1)).map((x, i) => `${i + 1}. ${x.q}\n   Tip: ${x.hint}`).join("\n\n") + `\n\nOpen **Interview Preparation** to practice more & schedule your rounds.`;
  }
  if (/email|hr|cover|outreach|draft/.test(q)) {
    if (!top) return `Add or score jobs first, then open **Email Assistant** to generate one-click HR drafts.`;
    return `Ready to reach out for **${top.title}** at **${top.company}** (${Math.round(top.score || 0)}% match)?\n\nSubject: Application for ${top.title} — ${profile?.display_name || "Candidate"}\n\nHead to **Email Assistant** to personalize, detect scam signals, and send or copy in one click.`;
  }
  return `Hi ${name}! Here's your live CareerFlow snapshot:\n\n• **${stats?.total || 0}** matched jobs (**${stats?.high_fit || 0}** high-fit 75%+, avg **${Math.round(stats?.avg_score || 0)}%**)\n• **${stats?.pending || 0}** waiting in Applications · **${stats?.applied || 0}** applied · **${stats?.interview || 0}** interviews\n• Active resume ATS score: **${ats.score}/100 (${ats.grade})**${gaps.length ? `\n• Top skill gap: **${gaps[0]}**` : ""}${top ? `\n• Top match: **${top.title}** @ **${top.company}** (${Math.round(top.score || 0)}%)` : ""}\n\nTry asking: *"How is my ATS score?"*, *"What skill gaps should I learn?"*, *"Give me interview questions"*, or *"Draft an outreach email"*.`;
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

export function cleanOcrJobText(rawText) {
  const input = String(rawText || "").replace(/\r/g, "");
  const gluedRoles = [
    [/\bQATESTER\b/gi, "QA Tester"],
    [/\bQAENGINEER\b/gi, "QA Engineer"],
    [/\bQAAUTOMATION\b/gi, "QA Automation"],
    [/\bSOFTWAREENGINEER\b/gi, "Software Engineer"],
    [/\bSOFTWARETESTER\b/gi, "Software Tester"],
    [/\bTESTENGINEER\b/gi, "Test Engineer"],
    [/\bWEBDEVELOPER\b/gi, "Web Developer"],
    [/\bFULLSTACK\b/gi, "Full Stack"],
  ];
  const KEEP_SHORT = new Set(["qa", "cv", "hr", "it", "ui", "ux", "sql", "api", "git", "aws", "sdet", "php", "ios"]);
  const isJunkLine = (line) => {
    const t = line.trim();
    if (!t) return true;
    // Keep lines with email or domain
    if (/@/.test(t) || /\b[a-z0-9-]+\.(com|io|in|net|org|co|ai|tech|dev|ae)\b/i.test(t)) return false;
    const words = t.split(/\s+/).filter(Boolean);
    const alpha = (t.match(/[a-zA-Z]/g) || []).length;
    if (alpha < 2) return true;
    // Drop short OCR icon glyphs ("oe", "a8", "ar", "SH", "Vv", "Or", "Vg p—", "So SN,")
    if (words.every((w) => {
      const clean = w.toLowerCase().replace(/[^a-z]/g, "");
      return clean.length <= 2 && !KEEP_SHORT.has(clean);
    })) return true;
    if (alpha <= 4 && words.length === 1 && !KEEP_SHORT.has(t.toLowerCase().replace(/[^a-z]/g, ""))) return true;
    return false;
  };

  const cleaned = [];
  for (let rawLine of input.split("\n")) {
    let line = rawLine.trim();
    // Strip leading OCR border/icon artifacts ("|", "=", "©", "¢", "(&", "Ll ")
    line = line
      .replace(/^[|=©¢®°•▪◦\s]+/g, "")
      .replace(/^(?:Ll|lI|\[\d+\])\s+(?=[A-Z])/g, "")
      .replace(/[|=©¢®°\s]+$/g, "")
      .replace(/\s+[©¢®]\s+/g, " ")
      .replace(/\(\s*&\s*/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    for (const [re, rep] of gluedRoles) line = line.replace(re, rep);
    // Repair spaced email OCR glitches
    line = line
      .replace(/([a-zA-Z0-9._%+-])\s*@\s*([a-zA-Z0-9.-])/g, "$1@$2")
      .replace(/([a-zA-Z0-9.-])\s*\.\s*(com|io|in|net|org|co|ai|tech|dev|ae|uk|nl)\b/gi, "$1.$2");
    if (isJunkLine(line)) continue;
    // Skip duplicate noisy "© info@x.com ¢ x.com" if a richer line with the same email already exists or comes next
    cleaned.push(line);
  }

  // Merge wrapped bullet/sentence lines ("Validate user flows and" + "functionality")
  const merged = [];
  for (const line of cleaned) {
    const prev = merged[merged.length - 1];
    const isFooter = /@|\.(com|io|in|net|org|co|ai|tech|dev)\b/i.test(line);
    const prevIsHeading = prev && /^(WE'RE HIRING|WHAT YOU'LL DO|RESPONSIBILITIES|REQUIREMENTS|QUALIFICATIONS|HOW TO APPLY|ABOUT US)/i.test(prev);
    const prevIsFooter = prev && /@|\.(com|io|in|net|org|co|ai|tech|dev)\b/i.test(prev);
    const shouldJoin =
      prev &&
      !isFooter &&
      !prevIsFooter &&
      !prevIsHeading &&
      (/\b(and|or|with|for|to|of|in|on|the|by|from|&)$/i.test(prev) || /^[a-z]/.test(line));
    if (shouldJoin) {
      merged[merged.length - 1] = `${prev} ${line}`;
    } else {
      merged.push(line);
    }
  }

  // Deduplicate exact/substring contact lines cleanly
  const out = [];
  const seenEmail = new Set();
  for (let i = 0; i < merged.length; i++) {
    const line = merged[i];
    const norm = line.toLowerCase().replace(/[^a-z0-9@._-]/g, "");
    const em = line.match(EMAIL_RE)?.[0]?.toLowerCase();
    if (em) {
      // Prefer the longest/most descriptive line containing this email (e.g. "Apply with your CV...")
      const betterLater = merged.slice(i + 1).some((other) => other.toLowerCase().includes(em) && other.length > line.length + 5);
      if (betterLater || seenEmail.has(em)) continue;
      seenEmail.add(em);
    }
    if (out.some((x) => x.toLowerCase().replace(/[^a-z0-9@._-]/g, "") === norm)) continue;
    // Drop pure spaced-logo fragment like "RITXEL" if full company email already exists
    if (/^[A-Z]{4,14}$/.test(line) && merged.some((o) => o.toLowerCase().includes(line.toLowerCase()) && o.includes("@"))) continue;
    out.push(line);
  }

  // Format crisp bullets under "WHAT YOU'LL DO" / "RESPONSIBILITIES" / "REQUIREMENTS"
  let inList = false;
  const formatted = [];
  for (const line of out) {
    if (/^(WHAT YOU'LL DO|RESPONSIBILITIES|REQUIREMENTS|QUALIFICATIONS|DUTIES|KEY SKILLS)/i.test(line)) {
      if (formatted.length && formatted[formatted.length - 1] !== "") formatted.push("");
      formatted.push(line);
      inList = true;
      continue;
    }
    if (/^(APPLY|SEND |HOW TO APPLY|CONTACT)/i.test(line) || /@/.test(line)) {
      if (inList && formatted[formatted.length - 1] !== "") formatted.push("");
      inList = false;
      formatted.push(line.replace(/\|?\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/, " | $1").replace(/\s{2,}/g, " ").trim());
      continue;
    }
    formatted.push(inList && !/^[•\-*]/.test(line) ? `• ${line}` : line);
  }
  return formatted.join("\n").trim();
}

export function extractJobPostDetails(text) {
  const cleanedText = cleanOcrJobText(text);
  const raw = (cleanedText || String(text || "").replace(/\r/g, "")).trim();
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  // Normalize common OCR spacing glitches around emails ("info @ britxel.com" or "info@britxel. com")
  const emailNorm = raw
    .replace(/([a-zA-Z0-9._%+-])\s*@\s*([a-zA-Z0-9.-])/g, "$1@$2")
    .replace(/([a-zA-Z0-9.-])\s*\.\s*(com|io|in|net|org|co|ai|tech|dev|ae|uk|nl)\b/gi, "$1.$2");
  const emails = (emailNorm.match(EMAIL_RE) || []).filter((e) => !IGNORED_EMAIL_RE.test(e)).map((e) => e.toLowerCase());
  const hrEmail = emails[0] || "";
  const sm = raw.match(SUBJECT_RE);
  const subjectHint = sm ? sm[1].trim().replace(/^["']|["']$/g, "") : "";
  const sc = SCAM_RE.exec(raw);

  const isCleanTitle = (t) => {
    if (!t) return false;
    const cleaned = String(t).trim();
    const letters = (cleaned.match(/[a-zA-Z]/g) || []).length;
    return letters >= 3 && cleaned.length >= 3 && cleaned.length <= 70 && !cleaned.includes("@");
  };
  const cleanTitle = (t) => String(t || "").replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9+/#)]+$/g, "").trim();

  // Detect Job Title (skip Subject lines so "Subject: QA Role - Your Name" never hijacks title)
  const rawNoSubj = lines.filter((l) => !/^subject(?:\s*line)?\s*[:\-]/i.test(l)).join("\n");
  let title = "";
  const patHit = ROLE_PATTERNS.find((r) => new RegExp(`\\b${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(rawNoSubj));
  if (patHit) title = patHit;

  if (!title) {
    const roleLabel = rawNoSubj.match(/(?:^|\n)\s*(?:position|role|job\s*title|hiring\s*for|looking\s*for|opening\s*for|we(?:'re|\s+are)\s+hiring(?:\s+a|\s+an)?)\s*[:\-]?\s*([^\n|•]{3,65})/i);
    if (roleLabel) {
      const cand = cleanTitle(roleLabel[1].replace(/\s+at\s+[A-Z][\w&.'\s-]{1,35}$/, ""));
      if (isCleanTitle(cand) && !/your\s*name/i.test(cand)) title = cand;
    }
  }
  if (!title && lines.length) {
    for (const ln of lines.slice(0, 6)) {
      const cand = cleanTitle(ln.replace(/^(we(?:'re|\s+are)\s+hiring|urgent\s+hiring|hiring\s+now)\s*[:\-!]?\s*/i, ""));
      if (isCleanTitle(cand) && !/^subject/i.test(cand) && !/^(what\s+you|apply\s+with|remote\b)/i.test(cand)) {
        title = cand;
        break;
      }
    }
  }

  // Detect Company Name
  let company = "";
  const compLabel = raw.match(/(?:company|organization|employer|firm)\s*[:\-]\s*([^\n|•,]{2,55})/i);
  if (compLabel) company = compLabel[1].trim();
  if (!company) {
    const atMatch = raw.match(/\bat\s+([A-Z][A-Za-z0-9&.'-]{1,28}(?:\s+[A-Z][A-Za-z0-9&.'-]{1,20}){0,2})(?=[\s.,!\n|]|$)/);
    if (atMatch && !/^(The|Our|This|Your|Remote|India|Home|Work|Night|Day|Least|Most)$/i.test(atMatch[1].trim())) {
      company = atMatch[1].trim();
    }
  }
  if (!company && hrEmail) {
    const dom = (hrEmail.split("@")[1] || "").split(".")[0] || "";
    const free = new Set(["gmail", "yahoo", "outlook", "hotmail", "icloud", "proton", "protonmail", "live", "rediffmail"]);
    if (dom && !free.has(dom.toLowerCase())) {
      company = dom.charAt(0).toUpperCase() + dom.slice(1);
    }
  }
  if (!company) {
    const webMatch = emailNorm.match(/\b([a-zA-Z0-9-]{3,30})\.(?:com|io|in|net|org|co|ai|tech|dev|ae)\b/i);
    if (webMatch && !/^(www|gmail|yahoo|linkedin|indeed|naukri|google|facebook|instagram|twitter|example)$/i.test(webMatch[1])) {
      company = webMatch[1].charAt(0).toUpperCase() + webMatch[1].slice(1).toLowerCase();
    }
  }
  if (!company && lines.length) {
    const topLogo = cleanTitle(lines[0]);
    if (/^[A-Z][A-Za-z0-9& -]{2,24}$/.test(topLogo) && !/HIRING|TESTER|ENGINEER|DEVELOPER|REMOTE/i.test(topLogo)) {
      const compact = topLogo.replace(/\s+/g, "");
      company = compact.length >= 3 && compact.length <= 20 ? (compact.charAt(0).toUpperCase() + compact.slice(1).toLowerCase()) : topLogo;
    }
  }

  // Detect Location
  const locLabel = raw.match(/(?:location|place|city|based\s+in)\s*[:\-]\s*([^\n|•]{2,50})/i);
  const commonPlaces = ["Kozhikode", "Calicut", "Kochi", "Cochin", "Ernakulam", "Thrissur", "Trivandrum", "Thiruvananthapuram", "Bangalore", "Bengaluru", "Chennai", "Hyderabad", "Pune", "Mumbai", "Noida", "Gurgaon", "Remote", "Hybrid", "India"];
  const location = locLabel
    ? locLabel[1].trim()
    : (commonPlaces.find((p) => new RegExp(`\\b${p}\\b`, "i").test(raw)) || "Remote / India");

  const skills = extractSkillsFromText(raw);
  return {
    hrEmail,
    allEmails: [...new Set(emails)].slice(0, 5),
    subjectHint,
    title: title || "Open Role",
    company: company || "Hiring Team",
    location,
    skills,
    cleanText: cleanedText || raw,
    scamFlag: Boolean(sc),
    scamReason: sc ? `Mentions "${sc[1]}"` : "",
  };
}

export function draftHrEmail(job, profile, match, resumeFilename = "", opts = {}) {
  const name = profile?.display_name || "Applicant";
  const title = job?.title || "Open Role";
  const company = job?.company || "your team";
  const hint = String(job?.subject_hint || "").trim();
  const tone = ["professional", "concise", "enthusiastic", "direct"].includes(String(opts?.tone || "").toLowerCase())
    ? String(opts.tone).toLowerCase()
    : "professional";
  const rawSeed = Number.isFinite(Number(opts?.variantSeed)) && Number(opts.variantSeed) > 0
    ? Number(opts.variantSeed)
    : Math.floor(Math.random() * 1000000);
  const pick = (arr, offset = 0) => arr[Math.abs(rawSeed + offset * 7) % arr.length];

  const exp = Number(profile?.experience_years) || 0;
  const roleLabel = profile?.current_role || "software engineering";
  const jobSkills = extractSkillsFromText(`${job?.title || ""}\n${job?.description || ""}\n${job?.ai_summary || ""}`);
  const matched = (match?.matchedSkills || safeJsonArray(match?.matched_skills_json, []));
  const userSkills = safeJsonArray(profile?.skills_json, []);
  const combined = [...new Set([...matched, ...jobSkills.filter((s) => userSkills.some((u) => u.toLowerCase() === s.toLowerCase())), ...userSkills])].slice(0, 5);
  const skillList = combined.length ? combined.join(", ") : "modern software & QA tooling";
  const topSkill = combined[0] || "automation and testing";
  const secondSkill = combined[1] || "reliable delivery";

  const subjects = [
    `Application for ${title} — ${name}`,
    `${title} Application | ${name}${exp ? ` (${exp}+ yrs exp)` : ""}`,
    `Interest in ${title} role at ${company} — ${name}`,
    `Applying for ${title} — ${topSkill} & ${secondSkill} | ${name}`,
    `${name} — ${title} Opportunity`,
  ];
  const subject = hint
    ? hint.replace(/\[\s*your\s*name\s*\]|your\s*name/gi, name).replace(/\[\s*role\s*\]|<\s*role\s*>/gi, title).replace(/\[\s*position\s*\]|<\s*position\s*>/gi, title)
    : pick(subjects, 1);

  const greetings = [
    `Dear Hiring Team at ${company},`,
    `Hello ${company} Recruitment Team,`,
    `Hi ${company} Hiring Manager,`,
    `Dear Talent Acquisition Team,`,
    `Greetings Team ${company},`,
  ];
  const openers = tone === "concise"
    ? [
        `I'm applying for the ${title} opening at ${company}.`,
        `Please accept my application for the ${title} position at ${company}.`,
        `I noticed the ${title} role at ${company} and would love to be considered.`,
      ]
    : tone === "enthusiastic"
      ? [
          `I was genuinely excited to see the ${title} opening at ${company} and am thrilled to submit my application!`,
          `Your ${title} opportunity at ${company} caught my attention immediately — it aligns closely with the work I love most.`,
          `I'm very enthusiastic about the chance to join ${company} as a ${title} and contribute to your product quality and velocity.`,
        ]
      : tone === "direct"
        ? [
            `I am writing directly regarding the ${title} role at ${company}.`,
            `Sharing my profile for the ${title} position currently open at ${company}.`,
            `Following up on your ${title} job posting — my background aligns strongly with the core requirements.`,
          ]
        : [
            `I hope you're having a great week. I am excited to apply for the ${title} position at ${company}.`,
            `I came across your opening for the ${title} role at ${company} and would welcome the opportunity to contribute to your team.`,
            `With strong alignment between my background and your posting, I am pleased to submit my application for the ${title} role at ${company}.`,
            `I am reaching out to express my strong interest in the ${title} position with ${company}.`,
            `Thank you for sharing the ${title} opening — I would love to be considered for this role at ${company}.`,
          ];

  const bodies = [
    `With ${exp ? `${exp}+ years of` : "hands-on"} experience in ${roleLabel}, I have built practical expertise in ${skillList}. I focus on delivering dependable outcomes, reducing manual bottlenecks, and collaborating closely across Agile teams.`,
    `My background centers on ${roleLabel}${exp ? ` (${exp}+ years)` : ""} with day-to-day strengths in ${skillList}. In particular, I bring strong hands-on execution in ${topSkill} and ${secondSkill} to help teams ship faster with confidence.`,
    `Over ${exp ? `the past ${exp}+ years` : "my recent projects"} in ${roleLabel}, I've worked extensively with ${skillList}. The scope of your ${title} role fits seamlessly with what I build and optimize daily.`,
    `I bring ${exp ? `${exp}+ years of` : "solid"} experience specializing in ${skillList}. Whether improving coverage, catching edge-case defects early, or streamlining workflows, I aim to add measurable value from day one.`,
    `Having worked across ${skillList} in ${roleLabel}${exp ? ` for ${exp}+ years` : ""}, I'm comfortable owning end-to-end tasks independently while communicating clearly with developers and stakeholders.`,
  ];

  const closings = tone === "concise"
    ? [
        `I've attached my resume and would be glad to connect for a quick chat.`,
        `Happy to share more details on a brief call whenever convenient.`,
        `Resume attached — looking forward to hearing your next steps.`,
      ]
    : [
        `I would welcome the opportunity to discuss how my experience can support ${company}'s goals. Please feel free to reach out for a quick introductory call at your convenience.`,
        `I have attached my latest resume for your review and would be glad to walk through relevant projects during an interview.`,
        `If my profile looks like a match, I'd love to schedule a brief conversation this week to learn more about the team and role.`,
        `Thank you for your time and consideration — I look forward to the possibility of speaking with you soon.`,
        `I'd appreciate the chance to share a few relevant examples of my work and discuss how I can help your team succeed.`,
      ];

  const signOffs = ["Best regards,", "Warm regards,", "Kind regards,", "Sincerely,", "Best,"];
  const contactLines = [
    name,
    profile?.phone || "",
    profile?.email || "",
    profile?.linkedin || "",
  ].filter(Boolean).join("\n");

  const headlineLine = tone !== "concise" && profile?.headline && rawSeed % 2 === 0 ? `${profile.headline}\n\n` : "";
  const attachNote = resumeFilename ? `\n\nAttachment: ${resumeFilename}` : "";

  const body = `${pick(greetings, 2)}\n\n${pick(openers, 3)}\n\n${pick(bodies, 4)}\n\n${headlineLine}${pick(closings, 5)}\n\n${pick(signOffs, 6)}\n${contactLines}${attachNote}`;

  return {
    to: job?.hr_email || "",
    subject,
    body,
    tone,
    variantSeed: rawSeed,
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
