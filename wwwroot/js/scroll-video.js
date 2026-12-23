/**
 * Magil — Scroll-Controlled Shipping Journey Video Controller
 * Synchronizes MP4 video playback frame-by-frame with scroll progress inside a
 * pinned section (downward scroll advances scenes; upward scroll reverses),
 * transitions 6 scene stage overlays, never autoplays independently,
 * and falls back gracefully on reduced-motion or unsupported video environments.
 */
(function () {
  "use strict";

  const SCENES = [
    { index: 0, start: 0.0, end: 0.171, img: "assets/images/about-facility.jpg" },
    { index: 1, start: 0.171, end: 0.332, img: "assets/images/process-bg.jpg" },
    { index: 2, start: 0.332, end: 0.492, img: "assets/images/markets-bg.jpg" },
    { index: 3, start: 0.492, end: 0.653, img: "assets/images/about-farms.jpg" },
    { index: 4, start: 0.653, end: 0.828, img: "assets/images/hero-export.jpg" },
    { index: 5, start: 0.828, end: 1.001, img: "assets/images/contact-bg.jpg" }
  ];

  function initScrollShippingVideo() {
    const section = document.getElementById("shipping-journey");
    const video = document.getElementById("scroll-story-video");
    const fallbackImg = document.getElementById("scroll-story-fallback");
    const progressBar = document.getElementById("scroll-story-progress");
    const sceneIndexEl = document.getElementById("scroll-story-count");
    if (!section || !video) return;

    const stageEls = Array.from(section.querySelectorAll(".scroll-story__stage"));
    const stepBtns = Array.from(section.querySelectorAll(".scroll-story__step[data-scene]"));

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let videoReady = false;
    let videoFailed = false;
    let targetProgress = 0;
    let currentProgress = 0;
    let activeSceneIndex = -1;
    let rafId = 0;
    let isSectionNearViewport = false;

    // Never allow independent autoplay
    video.autoplay = false;
    video.muted = true;
    video.pause();
    video.addEventListener("play", () => {
      video.pause();
    });

    function enableFallbackMode() {
      videoFailed = true;
      section.classList.add("is-fallback-mode");
    }

    if (reducedMotion) {
      enableFallbackMode();
    }

    video.addEventListener("error", enableFallbackMode);

    video.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        videoReady = true;
        section.classList.add("has-video-ready");
        video.pause();
        syncVideoTime(currentProgress);
      }
    });

    video.addEventListener("loadeddata", () => {
      videoReady = true;
      section.classList.add("has-video-ready");
      video.pause();
      syncVideoTime(currentProgress);
    });

    // If metadata was already cached before listener attached
    if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
      videoReady = true;
      section.classList.add("has-video-ready");
      video.pause();
    }

    function getSceneForProgress(p) {
      for (let i = 0; i < SCENES.length; i++) {
        if (p >= SCENES[i].start && p < SCENES[i].end) {
          return i;
        }
      }
      return p >= 0.99 ? SCENES.length - 1 : 0;
    }

    function updateSceneUI(idx, progress) {
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
      }

      if (idx === activeSceneIndex) return;
      activeSceneIndex = idx;

      if (sceneIndexEl) {
        sceneIndexEl.textContent = String(idx + 1).padStart(2, "0");
      }

      stageEls.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
      });

      stepBtns.forEach((btn, i) => {
        const isCurrent = i === idx;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-current", isCurrent ? "step" : "false");
      });

      if (fallbackImg && (videoFailed || !videoReady)) {
        const nextSrc = SCENES[idx].img;
        if (fallbackImg.getAttribute("src") !== nextSrc) {
          fallbackImg.setAttribute("src", nextSrc);
        }
      }
    }

    function syncVideoTime(progress) {
      if (!videoReady || videoFailed || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }
      const clamped = Math.max(0.002, Math.min(0.996, progress));
      const targetTime = clamped * video.duration;
      if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.025) {
        try {
          video.currentTime = targetTime;
        } catch (err) {
          enableFallbackMode();
        }
      }
    }

    function computeScrollProgress() {
      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight || document.documentElement.clientHeight;
      const scrollable = rect.height - viewH;
      if (scrollable <= 0) return 0;
      const scrolled = -rect.top;
      return Math.max(0, Math.min(1, scrolled / scrollable));
    }

    function tick() {
      rafId = 0;
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) > 0.0006) {
        currentProgress += diff * 0.16;
      } else {
        currentProgress = targetProgress;
      }

      syncVideoTime(currentProgress);
      updateSceneUI(getSceneForProgress(currentProgress), currentProgress);

      if (isSectionNearViewport && (Math.abs(targetProgress - currentProgress) > 0.0006 || video.seeking)) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function requestTick() {
      targetProgress = computeScrollProgress();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Allow users to click Scene 01..06 step buttons to jump smoothly to that stage
    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.scene);
        if (!Number.isInteger(idx) || !SCENES[idx]) return;

        if (reducedMotion) {
          targetProgress = (SCENES[idx].start + SCENES[idx].end) * 0.5;
          currentProgress = targetProgress;
          updateSceneUI(idx, currentProgress);
          return;
        }

        const sectionTop = section.getBoundingClientRect().top + (window.scrollY || window.pageYOffset);
        const viewH = window.innerHeight || document.documentElement.clientHeight;
        const scrollable = Math.max(1, section.offsetHeight - viewH);
        const midProgress =
          idx === 0 ? 0.02 : idx === SCENES.length - 1 ? 0.96 : (SCENES[idx].start + SCENES[idx].end) * 0.5;
        const destY = sectionTop + scrollable * midProgress;

        window.scrollTo({ top: destY, behavior: "smooth" });
      });
    });

    // Observe proximity to pause decoding/rAF completely outside the section
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isSectionNearViewport = entry.isIntersecting;
            if (isSectionNearViewport) {
              requestTick();
            } else if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
        },
        { rootMargin: "240px 0px", threshold: 0 }
      );
      obs.observe(section);
    } else {
      isSectionNearViewport = true;
    }

    window.addEventListener("scroll", () => {
      if (isSectionNearViewport && !reducedMotion) {
        requestTick();
      }
    }, { passive: true });

    window.addEventListener("resize", () => {
      if (isSectionNearViewport && !reducedMotion) {
        requestTick();
      }
    }, { passive: true });

    // Initialize Scene 01 cleanly without autoplay
    targetProgress = computeScrollProgress();
    currentProgress = targetProgress;
    updateSceneUI(getSceneForProgress(currentProgress), currentProgress);
  }

  document.addEventListener("DOMContentLoaded", initScrollShippingVideo);
})();
