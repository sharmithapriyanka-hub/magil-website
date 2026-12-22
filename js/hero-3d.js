/**
 * Magil — Bright Cinematic 3D Hero Showcase (Three.js + GSAP)
 * Realistic 3D cargo truck carrying an international Magil shipping container entering
 * smoothly along a coastal port highway with harbor waves, crane silhouettes & warm sunset dome.
 * Zero video files. Pauses automatically when scrolled out of view.
 */
(function () {
  "use strict";

  function initHero3D() {
    const hero = document.getElementById("home");
    const canvas = document.getElementById("hero-3d-canvas");
    if (!hero || !canvas || !window.THREE || !window.MAGIL_3D) return;

    const M = window.MAGIL_3D;
    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
    } catch (err) {
      return;
    }

    const isMobile = (window.innerWidth || 1024) < 768;
    M.configureRenderer(renderer, isMobile ? 1.5 : 2);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.FogExp2(0xfaf8f4, 0.011);

    // Crisp White studio sky backdrop
    scene.add(M.createLightSkyDome(90));

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 160);
    camera.position.set(4.5, 3.05, 10.8);

    // Multi-point warm studio & golden-hour maritime lighting
    const hemi = new THREE.HemisphereLight(M.PAL.ivory, M.PAL.chocolate, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe9d2, 2.9);
    keyLight.position.set(9, 13, 11);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(M.PAL.copperBright, 2.4);
    rimLight.position.set(-12, 6, -8);
    scene.add(rimLight);

    const fillPoint = new THREE.PointLight(0xffcf9e, 2.2, 26);
    fillPoint.position.set(2.5, 3.8, 5.5);
    scene.add(fillPoint);

    // Clean architectural roadway deck on white canvas
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xdcd7d0,
      roughness: 0.55,
      metalness: 0.14
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(90, 0.4, 11), roadMat);
    road.position.set(0, -0.2, 0);
    road.receiveShadow = true;
    scene.add(road);

    // Road curb trim in copper
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(90, 0.14, 0.25),
      new THREE.MeshStandardMaterial({ color: M.PAL.copper, roughness: 0.45, metalness: 0.3 })
    );
    curb.position.set(0, 0.05, -4.4);
    scene.add(curb);

    // Moving dashed road lane dividers in Crisp White
    const dashGroup = new THREE.Group();
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    for (let x = -34; x <= 34; x += 3.2) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.02, 0.12), dashMat);
      dash.position.set(x, 0.015, 0.35);
      dashGroup.add(dash);
    }
    scene.add(dashGroup);

    // Subtle harbor lamp poles moving past behind road for realistic speed sensation
    const lampGroup = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x7c746e, metalness: 0.6, roughness: 0.35 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: M.PAL.copperBright });
    for (let x = -36; x <= 36; x += 12) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.5, 8), poleMat);
      pole.position.set(x, 2.75, -4.2);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.3), poleMat);
      arm.position.set(x, 5.45, -3.65);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.45), bulbMat);
      bulb.position.set(x, 5.38, -3.1);
      lampGroup.add(pole, arm, bulb);
    }
    scene.add(lampGroup);

    // Animated bright pearl harbor ocean horizon behind roadway
    const oceanGeo = new THREE.PlaneGeometry(110, 44, 48, 20);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0xd9e1e6,
      roughness: 0.3,
      metalness: 0.48,
      flatShading: true
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.set(0, -0.45, -24);
    scene.add(ocean);

    // Distant port gantry cranes + berthed cargo ship silhouette
    const craneBg = M.createGantryCrane();
    craneBg.scale.set(0.85, 0.85, 0.85);
    craneBg.position.set(-8, -0.4, -14);
    scene.add(craneBg);

    const craneBg2 = M.createGantryCrane();
    craneBg2.scale.set(0.8, 0.8, 0.8);
    craneBg2.position.set(10, -0.4, -16);
    scene.add(craneBg2);

    // Primary Detailed 3D Freight Truck hauling MAGIL Container
    const truck = M.createCargoTruck(M.PAL.copperBright);
    truck.position.set(reducedMotion ? 1.8 : -14.0, 0, 0.4);
    truck.rotation.y = -0.18;
    scene.add(truck);

    // Warm forward headlight spotlight beam onto asphalt
    const spot = new THREE.SpotLight(0xffe9d2, 3.6, 18, Math.PI / 5, 0.55, 1.2);
    spot.position.set(4.5, 1.15, 0);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(12, 0, 0);
    truck.add(spot);
    truck.add(spotTarget);
    spot.target = spotTarget;

    // GSAP smooth truck entrance onto the homepage
    const entryState = { cruiseX: truck.position.x };
    if (!reducedMotion && window.gsap) {
      window.gsap.to(entryState, {
        cruiseX: 1.95,
        duration: 2.35,
        ease: "power3.out",
        delay: 0.2
      });
    }

    let pointerX = 0;
    let pointerY = 0;
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    function resize() {
      const w = hero.clientWidth || window.innerWidth;
      const h = hero.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const small = w < 768;
      camera.position.set(small ? 1.6 : 2.6, small ? 3.9 : 2.85, small ? 14.5 : 10.6);
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    hero.classList.add("has-3d-ready");

    let isVisible = true;
    let rafId = 0;
    let lastTime = 0;
    const baseOceanY = [];
    const posAttr = oceanGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      baseOceanY.push(posAttr.getY(i));
    }

    function animate(ts) {
      const timeSec = ts * 0.001;
      const dt = lastTime ? Math.min(0.05, (ts - lastTime) * 0.001) : 0.016;
      lastTime = ts;

      if (!reducedMotion) {
        truck.position.x = entryState.cruiseX + Math.sin(timeSec * 0.5) * 0.35;
        dashGroup.position.x = -((timeSec * 5.6) % 3.2);
        lampGroup.position.x = -((timeSec * 5.6) % 12);

        truck.userData.wheels.forEach((w) => {
          w.rotation.z -= dt * 7.2;
        });
        truck.position.y = Math.sin(timeSec * 8.5) * 0.01;

        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const vz = posAttr.getZ(i);
          posAttr.setY(
            i,
            baseOceanY[i] +
              Math.sin(vx * 0.25 + timeSec * 1.4) * 0.14 +
              Math.cos(vz * 0.35 + timeSec * 1.1) * 0.09
          );
        }
        posAttr.needsUpdate = true;

        const small = (hero.clientWidth || window.innerWidth) < 768;
        const targetCamX = (small ? 1.6 : 2.6) + pointerX * 0.55;
        const targetCamY = (small ? 3.9 : 2.85) - pointerY * 0.3;
        camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 3);
        camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 3);
      }

      const small = (hero.clientWidth || window.innerWidth) < 768;
      // Offset lookAt slightly left on desktop so the truck stands cleanly on the right side
      camera.lookAt(small ? 0.8 : -0.95, 1.35, 0);
      renderer.render(scene, camera);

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
              lastTime = 0;
              rafId = window.requestAnimationFrame(animate);
            } else if (!isVisible && rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
        },
        { threshold: 0.02 }
      );
      obs.observe(hero);
    }

    if (reducedMotion) {
      animate(0);
    } else {
      rafId = window.requestAnimationFrame(animate);
    }
  }

  document.addEventListener("DOMContentLoaded", initHero3D);
})();
