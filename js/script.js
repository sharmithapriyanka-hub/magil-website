/**
 * Magil — Interactive UI Behaviour
 * Authentic Indian Food. Global Reach.
 * Handles navigation, scroll-spy, product filtering, oil showcase switcher,
 * scroll-reveal animations, and global export enquiry form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderAndScroll();
  initMobileMenu();
  initScrollSpy();
  initScrollReveal();
  initProductFilter();
  initOilsShowcase();
  initEnquiryForm();
  initYear();
});

function initYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initHeaderAndScroll() {
  const header = document.getElementById("site-header");
  const backToTop = document.getElementById("back-to-top");

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("scrolled", y > 24);
    }
    if (backToTop) {
      backToTop.classList.toggle("back-to-top--visible", y > 480);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function initMobileMenu() {
  const toggleBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(event.target) &&
      !toggleBtn.contains(event.target)
    ) {
      closeMenu();
    }
  });
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll(".header-nav .nav-link[data-section]"));
  if (!navLinks.length) return;

  const sectionIds = navLinks.map((link) => link.getAttribute("data-section"));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActive = (activeId) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-section") === activeId);
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0.01,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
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
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initProductFilter() {
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill[data-category]"));
  const productCards = Array.from(document.querySelectorAll(".product-card[data-category]"));
  const countEl = document.getElementById("products-count");
  const footerFilterLinks = Array.from(document.querySelectorAll("[data-footer-filter]"));
  const quoteButtons = Array.from(document.querySelectorAll("[data-quote-product]"));

  if (!filterButtons.length || !productCards.length) return;

  const categoryLabels = {
    all: "all 5 categories",
    "rice-cereals": "Rice & Cereals",
    "pulses-lentils": "Pulses & Lentils",
    "spices-seasonings": "Spices & Seasonings",
    "traditional-oils": "Traditional Oils",
    "nuts-specialty": "Nuts & Specialty Products",
  };

  const applyFilter = (category) => {
    let visibleCount = 0;

    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.category === category;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    productCards.forEach((card) => {
      const matches = category === "all" || card.dataset.category === category;
      card.classList.toggle("is-hidden", !matches);
      if (matches) {
        visibleCount += 1;
        card.classList.add("is-visible");
      }
    });

    if (countEl) {
      const label = categoryLabels[category] || "selected category";
      countEl.textContent =
        category === "all"
          ? `Showing ${visibleCount} Indian food export lines across ${label}`
          : `Showing ${visibleCount} export ${visibleCount === 1 ? "line" : "lines"} in ${label}`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.category);
    });
  });

  footerFilterLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const cat = link.getAttribute("data-footer-filter");
      if (cat) applyFilter(cat);
    });
  });

  quoteButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const productName = btn.getAttribute("data-quote-product");
      const card = btn.closest(".product-card[data-category]");
      const catSlug = card ? card.getAttribute("data-category") : "";
      prefillEnquiryProduct(productName, catSlug);
    });
  });
}

function initOilsShowcase() {
  const oils = [
    {
      name: "Cold-Pressed Groundnut Oil",
      badge: "Tamil Nadu, India",
      title: "Cold-Pressed Groundnut Oil",
      desc: "Carefully pressed from selected Indian groundnuts without chemical solvents, preserving natural nutty flavour and freshness for domestic wholesale and international export buyers.",
      img: "assets/images/oil-groundnut.jpg",
      alt: "Cold-Pressed Groundnut Oil in glass bottle and brass bowl",
      enquiryLabel: "Cold-Pressed Groundnut Oil",
    },
    {
      name: "Cold-Pressed Sesame Oil",
      badge: "Tamil Nadu, India",
      title: "Cold-Pressed Sesame Oil",
      desc: "Pressed from select Indian sesame seeds to deliver authentic gingelly aroma, natural antioxidants, and rich amber clarity across retail and bulk foodservice packs.",
      img: "assets/images/oil-sesame.jpg",
      alt: "Cold-Pressed Sesame Oil beside sesame seed bowls",
      enquiryLabel: "Cold-Pressed Sesame Oil",
    },
    {
      name: "Coconut Oil",
      badge: "Tamil Nadu, India",
      title: "Coconut Oil",
      desc: "Processed from sun-dried Tamil Nadu copra with strict attention to purity and freshness—sealed in food-grade jars, tins, and bulk drums for global markets.",
      img: "assets/images/oil-coconut.jpg",
      alt: "Pure Indian Coconut Oil in glass jar with fresh coconuts",
      enquiryLabel: "Coconut Oil",
    },
  ];

  const mainImg = document.getElementById("oil-main-img");
  const watermark = document.getElementById("oil-watermark");
  const railName = document.getElementById("oil-rail-name");
  const railCounter = document.getElementById("oil-rail-counter");
  const progressBar = document.getElementById("oil-progress-bar");
  const originBadge = document.getElementById("oil-origin-badge");
  const detailTitle = document.getElementById("oil-detail-title");
  const detailDesc = document.getElementById("oil-detail-desc");
  const quoteBtn = document.getElementById("oil-quote-btn");
  const prevBtn = document.getElementById("oil-prev");
  const nextBtn = document.getElementById("oil-next");
  const tabs = Array.from(document.querySelectorAll(".oils-tab[data-oil-index]"));

  if (!mainImg || !tabs.length) return;

  let currentIndex = 0;

  const renderOil = (index) => {
    currentIndex = (index + oils.length) % oils.length;
    const item = oils[currentIndex];
    const numStr = String(currentIndex + 1).padStart(2, "0");

    mainImg.src = item.img;
    mainImg.alt = item.alt;
    if (watermark) watermark.textContent = numStr;
    if (railName) railName.textContent = item.name;
    if (railCounter) railCounter.textContent = `${numStr} / 0${oils.length}`;
    if (progressBar) progressBar.style.width = `${((currentIndex + 1) / oils.length) * 100}%`;
    if (originBadge) originBadge.textContent = item.badge;
    if (detailTitle) detailTitle.textContent = item.title;
    if (detailDesc) detailDesc.textContent = item.desc;

    tabs.forEach((tab, idx) => {
      const active = idx === currentIndex;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.getAttribute("data-oil-index"));
      if (!Number.isNaN(idx)) renderOil(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => renderOil(currentIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => renderOil(currentIndex + 1));
  }

  if (quoteBtn) {
    quoteBtn.addEventListener("click", (event) => {
      event.preventDefault();
      prefillEnquiryProduct(oils[currentIndex].enquiryLabel, "traditional-oils");
    });
  }
}

function prefillEnquiryProduct(productName, categorySlug) {
  const input = document.getElementById("productsInterested");
  const categorySelect = document.getElementById("productCategory");
  const contactSection = document.getElementById("contact");

  const slugToOption = {
    "rice-cereals": "Rice & Cereals",
    "pulses-lentils": "Pulses & Lentils",
    "spices-seasonings": "Spices & Seasonings",
    "traditional-oils": "Traditional Oils",
    "nuts-specialty": "Nuts & Specialty Products",
  };

  if (categorySelect && categorySlug && slugToOption[categorySlug]) {
    categorySelect.value = slugToOption[categorySlug];
    categorySelect.classList.remove("is-invalid");
  }

  if (input && productName) {
    const existing = input.value.trim();
    if (!existing) {
      input.value = productName;
    } else if (!existing.toLowerCase().includes(productName.toLowerCase())) {
      input.value = `${existing}, ${productName}`;
    }
    input.classList.remove("is-invalid");
  }
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: "smooth" });
    if (input) {
      setTimeout(() => input.focus(), 550);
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
      const value = field.value.trim();
      const isEmail = field.type === "email";
      const emailOk = !isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (!value || !emailOk) {
        field.classList.add("is-invalid");
        if (!firstInvalid) firstInvalid = field;
      } else {
        field.classList.remove("is-invalid");
      }
    });

    statusEl.hidden = false;
    statusEl.className = "contact-status";

    if (firstInvalid) {
      statusEl.classList.add("contact-status--error");
      statusEl.textContent = "Please complete all required fields with a valid email address before submitting.";
      firstInvalid.focus();
      return;
    }

    const fullName = form.fullName.value.trim();
    const company = form.companyName.value.trim();
    const country = form.country.value.trim();
    const category = form.productCategory.value;
    const products = form.productsInterested.value.trim();
    const quantity = form.quantity.value;
    const packaging = form.packaging.value;

    statusEl.classList.add("contact-status--success");
    statusEl.textContent =
      `Thank you, ${fullName} (${company}). Your global export enquiry for ${products} ` +
      `[${category} • ${quantity} • ${packaging}] to ${country} has been recorded—our India export desk will respond shortly.`;

    form.reset();
  });
}
