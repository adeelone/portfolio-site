const projectArtSlugs = new Set(["cohortcove", "flux-task-board", "dwell-signal", "sentinel", "cardforge", "dominion", "demiurge", "meridian", "weather-compare", "atlas", "reel", "stockpilot", "storygen", "volley", "relay", "gatewatch", "myreadlist", "aurora", "compass", "medelite-report-gen", "price-deal-watcher", "chessgen", "leximatch", "simple-chess-game", "miner-eats", "nebula-stat-proto", "shpe-utep-website"]);
const projectDisplayNames = { gatewatch: "GateWatch", "dwell-signal": "DwellSignal", cardforge: "CardForge", stockpilot: "StockPilot", storygen: "StoryGen", "Nebula-STAT Proto": "Nebula-STAT", "MINER-EATS": "Miner Eats", cohortcove: "CohortCove" };

const featuredSlugs = ["gatewatch", "relay", "cohortcove", "sentinel", "cardforge"];
const earlySlugs = ["nebula-stat-proto", "shpe-utep-website", "leximatch", "chessgen", "simple-chess-game", "miner-eats"];
const hiddenSlugs = new Set(["portfolio-site", "adeelone"]);
const homeSummaries = {
  gatewatch: "Catches suspicious logins. Five detection rules mapped to MITRE ATT&CK, scored against simulated attacks.",
  relay: "An async AI job API with retries, rate limiting and signed webhooks.",
  cohortcove: "A campus events platform. Postgres row locks keep the last seat from being given out twice.",
  sentinel: "A fraud detection research platform with a scoring API and a triage dashboard."
};
const homeTech = { gatewatch: "Python, Redis, Postgres", relay: "Next.js, TypeScript, Zod", cohortcove: "Next.js, Prisma, PostgreSQL", sentinel: "Python, FastAPI, scikit-learn" };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function displayName(value = "") {
  if (projectDisplayNames[value]) return projectDisplayNames[value];
  if (/^[a-z0-9]+(?:[-_][a-z0-9]+)+$/.test(value)) return String(value).split(/[-_]+/).map((word) => word.replace(/^./, (letter) => letter.toUpperCase())).join(" ");
  return String(value).replace(/^./, (letter) => letter.toUpperCase());
}

function safeExternalUrl(value = "") {
  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function external(url, label, className = "text-link") {
  const safe = safeExternalUrl(url);
  return safe ? `<a class="${className}" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} <span aria-hidden="true">↗</span></a>` : "";
}

function plainText(value = "") {
  return String(value).replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1").trim();
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", timeZone: "UTC" }).format(new Date(value)) : "In progress";
}

function technologies(project, limit = 6) {
  return (project.tech || project.languages || []).filter(Boolean).slice(0, limit);
}

function projectHref(project) {
  return `/projects/${encodeURIComponent(project.slug)}`;
}

function publicRepos(repos) {
  return repos.filter((project) => !hiddenSlugs.has(project.slug));
}

function projectStatus(project) {
  return project.is_private ? "Private work" : project.homepage ? "Live" : project.latest_release ? project.latest_release : "Repository";
}

function projectKinds(project) {
  const haystack = [...technologies(project, 30), ...(project.topics || [])].join(" ").toLowerCase();
  const kinds = ["all"];
  if (project.homepage) kinds.push("live");
  if (featuredSlugs.includes(project.slug)) kinds.push("featured");
  if (/python|fastapi|java\b|node|sql|redis|docker|backend|api|postgres/.test(haystack)) kinds.push("backend");
  if (/typescript|javascript|react|html|css|next|vite|full.?stack/.test(haystack)) kinds.push("full-stack");
  if (/game|chess|wordle|minimax/.test(`${haystack} ${project.name} ${project.description}`.toLowerCase())) kinds.push("games");
  return kinds;
}

function projectArt(project, large = false) {
  const alt = `Artwork for ${escapeHtml(displayName(project.name))}`;
  if (projectArtSlugs.has(project.slug)) {
    const size = large ? 800 : 192;
    return `<img class="project-logo" src="/assets/art/${escapeHtml(project.slug)}-${size}.webp" alt="${alt}" width="${size}" height="${size}"${large ? "" : ' loading="lazy"'}>`;
  }
  return `<div class="project-art-fallback" aria-hidden="true"><span>${escapeHtml(displayName(project.name))}</span></div>`;
}

function projectActions(project) {
  return `<a class="text-link" href="${projectHref(project)}">Case study <span aria-hidden="true">→</span></a>${project.url ? external(project.url, "Code") : ""}${project.homepage ? external(project.homepage, "Live site") : ""}`;
}

function projectRow(project, level = 3) {
  const search = [project.name, project.description, ...technologies(project, 20), ...(project.topics || [])].join(" ").toLowerCase();
  const year = project.pushed_at ? new Date(project.pushed_at).getUTCFullYear() : "Private";
  return `<article class="project-row" data-project data-search="${escapeHtml(search)}" data-kinds="${escapeHtml(projectKinds(project).join(" "))}">
    <a class="project-media" href="${projectHref(project)}" tabindex="-1" aria-hidden="true">${projectArt(project)}</a>
    <div class="project-copy"><div class="project-heading"><h${level}><a href="${projectHref(project)}">${escapeHtml(displayName(project.name))}</a></h${level}><span>${year}, ${escapeHtml(projectStatus(project).toLowerCase())}</span></div>
    <p>${escapeHtml(project.description || "A project, experiment, or learning build from my GitHub archive.")}</p>
    <p class="tech">${escapeHtml(technologies(project).join(", "))}</p>
    <div class="project-actions">${projectActions(project)}</div></div>
  </article>`;
}

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthLabel(value) {
  const [year, month] = value.split("-").map(Number);
  return `${monthNames[month - 1]} ${year}`;
}

function whenLabel(role) {
  if (!role.end) return `${monthLabel(role.start)} to now`;
  const [startYear] = role.start.split("-");
  const [endYear] = role.end.split("-");
  const start = startYear === endYear ? monthLabel(role.start).split(" ")[0] : monthLabel(role.start);
  return `${start} to ${monthLabel(role.end)}`;
}

function monthIndex(value) {
  const [year, month] = value.split("-").map(Number);
  return (year - 2025) * 12 + month - 1;
}

function traceRoles(profile) {
  return [...(profile.experience || []), ...(profile.additional_experience || []), ...(profile.leadership || [])]
    .filter((role) => role.start)
    .sort((a, b) => a.start.localeCompare(b.start));
}

function trace(profile) {
  const rows = traceRoles(profile).map((role) => {
    const first = monthIndex(role.start);
    const from = Math.max(first, 0);
    const to = Math.min(role.end ? monthIndex(role.end) + 1 : 24, 24);
    const clipped = first < 0 ? " clipped" : "";
    return `<li class="trace-row"><div class="trace-label"><strong>${escapeHtml(role.short || role.company)}</strong><span>${escapeHtml(role.title.replace("Associate Software Developer Intern (STEP)", "STEP intern"))}, ${escapeHtml(whenLabel(role))}${role.technical ? '<span class="sr-only">, technical role</span>' : ""}</span></div><svg class="trace-bar${role.technical ? " technical" : ""}${clipped}" viewBox="0 0 24 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect x="${from}" y="0" width="${Math.max(to - from, 0)}" height="1"/></svg></li>`;
  }).join("");
  return `<section class="trace" aria-labelledby="trace-title"><h2 id="trace-title">Two years, as a trace</h2><p>Each bar is a role. <span class="key technical" aria-hidden="true"></span>Orange bars are technical work. <span class="key" aria-hidden="true"></span>The others are not.</p><div class="trace-axis" aria-hidden="true"><div><span>2025</span><span>2026</span></div></div><ol>${rows}</ol><p class="trace-more"><a href="/jobs">Read about each job</a></p></section>`;
}

function portrait(profile, width, height, eager = true) {
  return `<picture><source srcset="/assets/aden-ramirez.webp" type="image/webp"><img src="${escapeHtml(profile.hero_image.replace(/^assets/, "/assets"))}" alt="Aden Ramirez" width="${width}" height="${height}"${eager ? ' fetchpriority="high"' : ""}></picture>`;
}

function homePage(profile, repos) {
  const projects = publicRepos(repos);
  const selected = featuredSlugs.slice(0, 4).map((slug) => projects.find((project) => project.slug === slug)).filter(Boolean);
  const google = profile.experience.find((role) => /google/i.test(role.company));
  const education = profile.education;
  return `${eventBanner(profile)}<section class="hero">
    <div class="hero-copy"><h1>${escapeHtml(profile.name)}</h1><p class="hero-lead">${escapeHtml(profile.title)}</p><p class="hero-now">${escapeHtml(profile.subtitle)}</p>${profile.affiliations ? `<p class="affiliations">${escapeHtml(profile.affiliations)}</p>` : ""}<p class="hero-actions"><a class="button" href="/assets/Aden_Ramirez_Resume.pdf" download="Aden_Ramirez_Resume.pdf">Download resume</a><a class="button secondary" href="/work">See my work</a></p></div>
    <div class="hero-photo">${portrait(profile, 240, 300)}</div>
  </section>
  ${trace(profile)}
  <section class="selected-work" aria-labelledby="selected-title"><h2 id="selected-title">Selected work</h2>${selected.map((project) => `<article><h3><a href="${projectHref(project)}">${escapeHtml(displayName(project.name))}</a></h3><p>${escapeHtml(homeSummaries[project.slug] || project.description)}</p><span>${escapeHtml(homeTech[project.slug] || technologies(project, 3).join(", "))}</span></article>`).join("")}<p><a href="/work">See all ${projects.length} projects</a></p></section>
  <div class="two-up"><section><h2>Google, 2025</h2><p>${escapeHtml(google?.title || "")}, ${escapeHtml(google?.context || "Google Cloud.")}</p><p>Cut p50 latency 30% and raised throughput 15% on a policy compilation pipeline.</p></section><section><h2>UTEP, class of 2028</h2><p>B.S. Computer Science, minors in ${escapeHtml(education.minor)}. GPA ${escapeHtml(education.gpa.replace(/\s*\/.*/, ""))}. 2025 HSF Scholar.</p><p><a href="/about">More about me</a></p></section></div>
  <section class="contact-callout"><h2>Recruiting for Summer 2027</h2><p>Software engineering internships, plus fall and spring co-ops. Open to relocating anywhere.</p><p class="link-line"><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><a href="${escapeHtml(profile.phone_href)}">${escapeHtml(profile.phone)}</a><a href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="${escapeHtml(profile.github)}" target="_blank" rel="noopener noreferrer">GitHub</a></p></section>`;
}

function workPage(repos) {
  const projects = publicRepos(repos);
  const pick = (slugs) => slugs.map((slug) => projects.find((project) => project.slug === slug)).filter(Boolean);
  const featured = pick(featuredSlugs);
  const early = pick(earlySlugs);
  const archive = projects.filter((project) => !featured.includes(project) && !early.includes(project));
  return `<header class="page-lead"><h1>Work</h1><p>Featured projects first, then everything else.</p></header>
    <section class="project-tools" aria-label="Project filters"><div class="filters" role="group" aria-label="Filter projects">${["all", "featured", "live", "backend", "full-stack", "games"].map((filter) => `<button type="button" data-filter="${filter}" class="${filter === "all" ? "active" : ""}">${filter === "full-stack" ? "Full-stack" : filter[0].toUpperCase() + filter.slice(1)}</button>`).join("")}</div><label class="search"><span class="sr-only">Search projects</span><input type="search" id="project-search" placeholder="Search projects" autocomplete="off"></label></section>
    <div id="project-list"><section class="featured-list" aria-labelledby="featured-title"><h2 id="featured-title">Featured</h2>${featured.map((project) => projectRow(project)).join("")}</section><section class="archive-list" aria-labelledby="archive-title"><h2 id="archive-title">More projects</h2>${archive.map((project) => projectRow(project)).join("")}</section>${early.length ? `<details class="early-list"><summary>Early and class projects (${early.length})</summary>${early.map((project) => projectRow(project)).join("")}</details>` : ""}</div><p id="empty-projects" class="empty" hidden>No projects match that search yet.</p>`;
}

function jobsPage(profile) {
  const jobs = [...profile.experience, ...(profile.additional_experience || [])];
  const rank = ["Google", "UTEP University Library", "Boys & Girls Clubs of El Paso", "Education at Work x Intuit", "Premiere Pet Sitters of Paso Del Norte", "The Cornerstone Project", "Best Buy", "Peter Piper Pizza"];
  const position = (role) => (rank.indexOf(role.company) + 1) || 99;
  const technicalCompanies = new Set(["Google", "UTEP University Library", "Boys & Girls Clubs of El Paso", "Education at Work x Intuit"]);
  const ranked = [...jobs].sort((a, b) => position(a) - position(b));
  const technicalJobs = ranked.filter((role) => technicalCompanies.has(role.company));
  const generalJobs = ranked.filter((role) => !technicalCompanies.has(role.company));
  const chronological = [...jobs].sort((a, b) => b.start.localeCompare(a.start));
  const renderRole = (role) => `<article${role.company === "Google" ? ' class="role-lead"' : ""}><div class="timeline-meta"><span>${escapeHtml(role.dates)}</span><span>${escapeHtml(role.location || "El Paso, TX")}</span></div><div><h2>${escapeHtml(role.company)}</h2><p class="role-title">${escapeHtml(role.title)}</p><p>${escapeHtml(role.context)}</p>${role.bullets?.length ? `<ul>${role.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}${role.tags?.length ? `<p class="tech">${escapeHtml(role.tags.join(", "))}</p>` : ""}</div></article>`;
  const renderGroup = (title, copy, roles, open = false) => `<details class="job-group"${open ? " open" : ""}><summary><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(copy)}</small></span><span class="job-group-count">${roles.length} ${roles.length === 1 ? "role" : "roles"}</span></summary><section class="timeline">${roles.map(renderRole).join("")}</section></details>`;
  return `<header class="page-lead"><h1>Jobs</h1><p>Google first, then the rest of the technical work. Every job taught me something about reliability, patience, and the people depending on me.</p></header><div class="jobs-toolbar"><p id="jobs-view-description">Grouped by relevance</p><button type="button" id="jobs-view-toggle" aria-pressed="false" aria-describedby="jobs-view-description">Merge chronologically</button></div><section class="job-groups" aria-label="Work experience groups">${renderGroup("Technical experience", "Google, the UTEP Library, Boys & Girls Clubs, and TurboTax.", technicalJobs, true)}${renderGroup("General experience", "Community, client service, retail, and food service.", generalJobs)}</section><section class="timeline jobs-chronological" aria-label="All work experience in chronological order" hidden>${chronological.map(renderRole).join("")}</section><p class="page-end">Campus and research roles, including MinerSpark, are on the <a href="/about">About page</a>. Degree and coursework are on <a href="/education">Education</a>.</p>`;
}

function educationPage(profile) {
  const education = profile.education;
  const courses = (title, note, list) => list?.length ? `<section class="coursework"><div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(note)}</p></div><ul class="course-list">${list.map((course) => `<li>${escapeHtml(course)}</li>`).join("")}</ul></section>` : "";
  return `<header class="page-lead"><h1>Education</h1><p>${escapeHtml(education.degree)} at ${escapeHtml(education.school)}. ${escapeHtml(education.graduation)}.</p></header>
  <dl class="facts-row"><div><dt>GPA</dt><dd>${escapeHtml(education.gpa)}</dd></div><div><dt>Minors</dt><dd>${escapeHtml(education.minor)}</dd></div><div><dt>Progress</dt><dd>${escapeHtml(education.earned_hours)}</dd></div><div><dt>College</dt><dd>${escapeHtml(education.college)}</dd></div><div><dt>Honors</dt><dd>${education.honors.map(escapeHtml).join("<br>")}</dd></div></dl>
  ${courses(education.next_term, "Registered", education.next_courses)}
  ${courses(education.current_term, "This term", education.in_progress)}
  ${courses("Completed", "Earlier coursework", education.coursework)}
  ${(education.recognition || []).length ? `<section class="recognition"><h2>Honors and programs</h2><div class="timeline">${education.recognition.map((item) => `<article><div class="timeline-meta"><span>${escapeHtml(item.date)}</span></div><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.detail)}</p></div></article>`).join("")}</div></section>` : ""}
  <p class="page-end">I use projects outside class to connect that coursework to real APIs, testing, deployment, and machine learning systems. <a href="/work">See the work</a>.</p>`;
}

const profileLinkNames = [[/github\.com/, "GitHub"], [/linkedin\.com/, "LinkedIn"], [/orcid\.org/, "ORCID"], [/scholar\.google/, "Google Scholar"], [/instagram\.com/, "Instagram"], [/handshake\.com/, "Handshake"], [/extern\.com/, "Extern"]];

function profileLinks(profile) {
  return [profile.linkedin, profile.github, ...(profile.same_as || []), profile.handshake].filter(Boolean)
    .map((url) => [(profileLinkNames.find(([pattern]) => pattern.test(url)) || [null, url])[1], url]);
}

function aboutPage(profile) {
  const education = profile.education;
  const current = profile.experience.filter((role) => !role.end);
  const past = [...profile.experience, ...(profile.additional_experience || [])].filter((role) => role.end).sort((a, b) => b.start.localeCompare(a.start));
  const leading = (profile.leadership || []).filter((item) => !/^Past/.test(item.dates));
  const roleRow = (role) => `<li><span>${escapeHtml(role.start ? whenLabel(role) : role.dates)}</span><div><strong>${escapeHtml(role.company)}</strong>, ${escapeHtml(role.title)}</div></li>`;
  const involvement = (item) => `<li><span>${escapeHtml(item.dates.replace(" - Present", " to now"))}</span><div><strong>${escapeHtml(item.company)}</strong>, ${escapeHtml(item.title)}<p>${escapeHtml(item.context)}</p></div></li>`;
  const facts = [
    ["Full name", escapeHtml((profile.alternate_name || [])[0] || profile.name)],
    ["Based in", "El Paso, Texas"],
    ["School", "The University of Texas at El Paso"],
    ["Degree", `${escapeHtml(education.degree)}, ${escapeHtml(education.graduation.replace(/^E/, "e"))}`],
    ["Minors", escapeHtml(education.minor)],
    ["GPA", escapeHtml(education.gpa)],
    ["Profiles", profileLinks(profile).map(([label, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="me noopener noreferrer">${escapeHtml(label)}</a>`).join("")]
  ];
  return `<div class="record"><header class="record-head"><h1>${escapeHtml(profile.name)}</h1><p class="bio-third-person">${escapeHtml(profile.bio_third_person || profile.title)}</p>${profile.bio_availability ? `<p class="record-availability">${escapeHtml(profile.bio_availability)}</p>` : ""}${profile.affiliations ? `<p class="affiliations">${escapeHtml(profile.affiliations)}</p>` : ""}</header>
  <aside class="record-facts" aria-label="Facts about Aden Ramirez">${portrait(profile, 320, 400)}<dl>${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl></aside>
  <div class="record-body">
    <section><h2>Current roles</h2><ul class="record-list">${current.filter((role) => role.technical).map(roleRow).join("")}${leading.map(involvement).join("")}${current.filter((role) => !role.technical).map(roleRow).join("")}</ul></section>
    <section><h2>Education</h2><p>${escapeHtml(education.degree)}, ${escapeHtml(education.school)}, ${escapeHtml(education.graduation.replace(/^E/, "e"))}. <a href="/education">Courses and details</a>.</p></section>
    <section><h2>Past roles</h2><ul class="record-list">${past.map(roleRow).join("")}${(profile.leadership || []).filter((item) => /^Past/.test(item.dates)).map(involvement).join("")}</ul></section>
    <section><h2>Awards and programs</h2><ul class="record-list">${(education.recognition || []).map((item) => `<li><span>${escapeHtml(item.date)}</span><div><strong>${escapeHtml(item.title)}</strong></div></li>`).join("")}<li><span>2024 to 2025</span><div><strong>Dean's List</strong>, Fall 2024, Spring 2025 and Fall 2025</div></li></ul></section>
    <section><h2>In my own words</h2>${profile.about.map((item) => `<p>${escapeHtml(item)}</p>`).join("")}</section>
    ${(profile.skills || []).length ? `<section><h2>Toolkit</h2><dl class="toolkit">${profile.skills.map((group) => `<div><dt>${escapeHtml(group.group)}</dt><dd>${group.items.map(escapeHtml).join(", ")}</dd></div>`).join("")}</dl></section>` : ""}
  </div></div>`;
}

function contactPage(profile) {
  const subject = encodeURIComponent("Portfolio inquiry for Aden Ramirez");
  const method = (label, href, value) => `<article><span>${label}</span><a href="${escapeHtml(href)}"${href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(value)}</a><button type="button" data-copy="${escapeHtml(value)}">Copy</button></article>`;
  return `<header class="page-lead contact-lead"><h1>Contact</h1><p>If you have an internship, role, project, referral, or useful conversation in mind, I would like to hear from you.</p></header><section class="contact-grid"><article class="contact-primary"><p class="company">Best first step</p><h2>Email me</h2><p>${escapeHtml(profile.connect_note)}</p><a class="button" href="mailto:${escapeHtml(profile.email)}?subject=${subject}">Start an email <span aria-hidden="true">→</span></a><button class="copy-button" type="button" data-copy="${escapeHtml(profile.email)}">Copy email</button></article><div class="contact-methods">${method("Personal email", `mailto:${profile.email}`, profile.email)}${method("University email", `mailto:${profile.school_email}`, profile.school_email)}${method("Phone", profile.phone_href, profile.phone)}${method("LinkedIn", profile.linkedin, profile.linkedin)}${method("GitHub", profile.github, profile.github)}${profile.handshake ? method("Handshake", profile.handshake, profile.handshake) : ""}<article><span>Resume</span><a class="inline-resume" href="/assets/Aden_Ramirez_Resume.pdf" data-resume-open>View here</a></article></div></section><section class="contact-details section-rule"><div><h2>Good reasons to reach out</h2><ul><li>Summer 2027 software engineering internships, co-ops, and part-time technical work</li><li>Entry-level opportunities and early-career programs</li><li>Project collaboration, student organizations, and referrals</li><li>Backend, full-stack, systems, testing, or practical AI work</li></ul></div><aside><h2>Save my contact</h2><p>Download a standard contact card for your phone or address book.</p><a class="button secondary" href="/contact.vcf" download="Aden-Ramirez.vcf">Download vCard</a><p class="contact-location">Based in ${escapeHtml(profile.location)} · Open to relocating anywhere.</p></aside></section><p id="copy-status" class="copy-status" role="status" aria-live="polite"></p>`;
}

function eventBanner(profile, now = new Date()) {
  const event = profile.event;
  if (!event || now >= new Date(event.banner_until)) return "";
  return `<aside class="event-banner" aria-label="${escapeHtml(event.short_name)}"><p><strong>At ${escapeHtml(event.short_name)} in ${escapeHtml(event.place)}?</strong> Grab my resume or save my contact in one tap.</p><div class="event-actions"><a class="button" href="/assets/Aden_Ramirez_Resume.pdf" download="Aden_Ramirez_Resume.pdf">Resume <span aria-hidden="true">↓</span></a><a class="button event-save" href="/contact.vcf" download="Aden-Ramirez.vcf">Save contact <span aria-hidden="true">+</span></a><a class="text-link" href="/shpe">Quick card <span aria-hidden="true">→</span></a></div></aside>`;
}

function shpePage(profile, repos) {
  const google = profile.experience.find((role) => /google/i.test(role.company));
  const projects = ["gatewatch", "relay", "cohortcove", "sentinel"].map((slug) => repos.find((project) => project.slug === slug)).filter(Boolean);
  const subject = encodeURIComponent("Great meeting you");
  const facts = [
    ["Recruiting for", "Summer 2027 internships, plus fall and spring co-ops"],
    ["Graduating", profile.education.graduation.replace(/^Expected\s+/, "")],
    ["GPA", profile.education.gpa],
    ["Based in", "El Paso, TX · open to relocating"]
  ];
  const proof = [
    ...(google?.bullets || []).slice(0, 1).map((item) => `<strong>Google STEP intern, Cloud.</strong> ${escapeHtml(item)}`),
    `<strong>Leadership.</strong> Research Technical Specialist in SHPE's MinerSpark program, ColorStack Technical Officer, and GDG on Campus mentor at UTEP. First-generation college student.`,
    `<strong>Recognition.</strong> 2025 Hispanic Scholarship Fund Scholar, Dean's List three semesters, Aspen Ideas: Rising Generations.`
  ];
  return `<header class="card-hero"><img src="${escapeHtml(profile.hero_image.replace(/^assets/, "/assets"))}" alt="Professional headshot of Aden Ramirez" width="112" height="140"><div><h1>Aden Ramirez</h1><p class="card-role">${escapeHtml(profile.title)}</p></div></header>
  <dl class="card-facts">${facts.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>
  <div class="card-actions"><a class="button" href="/assets/Aden_Ramirez_Resume.pdf" download="Aden_Ramirez_Resume.pdf">Download resume <span aria-hidden="true">↓</span></a><a class="button card-save" href="/contact.vcf" download="Aden-Ramirez.vcf">Save my contact <span aria-hidden="true">+</span></a></div>
  <nav class="card-links" aria-label="Contact Aden"><a href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="mailto:${escapeHtml(profile.email)}?subject=${subject}">Email</a><a href="${escapeHtml(profile.phone_href.replace(/^tel:/, "sms:"))}">Text</a><a href="${escapeHtml(profile.phone_href)}">Call</a></nav>
  <section class="card-proof"><h2>The short version</h2><ul>${proof.map((item) => `<li>${item}</li>`).join("")}</ul></section>
  <section class="card-projects"><h2>Recent work</h2>${projects.map((project) => `<article><h3><a href="${projectHref(project)}">${escapeHtml(displayName(project.name))}</a></h3><span>${escapeHtml(technologies(project, 4).join(", "))}</span><p>${escapeHtml(plainText(project.description || ""))}</p><div class="card-project-links"><a class="text-link" href="${projectHref(project)}">Case study <span aria-hidden="true">→</span></a>${project.url ? external(project.url, "Code") : ""}</div></article>`).join("")}</section>
  <p class="card-more"><a class="text-link" href="/">See the full portfolio <span aria-hidden="true">→</span></a><span>${escapeHtml(profile.email)} · ${escapeHtml(profile.phone)}</span></p>`;
}

function postDate(date) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function writingPage(posts) {
  return `<header class="page-lead"><h1>Writing</h1><p>Notes on what I build, what breaks, and what I learn shipping it.</p><a class="text-link" href="/feed.xml">RSS feed <span aria-hidden="true">↗</span></a></header><section class="post-list">${posts.map((post) => `<article><time datetime="${escapeHtml(post.date)}">${escapeHtml(postDate(post.date))}</time><h2><a href="/writing/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2>${post.summary ? `<p>${escapeHtml(post.summary)}</p>` : ""}<span>${post.readingMinutes} min read</span></article>`).join("")}</section>`;
}

function postPage(post, profile) {
  return `<nav class="breadcrumb post-back" aria-label="Breadcrumb"><a href="/writing"><span aria-hidden="true">←</span> Writing</a></nav><article class="post"><header class="post-header"><h1>${escapeHtml(post.title)}</h1><p><time datetime="${escapeHtml(post.date)}">${escapeHtml(postDate(post.date))}</time> · ${post.readingMinutes} min read · ${escapeHtml(profile.name)}</p></header><div class="post-body">${post.html}</div><footer class="post-footer"><p>I'm a computer science student at UTEP and a former Google STEP intern, recruiting for Summer 2027 software engineering internships.</p><p><a class="text-link" href="/contact">Get in touch <span aria-hidden="true">→</span></a> <a class="text-link" href="/writing">More writing <span aria-hidden="true">→</span></a></p></footer></article>`;
}

function narrative(project) {
  const preview = (project.readme_preview || []).filter((line) => line && !/^#|^```|^\[!|^\|/.test(line));
  const highlights = (project.highlights || []).length ? project.highlights : preview.filter((line) => !line.startsWith("-")).slice(0, 2);
  const bullets = preview.filter((line) => line.startsWith("-")).map((line) => line.replace(/^-\s*/, "")).slice(0, 5);
  return {
    problem: plainText(project.description || `I built ${project.name} to explore a concrete product and engineering problem.`),
    built: plainText(highlights[0] || `A working ${technologies(project, 3).join(" and ") || "software"} project with a focus on the complete user flow.`),
    works: (bullets.length ? bullets : ["The repository includes the implementation, setup notes, and the decisions that shaped the current version."]).map(plainText),
    limits: project.is_private ? "This work is private, so the public case study intentionally avoids implementation details and repository links." : project.homepage ? "The live build is a portfolio demonstration. Availability and external services can vary, and the repository remains the source of truth." : "This project does not currently have a hosted demo. Run and verification instructions live in the repository when available.",
    learned: plainText(highlights[1] || `Building ${displayName(project.name)} reinforced the value of keeping the implementation, documentation, tests, and user experience aligned.`)
  };
}

function projectPage(project, repos) {
  const story = narrative(project);
  const related = publicRepos(repos).filter((item) => item.slug !== project.slug).slice(0, 3);
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/work">Work</a><span>/</span><span aria-current="page">${escapeHtml(displayName(project.name))}</span></nav><header class="case-hero"><div><h1>${escapeHtml(displayName(project.name))}</h1><p>${escapeHtml(project.description || story.built)}</p><div class="project-actions">${project.url ? external(project.url, "View code") : ""}${project.homepage ? external(project.homepage, "Live site") : ""}<a class="text-link" href="/work">Back to all work <span aria-hidden="true">←</span></a></div></div><dl><div><dt>Status</dt><dd>${escapeHtml(projectStatus(project))}</dd></div><div><dt>Updated</dt><dd>${escapeHtml(formatDate(project.pushed_at))}</dd></div><div><dt>Tools</dt><dd>${escapeHtml(technologies(project).join(", ") || "See repository")}</dd></div></dl></header><div class="case-visual">${projectArt(project, true)}</div><section class="case-layout"><div class="case-story"><section><h2>The problem</h2><p>${escapeHtml(story.problem)}</p></section><section><h2>What I built</h2><p>${escapeHtml(story.built)}</p></section><section><h2>How it works</h2><ul>${story.works.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section><section><h2>Tradeoffs and limits</h2><p>${escapeHtml(story.limits)}</p></section><section><h2>What I learned</h2><p>${escapeHtml(story.learned)}</p></section></div><aside><h2>Project details</h2><h3>Technologies</h3><p>${escapeHtml(technologies(project, 12).join(", ") || "See repository")}</p><h3>Links</h3>${project.url ? external(project.url, "Source code") : "<p>Private repository</p>"}${project.homepage ? external(project.homepage, "Live project") : ""}<h3>Repository notes</h3><p>${project.latest_release ? `Latest release: ${escapeHtml(project.latest_release)}.` : "No public release is listed."}</p></aside></section><section class="related"><h2>Keep exploring</h2>${related.map((item) => `<a href="${projectHref(item)}"><strong>${escapeHtml(displayName(item.name))}</strong><span>${escapeHtml(item.description || "View project")}</span></a>`).join("")}</section>`;
}

function playPage() {
  return `<header class="page-lead play-lead"><h1>Play</h1><p>A small, dependency-free game of Snake. Arrow keys or WASD on a keyboard, on-screen buttons on a touch device.</p></header>
  <section class="play-area">
    <div class="play-hud"><span>Score <strong id="play-score">0</strong></span><span>Best <strong id="play-best">0</strong></span><div class="play-actions"><button type="button" id="play-toggle">Start</button><button type="button" id="play-pause" disabled>Pause</button></div></div>
    <div class="play-board">
      <canvas id="play-canvas" width="440" height="440" role="img" aria-label="Snake game board" tabindex="0"></canvas>
      <p id="play-status" class="play-status" role="status" aria-live="polite">Press Start, or hit any arrow key to begin.</p>
    </div>
    <div class="play-controls" aria-label="Touch controls">
      <button type="button" data-direction="up" aria-label="Move up">↑</button>
      <div><button type="button" data-direction="left" aria-label="Move left">←</button><button type="button" data-direction="down" aria-label="Move down">↓</button><button type="button" data-direction="right" aria-label="Move right">→</button></div>
    </div>
    <p class="play-note">Arrow keys or WASD steer. Space pauses or resumes. Your best score is saved on this device only.</p>
    <noscript>This game needs JavaScript. Everything else on this site works without it.</noscript>
  </section>`;
}

function notFoundPage(project = false) {
  return `<section class="not-found"><p>404</p><h1>${project ? "That project isn't here." : "That page isn't here."}</h1><p>The address may have changed, or the page may never have existed.</p><a class="button" href="${project ? "/work" : "/"}">${project ? "Back to work" : "Go home"}</a></section>`;
}

function renderPage(pathname, profile, repos, posts = []) {
  if (pathname === "/") return homePage(profile, repos);
  if (pathname === "/work") return workPage(repos);
  if (pathname === "/jobs" || pathname === "/experience") return jobsPage(profile);
  if (pathname === "/education") return educationPage(profile);
  if (pathname === "/about") return aboutPage(profile);
  if (pathname === "/contact") return contactPage(profile);
  if (pathname === "/play") return playPage();
  if (pathname === "/shpe") return shpePage(profile, repos);
  if (pathname === "/writing" && posts.length) return writingPage(posts);
  const postMatch = pathname.match(/^\/writing\/([^/]+)$/);
  if (postMatch) {
    const post = posts.find((item) => item.slug === postMatch[1]);
    return post ? postPage(post, profile) : notFoundPage(false);
  }
  const match = pathname.match(/^\/projects\/([^/]+)$/);
  if (match) {
    const project = repos.find((item) => item.slug === match[1]);
    return project ? projectPage(project, repos) : notFoundPage(true);
  }
  return notFoundPage(false);
}

function metaForPath(pathname, repos, posts = []) {
  const oneLine = "Computer science student at the University of Texas at El Paso and former Google STEP intern, building backend systems with a growing focus on security.";
  const routes = {
    "/": ["Aden Ramirez | UTEP CS student, former Google STEP intern", `${oneLine} Recruiting for Summer 2027 software engineering internships.`],
    "/work": ["Work | Aden Ramirez", "Projects, experiments, and systems built by Aden Ramirez."],
    "/jobs": ["Jobs | Aden Ramirez", "The complete employment history of Aden Ramirez, including engineering, education, service, sales, and customer-support work."],
    "/experience": ["Jobs | Aden Ramirez", "The complete employment history of Aden Ramirez, including engineering, education, service, sales, and customer-support work."],
    "/education": ["Education | Aden Ramirez", "Aden Ramirez's computer science education at UTEP, including mathematics, coursework, honors, selective programs, and current studies."],
    "/about": ["About Aden Ramirez | UTEP CS student, former Google STEP intern", `Aden Ramirez is a ${oneLine.charAt(0).toLowerCase()}${oneLine.slice(1)} Recruiting for Summer 2027 software engineering internships.`],
    "/contact": ["Contact | Aden Ramirez", "Contact Aden Ramirez about software engineering internships, technical work, projects, referrals, and collaboration."],
    "/shpe": ["Quick card | Aden Ramirez", "Resume, contact card, and recent work for Aden Ramirez, recruiting for Summer 2027 software engineering internships."],
    "/play": ["Play | Aden Ramirez", "A small, dependency-free Snake game built into Aden Ramirez's portfolio. Arrow keys or touch controls; best score saved locally."]
  };
  if (routes[pathname]) return { title: routes[pathname][0], description: routes[pathname][1], found: true };
  if (pathname === "/writing" && posts.length) return { title: "Writing | Aden Ramirez", description: "Notes from Aden Ramirez on building, testing, and shipping software.", found: true, blog: true };
  const postMatch = pathname.match(/^\/writing\/([^/]+)$/);
  const post = postMatch ? posts.find((item) => item.slug === postMatch[1]) : null;
  if (post) return { title: `${post.title} | Aden Ramirez`, description: post.summary || `${post.title}, by Aden Ramirez.`, found: true, post };
  const match = pathname.match(/^\/projects\/([^/]+)$/);
  const project = match ? repos.find((item) => item.slug === match[1]) : null;
  if (project) return { title: `${displayName(project.name)} | Aden Ramirez`, description: project.description || `A project by Aden Ramirez: ${displayName(project.name)}.`, found: true, project };
  return { title: "Page Not Found | Aden Ramirez", description: "The requested page could not be found on Aden Ramirez's portfolio.", found: false };
}

function structuredDataForPath(pathname, origin, profile, meta) {
  const [givenName, ...familyName] = profile.name.split(" ");
  const person = {
    "@type": "Person",
    "@id": `${origin}/#aden-ramirez`,
    name: profile.name,
    givenName,
    familyName: familyName.join(" "),
    alternateName: profile.alternate_name || undefined,
    description: profile.title,
    url: `${origin}/about`,
    image: `${origin}/assets/aden-ramirez.jpg`,
    email: `mailto:${profile.email}`,
    jobTitle: "Library Web and Data Intern",
    worksFor: { "@type": "Organization", name: "UTEP University Library" },
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education.school },
    address: { "@type": "PostalAddress", addressLocality: "El Paso", addressRegion: "TX", addressCountry: "US" },
    memberOf: ["Society of Hispanic Professional Engineers (SHPE)", "ColorStack", "Google Developer Groups on Campus"].map((name) => ({ "@type": "Organization", name })),
    award: profile.education.honors,
    knowsAbout: (profile.skills?.[0]?.items || []).slice(0, 6),
    // Extern and Handshake stay visible links, but are left out here until their details match the site.
    sameAs: [...new Set([profile.github, profile.linkedin, ...(profile.same_as || [])].filter((url) => url && !/extern\.com/.test(url)))]
  };
  const website = { "@type": "WebSite", "@id": `${origin}/#website`, name: profile.name, url: `${origin}/`, publisher: { "@id": person["@id"] } };
  const page = {
    "@type": meta.post ? "BlogPosting" : meta.blog ? "Blog" : meta.project ? "SoftwareSourceCode" : pathname === "/about" ? "ProfilePage" : pathname === "/work" ? "CollectionPage" : "WebPage",
    "@id": `${origin}${pathname === "/" ? "/" : pathname}#page`,
    url: `${origin}${pathname === "/" ? "/" : pathname}`,
    name: meta.title,
    description: meta.description,
    author: { "@id": person["@id"] }
  };
  if (profile.last_updated && ["ProfilePage", "CollectionPage"].includes(page["@type"])) page.dateModified = /^\d{4}-\d{2}-\d{2}$/.test(profile.last_updated) ? `${profile.last_updated}T00:00:00-07:00` : profile.last_updated;
  if (pathname === "/") page.about = { "@id": person["@id"] };
  if (page["@type"] === "ProfilePage") page.dateCreated = "2026-08-09T00:00:00-06:00";
  if (meta.project) {
    page.codeRepository = meta.project.url || undefined;
    page.programmingLanguage = technologies(meta.project, 12);
  }
  if (page["@type"] === "ProfilePage") page.mainEntity = { "@id": person["@id"] };
  if (meta.post) Object.assign(page, { headline: meta.post.title, datePublished: meta.post.date, image: `${origin}/assets/og-image.jpg`, isPartOf: { "@id": `${origin}/#website` } });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [person, website, page] }).replace(/</g, "\\u003c");
}

function llmsTxt(origin, profile, repos, posts = []) {
  const projects = publicRepos(repos);
  const roles = [...profile.experience, ...(profile.leadership || [])].map((role) => `- ${role.title}, ${role.company} (${role.dates})`);
  return [
    `# ${profile.name}`,
    "",
    `> ${profile.title}`,
    "",
    profile.subtitle,
    "",
    `Canonical site: ${origin}`,
    `Email: ${profile.email}`,
    `LinkedIn: ${profile.linkedin}`,
    `GitHub: ${profile.github}`,
    `Affiliations: ${profile.affiliations || ""}`,
    "",
    "## Education",
    "",
    `- ${profile.education.degree}, minors in ${profile.education.minor}, ${profile.education.school} (${profile.education.graduation}). GPA ${profile.education.gpa}.`,
    ...profile.education.honors.map((honor) => `- ${honor}`),
    "",
    "## Experience and leadership",
    "",
    ...roles,
    "",
    "## Projects",
    "",
    ...projects.map((project) => `- [${displayName(project.name)}](${origin}${projectHref(project)}): ${plainText(project.description || "")}${project.url ? ` Code: ${project.url}` : ""}`),
    ...(posts.length ? ["", "## Writing", "", ...posts.map((post) => `- [${post.title}](${origin}/writing/${post.slug}) (${post.date}): ${post.summary}`)] : []),
    "",
    "## Pages",
    "",
    `- ${origin}/: overview and selected work`,
    `- ${origin}/work: every project`,
    `- ${origin}/jobs: complete work history`,
    `- ${origin}/education: degree progress, coursework, honors`,
    `- ${origin}/about: who Aden is, roles, education, awards, and official profiles`,
    `- ${origin}/contact: contact details`,
    `- ${origin}/assets/Aden_Ramirez_Resume.pdf: software engineering resume`,
    `- ${origin}/sitemap.xml: every public page`,
    "",
    "Content may be quoted or summarized with attribution to Aden Ramirez and a link to this site.",
    ""
  ].join("\n");
}

module.exports = { llmsTxt, eventBanner, escapeHtml, metaForPath, renderPage, structuredDataForPath, publicRepos, projectArtSlugs };
