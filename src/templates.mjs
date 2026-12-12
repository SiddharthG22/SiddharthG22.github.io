// HTML templates. Each export returns a full page as a string.
// Links are written root-relative ("/writing/") and made relative at build time.

import { site } from "./site.mjs";

// ---------------------------------------------------------------- helpers

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const fmtDate = (d, opts = { year: "numeric", month: "short", day: "numeric" }) =>
  d.toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
const isoDate = (d) => d.toISOString().slice(0, 10);
const topicName = (t) => site.topics[t] || t;

const ICONS = {
  github:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin:
    '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
  arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};

// Original project icons (drawn for this site; not logos or screenshots).
const PROJECT_ICONS = {
  "shield-key":
    '<path d="M12 2.8 19 5.6v5.3c0 4.6-3 8.4-7 10.3-4-1.9-7-5.7-7-10.3V5.6z"/><circle cx="12" cy="9.6" r="2.2"/><path d="M12 11.8v5M12 14.4h2M12 16.4h1.4"/>',
  "chat-check":
    '<path d="M4 4.5h16a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-9.5L6 19.8V16H4a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1z"/><path d="m8.4 10.4 2.4 2.4 4.8-4.8"/>',
  circuit:
    '<path d="M2.5 7.5h3M10.5 7.5h11M2.5 16.5h11.2M18.3 16.5h3.2"/><rect x="5.5" y="5" width="5" height="5" rx="1"/><circle cx="16" cy="7.5" r="1.3" fill="currentColor"/><circle cx="16" cy="16.5" r="2.3"/><path d="M16 7.5v11.3M13.7 16.5h4.6"/>',
  board:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/><circle cx="6.35" cy="6.35" r="1.5"/><path d="m16.6 16.6 2.4 2.4M19 16.6l-2.4 2.4"/><circle cx="12" cy="12" r="1.5"/>',
  spectrum:
    '<g stroke="none"><rect x="3" y="4" width="9" height="4" rx="1" fill="#d9634f"/><rect x="12.4" y="4" width="8.6" height="4" rx="1" fill="#3f86d9"/><rect x="3" y="10" width="5.7" height="4" rx="1" fill="#d9634f"/><rect x="9.15" y="10" width="5.7" height="4" rx="1" fill="#d9c94a"/><rect x="15.3" y="10" width="5.7" height="4" rx="1" fill="#3f86d9"/><rect x="3" y="16" width="2.6" height="4" rx=".8" fill="#d9634f"/><rect x="6.08" y="16" width="2.6" height="4" rx=".8" fill="#e8a33d"/><rect x="9.16" y="16" width="2.6" height="4" rx=".8" fill="#d9c94a"/><rect x="12.24" y="16" width="2.6" height="4" rx=".8" fill="#4fae6a"/><rect x="15.32" y="16" width="2.6" height="4" rx=".8" fill="#3f86d9"/><rect x="18.4" y="16" width="2.6" height="4" rx=".8" fill="#8a5fd1"/></g>',
  temple:
    '<path d="M3 8.6 12 3.6l9 5z"/><path d="M3.8 8.6h16.4v1.6H3.8z"/><path d="M6 10.2v7.6M9.3 10.2v7.6M12.6 10.2v7.6M15.9 10.2v7.6M18.8 10.2v7.6" transform="translate(-.4 0)"/><path d="M3.6 17.8h16.8M2.6 20.4h18.8"/>',
  "file-lock":
    '<path d="M14 2.8H7a2 2 0 0 0-2 2v14.4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.8z"/><path d="M14 2.8v5h5"/><rect x="8.8" y="13" width="6.4" height="5" rx="1"/><path d="M10.2 13v-1.6a1.8 1.8 0 0 1 3.6 0V13"/>',
  satellite:
    '<rect x="10.2" y="4.2" width="3.6" height="3.6" rx=".6"/><rect x="4.2" y="4.9" width="4.4" height="2.2" rx=".4"/><rect x="15.4" y="4.9" width="4.4" height="2.2" rx=".4"/><path d="M8.6 6h1.6M13.8 6h1.6M12 7.8v1.4"/><path d="M8.8 12.4a4.6 4.6 0 0 0 6.4 0M6.6 14.8a7.8 7.8 0 0 0 10.8 0"/><path d="M3.5 20.5c2.5-1.3 5.4-2 8.5-2s6 .7 8.5 2"/>',
};

export const projectIcon = (name, cls = "project-icon") =>
  PROJECT_ICONS[name]
    ? `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${PROJECT_ICONS[name]}</svg></span>`
    : "";

export const icon = (name, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

const ext = (href, label, cls = "") =>
  `<a class="${cls}" href="${esc(href)}" rel="noopener">${label}${icon("arrowUpRight", "icon icon-ext")}<span class="visually-hidden"> (opens external site)</span></a>`;

const tags = (list = []) =>
  list.length ? `<ul class="tags" aria-label="Technologies">${list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";

// ---------------------------------------------------------------- chrome

const NAV = [
  ["/projects/", "Projects"],
  ["/writing/", "Writing"],
  ["/now/", "Now"],
  ["/cv/", "CV"],
];

function themeToggle() {
  return `<button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch color theme">${icon("sun", "icon icon-sun")}${icon("moon", "icon icon-moon")}</button>`;
}

function paletteButton(compact = false) {
  return `<button class="palette-trigger${compact ? " compact" : ""}" type="button" data-palette-open aria-haspopup="dialog" aria-label="Search and jump to pages">${icon("search")}<span class="palette-trigger-label">Search</span><kbd data-mod-key>⌘K</kbd></button>`;
}

function topbar(active) {
  return `<header class="topbar">
  <div class="topbar-inner">
    <a class="wordmark" href="/" aria-label="${esc(site.name)}, home"><span class="wordmark-mark" aria-hidden="true">sg</span><span class="wordmark-name">${esc(site.name)}</span></a>
    <nav class="topnav" aria-label="Main">
      ${NAV.map(([href, label]) => `<a href="${href}"${active === href ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>
    <div class="topbar-actions">${paletteButton(true)}${themeToggle()}</div>
  </div>
</header>`;
}

function palette(ctx) {
  const item = (href, label, hint, group) =>
    `<li role="option" class="palette-item" data-href="${href}" data-group="${group}" data-search="${esc((label + " " + hint).toLowerCase())}"><span class="palette-label">${esc(label)}</span><span class="palette-hint">${esc(hint)}</span></li>`;
  const action = (name, label, hint) =>
    `<li role="option" class="palette-item" data-action="${name}" data-group="Actions" data-search="${esc((label + " " + hint).toLowerCase())}"><span class="palette-label">${esc(label)}</span><span class="palette-hint">${esc(hint)}</span></li>`;
  const items = [
    item("/", "Home", "About, experience, contact", "Pages"),
    item("/projects/", "Projects", "Everything I've built", "Pages"),
    item("/writing/", "Writing", "Posts and notes", "Pages"),
    item("/now/", "Now", "What I'm doing this month", "Pages"),
    item("/cv/", "CV", "Experience and education", "Pages"),
    item("/colophon/", "Colophon", "How this site is built", "Pages"),
    ...ctx.posts.map((p) => item(p.url, p.title, topicName(p.topic), "Writing")),
    ...ctx.projects.map((p) => item(p.url, p.title, p.org, "Projects")),
    action("copy-email", "Copy email address", site.email),
    action("theme", "Toggle light / dark theme", "Appearance"),
    `<li role="option" class="palette-item" data-href="${site.resume}" data-group="Actions" data-search="download resume pdf cv"><span class="palette-label">Download résumé</span><span class="palette-hint">PDF</span></li>`,
    `<li role="option" class="palette-item" data-external="${site.github}" data-group="Elsewhere" data-search="github code"><span class="palette-label">GitHub</span><span class="palette-hint">siddharthg22</span></li>`,
    `<li role="option" class="palette-item" data-external="${site.linkedin}" data-group="Elsewhere" data-search="linkedin"><span class="palette-label">LinkedIn</span><span class="palette-hint">siddharth-rg</span></li>`,
  ];
  return `<dialog class="palette" data-palette aria-label="Search">
  <div class="palette-box">
    <div class="palette-input-row">${icon("search")}<input class="palette-input" type="text" placeholder="Search pages, posts, projects…" aria-label="Search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="palette-list"><kbd>esc</kbd></div>
    <ul class="palette-list" id="palette-list" role="listbox">${items.join("")}</ul>
    <p class="palette-empty" hidden>No matches.</p>
    <p class="palette-footer"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span><span><kbd>esc</kbd> to close</span></p>
  </div>
</dialog>`;
}

function footer(ctx) {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <p>Designed and built by ${esc(site.short)}. Static HTML and a few hundred lines of JavaScript, no framework. <a href="/colophon/">Colophon</a> · <a href="/rss.xml">RSS</a> · ${ext(site.repo, "Source")}</p>
    <p class="mono muted">Last built ${ctx.built.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "America/Los_Angeles" })}</p>
  </div>
</footer>`;
}

function layout(ctx, { title, description = site.description, url, body, active, bodyClass = "", head = "", bare = false }) {
  const fullTitle = title ? `${title} · ${site.name}` : `${site.name}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
${process.env.PREVIEW ? `<meta name="claude:search" content="A personal developer portfolio website with a sticky sidebar intro, experience timeline, project cards, a writing section with blog posts, a CV page, and a command palette for search. Light and dark themes in warm paper and ink tones with an amber accent.">\n` : ""}<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(site.name)}">
<link rel="canonical" href="${site.url}${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title || site.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}${url}">
<meta property="og:image" content="${site.url}/img/sid.jpg">
<meta name="twitter:card" content="summary">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f7f5ef" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1110" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}: Writing" href="/rss.xml">
<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="/assets/css/site.css?v=${ctx.built.getTime()}">
${head}
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">Skip to content</a>
${bare ? "" : topbar(active)}
${body}
${footer(ctx)}
${palette(ctx)}
<div class="toast" role="status" aria-live="polite" data-toast></div>
<script src="/assets/js/site.js?v=${ctx.built.getTime()}" defer></script>
</body>
</html>`;
}

// ---------------------------------------------------------------- pieces

function postRow(p, { showTopic = true } = {}) {
  return `<li class="post-row" data-topic="${esc(p.topic)}">
  <a href="${p.url}">
    <time class="post-row-date mono" datetime="${isoDate(p.date)}">${fmtDate(p.date, { month: "short", day: "numeric" })}</time>
    <span class="post-row-title">${esc(p.title)}</span>
    ${showTopic ? `<span class="post-row-topic mono">${esc(topicName(p.topic))}</span>` : ""}
  </a>
</li>`;
}

function projectCard(p) {
  const media = p.img
    ? `<img class="project-card-img" src="/${p.img}" alt="${esc(p.img_alt || "")}" width="56" height="56">`
    : projectIcon(p.icon);
  return `<article class="project-card">
  <div class="project-card-head">
    ${media}
    <div>
      <p class="project-card-meta mono"><span class="status status-${esc((p.status || "").toLowerCase().replace(/\s+/g, "-"))}">${esc(p.status)}</span> · ${esc(p.period)}</p>
      <h3 class="project-card-title"><a href="${p.url}" class="stretched">${esc(p.title)}</a></h3>
    </div>
  </div>
  <p class="project-card-summary">${esc(p.summary)}</p>
  ${tags(p.stack)}
</article>`;
}

function experienceItem(e, ctx) {
  const core = ctx.projects.find((p) => p.slug === e.project)?.core || [];
  return `<li class="xp">
  <p class="xp-period mono" aria-label="${esc(e.dates)}">${esc(e.period)}</p>
  <div class="xp-body">
    <h3 class="xp-title"><a class="stretched" href="/projects/${e.project}/">${esc(e.role)} <span class="xp-at">·</span> ${esc(e.org)}</a></h3>
    <p class="xp-dates mono">${esc(e.dates)}</p>
    <p class="xp-blurb">${esc(e.blurb)}</p>
    ${core.length ? `<p class="xp-core"><span class="xp-core-label mono">Core</span> ${core.map(esc).join('<span class="dot" aria-hidden="true"> · </span>')}</p>` : ""}
    ${tags(e.tags)}
  </div>
</li>`;
}

function skillItems(g) {
  if (!g.groups) return tags(g.items);
  return `<div class="skill-groups">${g.groups
    .map((x) => `<div class="skill-subgroup"><span class="skill-sublabel mono">${esc(x.label)}</span>${tags(x.items)}</div>`)
    .join("")}</div>`;
}

function skillsGrid() {
  return `<dl class="skills-list">${site.skills
    .map((g) => `<div class="skills-row"><dt class="skills-cat">${esc(g.category)}</dt><dd>${skillItems(g)}</dd></div>`)
    .join("")}</dl>`;
}

function aiStack() {
  return `<ol class="ai-stack">${site.aiLayers
    .map(
      (l, i) => `<li class="ai-layer">
    <div class="ai-layer-head">
      <span class="ai-layer-num mono">L${site.aiLayers.length - i}</span>
      <h3 class="ai-layer-name">${esc(l.name)}</h3>
    </div>
    <dl class="ai-layer-body"><div><dt class="mono">Risks</dt><dd>${esc(l.risks)}</dd></div><div><dt class="mono">Defenses</dt><dd>${esc(l.defenses)}</dd></div></dl>
  </li>`,
    )
    .join("")}</ol>`;
}

// ---------------------------------------------------------------- pages

export function home(ctx) {
  const featured = ctx.projects.filter((p) => p.featured);
  const sections = [
    ["about", "About"],
    ["focus", "AI security"],
    ["experience", "Experience"],
    ["projects", "Projects"],
    ["skills", "Skills"],
    ["writing", "Writing"],
    ["contact", "Contact"],
  ];
  const body = `
<div class="home">
  <header class="intro">
    <div class="intro-top">
      <img class="avatar" src="/img/sid.jpg" alt="Photo of ${esc(site.name)}" width="72" height="72">
      <div class="intro-actions">${paletteButton(true)}${themeToggle()}</div>
    </div>
    <h1 class="intro-name">${esc(site.name)}</h1>
    <p class="intro-role">Computer Science + Linguistics at UC Berkeley</p>
    <p class="intro-tagline">I work on <strong>AI security</strong>: how software that acts on its own should prove who it is, get only the access it needs, and fail safely when the model inside it is fooled.</p>
    <nav class="intro-links" aria-label="Pages">${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}</nav>
    <nav class="section-nav" aria-label="On this page">
      <ol>${sections.map(([id, label], i) => `<li><a href="#${id}" data-section-link="${id}"><span class="section-nav-num mono">0${i + 1}</span><span class="section-nav-line" aria-hidden="true"></span><span class="section-nav-label">${label}</span></a></li>`).join("")}</ol>
    </nav>
    <ul class="socials" aria-label="Elsewhere">
      <li><a href="${site.github}" rel="noopener" aria-label="GitHub">${icon("github")}</a></li>
      <li><a href="${site.linkedin}" rel="noopener" aria-label="LinkedIn">${icon("linkedin")}</a></li>
      <li><a href="mailto:${site.email}" aria-label="Email">${icon("mail")}</a></li>
      <li><a href="${site.resume}" aria-label="Résumé (PDF)">${icon("file")}</a></li>
      <li><a href="/rss.xml" aria-label="RSS feed">${icon("rss")}</a></li>
    </ul>
  </header>

  <main id="main" class="home-main">
    <section id="about" class="home-section" aria-labelledby="about-h">
      <h2 id="about-h" class="section-label mono"><span>01</span> About</h2>
      <div class="prose prose-home">
        <p>I'm most interested in <strong>AI security</strong>, and in particular the systems that keep AI agents safe to deploy. A model can be talked into almost anything, so what matters is everything around it: whose identity an agent uses, which credentials it holds, what it's allowed to call, and how fast that access can be taken away.</p>
        <p>I've come at it from several layers of the stack. I've worked on <a href="/projects/bqskit/">a quantum compiler</a> at Lawrence Berkeley National Lab, <a href="/projects/gamescrafters/">game solvers and an AR app</a> with GamesCrafters, <a href="/projects/ada-agent-evaluation/">evaluation tooling for AI agents</a> at ada, <a href="/projects/agent-identity/">identity and access for AI agents</a> at Saviynt, and <a href="/projects/color-naming-pipeline/">a pipeline for comparing color naming across languages</a> in Berkeley's Language and Cognition Lab. My coursework in operating systems, databases, networking, and security fills in the layers between.</p>
        <p>I study Linguistics alongside CS because I care about how meaning gets encoded, in a language, a protocol, or a model. I also build <a href="/projects/carpe-scientiam/">an iOS app for learning Latin</a>, and I <a href="/writing/">write</a> about what I'm thinking through.</p>
      </div>
      <a class="now-card" href="/now/">
        <span class="now-card-label mono">Now · ${esc(site.nowUpdated)}</span>
        <span class="now-card-text">Final year at Berkeley. Building a transport protocol for satellite links, and a multiplayer service at GamesCrafters.</span>
        ${icon("arrowRight", "icon now-card-arrow")}
      </a>
    </section>

    <section id="focus" class="home-section" aria-labelledby="focus-h">
      <h2 id="focus-h" class="section-label mono"><span>02</span> AI security, across the stack</h2>
      <p class="section-intro">AI security isn't one problem. It runs through every layer of an AI system, and a failure at one layer usually matters because of a weakness at another. Here's how I map it.</p>
      ${aiStack()}
      <p class="section-more"><a href="/writing/ai-security-is-a-full-stack-problem/">Read the full essay ${icon("arrowRight", "icon icon-sm")}</a></p>
    </section>

    <section id="experience" class="home-section" aria-labelledby="experience-h">
      <h2 id="experience-h" class="section-label mono"><span>03</span> Experience</h2>
      <ol class="xp-list">${site.experience.map((e) => experienceItem(e, ctx)).join("")}</ol>
      <p class="section-more"><a href="/cv/">Full CV ${icon("arrowRight", "icon icon-sm")}</a><a href="${site.resume}">Résumé PDF ${icon("download", "icon icon-sm")}</a></p>
    </section>

    <section id="projects" class="home-section" aria-labelledby="projects-h">
      <h2 id="projects-h" class="section-label mono"><span>04</span> Projects</h2>
      <div class="project-grid">${featured.map(projectCard).join("")}</div>
      <p class="section-more"><a href="/projects/">All projects ${icon("arrowRight", "icon icon-sm")}</a></p>
    </section>

    <section id="skills" class="home-section" aria-labelledby="skills-h">
      <h2 id="skills-h" class="section-label mono"><span>05</span> Skills</h2>
      <p class="section-intro">From my internships, research, and Berkeley coursework. Not everything I've touched, just what I'd be glad to talk through.</p>
      ${skillsGrid()}
    </section>

    <section id="writing" class="home-section" aria-labelledby="writing-h">
      <h2 id="writing-h" class="section-label mono"><span>06</span> Writing</h2>
      <ol class="post-rows">${ctx.posts.slice(0, 5).map((p) => postRow(p)).join("")}</ol>
      <p class="section-more"><a href="/writing/">All writing ${icon("arrowRight", "icon icon-sm")}</a><a href="/rss.xml">RSS ${icon("rss", "icon icon-sm")}</a></p>
    </section>

    <section id="contact" class="home-section" aria-labelledby="contact-h">
      <h2 id="contact-h" class="section-label mono"><span>07</span> Contact</h2>
      <p class="contact-lede">The best way to reach me is email. I'm always happy to talk about systems, security, quantum compilers, or language.</p>
      <div class="contact-row">
        <a class="button button-primary" href="mailto:${site.email}">${icon("mail")} ${esc(site.email)}</a>
        <button class="button" type="button" data-copy="${site.email}">${icon("copy")} <span>Copy</span></button>
      </div>
      <p class="contact-links">${ext(site.github, "GitHub")}${ext(site.linkedin, "LinkedIn")}<a href="${site.resume}">Résumé ${icon("download", "icon icon-sm")}</a></p>
    </section>
  </main>
</div>`;
  return layout(ctx, { title: "", url: "/", body, bodyClass: "page-home", bare: true });
}

export function projectsIndex(ctx) {
  const groups = [
    ["work", "Research & industry", "Internships and research groups."],
    ["course", "Course projects", "Systems and security work from Berkeley courses. Code isn't public, per course policy."],
    ["personal", "Personal", "Things I build because I want them to exist."],
  ];
  const body = `<main id="main" class="page">
  <header class="page-header">
    <p class="eyebrow mono">Projects</p>
    <h1>Things I've built</h1>
    <p class="page-lede">From quantum circuit synthesis to satellite transport protocols. Each write-up covers the problem, what I built, and how it turned out.</p>
  </header>
  ${groups
    .map(([kind, title, note]) => {
      const list = ctx.projects.filter((p) => p.kind === kind);
      if (!list.length) return "";
      return `<section class="project-group" aria-labelledby="g-${kind}">
    <div class="group-head"><h2 id="g-${kind}">${title}</h2><p class="muted">${note}</p></div>
    <div class="project-grid">${list.map(projectCard).join("")}</div>
  </section>`;
    })
    .join("")}
</main>`;
  return layout(ctx, { title: "Projects", url: "/projects/", body, active: "/projects/" });
}

export function projectPage(ctx, p) {
  const facts = [
    ["Context", p.org],
    ["Role", p.role],
    ["When", p.period],
  ];
  const body = `<main id="main" class="page page-article">
  <article class="article">
    <header class="article-header">
      <p class="breadcrumbs mono"><a href="/projects/">${icon("arrowLeft", "icon icon-sm")} Projects</a></p>
      ${p.img ? `<img class="project-hero-img" src="/${p.img}" alt="${esc(p.img_alt || "")}" width="64" height="64">` : projectIcon(p.icon, "project-icon project-icon-lg")}
      <h1>${esc(p.title)}</h1>
      <p class="article-lede">${esc(p.summary)}</p>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join("")}<div><dt class="mono">Stack</dt><dd>${tags(p.stack)}</dd></div></dl>
      ${p.core?.length ? `<div class="core-skills"><p class="core-skills-title mono">Core skills</p><ul>${p.core.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}
      ${p.link ? `<p class="article-links">${ext(p.link, p.link_label || p.link.replace(/^https?:\/\//, "").replace(/\/$/, ""), "button")}</p>` : ""}
    </header>
    <div class="prose">${p.html}</div>
  </article>
</main>`;
  return layout(ctx, { title: p.title, description: p.summary, url: p.url, body, active: "/projects/" });
}

export function writingIndex(ctx) {
  const topics = [...new Set(ctx.posts.map((p) => p.topic))];
  const byYear = {};
  for (const p of ctx.posts) (byYear[p.date.getUTCFullYear()] ||= []).push(p);
  const body = `<main id="main" class="page">
  <header class="page-header">
    <p class="eyebrow mono">Writing</p>
    <h1>Notes on AI security and the systems underneath it</h1>
    <p class="page-lede">Longer pieces on things I've worked on or keep thinking about. Subscribe with <a href="/rss.xml">RSS</a>.</p>
  </header>
  ${topics.length > 1 ? `<div class="filters" role="group" aria-label="Filter by topic" data-filters hidden>
    <button type="button" class="chip" aria-pressed="true" data-filter="all">All <span class="chip-count">${ctx.posts.length}</span></button>
    ${topics.map((t) => `<button type="button" class="chip" aria-pressed="false" data-filter="${esc(t)}">${esc(topicName(t))} <span class="chip-count">${ctx.posts.filter((p) => p.topic === t).length}</span></button>`).join("")}
  </div>` : ""}
  ${Object.keys(byYear)
    .sort((a, b) => b - a)
    .map(
      (y) => `<section class="year-group" aria-labelledby="y-${y}">
    <h2 class="year mono" id="y-${y}">${y}</h2>
    <ol class="post-list">${byYear[y]
      .map(
        (p) => `<li class="post-item" data-topic="${esc(p.topic)}">
      <a href="${p.url}">
        <p class="post-item-meta mono"><time datetime="${isoDate(p.date)}">${fmtDate(p.date)}</time> · ${esc(topicName(p.topic))} · ${p.minutes} min</p>
        <h3 class="post-item-title">${esc(p.title)}</h3>
        <p class="post-item-desc">${esc(p.description)}</p>
      </a>
    </li>`,
      )
      .join("")}</ol>
  </section>`,
    )
    .join("")}
</main>`;
  return layout(ctx, { title: "Writing", url: "/writing/", body, active: "/writing/" });
}

export function postPage(ctx, p) {
  const toc = p.headings.filter((h) => h.text !== "References");
  const head = `<link rel="stylesheet" href="/assets/katex/katex.min.css">
<meta property="article:published_time" content="${isoDate(p.date)}">`;
  const nav = (x, label, dir) =>
    x
      ? `<a class="pager-link pager-${dir}" href="${x.url}"><span class="mono muted">${label}</span><span>${esc(x.title)}</span></a>`
      : "<span></span>";
  const body = `<div class="progress" aria-hidden="true"><span data-progress></span></div>
<main id="main" class="page page-article">
  <article class="article article-post">
    <header class="article-header">
      <p class="breadcrumbs mono"><a href="/writing/">${icon("arrowLeft", "icon icon-sm")} Writing</a></p>
      <p class="post-meta mono"><time datetime="${isoDate(p.date)}">${fmtDate(p.date, { year: "numeric", month: "long", day: "numeric" })}</time> · ${esc(topicName(p.topic))} · ${p.minutes} min read</p>
      <h1>${esc(p.title)}</h1>
      <p class="article-lede">${esc(p.description)}</p>
    </header>
    ${
      toc.length > 2
        ? `<aside class="toc" aria-labelledby="toc-h"><p id="toc-h" class="toc-title mono">On this page</p><ol>${toc.map((h) => `<li class="toc-l${h.level}"><a href="#${h.id}" data-toc-link="${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></aside>`
        : ""
    }
    <div class="prose prose-post">${p.html}</div>
    <footer class="article-footer">
      <p class="muted">Thoughts or corrections? <a href="mailto:${site.email}?subject=${encodeURIComponent("Re: " + p.title)}">Email me</a>.</p>
      <nav class="pager" aria-label="More writing">${nav(p.newer, "Newer", "newer")}${nav(p.older, "Older", "older")}</nav>
    </footer>
  </article>
</main>`;
  return layout(ctx, { title: p.title, description: p.description, url: p.url, body, active: "/writing/", head, bodyClass: "page-post" });
}

export function nowPage(ctx) {
  const body = `<main id="main" class="page page-narrow">
  <header class="page-header">
    <p class="eyebrow mono">Now · updated ${esc(site.nowUpdated)}</p>
    <h1>What I'm doing now</h1>
    <p class="page-lede">A snapshot of what has my attention this month. This is a <a href="https://nownownow.com/about" rel="noopener">now page</a>, an idea from Derek Sivers.</p>
  </header>
  <div class="prose">
    <h2>Studying</h2>
    <p>I'm in my final year at UC Berkeley, finishing degrees in Computer Science and Linguistics. I graduate in May 2027.</p>
    <h2>Building</h2>
    <ul>
      <li><a href="/projects/leo-transport-protocol/">A reliable transport protocol for LEO satellite links</a>, for Internet Architecture &amp; Protocols. I'm evaluating it in ns-3 across randomized satellite handovers.</li>
      <li>A real-time multiplayer service at <a href="/projects/gamescrafters/">GamesCrafters</a>: server-side move validation, synchronized game state, turns, and reconnects.</li>
    </ul>
    <h2>Researching</h2>
    <p>I'm an undergraduate research assistant in Berkeley's <a href="https://terry-regier.github.io/lclab/research.html" rel="noopener">Language and Cognition Lab</a>, which studies how languages divide up meaning, and why. I <a href="/projects/color-naming-pipeline/">built a pipeline to compare color-naming data across languages</a>.</p>
    <h2>Recently finished</h2>
    <p>A summer as a software engineer intern at Saviynt, working on <a href="/projects/agent-identity/">identity and access for AI agents</a>.</p>
    <h2>Writing</h2>
    <p>The latest is <a href="${ctx.posts[0].url}">${esc(ctx.posts[0].title)}</a>.</p>
  </div>
</main>`;
  return layout(ctx, { title: "Now", description: "What Siddharth Ganapathy is doing now.", url: "/now/", body, active: "/now/" });
}

export function cvPage(ctx) {
  const r = ctx.resume;
  const ym = (s) => (s ? new Date(s + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : "Present");
  const edu = r.education[0];
  const body = `<main id="main" class="page page-narrow cv">
  <header class="page-header">
    <p class="eyebrow mono">Curriculum vitae</p>
    <h1>${esc(r.basics.name)}</h1>
    <p class="page-lede">${esc(r.basics.occupation)}</p>
    <div class="contact-row"><a class="button button-primary" href="${site.resume}">${icon("download")} Download PDF</a><a class="button" href="mailto:${site.email}">${icon("mail")} ${esc(site.email)}</a></div>
  </header>

  <section class="cv-section" aria-labelledby="cv-edu"><h2 id="cv-edu" class="section-label mono">Education</h2>
    <div class="cv-item"><div class="cv-when mono">${ym(edu.endDate)}</div><div><h3>${esc(edu.institution)}</h3><p>${esc(edu.studyType)}</p><p class="muted">Coursework: ${esc(edu.courses.join(", "))}</p></div></div>
  </section>

  <section class="cv-section" aria-labelledby="cv-work"><h2 id="cv-work" class="section-label mono">Experience</h2>
    ${r.work
      .map(
        (w) => `<div class="cv-item"><div class="cv-when mono">${w.dateLabel ? esc(w.dateLabel) : `${ym(w.startDate)} – ${ym(w.endDate)}`}</div><div><h3>${esc(w.position)} · ${esc(w.name)}</h3><p class="muted">${esc(w.location)}</p><ul>${w.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div></div>`,
      )
      .join("")}
  </section>

  <section class="cv-section" aria-labelledby="cv-proj"><h2 id="cv-proj" class="section-label mono">Projects</h2>
    ${r.projects
      .map(
        (p) => `<div class="cv-item"><div class="cv-when mono">${ym(p.startDate)} – ${ym(p.endDate)}</div><div><h3><a href="${p.url}">${esc(p.name)}</a></h3><p class="muted">${esc(p.summary)}</p>${p.highlights.length ? `<ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}</div></div>`,
      )
      .join("")}
  </section>

  <section class="cv-section" aria-labelledby="cv-skills"><h2 id="cv-skills" class="section-label mono">Skills</h2>
    <dl class="cv-skills">${site.skills.map((s) => `<div><dt>${esc(s.category)}</dt><dd>${skillItems(s)}</dd></div>`).join("")}
    <div><dt>Spoken languages</dt><dd>${esc(r.languages.map((l) => `${l.language} (${l.fluency.toLowerCase()})`).join(", "))}</dd></div></dl>
  </section>
</main>`;
  return layout(ctx, { title: "CV", url: "/cv/", body, active: "/cv/" });
}

export function colophonPage(ctx) {
  const body = `<main id="main" class="page page-narrow">
  <header class="page-header">
    <p class="eyebrow mono">Colophon</p>
    <h1>How this site is built</h1>
  </header>
  <div class="prose">
    <p>This site is a few hundred lines of HTML templates, CSS, and JavaScript, built by a small Node script I wrote instead of using a framework or a theme. Each page is plain HTML that works without JavaScript; scripts only add the search palette, theme toggle, and reading progress bar.</p>
    <h2>Build</h2>
    <ul>
      <li>Posts and project write-ups are Markdown, rendered with <a href="https://github.com/markdown-it/markdown-it" rel="noopener">markdown-it</a>.</li>
      <li>Math is rendered to static HTML at build time with <a href="https://katex.org/" rel="noopener">KaTeX</a>, and code is highlighted at build time with <a href="https://shiki.style/" rel="noopener">Shiki</a>, so neither needs JavaScript in your browser.</li>
      <li>The site is hosted on GitHub Pages. The source is <a href="${site.repo}" rel="noopener">on GitHub</a>.</li>
    </ul>
    <h2>Design</h2>
    <ul>
      <li>Type: <a href="https://rsms.me/inter/" rel="noopener">Inter</a> for the interface, <a href="https://fonts.google.com/specimen/Newsreader" rel="noopener">Newsreader</a> for reading, and <a href="https://github.com/IBM/plex" rel="noopener">IBM Plex Mono</a> for labels and code. All fonts are self-hosted.</li>
      <li>The color theme follows your system setting, and you can switch it with the button in the header or from the search palette.</li>
      <li>Press <kbd data-mod-key>⌘K</kbd> (or <kbd>/</kbd>) on any page to search.</li>
    </ul>
    <h2>Privacy</h2>
    <p>No analytics, no cookies, no third-party requests. The only thing stored in your browser is your theme choice.</p>
  </div>
</main>`;
  return layout(ctx, { title: "Colophon", url: "/colophon/", body });
}

export function notFound(ctx) {
  const body = `<main id="main" class="page page-narrow not-found">
  <p class="eyebrow mono">404</p>
  <h1>This page doesn't exist.</h1>
  <p class="page-lede">It may have moved when I rebuilt the site. Try searching with <kbd data-mod-key>⌘K</kbd>, or start from one of these:</p>
  <p class="contact-row"><a class="button button-primary" href="/">Home</a><a class="button" href="/projects/">Projects</a><a class="button" href="/writing/">Writing</a></p>
</main>`;
  return layout(ctx, { title: "Not found", url: "/404.html", body });
}

export function redirect(to) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${site.url}${to}"><meta http-equiv="refresh" content="0; url=REDIRECT_TARGET"><meta name="robots" content="noindex"></head><body><p>This page moved to <a href="${to}">a new address</a>.</p></body></html>`.replace(
    "REDIRECT_TARGET",
    "@@REL@@" + to.slice(1),
  );
}

// ---------------------------------------------------------------- feeds

export function rss(ctx) {
  const abs = (html) => html.replace(/(href|src)="\/(?!\/)/g, `$1="${site.url}/`);
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(site.name)}: Writing</title>
  <link>${site.url}/writing/</link>
  <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
  <description>Notes on AI security and the systems underneath it.</description>
  <language>en-us</language>
  <lastBuildDate>${ctx.built.toUTCString()}</lastBuildDate>
${ctx.posts
  .map(
    (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${site.url}${p.url}</link>
    <guid>${site.url}${p.url}</guid>
    <pubDate>${p.date.toUTCString()}</pubDate>
    <category>${esc(topicName(p.topic))}</category>
    <description>${esc(p.description)}</description>
    <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/"><![CDATA[${abs(p.html)}]]></content:encoded>
  </item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
}

export function sitemap(ctx, urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u}</loc></url>`).join("\n")}
</urlset>
`;
}
