# siddharthg22.github.io

## Run it locally

Requires [Node.js](https://nodejs.org/) 20 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:4321. The site rebuilds when you save a file; refresh the browser to see the change.

To build once without a server: `npm run build` (output goes to `dist/`).

## Where things live

| What | Where |
| --- | --- |
| Name, email, links, home-page experience list, "now" date | `src/site.mjs` |
| Posts (Markdown) | `content/writing/` |
| Project write-ups (Markdown) | `content/projects/` |
| Page templates | `src/templates.mjs` |
| Styles (colors are at the top) | `styles/site.css` |
| Search palette, theme toggle, etc. | `scripts/site.js` |
| CV page data | `data-resume.json` |
| Images, résumé PDF, favicon | `public/` |

### Add a post

Create `content/writing/my-post.md`:

```md
---
title: "My post"
date: 2027-01-15
description: One sentence shown in lists and previews.
categories: systems   # quantum, systems, language, minds, or games
---

Write in Markdown. Inline math uses $$x^2$$. Code blocks are highlighted at build time.
```

### Add or publish a project

Each file in `content/projects/` has front matter for its card (`summary`, `stack`, `period`, `kind`, `status`, `featured`). Files with `draft: true` are skipped; the four course-project placeholders are drafts until you fill them in.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to the `gh-pages` branch that GitHub Pages serves. Pull requests run the same build without deploying.

Old Jekyll URLs (`/blog/...`, `/projects/1_saviynt_agent_identity/`, etc.) redirect to their new addresses.
