const PRACTICE_CONFIG = {
  whatsappNumber: "917483514327",
  upiId: "drbhaktimt@ybl", // TODO: Confirm active UPI ID before pushing
  payeeName: "Dr. Bhakti M. Tolamatti",
  feeInr: 250
};

/* Progressive enhancements: navigation, portrait fallback, booking, scrollspy, reveals */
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

  /* Concern cards, WhatsApp booking and direct UPI helper */
  const bookingLink = document.getElementById("whatsapp-booking-link");
  const choiceButtons = [...document.querySelectorAll("[data-choice-group][data-choice]")];
  const selectedChoices = { concern: "Gut & Acidity", window: "Weekday Evening" };

  const updateBookingLink = () => {
    if (!bookingLink) return;
    const message = [
      "Hello Dr. Bhakti, I would like to book an online Ayurvedic consultation.",
      "",
      `Primary concern: ${selectedChoices.concern}`,
      `Preferred window: ${selectedChoices.window}`,
      "",
      "Name:",
      "Location:",
      "Thank you."
    ].join("\n");
    bookingLink.href = `https://wa.me/${PRACTICE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  choiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const group = button.dataset.choiceGroup;
      selectedChoices[group] = button.dataset.choice;
      choiceButtons
        .filter((candidate) => candidate.dataset.choiceGroup === group)
        .forEach((candidate) => candidate.classList.toggle("is-selected", candidate === button));
      updateBookingLink();
    });
  });
  updateBookingLink();

  document.querySelectorAll("[data-concern]").forEach((card) => {
    card.addEventListener("click", () => {
      const concern = card.dataset.concern;
      const matchingChoice = choiceButtons.find((button) => button.dataset.choiceGroup === "concern" && button.dataset.choice === concern);
      matchingChoice?.click();
      document.getElementById("contact")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  const upiId = document.getElementById("upi-id");
  const copyUpi = document.getElementById("copy-upi");
  const upiPayLink = document.getElementById("upi-pay-link");
  if (upiId) upiId.textContent = PRACTICE_CONFIG.upiId;
  if (upiPayLink) {
    const params = new URLSearchParams({
      pa: PRACTICE_CONFIG.upiId,
      pn: PRACTICE_CONFIG.payeeName,
      am: String(PRACTICE_CONFIG.feeInr),
      cu: "INR",
      tn: "Online Ayurveda Consultation"
    });
    upiPayLink.href = `upi://pay?${params.toString()}`;
  }
  copyUpi?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PRACTICE_CONFIG.upiId);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = PRACTICE_CONFIG.upiId;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      helper.remove();
    }
    copyUpi.textContent = "Copied!";
    window.setTimeout(() => { copyUpi.textContent = "Copy UPI ID"; }, 1800);
  });

  /* Keep the mobile booking bar out of the hero and contact viewport. */
  const stickyBookingBar = document.getElementById("sticky-booking-bar");
  const heroSection = document.getElementById("top");
  const contactSection = document.getElementById("contact");
  if (stickyBookingBar && heroSection && contactSection && "IntersectionObserver" in window) {
    const visibleSections = new Set();
    const stickyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      });
      stickyBookingBar.classList.toggle("is-hidden", visibleSections.size > 0);
    }, { threshold: 0.12 });
    stickyObserver.observe(heroSection);
    stickyObserver.observe(contactSection);
  }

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
