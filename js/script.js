/**
 * Magil — Corporate Global Food Export Website
 * Handles navbar scroll state, mobile navigation, scroll-spy,
 * product catalogue filtering, interactive world map routes,
 * scroll reveal animations, and export enquiry form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  initPageLoader();
  initNavbarScroll();
  initMobileNav();
  initScrollSpy();
  initRevealObserver();
  initCatalogueFilter();
  initSectionParallax();
  initWorldMap();
  initEnquiryForm();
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

function initNavbarScroll() {
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("back-to-top");

  const updateScrollState = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (navbar) {
      const keepSolid = document.body.classList.contains("product-detail-page");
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
  const tabs = Array.from(document.querySelectorAll(".filter-tab[data-category]"));
  const cards = Array.from(document.querySelectorAll(".item-card[data-category]"));
  const statusEl = document.getElementById("catalogue-status");
  const footerLinks = Array.from(document.querySelectorAll("[data-footer-filter]"));
  const quoteBtns = Array.from(document.querySelectorAll("[data-quote-product]"));

  if (!tabs.length || !cards.length) return;

  const labels = {
    all: "3 categories",
    "pulses-lentils": "Pulses & Lentils",
    "rice-cereals": "Rice & Cereals",
    "spices-seasonings": "Spices & Seasonings",
  };

  const applyCategory = (category) => {
    let count = 0;

    tabs.forEach((tab) => {
      const active = tab.dataset.category === category;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    cards.forEach((card) => {
      const match = category === "all" || card.dataset.category === category;
      card.classList.toggle("is-hidden", !match);
      card.classList.remove("is-filtering");
      if (match) {
        if (!prefersReducedMotion()) {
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
          ? `Showing ${count} Indian export products across ${label}`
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
      const card = btn.closest(".item-card[data-category]");
      const categorySlug = card ? card.dataset.category : "";
      prefillEnquiry(productName, categorySlug);
    });
  });
}

function initWorldMap() {
  const buttons = Array.from(document.querySelectorAll(".region-btn[data-region]"));
  const arcs = Array.from(document.querySelectorAll(".map-arc[data-arc]"));
  const nodes = Array.from(document.querySelectorAll(".map-node[data-node]"));
  const rings = Array.from(document.querySelectorAll(".map-node-ring[data-ring]"));
  const activeLabel = document.getElementById("map-active-label");

  if (!buttons.length) return;

  const regionNames = {
    europe: "Europe",
    "middle-east": "Middle East",
    "north-america": "North America",
    africa: "Africa",
    "asia-pacific": "Asia-Pacific",
    australia: "Australia",
    "south-america": "South America",
  };

  const selectRegion = (regionKey) => {
    buttons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.region === regionKey));
    arcs.forEach((arc) => arc.classList.toggle("is-active", arc.dataset.arc === regionKey));
    nodes.forEach((node) => node.classList.toggle("is-active", node.dataset.node === regionKey));
    rings.forEach((ring) => ring.classList.toggle("is-active", ring.dataset.ring === regionKey));

    if (activeLabel && regionNames[regionKey]) {
      activeLabel.textContent = `Highlighted Corridor: India → ${regionNames[regionKey]}`;
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => selectRegion(btn.dataset.region));
    btn.addEventListener("mouseenter", () => selectRegion(btn.dataset.region));
  });

  nodes.forEach((node) => {
    node.addEventListener("click", () => selectRegion(node.dataset.node));
    node.addEventListener("mouseenter", () => selectRegion(node.dataset.node));
  });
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
  if (document.body.classList.contains("product-detail-page")) return;

  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get("category");
  const quoteParam = params.get("quote");

  if (categoryParam && !quoteParam) {
    const tab = document.querySelector(`.filter-tab[data-category="${categoryParam}"]`);
    if (tab) tab.click();
  }

  if (quoteParam) {
    prefillEnquiry(quoteParam, categoryParam || "");
  }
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

  const relatedGrid = document.getElementById("pd-related-grid");
  if (relatedGrid) {
    relatedGrid.textContent = "";
    const related = products
      .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
      .slice(0, 3);

    related.forEach((rel) => {
      const card = document.createElement("article");
      card.className = "item-card reveal is-visible";

      const mediaLink = document.createElement("a");
      mediaLink.href = `product.html?item=${encodeURIComponent(rel.id)}`;
      mediaLink.className = "item-card__media item-card__link";
      mediaLink.setAttribute("aria-label", `View details for ${rel.name}`);

      const img = document.createElement("img");
      img.src = rel.image;
      img.alt = rel.alt;
      img.loading = "lazy";
      mediaLink.appendChild(img);

      const body = document.createElement("div");
      body.className = "item-card__body";

      const cat = document.createElement("span");
      cat.className = "item-card__cat";
      cat.textContent = rel.category;

      const title = document.createElement("h3");
      title.className = "item-card__title";
      const titleLink = document.createElement("a");
      titleLink.href = `product.html?item=${encodeURIComponent(rel.id)}`;
      titleLink.className = "item-card__title-link";
      titleLink.textContent = rel.name;
      title.appendChild(titleLink);

      const desc = document.createElement("p");
      desc.className = "item-card__desc";
      desc.textContent = rel.shortDesc;

      const meta = document.createElement("div");
      meta.className = "item-card__meta";

      const row1 = document.createElement("div");
      row1.className = "item-card__meta-row";
      const r1Label = document.createElement("span");
      r1Label.textContent = "Origin";
      const r1Val = document.createElement("strong");
      r1Val.textContent = rel.origin;
      row1.append(r1Label, r1Val);

      const row2 = document.createElement("div");
      row2.className = "item-card__meta-row";
      const r2Label = document.createElement("span");
      r2Label.textContent = "Packaging";
      const r2Val = document.createElement("strong");
      r2Val.textContent = rel.packaging;
      row2.append(r2Label, r2Val);

      meta.append(row1, row2);

      const detailBtn = document.createElement("a");
      detailBtn.href = `product.html?item=${encodeURIComponent(rel.id)}`;
      detailBtn.className = "btn btn--forest item-card__btn";
      detailBtn.textContent = "View Product Details";

      body.append(cat, title, desc, meta, detailBtn);
      card.append(mediaLink, body);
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
