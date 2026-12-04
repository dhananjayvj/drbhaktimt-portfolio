const PRACTICE_CONFIG = {
  whatsappNumber: "917483514327",
  upiId: "drbhaktimt@ybl",
  payeeName: "Dr. Bhakti M. Tolamatti",
  feeInr: 250
}

(() => {
  const root = document.documentElement
  const header = document.querySelector(".site-header")
  const toggle = document.querySelector(".nav-toggle")
  const menu = document.querySelector(".nav-links")
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')]
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  if (header) {
    const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 8)
    updateHeader()
    window.addEventListener("scroll", updateHeader, { passive: true })
  }

  if (toggle && menu && header) {
    const focusables = [toggle, ...navLinks]
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true"

    const setOpen = (open, restoreFocus = false) => {
      toggle.setAttribute("aria-expanded", String(open))
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu")
      menu.classList.toggle("is-open", open)
      document.body.classList.toggle("nav-open", open)

      if (open) {
        window.requestAnimationFrame(() => navLinks[0]?.focus())
      } else if (restoreFocus) {
        toggle.focus()
      }
    }

    toggle.addEventListener("click", () => setOpen(!isOpen()))

    navLinks.forEach((link) => link.addEventListener("click", () => setOpen(false)))

    document.addEventListener("click", (event) => {
      if (isOpen() && !header.contains(event.target)) setOpen(false)
    })

    document.addEventListener("keydown", (event) => {
      if (!isOpen()) return

      if (event.key === "Escape") {
        event.preventDefault()
        setOpen(false, true)
        return
      }

      if (event.key !== "Tab") return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    })

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && isOpen()) setOpen(false)
    })
  }

  const portrait = document.querySelector(".portrait-media img")
  const portraitMedia = portrait?.closest(".portrait-media")
  if (portrait && portraitMedia) {
    const showFallback = () => portraitMedia.classList.add("is-missing")
    if (portrait.complete && portrait.naturalWidth === 0) showFallback()
    portrait.addEventListener("error", showFallback, { once: true })
  }

  const sectionLinks = new Map(
    navLinks
      .map((link) => [link.getAttribute("href")?.slice(1), link])
      .filter(([id]) => id)
  )
  const sections = [...sectionLinks.keys()]
    .map((id) => document.getElementById(id))
    .filter(Boolean)

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        navLinks.forEach((link) => link.removeAttribute("aria-current"))
        sectionLinks.get(entry.target.id)?.setAttribute("aria-current", "location")
      })
    }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 })
    sections.forEach((section) => observer.observe(section))
  }

  const copyUpi = document.getElementById("copy-upi")
  copyUpi?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PRACTICE_CONFIG.upiId)
    } catch {
      const helper = document.createElement("textarea")
      helper.value = PRACTICE_CONFIG.upiId
      helper.setAttribute("readonly", "")
      helper.style.position = "fixed"
      helper.style.opacity = "0"
      document.body.appendChild(helper)
      helper.select()
      document.execCommand("copy")
      helper.remove()
    }
    copyUpi.textContent = "Copied"
    window.setTimeout(() => { copyUpi.textContent = "Copy UPI" }, 1600)
  })

  const sticky = document.getElementById("sticky-booking-bar")
  const hero = document.getElementById("top")
  const contact = document.getElementById("contact")
  if (sticky && hero && contact && "IntersectionObserver" in window) {
    const hiddenSections = new Set()
    const stickyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) hiddenSections.add(entry.target.id)
        else hiddenSections.delete(entry.target.id)
      })
      sticky.classList.toggle("is-hidden", hiddenSections.size > 0)
    }, { threshold: 0.12 })
    stickyObserver.observe(hero)
    stickyObserver.observe(contact)
  }

  const reveals = [...document.querySelectorAll(".reveal")]
  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"))
    return
  }

  root.classList.add("js")
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add("is-visible")
      revealObserver.unobserve(entry.target)
    })
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })

  reveals.forEach((element) => revealObserver.observe(element))
})()
