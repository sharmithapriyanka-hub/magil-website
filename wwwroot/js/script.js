/**
 * Magil — Corporate Global Food Export Website
 * Handles navbar scroll state, mobile navigation, scroll-spy,
 * product catalogue filtering, interactive world map routes,
 * scroll reveal animations, and export enquiry form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  initPageLoader();
  initHeroScrollVideo();
  initNavbarScroll();
  initMobileNav();
  initScrollSpy();
  initRevealObserver();
  initCatalogueFilter();
  initSectionParallax();
  initEnquiryForm();
  handleUrlQueryParams();
  setCopyrightYear();
});

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initPageLoader() {
  const loader = document.getElementById("page-loader");
  const markReady = () => {
    document.body.classList.add("is-ready");
    if (loader) {
      loader.classList.add("is-done");
      loader.setAttribute("aria-hidden", "true");
    }
  };

  if (!loader || prefersReducedMotion()) {
    markReady();
    return;
  }

  // Keep preloader brief (550ms) so content becomes interactive promptly
  setTimeout(markReady, 550);
}

function setCopyrightYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initHeroScrollVideo() {
  const hero = document.getElementById("home");
  const video = document.getElementById("hero-video");
  const progressFill = document.getElementById("hero-video-progress");
  const labelEl = document.getElementById("hero-scroll-label");
  const statusEl = document.getElementById("hero-scroll-status");

  if (!hero || !video) return;

  // Strictly silent background video controlled purely by scroll
  video.autoplay = false;
  video.loop = false;
  video.muted = true;
  video.volume = 0;
  video.pause();
  video.addEventListener("play", () => {
    video.pause();
  });

  if (prefersReducedMotion()) {
    hero.classList.add("has-hero-video");
    return;
  }

  let videoReady = false;
  let targetProgress = 0;
  let currentProgress = 0;
  let rafId = 0;
  let nearViewport = true;

  const updateStatusUI = (p) => {
    const pct = Math.round(p * 100);
    if (progressFill) {
      progressFill.style.transform = `scaleX(${Math.max(0.02, p).toFixed(4)})`;
    }
    if (labelEl && statusEl) {
      if (pct >= 96) {
        labelEl.textContent = "Voyage Complete";
        statusEl.textContent = "Continuing to About Magil ↓";
      } else {
        labelEl.textContent = "Scroll to Advance Voyage";
        statusEl.textContent = `${pct}% • Global Export Transit`;
      }
    }
  };

  const syncFrame = (p) => {
    if (!videoReady || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const clamped = Math.max(0.001, Math.min(0.996, p));
    const targetTime = clamped * video.duration;
    if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.025) {
      try {
        video.currentTime = targetTime;
      } catch (e) {
        // Ignore transient decode errors
      }
    }
  };

  const markReady = () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      videoReady = true;
      hero.classList.add("has-hero-video");
      video.pause();
      syncFrame(currentProgress);
    }
  };

  video.addEventListener("loadedmetadata", markReady);
  video.addEventListener("loadeddata", markReady);
  if (video.readyState >= 1) markReady();

  const computeProgress = () => {
    const rect = hero.getBoundingClientRect();
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    const scrollable = rect.height - viewH;
    if (scrollable <= 0) return 0;
    return Math.max(0, Math.min(1, -rect.top / scrollable));
  };

  const tick = () => {
    rafId = 0;
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) > 0.0006) {
      currentProgress += diff * 0.18;
    } else {
      currentProgress = targetProgress;
    }

    syncFrame(currentProgress);
    updateStatusUI(currentProgress);

    if (nearViewport && (Math.abs(targetProgress - currentProgress) > 0.0006 || video.seeking)) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const requestTick = () => {
    targetProgress = computeProgress();
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          nearViewport = entry.isIntersecting;
          if (nearViewport) {
            requestTick();
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        });
      },
      { rootMargin: "200px 0px", threshold: 0 }
    );
    obs.observe(hero);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (nearViewport) requestTick();
    },
    { passive: true }
  );

  window.addEventListener(
    "resize",
    () => {
      if (nearViewport) requestTick();
    },
    { passive: true }
  );

  targetProgress = computeProgress();
  currentProgress = targetProgress;
  updateStatusUI(currentProgress);
}

function initNavbarScroll() {
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("back-to-top");

  const updateScrollState = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (navbar) {
      const keepSolid =
        document.body.classList.contains("product-detail-page") ||
        document.body.classList.contains("products-hub-page");
      navbar.classList.toggle("is-scrolled", keepSolid || scrollY > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", scrollY > 520);
    }
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!toggleBtn || !navLinks) return;

  const closeMenu = () => {
    navLinks.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      navLinks.classList.contains("is-open") &&
      !navLinks.contains(event.target) &&
      !toggleBtn.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

function initScrollSpy() {
  const links = Array.from(document.querySelectorAll(".nav-links .nav-link[data-section]"));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const sections = links
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => observer.observe(section));
}

function initRevealObserver() {
  const staggerGroups = [
    ".catalogue-grid .item-card",
    ".products-grid .product-card",
    ".pillars-grid .pillar-card",
    ".timeline .timeline-step",
  ];
  staggerGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.style.setProperty("--stagger", String(index % 6));
    });
  });

  const elements = document.querySelectorAll(".reveal");
  const timeline = document.getElementById("process-timeline");

  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    elements.forEach((el) => el.classList.add("is-visible"));
    if (timeline) timeline.classList.add("is-visible");
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -28px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
  if (timeline) observer.observe(timeline);
}

function initCatalogueFilter() {
  const tabs = Array.from(document.querySelectorAll(".filter-pill[data-category], .filter-tab[data-category]"));
  const cards = Array.from(document.querySelectorAll(".product-card[data-category], .item-card[data-category]"));
  const statusEl = document.getElementById("catalogue-status");
  const footerLinks = Array.from(document.querySelectorAll("[data-footer-filter]"));
  const quoteBtns = Array.from(document.querySelectorAll("[data-quote-product]"));

  if (!tabs.length || !cards.length) return;

  const hasFeaturedSubset = cards.some((card) => card.dataset.featured === "true");

  const labels = {
    all: "3 categories",
    "pulses-lentils": "Pulses & Lentils",
    "rice-cereals": "Rice & Cereals",
    "spices-seasonings": "Spices & Seasonings",
  };

  const applyCategory = (category, { animate = true } = {}) => {
    let count = 0;

    tabs.forEach((tab) => {
      const active = tab.dataset.category === category;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    cards.forEach((card) => {
      const match =
        category === "all"
          ? !hasFeaturedSubset || card.dataset.featured === "true"
          : card.dataset.category === category;
      card.classList.toggle("is-hidden", !match);
      card.classList.remove("is-filtering");
      if (match) {
        if (animate && !prefersReducedMotion()) {
          card.style.animationDelay = `${count * 45}ms`;
          void card.offsetWidth;
          card.classList.add("is-filtering");
        }
        count += 1;
        card.classList.add("is-visible");
      }
    });

    if (statusEl) {
      const label = labels[category] || "selected category";
      statusEl.textContent =
        category === "all"
          ? `Showing ${count} featured Indian export products across ${label} (${cards.length} total in full catalogue)`
          : `Showing ${count} ${count === 1 ? "product" : "products"} in ${label}`;
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => applyCategory(tab.dataset.category));
  });

  footerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const cat = link.getAttribute("data-footer-filter");
      if (cat) applyCategory(cat);
    });
  });

  quoteBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const productName = btn.getAttribute("data-quote-product");
      const card = btn.closest(".product-card[data-category], .item-card[data-category]");
      const categorySlug = card ? card.dataset.category : "";
      prefillEnquiry(productName, categorySlug);
    });
  });

  applyCategory("all", { animate: false });
}

function prefillEnquiry(productName, categorySlug) {
  const categorySelect = document.getElementById("productCategory");
  const messageField = document.getElementById("message");
  const contactSection = document.getElementById("contact");

  const slugMap = {
    "pulses-lentils": "Pulses & Lentils",
    "rice-cereals": "Rice & Cereals",
    "spices-seasonings": "Spices & Seasonings",
  };

  if (categorySelect && categorySlug && slugMap[categorySlug]) {
    categorySelect.value = slugMap[categorySlug];
    categorySelect.classList.remove("is-invalid");
  }

  if (messageField && productName) {
    const note = `Product of interest: ${productName}`;
    const existing = messageField.value.trim();
    if (!existing) {
      messageField.value = note;
    } else if (!existing.toLowerCase().includes(productName.toLowerCase())) {
      messageField.value = `${existing}\n${note}`;
    }
  }

  if (contactSection) {
    contactSection.scrollIntoView({ behavior: "smooth" });
    if (messageField) {
      setTimeout(() => messageField.focus(), 550);
    }
  }
}

function initEnquiryForm() {
  const form = document.getElementById("enquiry-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const requiredFields = Array.from(form.querySelectorAll("[required]"));

  requiredFields.forEach((field) => {
    field.addEventListener("input", () => field.classList.remove("is-invalid"));
    field.addEventListener("change", () => field.classList.remove("is-invalid"));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    let firstInvalid = null;
    requiredFields.forEach((field) => {
      const val = field.value.trim();
      const isEmail = field.type === "email";
      const emailValid = !isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

      if (!val || !emailValid) {
        field.classList.add("is-invalid");
        if (!firstInvalid) firstInvalid = field;
      } else {
        field.classList.remove("is-invalid");
      }
    });

    statusEl.hidden = false;
    statusEl.className = "form-status";

    if (firstInvalid) {
      statusEl.classList.add("form-status--error");
      statusEl.textContent = "Please fill in all required fields with a valid email address before submitting.";
      firstInvalid.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(form.getAttribute("action") || "/?handler=SubmitQuote", {
        method: "POST",
        body: new FormData(form),
        headers: { "X-Requested-With": "XMLHttpRequest" }
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        statusEl.classList.add("form-status--error");
        statusEl.textContent = payload.message || "Unable to submit quote request. Please check your details.";
        return;
      }

      statusEl.classList.add("form-status--success");
      statusEl.textContent = payload.message;
      form.reset();
    } catch (err) {
      statusEl.classList.add("form-status--error");
      statusEl.textContent = "Network error while sending quote request. Please try again.";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function handleUrlQueryParams() {
  if (
    document.body.classList.contains("product-detail-page") ||
    document.body.classList.contains("products-hub-page")
  ) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get("category");
  const quoteParam = params.get("quote");

  if (categoryParam && !quoteParam) {
    const tab = document.querySelector(`.filter-pill[data-category="${categoryParam}"], .filter-tab[data-category="${categoryParam}"]`);
    if (tab) tab.click();
  }

  if (quoteParam) {
    prefillEnquiry(quoteParam, categoryParam || "");
  }
}

function initSectionParallax() {
  const sections = Array.from(document.querySelectorAll("section")).filter((sec) =>
    sec.querySelector(".section-bg__img")
  );
  if (!sections.length) return;

  const tracked = sections.map((section) => {
    const img = section.querySelector(".section-bg__img");
    const markLoaded = () => img.classList.add("is-loaded");

    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.addEventListener("load", markLoaded, { once: true });
    }

    return { section, img, visible: false };
  });

  if (prefersReducedMotion()) {
    tracked.forEach(({ section, img }) => {
      section.classList.add("is-bg-active");
      img.style.setProperty("--section-parallax", "0px");
    });
    return;
  }

  let rafId = 0;

  const updateParallax = () => {
    rafId = 0;
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    const maxShift = Math.min(54, Math.max(24, Math.round(viewH * 0.055)));

    tracked.forEach(({ section, img, visible }) => {
      if (!visible) return;
      const rect = section.getBoundingClientRect();
      const totalTravel = rect.height + viewH;
      if (totalTravel <= 0) return;

      const rawProgress = (viewH - rect.top) / totalTravel;
      const progress = Math.max(0, Math.min(1, rawProgress));
      const offset = ((progress - 0.5) * 2 * maxShift).toFixed(2);
      img.style.setProperty("--section-parallax", `${offset}px`);
    });
  };

  const requestUpdate = () => {
    if (rafId || !tracked.some((item) => item.visible)) return;
    rafId = window.requestAnimationFrame(updateParallax);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const match = tracked.find((item) => item.section === entry.target);
          if (!match) return;
          match.visible = entry.isIntersecting;
          if (entry.isIntersecting) {
            match.section.classList.add("is-bg-active");
          }
        });
        requestUpdate();
      },
      { rootMargin: "140px 0px 140px 0px", threshold: 0 }
    );
    tracked.forEach(({ section }) => observer.observe(section));
  } else {
    tracked.forEach((item) => {
      item.visible = true;
      item.section.classList.add("is-bg-active");
    });
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  updateParallax();
}
