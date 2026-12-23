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
  initProductsHubPage();
  initProductDetailPage();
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

  form.addEventListener("submit", (event) => {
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

    const name = form.name.value.trim();
    const company = form.company.value.trim();
    const country = form.destinationCountry.value.trim();
    const category = form.productCategory.value;
    const quantity = form.requiredQuantity.value;

    statusEl.classList.add("form-status--success");
    statusEl.textContent =
      `Thank you, ${name} (${company}). Your export quote request for ${category} (${quantity}) ` +
      `to ${country} has been recorded—our India export desk will respond shortly.`;

    form.reset();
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

function createCategoryIconSvg(categorySlug) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "24");
  svg.setAttribute("height", "24");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.65");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  if (categorySlug === "rice-cereals") {
    const p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M2 22 16 8");
    const p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z");
    const p3 = document.createElementNS(ns, "path");
    p3.setAttribute("d", "M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z");
    const p4 = document.createElementNS(ns, "path");
    p4.setAttribute("d", "M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z");
    svg.append(p1, p2, p3, p4);
  } else if (categorySlug === "spices-seasonings") {
    const p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z");
    const p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M19 3v4");
    const p3 = document.createElementNS(ns, "path");
    p3.setAttribute("d", "M21 5h-4");
    svg.append(p1, p2, p3);
  } else {
    const p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z");
    const p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12");
    svg.append(p1, p2);
  }
  return svg;
}

function createArrowRightSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const l1 = document.createElementNS(ns, "line");
  l1.setAttribute("x1", "5");
  l1.setAttribute("y1", "12");
  l1.setAttribute("x2", "19");
  l1.setAttribute("y2", "12");
  const p1 = document.createElementNS(ns, "polyline");
  p1.setAttribute("points", "12 5 19 12 12 19");
  svg.append(l1, p1);
  return svg;
}

function buildSplitRangeCard({
  image,
  alt,
  badgeText,
  metaText,
  title,
  description,
  categorySlug,
  isReverse,
  primaryLabel,
  primaryHref,
  onPrimaryClick,
  quoteHref,
  isActiveItem,
}) {
  const article = document.createElement("article");
  article.className = `product-item${isReverse ? " reverse" : ""}${isActiveItem ? " product-item--active" : ""}`;

  const imgWrap = document.createElement("div");
  imgWrap.className = "product-item-image";
  const img = document.createElement("img");
  img.src = image;
  img.alt = alt || title;
  img.loading = "lazy";
  imgWrap.appendChild(img);

  if (badgeText) {
    const badge = document.createElement("span");
    badge.className = "product-item-badge";
    badge.textContent = badgeText;
    imgWrap.appendChild(badge);
  }

  const content = document.createElement("div");
  content.className = "product-item-content";

  const icon = document.createElement("span");
  icon.className = "product-item-icon";
  icon.appendChild(createCategoryIconSvg(categorySlug));

  const meta = document.createElement("p");
  meta.className = "product-item-meta";
  meta.textContent = metaText;

  const h3 = document.createElement("h3");
  h3.textContent = title;

  const desc = document.createElement("p");
  desc.className = "product-item-desc";
  desc.textContent = description;

  const actions = document.createElement("div");
  actions.className = "product-item-actions";

  if (typeof onPrimaryClick === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "product-item-link";
    btn.append(document.createTextNode(primaryLabel), createArrowRightSvg());
    btn.addEventListener("click", onPrimaryClick);
    actions.appendChild(btn);
  } else if (primaryHref) {
    const link = document.createElement("a");
    link.href = primaryHref;
    link.className = "product-item-link";
    link.append(document.createTextNode(primaryLabel), createArrowRightSvg());
    actions.appendChild(link);
  } else if (isActiveItem) {
    const staticLabel = document.createElement("span");
    staticLabel.className = "product-item-link--static";
    staticLabel.textContent = primaryLabel || "Viewing this product";
    actions.appendChild(staticLabel);
  }

  if (quoteHref) {
    const qLink = document.createElement("a");
    qLink.href = quoteHref;
    qLink.className = "product-item-quote-link";
    qLink.textContent = "Request Quote";
    actions.appendChild(qLink);
  }

  content.append(icon, meta, h3, desc, actions);
  article.append(imgWrap, content);
  return article;
}

function createDiagArrowSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const l1 = document.createElementNS(ns, "line");
  l1.setAttribute("x1", "7");
  l1.setAttribute("y1", "17");
  l1.setAttribute("x2", "17");
  l1.setAttribute("y2", "7");
  const p1 = document.createElementNS(ns, "polyline");
  p1.setAttribute("points", "7 7 17 7 17 17");
  svg.append(l1, p1);
  return svg;
}

function buildPortraitProductCard(item, accentColor) {
  const article = document.createElement("article");
  article.className = "product-card reveal is-visible";
  article.dataset.category = item.categorySlug;
  article.style.setProperty("--p-accent", accentColor || "#c2593f");

  const link = document.createElement("a");
  link.href = `product.html?item=${encodeURIComponent(item.id)}`;
  link.className = "product-card-link";

  const media = document.createElement("div");
  media.className = "product-img";

  const img = document.createElement("img");
  img.src = item.image;
  img.alt = item.alt || item.name;
  img.loading = "lazy";

  const overlay = document.createElement("div");
  overlay.className = "product-img-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const catBadge = document.createElement("div");
  catBadge.className = "product-cat-badge";
  const iconSvg = createCategoryIconSvg(item.categorySlug);
  iconSvg.setAttribute("width", "12");
  iconSvg.setAttribute("height", "12");
  const catText = document.createElement("span");
  catText.textContent = item.category;
  catBadge.append(iconSvg, catText);

  const arrow = document.createElement("div");
  arrow.className = "product-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.appendChild(createDiagArrowSvg());

  const caption = document.createElement("div");
  caption.className = "product-img-caption";
  const originLine = document.createElement("p");
  originLine.textContent = `${item.origin} • ${item.packaging}`;
  const titleEl = document.createElement("h3");
  titleEl.textContent = item.name;
  caption.append(originLine, titleEl);

  media.append(img, overlay, catBadge, arrow, caption);

  const body = document.createElement("div");
  body.className = "product-body";

  const tagline = document.createElement("p");
  tagline.className = "product-tagline";
  tagline.textContent = `“${item.shortDesc}”`;

  const metaLine = document.createElement("p");
  metaLine.className = "product-tasting";
  const hsnLabel = document.createElement("strong");
  hsnLabel.textContent = "HSN Code:";
  const packLabel = document.createElement("strong");
  packLabel.textContent = "Pack:";
  metaLine.append(
    hsnLabel,
    document.createTextNode(` ${item.hsCode} · `),
    packLabel,
    document.createTextNode(` ${item.packaging}`)
  );

  body.append(tagline, metaLine);

  const accentBar = document.createElement("div");
  accentBar.className = "product-accent-bar";
  accentBar.setAttribute("aria-hidden", "true");

  link.append(media, body, accentBar);
  article.appendChild(link);
  return article;
}

function initProductsHubPage() {
  if (!document.body.classList.contains("products-hub-page")) return;

  const products = Array.isArray(window.MAGIL_PRODUCTS) ? window.MAGIL_PRODUCTS : [];
  const listEl = document.getElementById("hub-product-list");
  const countNote = document.getElementById("hub-count-note");
  const loadWrap = document.getElementById("hub-load-wrap");
  const loadMoreBtn = document.getElementById("hub-load-more");
  const loadCountEl = document.getElementById("hub-load-count");
  const crumbCurrent = document.getElementById("hub-crumb-current");
  const filterPills = Array.from(document.querySelectorAll(".range-filter-pill[data-hub-filter]"));

  if (!listEl || !products.length) return;

  const CATEGORY_SUMMARIES = [
    {
      slug: "pulses-lentils",
      name: "Pulses & Lentils",
      image: "assets/images/prod-pulses.jpg",
      alt: "Assorted Indian split lentils and pulses",
      packaging: "1 kg & 5 kg Packs",
      description:
        "Machine-cleaned Toor Dal, Whole Black Gram (Urad), and Whole Green Moong Beans sorted for uniform size and international retail shelves."
    },
    {
      slug: "rice-cereals",
      name: "Rice & Cereals",
      image: "assets/images/prod-ponni-rice.jpg",
      alt: "Aged Ponni boiled rice and Indian grains",
      packaging: "5 kg, 10 kg & 20 kg Sacks",
      description:
        "Aged Ponni Boiled Rice, fragrant Seeraga Samba, Idli Parboiled Rice, and Indian Finger Millet (Ragi) graded for wholesale and foodservice."
    },
    {
      slug: "spices-seasonings",
      name: "Spices & Seasonings",
      image: "assets/images/prod-turmeric.jpg",
      alt: "Indian whole turmeric, pepper, chillies, and cardamom",
      packaging: "Up to 1 kg Barrier Packs",
      description:
        "Sun-cured Turmeric fingers & powder, bold Black Pepper, Whole Red Chillies, and aromatic Green Cardamom pods in aroma-lock pouches."
    }
  ];

  const categoryLabels = {
    all: "All Products",
    categories: "Product Categories",
    "pulses-lentils": "Pulses & Lentils",
    "rice-cereals": "Rice & Cereals",
    "spices-seasonings": "Spices & Seasonings"
  };

  const accentPalette = ["#c2593f", "#8d4b32", "#4a7c59", "#c88a2b", "#241610", "#b83227"];

  let activeFilter = "all";
  let visibleCount = 6;

  const render = () => {
    listEl.textContent = "";

    filterPills.forEach((pill) => {
      const isActive = pill.dataset.hubFilter === activeFilter;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-selected", String(isActive));
    });

    if (crumbCurrent) {
      crumbCurrent.textContent =
        activeFilter === "all" ? "Products" : categoryLabels[activeFilter] || "Products";
    }

    if (activeFilter === "categories") {
      listEl.className = "hub-split-list";
      CATEGORY_SUMMARIES.forEach((cat, idx) => {
        const itemsInCat = products.filter((p) => p.categorySlug === cat.slug).length;
        const card = buildSplitRangeCard({
          image: cat.image,
          alt: cat.alt,
          badgeText: cat.packaging,
          metaText: `${itemsInCat} Export Varieties · Origin India`,
          title: cat.name,
          description: cat.description,
          categorySlug: cat.slug,
          isReverse: idx % 2 === 1,
          primaryLabel: "Explore Products",
          onPrimaryClick: () => {
            activeFilter = cat.slug;
            visibleCount = 12;
            render();
            listEl.scrollIntoView({ behavior: "smooth", block: "start" });
          },
          quoteHref: `index.html?category=${encodeURIComponent(cat.slug)}#contact`
        });
        listEl.appendChild(card);
      });

      if (countNote) {
        countNote.textContent = `Showing ${CATEGORY_SUMMARIES.length} core export categories (${products.length} total varieties)`;
      }
      if (loadWrap) loadWrap.hidden = true;
      return;
    }

    listEl.className = "products-grid";
    const filtered =
      activeFilter === "all"
        ? products
        : products.filter((p) => p.categorySlug === activeFilter);

    const limit = activeFilter === "all" ? visibleCount : filtered.length;
    const shown = filtered.slice(0, limit);

    shown.forEach((item, idx) => {
      const card = buildPortraitProductCard(item, accentPalette[idx % accentPalette.length]);
      listEl.appendChild(card);
    });

    if (countNote) {
      countNote.textContent =
        activeFilter === "all"
          ? `Showing ${shown.length} of ${filtered.length} export products across 3 categories`
          : `Showing ${shown.length} export-grade ${categoryLabels[activeFilter]} products — click any card for full specs`;
    }

    const remaining = filtered.length - shown.length;
    if (loadWrap && loadCountEl) {
      loadWrap.hidden = remaining <= 0;
      if (remaining > 0) {
        loadCountEl.textContent = `(${remaining} more)`;
      }
    }
  };

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.hubFilter || "all";
      visibleCount = 6;
      render();
    });
  });

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      visibleCount = Math.min(visibleCount + 6, products.length);
      render();
    });
  }

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category");
  if (initialCategory && categoryLabels[initialCategory]) {
    activeFilter = initialCategory;
  }

  render();
}

function initProductDetailPage() {
  if (!document.body.classList.contains("product-detail-page")) return;

  const products = Array.isArray(window.MAGIL_PRODUCTS) ? window.MAGIL_PRODUCTS : [];
  if (!products.length) return;

  const params = new URLSearchParams(window.location.search);
  const itemId = params.get("item");
  const product = products.find((p) => p.id === itemId) || products[0];

  document.title = `${product.name} — Magil Global Food Exports`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("pd-crumb-cat", product.category);
  setText("pd-crumb-name", product.name);
  setText("pd-category", product.category);
  setText("pd-title", product.name);
  setText("pd-long-desc", product.shortDesc);
  setText("pd-media-category", product.category);
  setText("pd-media-title", product.name);
  setText("pd-media-desc", product.longDesc);
  setText("pd-origin", product.origin);
  setText("pd-packaging", product.packaging);
  setText("pd-hs", product.hsCode);
  setText("pd-processing", product.processing);
  setText("pd-storage", product.storage);

  const imgEl = document.getElementById("pd-image");
  if (imgEl) {
    imgEl.src = product.image;
    imgEl.alt = product.alt;
  }

  const highlightsEl = document.getElementById("pd-highlights-list");
  if (highlightsEl) {
    highlightsEl.textContent = "";
    product.highlights.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      highlightsEl.appendChild(li);
    });
  }

  const quoteHref = `index.html?quote=${encodeURIComponent(product.name)}&category=${encodeURIComponent(product.categorySlug)}#contact`;
  const quoteBtn = document.getElementById("pd-quote-btn");
  const navQuoteBtn = document.getElementById("detail-nav-quote");
  if (quoteBtn) quoteBtn.setAttribute("href", quoteHref);
  if (navQuoteBtn) navQuoteBtn.setAttribute("href", quoteHref);

  const crumbCatEl = document.getElementById("pd-crumb-cat");
  if (crumbCatEl && crumbCatEl.tagName === "A") {
    crumbCatEl.setAttribute("href", `products.html?category=${encodeURIComponent(product.categorySlug)}`);
  }

  const relatedGrid = document.getElementById("pd-related-grid");
  if (relatedGrid) {
    relatedGrid.textContent = "";
    const related = products.filter((p) => p.categorySlug === product.categorySlug);

    related.forEach((rel, idx) => {
      const isCurrent = rel.id === product.id;
      const card = buildSplitRangeCard({
        image: rel.image,
        alt: rel.alt,
        badgeText: isCurrent ? "Current product" : rel.packaging,
        metaText: `${rel.category} · HSN ${rel.hsCode}`,
        title: rel.name,
        description: rel.shortDesc,
        categorySlug: rel.categorySlug,
        isReverse: idx % 2 === 1,
        isActiveItem: isCurrent,
        primaryLabel: isCurrent ? "Viewing this product" : "View product details",
        primaryHref: isCurrent ? null : `product.html?item=${encodeURIComponent(rel.id)}`,
        quoteHref: `index.html?quote=${encodeURIComponent(rel.name)}&category=${encodeURIComponent(rel.categorySlug)}#contact`
      });
      relatedGrid.appendChild(card);
    });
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
