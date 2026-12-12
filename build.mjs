// Static site generator for siddharthg22.github.io.
// Reads Markdown from content/, renders pages with the templates in src/,
// and writes a self-contained site to dist/. No framework, no runtime JS required.
//
//   node build.mjs            build for production (clean URLs: /writing/)
//   PREVIEW=1 node build.mjs  build for file-style hosting (links end in index.html)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import katex from "katex";
import { createHighlighter } from "shiki";
import { site } from "./src/site.mjs";
import * as T from "./src/templates.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, process.env.OUT || "dist");
const PREVIEW = !!process.env.PREVIEW;

// ---------------------------------------------------------------- markdown

const highlighter = await createHighlighter({
  themes: ["github-light", "github-dark-dimmed"],
  langs: ["python", "go", "c", "bash", "javascript", "typescript", "json", "yaml"],
});

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

const md = new MarkdownIt({
  html: true,
  linkify: false,
  typographer: true,
  highlight: (code, lang) => {
    const language = highlighter.getLoadedLanguages().includes(lang) ? lang : "text";
    return highlighter.codeToHtml(code, {
      lang: language,
      themes: { light: "github-light", dark: "github-dark-dimmed" },
      defaultColor: false,
    });
  },
}).use(anchor, { slugify, level: [2, 3] });

// External links open normally but are marked for styling and screen readers.
const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet("href") || "";
  if (/^https?:\/\//.test(href)) tokens[idx].attrSet("rel", "noopener");
  return defaultLink(tokens, idx, options, env, self);
};

// kramdown-style $$...$$ math (inline unless it sits alone on a line)
function renderMarkdown(src) {
  const math = [];
  const stash = (tex, display) => {
    math.push(katex.renderToString(tex.trim(), { displayMode: display, throwOnError: false, output: "html" }));
    return `@@MATH${math.length - 1}@@`;
  };
  let text = src.replace(/^\s*\$\$([\s\S]+?)\$\$\s*$/gm, (_, tex) => stash(tex, true));
  text = text.replace(/\$\$([^\n]+?)\$\$/g, (_, tex) => stash(tex, false));
  const env = {};
  let html = md.render(text, env);
  html = html.replace(/@@MATH(\d+)@@/g, (_, i) => math[+i]);
  return html;
}

function headingsOf(html) {
  return [...html.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    level: +m[1],
    id: m[2],
    text: m[3].replace(/<[^>]+>/g, ""),
  }));
}

const wordCount = (s) => s.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

// ---------------------------------------------------------------- content

function load(dir) {
  const full = path.join(ROOT, "content", dir);
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(full, f), "utf8"));
      const slug = f.replace(/\.md$/, "");
      const html = renderMarkdown(content);
      return { ...data, slug, html, headings: headingsOf(html), words: wordCount(content) };
    })
    .filter((x) => !x.draft);
}

const posts = load("writing")
  .map((p) => ({
    ...p,
    date: new Date(p.date),
    topic: Array.isArray(p.categories) ? p.categories[0] : p.categories,
    minutes: Math.max(1, Math.round(p.words / 230)),
    url: `/writing/${p.slug}/`,
  }))
  .sort((a, b) => b.date - a.date);

posts.forEach((p, i) => {
  p.newer = posts[i - 1] || null;
  p.older = posts[i + 1] || null;
});

const kindOrder = { work: 0, course: 1, personal: 2 };
const projects = load("projects")
  .map((p) => ({ ...p, url: `/projects/${p.slug}/` }))
  .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind] || a.order - b.order);

const resume = JSON.parse(fs.readFileSync(path.join(ROOT, "data-resume.json"), "utf8"));

// ---------------------------------------------------------------- output

const pages = [];
function page(url, html) {
  pages.push({ url, html });
}

// Rewrite root-relative links ("/writing/") to relative ones ("../writing/")
// so the site works from any base path, including a local file preview.
function relativize(html, url) {
  const depth = url.split("/").filter(Boolean).length;
  const prefix = depth ? "../".repeat(depth) : "./";
  html = html.replace(/@@REL@@([^"]*)/g, (_, rest) => prefix + (PREVIEW && (rest === "" || rest.endsWith("/")) ? rest + "index.html" : rest));
  return html.replace(/(href|src|content|data-href)="\/(?!\/)([^"]*)"/g, (m, attr, rest) => {
    if (attr === "content") return m; // absolute URLs in meta tags stay absolute
    let target = rest;
    if (PREVIEW && (target === "" || target.endsWith("/"))) target += "index.html";
    if (PREVIEW && target.includes("/#")) target = target.replace("/#", "/index.html#");
    if (PREVIEW && target.startsWith("#")) target = "index.html" + target;
    return `${attr}="${prefix}${target}"`;
  });
}

const ctx = { site, posts, projects, resume, built: new Date() };

page("/", T.home(ctx));
page("/projects/", T.projectsIndex(ctx));
for (const p of projects) page(p.url, T.projectPage(ctx, p));
page("/writing/", T.writingIndex(ctx));
for (const p of posts) page(p.url, T.postPage(ctx, p));
page("/now/", T.nowPage(ctx));
page("/cv/", T.cvPage(ctx));
page("/colophon/", T.colophonPage(ctx));
page("/404.html", T.notFound(ctx));

// Old URLs from the Jekyll site keep working.
page("/blog/", T.redirect("/writing/"));
for (const p of posts) page(`/blog/${p.date.getUTCFullYear()}/${p.slug}/`, T.redirect(p.url));
for (const p of projects) if (p.old) page(`/projects/${p.old}/`, T.redirect(p.url));
// Posts that were taken down: send their old addresses to the Writing page.
for (const slug of ["counting-cnots", "harvest-now-decrypt-later", "revocation-is-a-distributed-systems-problem", "what-it-means-to-solve-a-game", "what-would-convince-me", "why-languages-carve-up-color"]) {
  page(`/blog/2026/${slug}/`, T.redirect("/writing/"));
  page(`/writing/${slug}/`, T.redirect("/writing/"));
}

fs.rmSync(OUT, { recursive: true, force: true });
for (const { url, html } of pages) {
  const file = url.endsWith(".html") ? url : url + "index.html";
  const dest = path.join(OUT, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  // GitHub Pages serves 404.html at whatever path was requested, so it keeps root-relative links.
  const out = url === "/404.html" && !PREVIEW ? html : relativize(html, url.endsWith(".html") ? "/" : url);
  fs.writeFileSync(dest, out);
}

// Feeds and metadata
fs.writeFileSync(path.join(OUT, "rss.xml"), T.rss(ctx));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), T.sitemap(ctx, pages.filter((p) => !p.html.includes('http-equiv="refresh"') && !p.url.endsWith(".html")).map((p) => p.url)));
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

// Static assets
const copy = (from, to) => fs.cpSync(path.join(ROOT, from), path.join(OUT, to), { recursive: true });
copy("public", ".");
copy("styles", "assets/css");
copy("scripts", "assets/js");

// Self-hosted fonts and KaTeX (no third-party requests at runtime)
const fontDir = path.join(OUT, "assets/fonts");
fs.mkdirSync(fontDir, { recursive: true });
for (const [pkg, file] of [
  ["@fontsource-variable/inter", "inter-latin-wght-normal.woff2"],
  ["@fontsource-variable/newsreader", "newsreader-latin-opsz-normal.woff2"],
  ["@fontsource-variable/newsreader", "newsreader-latin-opsz-italic.woff2"],
  ["@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff2"],
  ["@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-500-normal.woff2"],
]) {
  fs.copyFileSync(path.join(ROOT, "node_modules", pkg, "files", file), path.join(fontDir, file));
}
copy("node_modules/katex/dist/katex.min.css", "assets/katex/katex.min.css");
copy("node_modules/katex/dist/fonts", "assets/katex/fonts");

console.log(`Built ${pages.length} pages, ${posts.length} posts, ${projects.length} projects → ${path.relative(ROOT, OUT)}/`);
