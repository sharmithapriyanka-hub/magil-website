/**
 * Magil — India to the World 3D Global Shipping Journey
 * Renders an interactive 3D orthographic projection globe on <canvas>
 * with glowing copper sea & air routes, a traveling container cargo ship,
 * air freight vessel, destination corridor selection, lazy IntersectionObserver
 * scheduling, pointer-drag rotation, and reduced-motion support.
 */
(function () {
  "use strict";

  const PALETTE = {
    oceanCore: "#3A241B",
    oceanMid: "#241610",
    oceanEdge: "#140B07",
    atmoGlow: "rgba(196, 91, 61, 0.34)",
    roseGlow: "rgba(217, 154, 136, 0.22)",
    graticule: "rgba(245, 238, 230, 0.08)",
    landFill: "#4B3025",
    landStroke: "rgba(217, 154, 136, 0.28)",
    indiaFill: "#C45B3D",
    indiaStroke: "#F5EEE6",
    copper: "#C45B3D",
    dustyRose: "#D99A88",
    ivory: "#F5EEE6"
  };

  // Simplified continental outlines [longitude, latitude]
  const CONTINENTS = [
    // North America
    [
      [-168, 66], [-145, 70], [-125, 71], [-95, 72], [-80, 62], [-62, 54],
      [-55, 47], [-67, 45], [-75, 36], [-81, 26], [-88, 30], [-97, 26],
      [-96, 19], [-87, 21], [-84, 11], [-79, 8], [-85, 11], [-93, 15],
      [-105, 20], [-112, 29], [-118, 33], [-124, 42], [-125, 49], [-136, 57],
      [-152, 60], [-164, 55], [-168, 66]
    ],
    // Greenland
    [[-52, 60], [-42, 60], [-22, 70], [-20, 81], [-48, 82], [-66, 76], [-54, 68], [-52, 60]],
    // South America
    [
      [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
      [-41, -22], [-48, -28], [-54, -34], [-63, -41], [-68, -52], [-73, -54],
      [-75, -45], [-72, -33], [-71, -18], [-81, -5], [-79, 2], [-78, 9]
    ],
    // Europe
    [
      [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [9, 58],
      [5, 61], [15, 69], [28, 71], [42, 67], [58, 69], [60, 56], [48, 46],
      [38, 45], [29, 41], [24, 38], [18, 40], [15, 38], [12, 44], [6, 43],
      [0, 39], [-5, 36], [-9, 37]
    ],
    // UK & Ireland
    [[-6, 50], [1.5, 51], [0, 54], [-3, 58], [-6, 57], [-10, 53], [-6, 50]],
    // Africa
    [
      [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [32, 31],
      [43, 12], [51, 12], [47, 4], [40, -5], [40, -15], [35, -24], [28, -33],
      [18, -34], [14, -22], [12, -12], [9, 4], [2, 6], [-8, 4], [-15, 11], [-17, 15]
    ],
    // Madagascar
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17], [44, -25]],
    // Eurasia (East of Urals + Middle East + Asia excl. India focus)
    [
      [34, 32], [36, 36], [28, 41], [40, 42], [48, 40], [50, 46], [60, 56],
      [60, 69], [85, 73], [115, 74], [145, 72], [175, 67], [164, 59],
      [156, 51], [142, 54], [136, 44], [129, 35], [126, 38], [122, 40],
      [118, 38], [122, 31], [118, 24], [109, 20], [109, 12], [104, 2],
      [100, 7], [98, 16], [92, 21], [89, 22], [86, 20], [72, 23],
      [68, 25], [60, 25], [56, 26], [51, 29], [48, 30], [56, 22],
      [58, 20], [52, 16], [44, 13], [40, 21], [34, 28], [34, 32]
    ],
    // Japan
    [[130, 31], [136, 34], [141, 38], [145, 44], [140, 45], [136, 37], [130, 34], [130, 31]],
    // SE Asia Archipelago
    [[96, 5], [104, 0], [106, -6], [114, -8], [118, -8], [116, 4], [109, 2], [99, 2], [96, 5]],
    [[120, -4], [126, -2], [126, 2], [121, 1], [120, -4]],
    [[120, 13], [123, 18], [126, 8], [122, 7], [120, 13]],
    // Australia & NZ
    [
      [114, -22], [122, -17], [131, -12], [136, -12], [136, -15], [142, -11],
      [146, -18], [153, -26], [151, -34], [147, -38], [139, -36], [132, -32],
      [123, -34], [115, -34], [113, -26], [114, -22]
    ],
    [[166, -46], [172, -41], [178, -37], [175, -35], [170, -43], [166, -46]]
  ];

  // Dedicated India Polygon [lon, lat] highlighted in Terracotta Copper
  const INDIA_POLY = [
    [68.2, 23.8], [71.0, 24.8], [70.2, 28.0], [74.5, 32.5], [77.5, 35.4],
    [79.6, 32.4], [81.0, 30.0], [84.5, 27.5], [88.5, 27.8], [92.5, 27.9],
    [96.2, 28.2], [94.8, 25.0], [92.8, 23.0], [89.0, 21.8], [86.8, 20.4],
    [83.4, 17.7], [80.3, 13.0], [79.8, 10.2], [77.5, 8.1], [76.2, 9.9],
    [74.2, 14.5], [72.8, 19.1], [72.2, 21.5], [69.1, 22.3], [68.2, 23.8]
  ];

  const ORIGIN_PORT = { name: "India", lon: 79.8, lat: 13.1 };

  const DESTINATIONS = {
    europe: {
      id: "europe",
      label: "Europe",
      port: "Rotterdam / Hamburg",
      lon: 4.5,
      lat: 51.9,
      camLon: 44,
      camLat: 30,
      waypoints: [
        [79.8, 13.1], [75.5, 7.2], [58.0, 12.8], [44.2, 12.6],
        [33.0, 29.8], [15.5, 36.2], [-6.2, 36.0], [-9.6, 43.2], [4.5, 51.9]
      ]
    },
    "middle-east": {
      id: "middle-east",
      label: "Middle East",
      port: "Jebel Ali / Dubai, UAE",
      lon: 55.1,
      lat: 25.0,
      camLon: 66,
      camLat: 20,
      waypoints: [
        [79.8, 13.1], [75.8, 7.5], [68.0, 15.5], [59.5, 22.8], [55.1, 25.0]
      ]
    },
    "north-america": {
      id: "north-america",
      label: "North America",
      port: "New York / Savannah, USA",
      lon: -74.0,
      lat: 40.7,
      camLon: 2,
      camLat: 26,
      waypoints: [
        [79.8, 13.1], [75.5, 7.2], [58.0, 12.8], [44.2, 12.6],
        [33.0, 29.8], [15.5, 36.2], [-7.5, 35.8], [-38.0, 38.0], [-74.0, 40.7]
      ]
    },
    africa: {
      id: "africa",
      label: "Africa",
      port: "Mombasa / Durban",
      lon: 39.6,
      lat: -4.0,
      camLon: 54,
      camLat: 4,
      waypoints: [
        [79.8, 13.1], [74.0, 6.5], [60.0, 2.0], [47.0, -1.5], [39.6, -4.0]
      ]
    },
    "asia-pacific": {
      id: "asia-pacific",
      label: "Asia-Pacific",
      port: "Port of Singapore",
      lon: 103.8,
      lat: 1.3,
      camLon: 88,
      camLat: 12,
      waypoints: [
        [79.8, 13.1], [89.0, 9.2], [98.0, 5.2], [103.8, 1.3]
      ]
    },
    australia: {
      id: "australia",
      label: "Australia",
      port: "Sydney / Melbourne",
      lon: 151.2,
      lat: -33.8,
      camLon: 112,
      camLat: -10,
      waypoints: [
        [79.8, 13.1], [92.0, -4.0], [110.0, -24.0], [134.0, -37.5], [151.2, -33.8]
      ]
    },
    "south-america": {
      id: "south-america",
      label: "South America",
      port: "Santos / Brazil",
      lon: -46.3,
      lat: -23.9,
      camLon: 14,
      camLat: -14,
      waypoints: [
        [79.8, 13.1], [66.0, -10.0], [40.0, -32.0], [16.0, -36.0], [-18.0, -30.0], [-46.3, -23.9]
      ]
    }
  };

  const ROUTE_KEYS = Object.keys(DESTINATIONS);

  function deg2rad(d) {
    return (d * Math.PI) / 180;
  }

  function slerpPoint(lon1, lat1, lon2, lat2, t) {
    const phi1 = deg2rad(lat1);
    const lam1 = deg2rad(lon1);
    const phi2 = deg2rad(lat2);
    const lam2 = deg2rad(lon2);

    const x1 = Math.cos(phi1) * Math.cos(lam1);
    const y1 = Math.sin(phi1);
    const z1 = Math.cos(phi1) * Math.sin(lam1);

    const x2 = Math.cos(phi2) * Math.cos(lam2);
    const y2 = Math.sin(phi2);
    const z2 = Math.cos(phi2) * Math.sin(lam2);

    let dot = x1 * x2 + y1 * y2 + z1 * z2;
    dot = Math.max(-1, Math.min(1, dot));
    const omega = Math.acos(dot);

    if (omega < 1e-4) {
      return [lon1 + (lon2 - lon1) * t, lat1 + (lat2 - lat1) * t];
    }

    const sinO = Math.sin(omega);
    const w1 = Math.sin((1 - t) * omega) / sinO;
    const w2 = Math.sin(t * omega) / sinO;

    const x = w1 * x1 + w2 * x2;
    const y = w1 * y1 + w2 * y2;
    const z = w1 * z1 + w2 * z2;

    const lat = (Math.atan2(y, Math.sqrt(x * x + z * z)) * 180) / Math.PI;
    const lon = (Math.atan2(z, x) * 180) / Math.PI;
    return [lon, lat];
  }

  function buildDenseSeaCurve(waypoints, stepsPerSeg) {
    const pts = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const [lonA, latA] = waypoints[i];
      const [lonB, latB] = waypoints[i + 1];
      for (let s = 0; s < stepsPerSeg; s++) {
        pts.push(slerpPoint(lonA, latA, lonB, latB, s / stepsPerSeg));
      }
    }
    pts.push(waypoints[waypoints.length - 1]);
    return pts;
  }

  function project(lon, lat, camLon, camLat, cx, cy, R, alt) {
    const r = R * (alt || 1);
    const lam = deg2rad(lon - camLon);
    const phi = deg2rad(lat);
    const phi0 = deg2rad(camLat);

    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const cosPhi0 = Math.cos(phi0);
    const sinPhi0 = Math.sin(phi0);
    const cosLam = Math.cos(lam);
    const sinLam = Math.sin(lam);

    const x3 = cosPhi * sinLam;
    const y3 = cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLam;
    const z3 = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLam;

    return {
      x: cx + r * x3,
      y: cy - r * y3,
      z: z3
    };
  }

  function drawPolygon(ctx, poly, camLon, camLat, cx, cy, R, fillStyle, strokeStyle) {
    let anyVisible = false;
    const projected = poly.map(([lon, lat]) => {
      const p = project(lon, lat, camLon, camLat, cx, cy, R, 1);
      if (p.z > -0.1) anyVisible = true;
      return p;
    });
    if (!anyVisible) return;

    ctx.beginPath();
    projected.forEach((p, idx) => {
      // Snap back-hemisphere vertices to horizon limb cleanly
      let px = p.x;
      let py = p.y;
      if (p.z < 0) {
        const dx = px - cx;
        const dy = py - cy;
        const dist = Math.hypot(dx, dy) || 1;
        px = cx + (dx / dist) * (R * 1.005);
        py = cy + (dy / dist) * (R * 1.005);
      }
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawCargoShip(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Subtle ocean wake V-ripples behind vessel
    ctx.strokeStyle = "rgba(245, 238, 230, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-27, -7);
    ctx.moveTo(-14, 2);
    ctx.lineTo(-27, 7);
    ctx.stroke();

    // Ship hull
    ctx.fillStyle = "#1B110C";
    ctx.strokeStyle = PALETTE.ivory;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(10, -4.2);
    ctx.lineTo(-14, -4.2);
    ctx.lineTo(-14, 4.2);
    ctx.lineTo(10, 4.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Waterline copper stripe
    ctx.fillStyle = PALETTE.copper;
    ctx.fillRect(-12, -1.3, 21, 2.6);

    // Container stacks on deck
    const boxColors = [PALETTE.copper, PALETTE.dustyRose, PALETTE.ivory];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = boxColors[i % boxColors.length];
      ctx.fillRect(-7 + i * 5.2, -2.8, 4.2, 5.6);
    }

    // White stern bridge superstructure
    ctx.fillStyle = PALETTE.ivory;
    ctx.fillRect(-12.5, -2.5, 4, 5);

    ctx.restore();
  }

  function drawCargoPlane(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = PALETTE.ivory;
    ctx.shadowColor = "rgba(196, 91, 61, 0.85)";
    ctx.shadowBlur = 8;

    // Sleek aircraft fuselage & swept wings
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(2, -1.6);
    ctx.lineTo(-3, -9.5);
    ctx.lineTo(-5.5, -9.5);
    ctx.lineTo(-2.5, -1.5);
    ctx.lineTo(-8.5, -1.2);
    ctx.lineTo(-10.5, -4);
    ctx.lineTo(-12, -4);
    ctx.lineTo(-10.5, 0);
    ctx.lineTo(-12, 4);
    ctx.lineTo(-10.5, 4);
    ctx.lineTo(-8.5, 1.2);
    ctx.lineTo(-2.5, 1.5);
    ctx.lineTo(-5.5, 9.5);
    ctx.lineTo(-3, 9.5);
    ctx.lineTo(2, 1.6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function initGlobalShippingJourney() {
    const section = document.getElementById("global-markets");
    const canvas = document.getElementById("markets-globe-canvas");
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    section.classList.add("has-canvas-ready");

    const buttons = Array.from(section.querySelectorAll(".region-btn[data-region]"));
    const statusRouteEl = document.getElementById("markets-active-route");
    const statusPortEl = document.getElementById("markets-active-port");

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Precompute smooth great-circle sea routes
    const denseRoutes = {};
    ROUTE_KEYS.forEach((key) => {
      denseRoutes[key] = buildDenseSeaCurve(DESTINATIONS[key].waypoints, 16);
    });

    let activeCorridor = "europe";
    let showAllRoutes = true;
    let camLon = 58;
    let camLat = 21;
    let targetLon = 58;
    let targetLat = 21;
    let dragLonOffset = 0;
    let dragLatOffset = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dashOffset = 0;
    let shipProgress = 0.08;
    let planeProgress = 0.45;
    let routeReveal = 0;
    let lastTime = 0;
    let isVisible = false;
    let rafId = 0;

    let logicalW = 540;
    let logicalH = 540;

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const size = Math.max(280, Math.min(rect.width || 540, 620));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      logicalW = size;
      logicalH = size;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function setCorridor(corridorKey) {
      if (corridorKey === "all") {
        activeCorridor = "europe";
        targetLon = 62;
        targetLat = 19;
        if (statusRouteEl) statusRouteEl.textContent = "India \u2192 Seven Global Trade Regions";
        if (statusPortEl) {
          statusPortEl.textContent = "Europe \u2022 Middle East \u2022 North America \u2022 Africa \u2022 Asia-Pacific \u2022 Australia \u2022 South America";
        }
      } else if (DESTINATIONS[corridorKey]) {
        activeCorridor = corridorKey;
        const dest = DESTINATIONS[corridorKey];
        targetLon = dest.camLon;
        targetLat = dest.camLat;
        shipProgress = 0.05;
        routeReveal = 0.15;
        if (statusRouteEl) statusRouteEl.textContent = `India \u2192 ${dest.label}`;
        if (statusPortEl) statusPortEl.textContent = `Port Gateway: ${dest.port}`;
      }

      dragLonOffset = 0;
      dragLatOffset = 0;

      buttons.forEach((btn) => {
        const isMatch = btn.dataset.region === corridorKey;
        btn.classList.toggle("is-active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });

      if (reducedMotion) renderFrame(0);
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setCorridor(btn.dataset.region);
      });
    });

    // Subtle pointer drag interaction on globe
    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLonOffset = Math.max(-65, Math.min(65, dragLonOffset - dx * 0.35));
      dragLatOffset = Math.max(-28, Math.min(28, dragLatOffset + dy * 0.25));
      if (reducedMotion) renderFrame(0);
    });

    const endDrag = () => {
      isDragging = false;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    function drawSphereAndLand(effLon, effLat, cx, cy, R) {
      // Soft atmospheric copper halo outside globe
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.14);
      halo.addColorStop(0, PALETTE.atmoGlow);
      halo.addColorStop(0.55, PALETTE.roseGlow);
      halo.addColorStop(1, "rgba(36, 22, 16, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2);
      ctx.fill();

      // Main 3D ocean sphere shading
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.28,
        R * 0.1,
        cx,
        cy,
        R * 1.04
      );
      oceanGrad.addColorStop(0, PALETTE.oceanCore);
      oceanGrad.addColorStop(0.58, PALETTE.oceanMid);
      oceanGrad.addColorStop(1, PALETTE.oceanEdge);
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Subtle spherical latitude/longitude graticule
      ctx.strokeStyle = PALETTE.graticule;
      ctx.lineWidth = 0.8;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 8) {
          const p = project(lon, lat, effLon, effLat, cx, cy, R, 1);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      for (let lon = -150; lon <= 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = project(lon, lat, effLon, effLat, cx, cy, R, 1);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Draw landmasses
      CONTINENTS.forEach((poly) => {
        drawPolygon(ctx, poly, effLon, effLat, cx, cy, R, PALETTE.landFill, PALETTE.landStroke);
      });

      // Highlight India Origin in glowing Terracotta Copper
      ctx.save();
      ctx.shadowColor = "rgba(196, 91, 61, 0.72)";
      ctx.shadowBlur = 14;
      drawPolygon(ctx, INDIA_POLY, effLon, effLat, cx, cy, R, PALETTE.indiaFill, PALETTE.indiaStroke);
      ctx.restore();

      // Inner rim specular highlight
      const rimGrad = ctx.createRadialGradient(cx, cy, R * 0.84, cx, cy, R);
      rimGrad.addColorStop(0, "rgba(217, 154, 136, 0)");
      rimGrad.addColorStop(1, "rgba(217, 154, 136, 0.24)");
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Outer subtle border ring
      ctx.strokeStyle = "rgba(217, 154, 136, 0.36)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
    }

    function drawSeaRouteAndVessels(key, isSpotlight, effLon, effLat, cx, cy, R, timeSec) {
      const curve = denseRoutes[key];
      const maxIndex = Math.max(2, Math.floor((curve.length - 1) * routeReveal));

      // Project visible sea lane path
      const projectedPts = [];
      for (let i = 0; i <= maxIndex; i++) {
        const [lon, lat] = curve[i];
        const lift = 1 + 0.015 * Math.sin((i / (curve.length - 1)) * Math.PI);
        const p = project(lon, lat, effLon, effLat, cx, cy, R, lift);
        projectedPts.push(p);
      }

      // Draw glowing copper sea lane on visible side
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (isSpotlight) {
        ctx.shadowColor = "rgba(196, 91, 61, 0.85)";
        ctx.shadowBlur = 10;
      }

      // Base solid warm trace
      ctx.beginPath();
      let started = false;
      projectedPts.forEach((p) => {
        if (p.z > -0.02) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      });
      ctx.strokeStyle = isSpotlight
        ? "rgba(196, 91, 61, 0.72)"
        : "rgba(217, 154, 136, 0.28)";
      ctx.lineWidth = isSpotlight ? 2.6 : 1.3;
      ctx.stroke();

      // Animated dashed ivory/rose flow along spotlight route
      if (isSpotlight) {
        ctx.setLineDash([7, 8]);
        ctx.lineDashOffset = -dashOffset;
        ctx.strokeStyle = PALETTE.ivory;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      // Destination marker node + label
      const dest = DESTINATIONS[key];
      const dProj = project(dest.lon, dest.lat, effLon, effLat, cx, cy, R, 1.01);
      if (dProj.z > 0.02) {
        if (isSpotlight) {
          const pulseR = 6 + ((timeSec * 1.4) % 1) * 9;
          const pulseAlpha = 0.7 - ((timeSec * 1.4) % 1) * 0.7;
          ctx.strokeStyle = `rgba(217, 154, 136, ${pulseAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(dProj.x, dProj.y, pulseR, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isSpotlight ? PALETTE.ivory : PALETTE.dustyRose;
        ctx.strokeStyle = PALETTE.copper;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dProj.x, dProj.y, isSpotlight ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = isSpotlight
          ? '600 11.5px "Plus Jakarta Sans", sans-serif'
          : '500 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isSpotlight ? PALETTE.ivory : "rgba(245, 238, 230, 0.72)";
        ctx.fillText(dest.label, dProj.x + 9, dProj.y + 4);
      }

      // Moving container ship & air cargo jet on spotlight route
      if (isSpotlight && projectedPts.length > 4) {
        const floatIdx = shipProgress * (curve.length - 1);
        const idx0 = Math.min(curve.length - 2, Math.floor(floatIdx));
        const frac = floatIdx - idx0;
        const [lonA, latA] = curve[idx0];
        const [lonB, latB] = curve[idx0 + 1];
        const [shipLon, shipLat] = slerpPoint(lonA, latA, lonB, latB, frac);

        const sPos = project(shipLon, shipLat, effLon, effLat, cx, cy, R, 1.02);
        const sAhead = project(lonB, latB, effLon, effLat, cx, cy, R, 1.02);

        if (sPos.z > 0.04) {
          const angle = Math.atan2(sAhead.y - sPos.y, sAhead.x - sPos.x);
          const scale = 0.75 + 0.3 * Math.max(0, sPos.z);
          drawCargoShip(ctx, sPos.x, sPos.y, angle, scale);
        }

        // High-altitude air cargo arc from India to active destination
        const airDestKey = key === "north-america" ? "north-america" : "middle-east";
        const airTarget = DESTINATIONS[airDestKey];
        const aLon = airTarget.lon;
        const aLat = airTarget.lat;

        ctx.save();
        ctx.beginPath();
        let airStarted = false;
        for (let s = 0; s <= 32; s++) {
          const t = s / 32;
          const [ptLon, ptLat] = slerpPoint(ORIGIN_PORT.lon, ORIGIN_PORT.lat, aLon, aLat, t);
          const alt = 1 + 0.12 * Math.sin(t * Math.PI);
          const p = project(ptLon, ptLat, effLon, effLat, cx, cy, R, alt);
          if (p.z > 0) {
            if (!airStarted) {
              ctx.moveTo(p.x, p.y);
              airStarted = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            airStarted = false;
          }
        }
        ctx.strokeStyle = "rgba(217, 154, 136, 0.35)";
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        const pT = planeProgress;
        const pTNext = Math.min(1, pT + 0.02);
        const [plLon, plLat] = slerpPoint(ORIGIN_PORT.lon, ORIGIN_PORT.lat, aLon, aLat, pT);
        const [nxLon, nxLat] = slerpPoint(ORIGIN_PORT.lon, ORIGIN_PORT.lat, aLon, aLat, pTNext);
        const altCurr = 1 + 0.12 * Math.sin(pT * Math.PI);
        const altNext = 1 + 0.12 * Math.sin(pTNext * Math.PI);
        const plPos = project(plLon, plLat, effLon, effLat, cx, cy, R, altCurr);
        const plAhead = project(nxLon, nxLat, effLon, effLat, cx, cy, R, altNext);
        if (plPos.z > 0.05) {
          const pAngle = Math.atan2(plAhead.y - plPos.y, plAhead.x - plPos.x);
          drawCargoPlane(ctx, plPos.x, plPos.y, pAngle, 0.85);
        }
      }
    }

    function renderFrame(timestamp) {
      const timeSec = timestamp * 0.001;
      const dt = lastTime ? Math.min(0.05, (timestamp - lastTime) * 0.001) : 0.016;
      lastTime = timestamp;

      if (!reducedMotion) {
        // Gentle camera ease + subtle ocean pan sway
        const swayLon = Math.sin(timeSec * 0.32) * 7;
        const swayLat = Math.cos(timeSec * 0.24) * 2.5;
        camLon += (targetLon + dragLonOffset + swayLon - camLon) * Math.min(1, dt * 2.4);
        camLat += (targetLat + dragLatOffset + swayLat - camLat) * Math.min(1, dt * 2.4);

        dashOffset = (dashOffset + dt * 28) % 1000;
        routeReveal = Math.min(1, routeReveal + dt * 0.72);
        shipProgress = (shipProgress + dt * 0.075) % 1;
        planeProgress = (planeProgress + dt * 0.13) % 1;
      } else {
        routeReveal = 1;
        camLon = targetLon + dragLonOffset;
        camLat = targetLat + dragLatOffset;
      }

      ctx.clearRect(0, 0, logicalW, logicalH);

      const cx = logicalW / 2;
      const cy = logicalH / 2;
      const R = Math.min(logicalW, logicalH) * 0.415;

      drawSphereAndLand(camLon, camLat, cx, cy, R);

      // Draw secondary corridors first, spotlight corridor on top
      ROUTE_KEYS.forEach((key) => {
        if (key !== activeCorridor) {
          drawSeaRouteAndVessels(key, false, camLon, camLat, cx, cy, R, timeSec);
        }
      });

      drawSeaRouteAndVessels(activeCorridor, true, camLon, camLat, cx, cy, R, timeSec);

      // Draw India origin beacon on top
      const oProj = project(ORIGIN_PORT.lon, ORIGIN_PORT.lat, camLon, camLat, cx, cy, R, 1.015);
      if (oProj.z > 0) {
        const ringT = reducedMotion ? 0.35 : (timeSec * 0.95) % 1;
        ctx.strokeStyle = `rgba(245, 238, 230, ${(0.85 * (1 - ringT)).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(oProj.x, oProj.y, 7 + ringT * 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = PALETTE.ivory;
        ctx.strokeStyle = PALETTE.copper;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(oProj.x, oProj.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = PALETTE.ivory;
        ctx.fillText("INDIA", oProj.x + 10, oProj.y + 4);
      }

      if (isVisible && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    resizeCanvas();
    setCorridor("all");

    window.addEventListener("resize", () => {
      resizeCanvas();
      renderFrame(performance.now());
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              lastTime = 0;
              if (!rafId) {
                rafId = window.requestAnimationFrame(renderFrame);
              }
            } else if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
        },
        { rootMargin: "120px 0px", threshold: 0.05 }
      );
      obs.observe(section);
    } else {
      isVisible = true;
      rafId = window.requestAnimationFrame(renderFrame);
    }

    if (reducedMotion) {
      renderFrame(0);
    }
  }

  document.addEventListener("DOMContentLoaded", initGlobalShippingJourney);
})();
