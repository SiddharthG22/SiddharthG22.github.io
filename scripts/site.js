// Progressive enhancements. Every page works without this file.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  // ---------------------------------------------------------- toast
  const toastEl = $("[data-toast]");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  async function copy(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      toast(label);
    } catch {
      toast("Couldn't copy. Select and copy it instead.");
    }
  }

  // ---------------------------------------------------------- theme
  function currentTheme() {
    const set = document.documentElement.dataset.theme;
    if (set) return set;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    $$("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`));
  }
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", toggleTheme));

  // ---------------------------------------------------------- shortcuts label
  if (!isMac) $$("[data-mod-key]").forEach((k) => (k.textContent = "Ctrl K"));

  // ---------------------------------------------------------- copy buttons
  $$("[data-copy]").forEach((b) =>
    b.addEventListener("click", () => {
      copy(b.dataset.copy, "Email copied");
      const label = $("span", b);
      if (label) {
        label.textContent = "Copied";
        setTimeout(() => (label.textContent = "Copy"), 1600);
      }
    }),
  );

  $$(".prose pre").forEach((pre) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code");
    btn.addEventListener("click", () => {
      copy(pre.querySelector("code")?.innerText || pre.innerText, "Code copied");
      btn.textContent = "Copied";
      setTimeout(() => (btn.textContent = "Copy"), 1600);
    });
    pre.appendChild(btn);
  });

  // ---------------------------------------------------------- command palette
  const dlg = $("[data-palette]");
  if (dlg && typeof dlg.showModal === "function") {
    const input = $(".palette-input", dlg);
    const list = $(".palette-list", dlg);
    const empty = $(".palette-empty", dlg);
    const items = $$(".palette-item", dlg);
    let active = -1;

    // group headings
    let lastGroup = null;
    items.forEach((it) => {
      if (it.dataset.group !== lastGroup) {
        const h = document.createElement("li");
        h.className = "palette-group";
        h.setAttribute("role", "presentation");
        h.textContent = it.dataset.group;
        h.dataset.groupHeader = it.dataset.group;
        list.insertBefore(h, it);
        lastGroup = it.dataset.group;
      }
      it.id = "pi-" + Math.random().toString(36).slice(2, 8);
      it.addEventListener("click", () => run(it));
      it.addEventListener("mousemove", () => select(visible().indexOf(it)));
    });

    const visible = () => items.filter((i) => !i.hidden);

    function select(i) {
      const v = visible();
      v.forEach((x) => x.removeAttribute("aria-selected"));
      active = Math.max(0, Math.min(i, v.length - 1));
      const el = v[active];
      if (el) {
        el.setAttribute("aria-selected", "true");
        input.setAttribute("aria-activedescendant", el.id);
        el.scrollIntoView({ block: "nearest" });
      }
    }

    function filter() {
      const q = input.value.trim().toLowerCase();
      const words = q.split(/\s+/).filter(Boolean);
      items.forEach((it) => (it.hidden = !words.every((w) => it.dataset.search.includes(w))));
      $$("[data-group-header]", list).forEach((h) => {
        h.hidden = !items.some((it) => it.dataset.group === h.dataset.groupHeader && !it.hidden);
      });
      empty.hidden = visible().length > 0;
      select(0);
    }

    function run(it) {
      if (it.dataset.action === "copy-email") {
        const email = items.find((x) => x.dataset.action === "copy-email").querySelector(".palette-hint").textContent;
        close();
        copy(email, "Email copied");
      } else if (it.dataset.action === "theme") {
        toggleTheme();
        close();
      } else if (it.dataset.external) {
        close();
        window.open(it.dataset.external, "_blank", "noopener");
      } else if (it.dataset.href) {
        location.href = it.dataset.href;
      }
    }

    function open() {
      if (dlg.open) return;
      input.value = "";
      filter();
      dlg.showModal();
      input.focus();
    }
    function close() {
      if (dlg.open) dlg.close();
    }

    $$("[data-palette-open]").forEach((b) => b.addEventListener("click", open));
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) close();
    });
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        select(active + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        select(active - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const el = visible()[active];
        if (el) run(el);
      }
    });
    document.addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dlg.open ? close() : open();
      } else if (e.key === "/" && !typing && !dlg.open) {
        e.preventDefault();
        open();
      }
    });
  }

  // ---------------------------------------------------------- scrollspy
  function spy(links, attr) {
    if (!links.length || !("IntersectionObserver" in window)) return;
    const map = new Map(links.map((a) => [a.getAttribute(attr), a]));
    const targets = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const visibleSet = new Set();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => (en.isIntersecting ? visibleSet.add(en.target.id) : visibleSet.delete(en.target.id)));
        const first = targets.find((t) => visibleSet.has(t.id));
        if (!first) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        map.get(first.id)?.setAttribute("aria-current", "true");
      },
      { rootMargin: "-20% 0px -55% 0px" },
    );
    targets.forEach((t) => obs.observe(t));
  }
  spy($$("[data-section-link]"), "data-section-link");

  // TOC: observe headings, mark the section we're in
  const tocLinks = $$("[data-toc-link]");
  if (tocLinks.length) {
    const heads = tocLinks.map((a) => document.getElementById(a.dataset.tocLink)).filter(Boolean);
    const onScroll = () => {
      let current = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top < 140) current = h;
      tocLinks.forEach((a) =>
        a.dataset.tocLink === current?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"),
      );
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---------------------------------------------------------- reading progress
  const bar = $("[data-progress]");
  const article = $(".prose-post");
  if (bar && article) {
    const update = () => {
      const r = article.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
      bar.style.transform = `scaleX(${p})`;
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // ---------------------------------------------------------- writing filters
  const filters = $("[data-filters]");
  if (filters) {
    filters.hidden = false;
    const chips = $$("[data-filter]", filters);
    const apply = (topic) => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === topic)));
      $$(".post-item").forEach((p) => (p.hidden = topic !== "all" && p.dataset.topic !== topic));
      $$(".year-group").forEach((g) => (g.hidden = !$$(".post-item", g).some((p) => !p.hidden)));
      const url = new URL(location.href);
      topic === "all" ? url.searchParams.delete("topic") : url.searchParams.set("topic", topic);
      history.replaceState(null, "", url);
    };
    chips.forEach((c) => c.addEventListener("click", () => apply(c.dataset.filter)));
    const initial = new URL(location.href).searchParams.get("topic");
    if (initial && chips.some((c) => c.dataset.filter === initial)) apply(initial);
  }

  // smooth in-page jumps on the home page, unless the user prefers reduced motion
  if (!reduceMotion) document.documentElement.style.scrollBehavior = "smooth";
})();
