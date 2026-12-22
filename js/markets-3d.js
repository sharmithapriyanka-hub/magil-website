/**
 * Magil — Interactive 3D Global Markets Globe (Three.js + GSAP)
 * Rotating 3D Earth with highlighted India, glowing copper 3D shipping routes,
 * animated travel packets, interactive drag orbit, and 3D-projected HTML country labels.
 */
(function () {
  "use strict";

  const DESTINATIONS = [
    { id: "europe", label: "Europe", port: "Rotterdam / Hamburg", lat: 51.9, lon: 4.5 },
    { id: "middle-east", label: "Middle East (UAE)", port: "Jebel Ali / Dubai", lat: 25.0, lon: 55.1 },
    { id: "north-america", label: "USA", port: "New York / East Coast", lat: 40.7, lon: -74.0 },
    { id: "africa", label: "Africa", port: "Mombasa / Durban", lat: -4.0, lon: 39.6 },
    { id: "asia-pacific", label: "Asia-Pacific", port: "Port of Singapore", lat: 1.3, lon: 103.8 },
    { id: "australia", label: "Australia", port: "Sydney / Melbourne", lat: -33.8, lon: 151.2 },
    { id: "south-america", label: "South America", port: "Santos / Brazil", lat: -23.9, lon: -46.3 }
  ];

  function targetRotationForLonLat(lon, lat) {
    // Orient sphere so (lat, lon) faces +Z camera nicely
    const rotY = -Math.PI / 2 - (lon * Math.PI) / 180;
    const rotX = Math.max(-0.55, Math.min(0.55, (lat * Math.PI) / 180 * 0.65));
    return { rotY, rotX };
  }

  function initMarkets3DGlobe() {
    const section = document.getElementById("global-markets");
    const canvas = document.getElementById("markets-globe-canvas");
    const labelsLayer = document.getElementById("markets-globe-labels");
    if (!section || !canvas || !window.THREE || !window.MAGIL_3D) return;

    const M = window.MAGIL_3D;
    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (err) {
      return;
    }

    const isMobile = (window.innerWidth || 1024) < 768;
    M.configureRenderer(renderer, isMobile ? 1.5 : 2);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0.25, 7.35);

    scene.add(new THREE.HemisphereLight(M.PAL.ivory, M.PAL.chocolate, 1.35));
    const key = new THREE.DirectionalLight(0xffe6cf, 2.5);
    key.position.set(6, 7, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight(M.PAL.copperBright, 1.8);
    rim.position.set(-7, -3, -6);
    scene.add(rim);

    const globe = M.createWorldGlobe(2.45, DESTINATIONS);
    scene.add(globe);

    // Focus India initially
    const initialRot = targetRotationForLonLat(64, 18);
    const orbitState = {
      rotY: initialRot.rotY,
      rotX: initialRot.rotX,
      autoSpin: true
    };
    globe.rotation.set(orbitState.rotX, orbitState.rotY, 0);

    // Build 3D-projected HTML pins/labels
    const labelNodes = [];
    if (labelsLayer) {
      labelsLayer.textContent = "";
      const indiaEl = document.createElement("span");
      indiaEl.className = "globe-pin globe-pin--origin";
      indiaEl.textContent = "INDIA";
      labelsLayer.appendChild(indiaEl);
      labelNodes.push({
        el: indiaEl,
        id: "india",
        localPos: M.latLonToVector3(19.5, 78.9, 2.52)
      });

      DESTINATIONS.forEach((d) => {
        const el = document.createElement("span");
        el.className = "globe-pin";
        el.textContent = d.label;
        labelsLayer.appendChild(el);
        labelNodes.push({
          el,
          id: d.id,
          localPos: M.latLonToVector3(d.lat, d.lon, 2.52)
        });
      });
    }

    const buttons = Array.from(section.querySelectorAll(".region-btn[data-region]"));
    const statusRouteEl = document.getElementById("markets-active-route");
    const statusPortEl = document.getElementById("markets-active-port");

    let activeRegion = "all";

    function highlightRoutes(regionKey) {
      activeRegion = regionKey;
      globe.userData.routeMeshes.forEach((rm) => {
        const isFocus = regionKey === "all" || rm.id === regionKey;
        rm.tubeMat.opacity = isFocus ? 0.92 : 0.22;
        rm.tubeMat.color.setHex(regionKey !== "all" && rm.id === regionKey ? M.PAL.ivory : M.PAL.copper);
        rm.packet.visible = isFocus;
      });

      labelNodes.forEach((ln) => {
        ln.el.classList.toggle("is-highlighted", regionKey !== "all" && ln.id === regionKey);
      });
    }

    function selectRegion(regionKey) {
      highlightRoutes(regionKey);

      buttons.forEach((btn) => {
        const isMatch = btn.dataset.region === regionKey;
        btn.classList.toggle("is-active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });

      if (regionKey === "all") {
        const t = targetRotationForLonLat(64, 18);
        orbitState.autoSpin = true;
        if (window.gsap && !reducedMotion) {
          window.gsap.to(orbitState, { rotX: t.rotX, rotY: t.rotY, duration: 1.15, ease: "power3.out" });
        } else {
          orbitState.rotX = t.rotX;
          orbitState.rotY = t.rotY;
        }
        if (statusRouteEl) statusRouteEl.textContent = "India \u2192 Seven Global Trade Regions";
        if (statusPortEl) {
          statusPortEl.textContent = "Europe \u2022 Middle East \u2022 USA \u2022 Africa \u2022 Asia-Pacific \u2022 Australia \u2022 South America";
        }
        return;
      }

      const dest = DESTINATIONS.find((d) => d.id === regionKey);
      if (!dest) return;

      orbitState.autoSpin = false;
      const midLon = (78.9 + dest.lon) * 0.5;
      const midLat = (19.5 + dest.lat) * 0.5;
      const t = targetRotationForLonLat(
        Math.abs(dest.lon - 78.9) > 150 ? dest.lon : midLon,
        midLat
      );

      if (window.gsap && !reducedMotion) {
        window.gsap.to(orbitState, { rotX: t.rotX, rotY: t.rotY, duration: 1.15, ease: "power3.out" });
      } else {
        orbitState.rotX = t.rotX;
        orbitState.rotY = t.rotY;
      }

      if (statusRouteEl) statusRouteEl.textContent = `India \u2192 ${dest.label}`;
      if (statusPortEl) statusPortEl.textContent = `Port Gateway: ${dest.port}`;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => selectRegion(btn.dataset.region));
    });

    // Interactive Pointer Drag Rotation
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      orbitState.autoSpin = false;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      orbitState.rotY += dx * 0.006;
      orbitState.rotX = Math.max(-0.85, Math.min(0.85, orbitState.rotX + dy * 0.005));
    });
    const endDrag = () => { isDragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    let size = 500;
    function resize() {
      const parentW = canvas.parentElement.clientWidth || 500;
      size = Math.max(280, Math.min(parentW, 560));
      renderer.setSize(size, size, false);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      camera.aspect = 1;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    section.classList.add("has-canvas-ready");
    selectRegion("all");

    const projVec = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    let isVisible = false;
    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;

    function updateProjectedLabels() {
      if (!labelsLayer) return;
      globe.updateMatrixWorld();
      camDir.copy(camera.position).normalize();

      labelNodes.forEach(({ el, localPos }) => {
        projVec.copy(localPos).applyMatrix4(globe.matrixWorld);
        const facing = projVec.clone().normalize().dot(camDir);
        if (facing < 0.16) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        projVec.project(camera);
        const x = (projVec.x * 0.5 + 0.5) * size;
        const y = (-projVec.y * 0.5 + 0.5) * size;
        el.style.opacity = String(Math.min(1, (facing - 0.16) * 3.2).toFixed(2));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -120%)`;
      });
    }

    function animate(ts) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
      lastTs = ts;
      elapsed += dt;

      if (!reducedMotion && !isDragging && orbitState.autoSpin) {
        orbitState.rotY += dt * 0.12;
      }

      globe.rotation.y = orbitState.rotY;
      globe.rotation.x = orbitState.rotX;

      globe.userData.routeMeshes.forEach((rm) => {
        const t = (elapsed * 0.25 + rm.phase) % 1;
        rm.packet.position.copy(rm.curve.getPointAt(t));
      });

      renderer.render(scene, camera);
      updateProjectedLabels();

      if (isVisible && !reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible && !reducedMotion && !rafId) {
              lastTs = 0;
              rafId = window.requestAnimationFrame(animate);
            } else if (!isVisible && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
        },
        { rootMargin: "150px 0px", threshold: 0.04 }
      );
      obs.observe(section);
    }

    if (reducedMotion) {
      animate(0);
    }
  }

  document.addEventListener("DOMContentLoaded", initMarkets3DGlobe);
})();
