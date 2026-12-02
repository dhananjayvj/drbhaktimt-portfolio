/* Minimal interactions: mobile navigation, portrait fallback, scroll reveal, section highlighting */
(() => {
  const root = document.documentElement;
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];

  /* Mobile navigation */
  if (toggle && menu && nav) {
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    const closeMenu = ({ restoreFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      menu.classList.remove("is-open");
      document.body.classList.remove("nav-open");
      if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => {
      const next = !isOpen();
      toggle.setAttribute("aria-expanded", String(next));
      toggle.setAttribute("aria-label", next ? "Close navigation menu" : "Open navigation menu");
      menu.classList.toggle("is-open", next);
      document.body.classList.toggle("nav-open", next);
    });

    navLinks.forEach((link) => link.addEventListener("click", () => closeMenu()));

    document.addEventListener("click", (event) => {
      if (isOpen() && !nav.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) closeMenu({ restoreFocus: true });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && isOpen()) closeMenu();
    });
  }

  /* Graceful portrait fallback */
  const portrait = document.querySelector(".portrait-frame img");
  const portraitFrame = portrait?.closest(".portrait-frame");
  if (portrait && portraitFrame) {
    const showFallback = () => portraitFrame.classList.add("is-missing");
    if (portrait.complete && portrait.naturalWidth === 0) showFallback();
    portrait.addEventListener("error", showFallback, { once: true });
  }

  /* Section highlighting */
  const sectionLinks = new Map(
    navLinks
      .map((link) => [link.getAttribute("href")?.slice(1), link])
      .filter(([id]) => id)
  );
  const sections = [...sectionLinks.keys()]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.removeAttribute("aria-current"));
          sectionLinks.get(entry.target.id)?.setAttribute("aria-current", "location");
        });
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* Scroll reveal */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  root.classList.add("js");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  reveals.forEach((element) => revealObserver.observe(element));
})();
