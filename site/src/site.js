// Site behaviour: each piece of a section rises in once, the current section is highlighted, a bar shows reading
// progress, the phone menu opens and closes, and every copy-paste block gets a Copy button.
// Without this script every section is simply visible (web.css hides only under .js).
(() => {
  const root = document.documentElement;
  const sections = [...document.querySelectorAll("main .sec")];
  const links = new Map([...document.querySelectorAll(".rail li a")].map((a) => [a.hash.slice(1), a]));
  const menuButtons = [...document.querySelectorAll("[data-menu]")];
  const barName = document.querySelector(".bar-name");

  // Other sites and the PDF open in a new tab, so the guide stays where the reader left it.
  for (const a of document.querySelectorAll('a[href^="http"], a[href$=".pdf"]')) {
    a.target = "_blank";
    a.rel = "noopener";
  }

  // Copy buttons on every copy-paste block.
  for (const box of document.querySelectorAll(".copy")) {
    const pre = box.querySelector("pre");
    if (!pre) continue;
    // Text aligned in columns (a run of spaces mid-line) keeps its lines and scrolls instead of wrapping.
    if (/\S {2,}\S/.test(pre.textContent)) pre.classList.add("cols");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(pre.textContent); btn.textContent = "Copied"; }
      catch { btn.textContent = "Select to copy"; }
      setTimeout(() => { btn.textContent = "Copy"; }, 1600);
    });
    box.appendChild(btn);
  }

  // Step diagrams: each step's place in the order drives its delay (web.css, --i).
  for (const flow of document.querySelectorAll(".sec .flow")) {
    [...flow.children].forEach((el, i) => el.style.setProperty("--i", i));
  }
  // The rail's entries slide in one after another on large screens (web.css, --i).
  document.querySelectorAll(".rail li").forEach((li, i) => li.style.setProperty("--i", i));

  // Each piece of a section (heading, lead, card, callout, step…) rises in once, the first time it
  // comes into view. Cards in a grid and items in a list are pieces of their own. Pieces that come
  // into view together follow one another, top to bottom.
  const pieces = sections.flatMap((s) => [...s.children].flatMap((el) =>
    el.matches(".grid, ol.steps") ? [...el.children] : [el]));
  const reveal = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    now.forEach((el, k) => {
      el.style.transitionDelay = `${Math.min(k, 5) * 90}ms`;
      el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
      el.classList.add("in");
      reveal.unobserve(el);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  pieces.forEach((el) => { el.classList.add("rv"); reveal.observe(el); });

  // The section crossing the middle of the screen is the current one.
  const hero = document.querySelector(".hero");
  const current = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of links.values()) a.removeAttribute("aria-current");
      const a = links.get(e.target.id);
      if (a) a.setAttribute("aria-current", "true");
      barName.textContent = a ? a.dataset.name : "Contents";
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  [hero, ...sections].forEach((s) => current.observe(s));

  // Reading progress.
  const fill = document.querySelector(".progress span");
  let queued = false;
  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    queued = false;
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
  progress();

  // Phone menu: the section name or ☰ opens the section list; choosing a section or Escape closes it.
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    for (const b of menuButtons) b.setAttribute("aria-expanded", String(open));
  };
  for (const b of menuButtons) b.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  document.querySelector(".rail").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
})();

// #check mode, for tests/test_site.sh: reports on <body> whether anything scrolls sideways
// (data-overflow-x: "none", or the first too-wide elements), how many Copy buttons exist,
// how many rows the hero's buttons take, how many outside/PDF links would replace this page,
// and whether pieces appear as they come into view.
if (location.hash === "#check") {
  // Jump into the guide before the first frame is drawn: headless Chrome draws no later frames,
  // so this is when the reveal observer sees what's on screen.
  const second = document.querySelectorAll("main .sec")[1] || document.querySelector("main .sec");
  if (second) scrollTo({ top: second.offsetTop, behavior: "instant" });
  document.fonts.ready.then(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [...document.body.querySelectorAll("*")]
      .filter((e) => e.getBoundingClientRect().right > vw + 1 ||
        (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible"))
      .slice(0, 5)
      .map((e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className : ""));
    const scrolls = document.documentElement.scrollWidth > vw + 1;
    document.body.setAttribute("data-copy-buttons", document.querySelectorAll(".copy-btn").length);
    const tops = new Set([...document.querySelectorAll(".hero .actions > *")].map((e) => e.offsetTop));
    document.body.setAttribute("data-hero-rows", tops.size);
    const sameTab = [...document.querySelectorAll('a[href^="http"], a[href$=".pdf"]')].filter((a) => a.target !== "_blank");
    document.body.setAttribute("data-same-tab-links", sameTab.length);
    // Reveals: how many pieces appear on their own, and, after the jump into the guide, how many
    // pieces on screen are still hidden (the bottom fifth of the screen may still be on its way).
    // data-overflow-x comes last: the test harness waits for it.
    const pieces = document.querySelectorAll(".rv");
    document.body.setAttribute("data-reveal-targets", pieces.length);
    // The observer reports after a frame is drawn: look again every 100ms, up to 3s.
    let tries = 0;
    const settle = () => {
      const hidden = [...pieces].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight * 0.8 && r.bottom > 0 && !e.classList.contains("in");
      });
      if (hidden.length && ++tries < 30) return setTimeout(settle, 100);
      document.body.setAttribute("data-hidden-in-view", hidden.length);
      document.body.setAttribute("data-overflow-x", scrolls ? wide.join(" ") || "yes" : "none");
    };
    setTimeout(settle, 100);
  });
}
