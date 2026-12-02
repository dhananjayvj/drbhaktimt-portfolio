/* Progressive enhancements: navigation, portrait fallback, scrollspy, reveals */
(() => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header surface on scroll */
  if (header) {
    const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Mobile navigation drawer */
  if (toggle && menu && header) {
    const focusables = [toggle, ...navLinks];
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    const setOpen = (open, { restoreFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);

      if (open) {
        window.requestAnimationFrame(() => navLinks[0]?.focus());
      } else if (restoreFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener("click", () => setOpen(!isOpen()));

    navLinks.forEach((link) => link.addEventListener("click", () => setOpen(false)));

    document.addEventListener("click", (event) => {
      if (isOpen() && !header.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (!isOpen()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false, { restoreFocus: true });
        return;
      }

      if (event.key !== "Tab") return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && isOpen()) setOpen(false);
    });
  }

  /* Graceful portrait fallback */
  const portrait = document.querySelector(".portrait-media img");
  const portraitMedia = portrait?.closest(".portrait-media");
  if (portrait && portraitMedia) {
    const showFallback = () => portraitMedia.classList.add("is-missing");
    if (portrait.complete && portrait.naturalWidth === 0) showFallback();
    portrait.addEventListener("error", showFallback, { once: true });
  }

  /* Active section highlighting */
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

    /* Clear the active link when the hero is in view */
    const hero = document.getElementById("top");
    if (hero) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => link.removeAttribute("aria-current"));
          });
        },
        { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
      );
      heroObserver.observe(hero);
    }
  }

  /* Intent-based contact highlight */
  document.querySelectorAll("[data-intent]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.dataset.intent === "talk" ? "contact-talk" : "contact-consultation";
      const target = document.getElementById(targetId);
      if (!target) return;

      document.querySelectorAll(".contact-action").forEach((action) => action.classList.remove("is-highlighted"));
      target.classList.add("is-highlighted");
      window.setTimeout(() => target.classList.remove("is-highlighted"), 1800);
    });
  });

  /* Scroll reveal */
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reducedMotion || !("IntersectionObserver" in window)) {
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
