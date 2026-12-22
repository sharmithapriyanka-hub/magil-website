/**
 * Magil — GSAP ScrollTrigger Pinned 7-Scene 3D Cinematic Brand Journey
 * Scroll down moves forward; scroll up reverses smoothly.
 *
 *  01: FROM INDIAN FARMS       ("ROOTED IN INDIA" / "Where Quality Begins.")
 *  02: PRODUCT PROCESSING      ("QUALITY IN EVERY GRAIN" / "Carefully Selected. Expertly Processed.")
 *  03: PREMIUM PACKAGING       ("PREPARED FOR THE WORLD" / "Premium Packaging. Trusted Quality.")
 *  04: TRANSPORTATION          ("READY FOR THE JOURNEY" / "From Our Warehouse to Global Markets.")
 *  05: INTERNATIONAL SHIPPING  ("ACROSS THE OCEANS" / "Connecting India to the World.")
 *  06: GLOBAL MARKETS          ("ONE WORLD. MANY DESTINATIONS." / "Delivering Indian Excellence Worldwide.")
 *  07: GLOBAL DELIVERY         ("OUR PRODUCTS. YOUR WORLD.")
 */
(function () {
  "use strict";

  const STAGE_WINDOWS = [
    [0.0, 0.145],
    [0.145, 0.285],
    [0.285, 0.43],
    [0.43, 0.575],
    [0.575, 0.72],
    [0.72, 0.865],
    [0.865, 1.01]
  ];

  const GLOBE_ROUTES = [
    { id: "uae", label: "UAE", lat: 25.0, lon: 55.1 },
    { id: "europe", label: "Europe", lat: 51.9, lon: 4.5 },
    { id: "uk", label: "UK", lat: 51.5, lon: -0.1 },
    { id: "usa", label: "USA", lat: 40.7, lon: -74.0 },
    { id: "australia", label: "Australia", lat: -33.8, lon: 151.2 }
  ];

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function seg(p, a, b) {
    return clamp01((p - a) / (b - a));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function initScrollJourney3D() {
    const section = document.getElementById("shipping-journey");
    const pinEl = section ? section.querySelector(".scroll-story__pin") : null;
    const canvas = document.getElementById("journey-3d-canvas");
    const globeLabelsLayer = document.getElementById("journey-globe-labels");
    if (!section || !pinEl || !canvas || !window.THREE || !window.MAGIL_3D) return;

    const M = window.MAGIL_3D;
    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = (window.innerWidth || 1024) < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
    } catch (err) {
      section.classList.add("is-fallback-mode");
      return;
    }

    M.configureRenderer(renderer, isMobile ? 1.5 : 2);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.FogExp2(0xfaf8f4, 0.011);
    scene.add(M.createLightSkyDome(95));

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 180);
    camera.position.set(4.5, 3.2, 8.2);

    // Rich Multi-Point Golden-Hour Lighting
    scene.add(new THREE.HemisphereLight(M.PAL.ivory, M.PAL.chocolate, 1.35));

    const dirLight = new THREE.DirectionalLight(0xffe9d2, 2.75);
    dirLight.position.set(11, 14, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const copperRim = new THREE.DirectionalLight(M.PAL.copperBright, 2.1);
    copperRim.position.set(-10, 6, -8);
    scene.add(copperRim);

    const accentPoint = new THREE.PointLight(0xffcf9e, 2.0, 32);
    accentPoint.position.set(2, 4.5, 6);
    scene.add(accentPoint);

    // --- Instantiate Modular 3D Scenes (1 to 7) ---
    // Scene 1: Indian Agricultural Farms
    const farmStage = M.createIndianFarmScene(isMobile);
    scene.add(farmStage);

    // Scene 2: Processing Plant (Cleaning, Sorting, Grading, Inspection)
    const processingStage = M.createProcessingPlantScene();
    scene.add(processingStage);

    // Scene 3: Packaging Conveyor Line & Export Warehouse
    const packagingStage = M.createPackagingWarehouseScene();
    scene.add(packagingStage);

    // Scene 4: Highway Cargo Truck Entering From Right Toward Port
    const transportStage = new THREE.Group();
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xdcd7d0, roughness: 0.58, metalness: 0.12 });
    const highway = new THREE.Mesh(new THREE.BoxGeometry(42, 0.6, 12), roadMat);
    highway.position.set(0, -0.3, -1);
    highway.receiveShadow = true;
    transportStage.add(highway);

    const roadDashes = new THREE.Group();
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    for (let x = -18; x <= 18; x += 2.8) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.12), dashMat);
      dash.position.set(x, 0.02, -1);
      roadDashes.add(dash);
    }
    transportStage.add(roadDashes);

    // Distant port silhouettes at left (-X) destination
    const farCrane = M.createGantryCrane();
    farCrane.scale.set(0.65, 0.65, 0.65);
    farCrane.position.set(-9.5, 0, -4.5);
    transportStage.add(farCrane);

    // Truck oriented nose-first from right (+X) toward left port (-X)
    const highwayTruck = M.createCargoTruck(M.PAL.copperBright);
    highwayTruck.rotation.y = Math.PI;
    highwayTruck.position.set(11.5, 0, -1.0);
    transportStage.add(highwayTruck);
    scene.add(transportStage);

    // Scene 5: Port Crane Loading -> Open Ocean Cargo Ship Voyage
    const shippingStage = new THREE.Group();
    const oceanGeo = new THREE.PlaneGeometry(86, 56, isMobile ? 32 : 48, isMobile ? 22 : 32);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0xd4dde3,
      roughness: 0.28,
      metalness: 0.52,
      flatShading: true
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.38;
    shippingStage.add(oceanMesh);

    const oceanBaseY = [];
    const oceanPosAttr = oceanGeo.attributes.position;
    for (let i = 0; i < oceanPosAttr.count; i++) {
      oceanBaseY.push(oceanPosAttr.getY(i));
    }

    const loadQuay = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xe4dfd9, roughness: 0.68, metalness: 0.12 })
    );
    loadQuay.position.set(-4.5, -0.1, -4.6);
    shippingStage.add(loadQuay);

    const portCrane = M.createGantryCrane();
    portCrane.position.set(-3.8, 0.3, -3.5);
    shippingStage.add(portCrane);

    const oceanShip = M.createCargoShip();
    oceanShip.position.set(-2.5, -0.22, 1.5);
    shippingStage.add(oceanShip);
    scene.add(shippingStage);

    // Scene 6: Rotating 3D Globe with Progressive Copper Routes + Labels
    const globeStage = M.createWorldGlobe(2.65, GLOBE_ROUTES);
    globeStage.rotation.y = -Math.PI * 0.94;
    globeStage.rotation.x = 0.25;
    scene.add(globeStage);

    // Build 3D-projected country labels for Scene 6
    const globeLabelNodes = [];
    if (globeLabelsLayer) {
      globeLabelsLayer.textContent = "";
      const indiaPin = document.createElement("span");
      indiaPin.className = "globe-pin globe-pin--origin";
      indiaPin.textContent = "INDIA";
      globeLabelsLayer.appendChild(indiaPin);
      globeLabelNodes.push({
        el: indiaPin,
        revealAt: 0.0,
        localPos: M.latLonToVector3(19.5, 78.9, 2.74)
      });

      GLOBE_ROUTES.forEach((rt, idx) => {
        const pin = document.createElement("span");
        pin.className = "globe-pin is-highlighted";
        pin.textContent = rt.label;
        globeLabelsLayer.appendChild(pin);
        globeLabelNodes.push({
          el: pin,
          revealAt: 0.16 + idx * 0.14,
          localPos: M.latLonToVector3(rt.lat, rt.lon, 2.74)
        });
      });
    }

    // Scene 7: Global Delivery International Harbor
    const deliveryStage = M.createDestinationPortScene();
    scene.add(deliveryStage);

    // DOM UI Elements
    const stageEls = Array.from(section.querySelectorAll(".scroll-story__stage"));
    const stepBtns = Array.from(section.querySelectorAll(".scroll-story__step[data-scene]"));
    const progressBar = document.getElementById("scroll-story-progress");
    const countEl = document.getElementById("scroll-story-count");

    let currentProgress = 0;
    let activeStage = -1;
    let isNear = true;
    let animTime = 0;
    let vpW = pinEl.clientWidth || window.innerWidth;
    let vpH = pinEl.clientHeight || window.innerHeight;

    function resize() {
      vpW = pinEl.clientWidth || window.innerWidth;
      vpH = pinEl.clientHeight || window.innerHeight;
      renderer.setSize(vpW, vpH, false);
      camera.aspect = vpW / vpH;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    section.classList.add("has-3d-ready");

    function updateStageUI(p) {
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.max(0.02, p).toFixed(4)})`;
      }

      let found = 0;
      for (let i = 0; i < STAGE_WINDOWS.length; i++) {
        if (p >= STAGE_WINDOWS[i][0] && p < STAGE_WINDOWS[i][1]) {
          found = i;
          break;
        }
      }
      if (p >= 0.99) found = STAGE_WINDOWS.length - 1;

      if (found === activeStage) return;
      activeStage = found;

      if (countEl) countEl.textContent = String(found + 1).padStart(2, "0");

      stageEls.forEach((el, i) => el.classList.toggle("is-active", i === found));
      stepBtns.forEach((btn, i) => {
        const cur = i === found;
        btn.classList.toggle("is-active", cur);
        btn.setAttribute("aria-current", cur ? "step" : "false");
      });
    }

    const projVec = new THREE.Vector3();
    const camDir = new THREE.Vector3();

    function updateGlobeLabels(s6, showLabels) {
      if (!globeLabelsLayer) return;
      globeLabelsLayer.style.display = showLabels ? "block" : "none";
      if (!showLabels) return;

      globeStage.updateMatrixWorld();
      camDir.copy(camera.position).normalize();

      globeLabelNodes.forEach(({ el, revealAt, localPos }) => {
        const revealed = s6 >= revealAt;
        if (!revealed) {
          el.style.opacity = "0";
          return;
        }
        projVec.copy(localPos).applyMatrix4(globeStage.matrixWorld);
        const facing = projVec.clone().normalize().dot(camDir);
        if (facing < 0.14) {
          el.style.opacity = "0";
          return;
        }
        projVec.project(camera);
        const x = (projVec.x * 0.5 + 0.5) * vpW;
        const y = (-projVec.y * 0.5 + 0.5) * vpH;
        el.style.opacity = String(Math.min(1, (facing - 0.14) * 3.0).toFixed(2));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -125%)`;
      });
    }

    function applySceneProgress(p, timeSec) {
      updateStageUI(p);

      const show1 = p < 0.16;
      const show2 = p >= 0.135 && p < 0.30;
      const show3 = p >= 0.275 && p < 0.445;
      const show4 = p >= 0.42 && p < 0.59;
      const show5 = p >= 0.565 && p < 0.735;
      const show6 = p >= 0.71 && p < 0.88;
      const show7 = p >= 0.855;

      farmStage.visible = show1;
      processingStage.visible = show2;
      packagingStage.visible = show3;
      transportStage.visible = show4;
      shippingStage.visible = show5;
      globeStage.visible = show6;
      deliveryStage.visible = show7;

      const xOffset = vpW < 768 ? 0 : -1.2;

      if (show1) {
        const s1 = seg(p, 0.0, 0.145);
        farmStage.userData.update(timeSec, s1);
        camera.position.set(lerp(5.8, -2.5, s1), lerp(3.4, 2.5, s1), lerp(7.8, 6.2, s1));
        camera.lookAt(xOffset, 0.55, 0);
      }

      if (show2) {
        const s2 = seg(p, 0.145, 0.285);
        processingStage.userData.update(timeSec, s2);
        camera.position.set(lerp(-3.5, 4.2, s2), lerp(3.2, 2.6, s2), lerp(7.6, 6.8, s2));
        camera.lookAt(lerp(-0.8, 1.8, s2) + xOffset * 0.5, 1.2, 0);
      }

      if (show3) {
        const s3 = seg(p, 0.285, 0.43);
        packagingStage.userData.update(timeSec, s3);
        camera.position.set(lerp(-4.2, 3.8, s3), lerp(2.8, 3.4, s3), lerp(6.8, 8.2, s3));
        camera.lookAt(lerp(-1.2, 1.0, s3) + xOffset * 0.5, 1.35, -0.4);
      }

      if (show4) {
        const s4 = seg(p, 0.43, 0.575);
        // Truck enters smoothly from the right (+11.5) toward port dock (-3.5)
        highwayTruck.position.x = lerp(11.5, -3.8, s4);
        const wheelSpin = s4 * Math.PI * 14;
        highwayTruck.userData.wheels.forEach((w) => {
          w.rotation.z = -wheelSpin;
        });
        camera.position.set(lerp(5.5, -4.5, s4), lerp(2.7, 3.2, s4), lerp(8.2, 9.4, s4));
        camera.lookAt(highwayTruck.position.x * 0.75 + xOffset * 0.6, 1.25, -1.0);
      }

      if (show5) {
        const s5 = seg(p, 0.575, 0.72);
        // Animate rolling 3D ocean surface waves
        for (let i = 0; i < oceanPosAttr.count; i++) {
          const vx = oceanPosAttr.getX(i);
          const vz = oceanPosAttr.getZ(i);
          oceanPosAttr.setY(
            i,
            oceanBaseY[i] +
              Math.sin(vx * 0.25 + timeSec * 1.4 + s5 * 4) * 0.22 +
              Math.cos(vz * 0.32 + timeSec * 1.15) * 0.14
          );
        }
        oceanPosAttr.needsUpdate = true;

        // First half: crane loads container over ship; second half: ship sails across ocean
        const loadPhase = seg(s5, 0.0, 0.42);
        const sailPhase = seg(s5, 0.35, 1.0);

        portCrane.userData.trolley.position.set(0, lerp(7.3, 5.4, seg(loadPhase, 0.4, 1.0)), lerp(0, 4.9, seg(loadPhase, 0, 0.65)));
        portCrane.position.x = lerp(-3.8, -14, sailPhase);
        loadQuay.position.x = lerp(-4.5, -14.7, sailPhase);

        oceanShip.position.x = lerp(-2.5, 8.2, sailPhase);
        oceanShip.position.y = -0.18 + Math.sin(timeSec * 1.8 + sailPhase * 6) * 0.1;
        oceanShip.rotation.z = Math.sin(timeSec * 1.4 + sailPhase * 4) * 0.032;
        oceanShip.rotation.x = Math.cos(timeSec * 1.1) * 0.022;

        camera.position.set(lerp(2.5, 9.2, s5), lerp(5.4, 3.8, sailPhase), lerp(11.5, 12.8, s5));
        camera.lookAt(oceanShip.position.x * 0.72 + xOffset * 0.5, 1.45, 0.5);
      }

      if (show6) {
        const s6 = seg(p, 0.72, 0.865);
        const scale = lerp(0.68, 1.0, seg(p, 0.71, 0.77));
        globeStage.scale.set(scale, scale, scale);
        globeStage.position.set(vpW < 768 ? 0 : 1.35, 0, 0);

        // Rotate globe from India toward Europe/Atlantic/Asia-Pacific as copper routes draw
        globeStage.rotation.y = -Math.PI * 0.94 + s6 * 1.15 + (reducedMotion ? 0 : timeSec * 0.06);
        globeStage.rotation.x = lerp(0.32, 0.22, s6);

        // Progressively draw each copper route sequentially & animate travel packets
        globeStage.userData.routeMeshes.forEach((rm, idx) => {
          const drawFrac = seg(s6, 0.06 + idx * 0.12, 0.34 + idx * 0.12);
          M.setRouteDrawFraction(rm, drawFrac);
          const packetT = (timeSec * 0.28 + rm.phase) % 1;
          rm.packet.position.copy(rm.curve.getPointAt(packetT));
        });

        camera.position.set(0, 0.35, lerp(8.4, 6.8, s6));
        camera.lookAt(vpW < 768 ? 0 : 0.65, 0, 0);
        updateGlobeLabels(s6, true);
      } else {
        updateGlobeLabels(0, false);
      }

      if (show7) {
        const s7 = seg(p, 0.865, 1.0);
        deliveryStage.userData.ship.position.y = -0.58 + Math.sin(timeSec * 1.2) * 0.04;
        camera.position.set(lerp(-3.0, 5.2, s7), lerp(4.2, 2.8, s7), lerp(9.5, 6.4, s7));
        camera.lookAt(lerp(1.5, 4.2, s7) + xOffset * 0.5, 1.05, 1.2);
      }
    }

    // Bind GSAP ScrollTrigger pinned choreography
    let stInstance = null;
    if (!reducedMotion && window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      const scrubState = { progress: 0 };
      stInstance = window.ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${Math.round((window.innerHeight || 800) * 5.2)}`,
        pin: pinEl,
        scrub: 0.75,
        anticipatePin: 1,
        onUpdate: (self) => {
          scrubState.progress = self.progress;
          currentProgress = self.progress;
        }
      });
    }

    // Clickable step pills jump cleanly to any scene
    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.scene);
        if (!Number.isInteger(idx) || !STAGE_WINDOWS[idx]) return;

        const targetP = idx === 0 ? 0.04 : idx === 6 ? 0.94 : (STAGE_WINDOWS[idx][0] + STAGE_WINDOWS[idx][1]) * 0.5;
        if (reducedMotion || !stInstance) {
          currentProgress = targetP;
          applySceneProgress(currentProgress, animTime);
          renderer.render(scene, camera);
          return;
        }

        const targetY = stInstance.start + (stInstance.end - stInstance.start) * targetP;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      });
    });

    // Active render loop paused automatically when scrolled far away
    let rafId = 0;
    let lastTs = 0;
    function renderLoop(ts) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
      lastTs = ts;
      animTime += dt;

      applySceneProgress(currentProgress, animTime);
      renderer.render(scene, camera);

      if (isNear && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    }

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isNear = entry.isIntersecting;
            if (isNear && !reducedMotion && !rafId) {
              lastTs = 0;
              rafId = window.requestAnimationFrame(renderLoop);
            } else if (!isNear && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
        },
        { rootMargin: "280px 0px", threshold: 0 }
      );
      obs.observe(section);
    }

    if (reducedMotion) {
      applySceneProgress(0.04, 0);
      renderer.render(scene, camera);
    } else {
      rafId = window.requestAnimationFrame(renderLoop);
    }
  }

  document.addEventListener("DOMContentLoaded", initScrollJourney3D);
})();
