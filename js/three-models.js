/**
 * Magil — Modular High-Detail Three.js 3D Logistics & Agricultural Models
 * Strict Magil Palette:
 *   Deep Espresso #241610 | Chocolate #3A241B | Copper #C45B3D | Rose #D99A88 | Ivory #F5EEE6
 */
(function (global) {
  "use strict";

  const PAL = {
    espresso: 0x241610,
    chocolate: 0x3a241b,
    espressoWarm: 0x2e1c14,
    darkSteel: 0x261a14,
    steelLight: 0x4e3529,
    copper: 0xc45b3d,
    copperBright: 0xd96e4f,
    rose: 0xd99a88,
    ivory: 0xf5eee6,
    grainGold: 0xdfab56,
    paddyGreen: 0x4c6e3b,
    paddyGold: 0xd59f47,
    chiliRed: 0xc6412b,
    burlap: 0xb1875b,
    wood: 0x7b5336,
    glass: 0x1a2630,
    rubber: 0x181210,
    amberGlow: 0xffcf8b
  };

  function matStandard(color, roughness = 0.5, metalness = 0.2, extra = {}) {
    return new THREE.MeshStandardMaterial(
      Object.assign({ color, roughness, metalness }, extra)
    );
  }

  /**
   * Configure renderer with cinematic ACES tone mapping + crisp sRGB output
   */
  function configureRenderer(renderer, maxDpr = 2) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.28;
    }
    if (THREE.SRGBColorSpace !== undefined) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
  }

  /**
   * Warm Espresso-to-Terracotta atmospheric sky backdrop dome (retained for dark markets/reference)
   */
  function createWarmSkyDome(radius = 85) {
    const W = 32;
    const H = 256;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, "#1d110c");
    grad.addColorStop(0.38, "#3a241b");
    grad.addColorStop(0.56, "#6e3626");
    grad.addColorStop(0.68, "#c45b3d");
    grad.addColorStop(0.78, "#522a1e");
    grad.addColorStop(1.0, "#241610");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;

    return new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 20),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false })
    );
  }

  /**
   * Crisp White studio sky backdrop dome for bright architectural scenes
   */
  function createLightSkyDome(radius = 85) {
    const W = 32;
    const H = 256;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, "#ffffff");
    grad.addColorStop(0.45, "#fcfaf7");
    grad.addColorStop(0.68, "#f5eee6");
    grad.addColorStop(0.85, "#efe8e0");
    grad.addColorStop(1.0, "#ffffff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;

    return new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 20),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false })
    );
  }

  /**
   * Procedural painted MAGIL logo decal texture for containers & sacks
   */
  let _cachedBrandingTex = null;
  function getMagilBrandingTexture(bgHex = "#F5EEE6", textHex = "#241610", accentHex = "#C45B3D") {
    if (_cachedBrandingTex && bgHex === "#F5EEE6") return _cachedBrandingTex;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 22, 128);
    ctx.fillRect(490, 0, 22, 128);

    ctx.fillStyle = textHex;
    ctx.font = "bold 54px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M A G I L", 256, 48);

    ctx.fillStyle = accentHex;
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("GLOBAL FOOD EXPORTS \u2022 INDIA", 256, 94);

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (bgHex === "#F5EEE6") _cachedBrandingTex = tex;
    return tex;
  }

  /**
   * Reusable 3D Wooden Export Pallet + Grain/Spice Sacks & Crates
   */
  function createAgriculturalCargo() {
    const group = new THREE.Group();
    const woodMat = matStandard(PAL.wood, 0.8, 0.05);
    const burlapMat = matStandard(PAL.burlap, 0.86, 0.02);
    const ivoryMat = matStandard(PAL.ivory, 0.5, 0.08);
    const copperMat = matStandard(PAL.copper, 0.42, 0.3);

    const pallet = new THREE.Group();
    for (let z = -0.75; z <= 0.75; z += 0.375) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.24), woodMat);
      plank.position.set(0, 0.12, z);
      plank.castShadow = true;
      plank.receiveShadow = true;
      pallet.add(plank);
    }
    for (let x = -0.8; x <= 0.8; x += 0.8) {
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 1.75), woodMat);
      runner.position.set(x, 0.05, 0);
      runner.castShadow = true;
      pallet.add(runner);
    }
    group.add(pallet);

    const sackPositions = [
      [-0.5, 0.34, -0.35, 0.05, burlapMat],
      [0.45, 0.34, -0.35, -0.04, ivoryMat],
      [-0.5, 0.34, 0.35, -0.02, ivoryMat],
      [0.45, 0.34, 0.35, 0.06, burlapMat],
      [-0.25, 0.66, 0.0, 0.03, burlapMat],
      [0.35, 0.66, 0.05, -0.05, ivoryMat]
    ];

    sackPositions.forEach(([x, y, z, rot, sMat]) => {
      const sackGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), sMat);
      body.scale.set(1.22, 0.54, 0.88);
      body.castShadow = true;
      body.receiveShadow = true;
      sackGroup.add(body);

      const band = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.28), copperMat);
      band.position.y = 0.18;
      sackGroup.add(band);

      sackGroup.position.set(x, y, z);
      sackGroup.rotation.y = rot;
      group.add(sackGroup);
    });

    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.58), woodMat);
    crate.position.set(0.05, 1.0, 0);
    crate.castShadow = true;
    group.add(crate);

    const labelPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.2, 0.6),
      matStandard(PAL.ivory, 0.4, 0.1, { map: getMagilBrandingTexture() })
    );
    labelPlate.position.set(0.05, 1.0, 0);
    group.add(labelPlate);

    return group;
  }

  /**
   * High-Detail 3D Corrugated International Shipping Container with MAGIL branding
   */
  function createShippingContainer(colorHex = PAL.copper, length = 5.4) {
    const group = new THREE.Group();
    const width = 2.08;
    const height = 2.22;

    const wallMat = matStandard(colorHex, 0.44, 0.45);
    const ribMat = matStandard(colorHex, 0.48, 0.5);
    const frameMat = matStandard(PAL.steelLight, 0.45, 0.65);
    const trimMat = matStandard(PAL.rose, 0.35, 0.55);
    const labelMat = matStandard(PAL.ivory, 0.38, 0.12, { map: getMagilBrandingTexture() });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(length, 0.12, width), frameMat);
    floor.position.y = 0.06;
    floor.castShadow = true;
    floor.receiveShadow = true;
    group.add(floor);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(length, 0.1, width), wallMat);
    roof.position.y = height - 0.05;
    roof.castShadow = true;
    group.add(roof);

    // Top & bottom chassis rails
    [0.08, height - 0.04].forEach((ry) => {
      [-width / 2, width / 2].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.08, 0.08), frameMat);
        rail.position.set(0, ry, rz);
        group.add(rail);
      });
    });

    // 8 ISO Corner Castings
    [-length / 2, length / 2].forEach((cx) => {
      [0.09, height - 0.07].forEach((cy) => {
        [-width / 2, width / 2].forEach((cz) => {
          const cast = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), trimMat);
          cast.position.set(cx, cy, cz);
          group.add(cast);
        });
      });
    });

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, height - 0.12, width), wallMat);
    frontWall.position.set(-length / 2 + 0.05, height / 2, 0);
    frontWall.castShadow = true;
    group.add(frontWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(length, height - 0.14, 0.09), wallMat);
    leftWall.position.set(0, height / 2, width / 2 - 0.045);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(length, height - 0.14, 0.09), wallMat);
    rightWall.position.set(0, height / 2, -width / 2 + 0.045);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    group.add(rightWall);

    // Corrugated steel side ribs
    const ribCount = Math.floor(length / 0.3);
    for (let i = 1; i < ribCount; i++) {
      const rx = -length / 2 + i * 0.3;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.09, height - 0.28, width + 0.06), ribMat);
      rib.position.set(rx, height / 2, 0);
      group.add(rib);
    }

    // Crisp MAGIL branding side signboards
    const signW = length * 0.54;
    const signH = 0.62;
    const signL = new THREE.Mesh(new THREE.BoxGeometry(signW, signH, 0.04), labelMat);
    signL.position.set(0, height * 0.56, width / 2 + 0.045);
    group.add(signL);

    const signR = signL.clone();
    signR.position.z = -width / 2 - 0.045;
    group.add(signR);

    // Hinged rear doors with dual locking rods
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(length / 2 - 0.04, height / 2, width / 2 - 0.05);
    const leftDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, height - 0.18, width / 2 - 0.06), wallMat);
    leftDoorPanel.position.set(0, 0, -(width / 2 - 0.06) / 2);
    const lockL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, height - 0.28, 8), trimMat);
    lockL.position.set(0.05, 0, -(width / 2 - 0.18));
    leftDoorPivot.add(leftDoorPanel, lockL);
    group.add(leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(length / 2 - 0.04, height / 2, -width / 2 + 0.05);
    const rightDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, height - 0.18, width / 2 - 0.06), wallMat);
    rightDoorPanel.position.set(0, 0, (width / 2 - 0.06) / 2);
    const lockR = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, height - 0.28, 8), trimMat);
    lockR.position.set(0.05, 0, width / 2 - 0.18);
    rightDoorPivot.add(rightDoorPanel, lockR);
    group.add(rightDoorPivot);

    group.userData.leftDoor = leftDoorPivot;
    group.userData.rightDoor = rightDoorPivot;
    group.userData.dimensions = { length, width, height };
    return group;
  }

  /**
   * High-Detail 3D Heavy Freight Cargo Truck + Trailer + International Shipping Container
   * Facing +X by default; .userData.wheels holds rotating wheel assemblies.
   */
  function createCargoTruck(containerColor = PAL.copper) {
    const truck = new THREE.Group();
    const wheels = [];

    const cabMat = matStandard(PAL.copperBright, 0.28, 0.52);
    const sleeperTrimMat = matStandard(PAL.ivory, 0.35, 0.25);
    const chassisMat = matStandard(PAL.steelLight, 0.45, 0.65);
    const chromeMat = matStandard(PAL.ivory, 0.18, 0.9);
    const glassMat = matStandard(PAL.glass, 0.08, 0.92, { transparent: true, opacity: 0.9 });
    const tireMat = matStandard(PAL.rubber, 0.85, 0.1);
    const rimMat = matStandard(PAL.rose, 0.28, 0.78);
    const amberGlowMat = new THREE.MeshStandardMaterial({
      color: PAL.amberGlow,
      emissive: 0xffb347,
      emissiveIntensity: 1.9,
      roughness: 0.2
    });
    const headGlowMat = new THREE.MeshStandardMaterial({
      color: PAL.ivory,
      emissive: 0xffe0ba,
      emissiveIntensity: 2.2,
      roughness: 0.15
    });

    // Trailer gooseneck & main flatbed deck
    const trailerBed = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.22, 2.12), chassisMat);
    trailerBed.position.set(-1.35, 0.82, 0);
    trailerBed.castShadow = true;
    trailerBed.receiveShadow = true;
    truck.add(trailerBed);

    // Reflective Rose/Copper side conspicuity strip along trailer
    const sideReflect = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.06, 2.15), sleeperTrimMat);
    sideReflect.position.set(-1.35, 0.83, 0);
    truck.add(sideReflect);

    // Tractor frame + fifth-wheel hitch
    const tractorChassis = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.26, 1.88), chassisMat);
    tractorChassis.position.set(2.55, 0.76, 0);
    tractorChassis.castShadow = true;
    truck.add(tractorChassis);

    // Mounted corrugated 3D MAGIL shipping container
    const container = createShippingContainer(containerColor, 5.4);
    container.position.set(-1.4, 0.94, 0);
    truck.add(container);

    // Detailed Aerodynamic Tractor Cab
    const cabGroup = new THREE.Group();
    cabGroup.position.set(2.95, 0.88, 0);

    const lowerCab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.24, 2.02), cabMat);
    lowerCab.position.set(0, 0.62, 0);
    lowerCab.castShadow = true;
    cabGroup.add(lowerCab);

    const cabAccentBelt = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 2.05), sleeperTrimMat);
    cabAccentBelt.position.set(0, 0.72, 0);
    cabGroup.add(cabAccentBelt);

    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.98, 1.96), cabMat);
    upperCab.position.set(-0.22, 1.62, 0);
    upperCab.castShadow = true;
    cabGroup.add(upperCab);

    // Aerodynamic roof wind fairing
    const roofDeflector = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 1.82), cabMat);
    roofDeflector.position.set(-0.35, 2.24, 0);
    roofDeflector.rotation.z = -0.22;
    cabGroup.add(roofDeflector);

    // Roof amber clearance marker pods
    [-0.58, 0, 0.58].forEach((mz) => {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.14), amberGlowMat);
      marker.position.set(0.38, 2.13, mz);
      cabGroup.add(marker);
    });

    // Sculpted sloped hood + front wheel fenders
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.8, 1.76), cabMat);
    hood.position.set(1.18, 0.46, 0);
    hood.rotation.z = -0.11;
    hood.castShadow = true;
    cabGroup.add(hood);

    [-0.92, 0.92].forEach((fz) => {
      const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.32, 14, 1, false, 0, Math.PI), chassisMat);
      fender.rotation.z = 0;
      fender.position.set(0.92, -0.2, fz);
      cabGroup.add(fender);

      // Chrome cylindrical fuel tank beneath cab doors
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 14), chromeMat);
      tank.rotation.z = Math.PI / 2;
      tank.position.set(-0.1, -0.18, fz * 0.96);
      cabGroup.add(tank);

      // Wing mirrors on chrome arms
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.14), chromeMat);
      mirror.position.set(0.68, 1.44, fz * 1.18);
      cabGroup.add(mirror);
    });

    // Slatted Chrome Grille + Heavy Front Bumper
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 1.36), chromeMat);
    grilleFrame.position.set(1.78, 0.42, 0);
    cabGroup.add(grilleFrame);

    for (let gi = -2; gi <= 2; gi++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 1.18), chassisMat);
      slat.position.set(1.8, 0.42 + gi * 0.11, 0);
      cabGroup.add(slat);
    }

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 2.08), chromeMat);
    bumper.position.set(1.82, -0.02, 0);
    cabGroup.add(bumper);

    // Sun visor + Tinted windshield + side cab windows
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 1.98), chassisMat);
    visor.position.set(0.62, 1.96, 0);
    visor.rotation.z = -0.22;
    cabGroup.add(visor);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 1.74), glassMat);
    windshield.position.set(0.55, 1.54, 0);
    windshield.rotation.z = 0.26;
    cabGroup.add(windshield);

    const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 1.99), glassMat);
    sideWinL.position.set(-0.18, 1.54, 0);
    cabGroup.add(sideWinL);

    // Bright Headlights + amber turn indicator
    [-0.72, 0.72].forEach((hz) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.28), headGlowMat);
      hl.position.set(1.79, 0.24, hz);
      const sig = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.12), amberGlowMat);
      sig.position.set(1.79, 0.24, hz * 1.24);
      cabGroup.add(hl, sig);
    });

    // Twin vertical chrome exhaust stacks behind sleeper
    [-0.88, 0.88].forEach((zPos) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.45, 12), chromeMat);
      stack.position.set(-1.02, 1.28, zPos);
      cabGroup.add(stack);
    });

    truck.add(cabGroup);

    // Detailed Multi-Lug Freight Wheels
    function addAxle(xPos) {
      [-0.96, 0.96].forEach((zPos) => {
        const wheelGroup = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 22), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.castShadow = true;

        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.38, 16), rimMat);
        rim.rotation.x = Math.PI / 2;

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12), chromeMat);
        cap.rotation.x = Math.PI / 2;

        wheelGroup.add(tire, rim, cap);
        wheelGroup.position.set(xPos, 0.46, zPos);
        truck.add(wheelGroup);
        wheels.push(wheelGroup);
      });
    }

    addAxle(-3.25);
    addAxle(-2.18);
    addAxle(1.85);
    addAxle(3.88);

    truck.userData.wheels = wheels;
    truck.userData.container = container;
    return truck;
  }

  /**
   * High-Detail 3D Ocean Container Cargo Ship facing +X
   */
  function createCargoShip() {
    const ship = new THREE.Group();
    const hullMat = matStandard(PAL.darkSteel, 0.48, 0.5);
    const bootMat = matStandard(PAL.copperBright, 0.42, 0.35);
    const deckMat = matStandard(PAL.steelLight, 0.65, 0.25);
    const bridgeMat = matStandard(PAL.ivory, 0.38, 0.15);
    const glassMat = matStandard(PAL.glass, 0.1, 0.88);
    const containerPalette = [PAL.copperBright, PAL.rose, PAL.ivory, PAL.chocolate];

    const shape = new THREE.Shape();
    shape.moveTo(-6.3, -1.55);
    shape.lineTo(4.3, -1.55);
    shape.quadraticCurveTo(6.7, -1.25, 7.35, 0);
    shape.quadraticCurveTo(6.7, 1.25, 4.3, 1.55);
    shape.lineTo(-6.3, 1.55);
    shape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.62,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.14,
      bevelSegments: 2
    });
    hullGeo.rotateX(-Math.PI / 2);

    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = -0.36;
    hull.castShadow = true;
    hull.receiveShadow = true;
    ship.add(hull);

    const bootStripe = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.26, 3.24), bootMat);
    bootStripe.position.set(-0.6, 0.34, 0);
    ship.add(bootStripe);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.12, 2.94), deckMat);
    deck.position.set(-0.7, 1.38, 0);
    deck.receiveShadow = true;
    ship.add(deck);

    // Bridge superstructure + illuminated wheelhouse windows + funnel
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 2.55), bridgeMat);
    tower.position.set(-4.95, 2.55, 0);
    tower.castShadow = true;
    ship.add(tower);

    const bridgeWing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 3.3), bridgeMat);
    bridgeWing.position.set(-4.9, 3.55, 0);
    ship.add(bridgeWing);

    const wheelhouseWin = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.22, 3.0), glassMat);
    wheelhouseWin.position.set(-4.88, 3.58, 0);
    ship.add(wheelhouseWin);

    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.05, 12), bootMat);
    funnel.position.set(-5.7, 3.35, 0);
    ship.add(funnel);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 8), bridgeMat);
    mast.position.set(-4.85, 4.35, 0);
    ship.add(mast);

    // Container bays across deck
    const bays = new THREE.Group();
    const baySlotX = [-3.0, -0.7, 1.6, 3.8];
    baySlotX.forEach((bx, bIdx) => {
      for (let tier = 0; tier < 2; tier++) {
        for (let row = -1; row <= 1; row++) {
          const cColor = containerPalette[(bIdx + tier + Math.abs(row)) % containerPalette.length];
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.96, 0.8, 0.78),
            matStandard(cColor, 0.44, 0.36)
          );
          box.position.set(bx, 1.84 + tier * 0.82, row * 0.86);
          box.castShadow = true;
          box.receiveShadow = true;
          bays.add(box);
        }
      }
    });
    ship.add(bays);
    ship.userData.bays = bays;
    return ship;
  }

  /**
   * Port Gantry Crane with A-Frame Portal + Moveable Trolley & Spreader
   */
  function createGantryCrane() {
    const crane = new THREE.Group();
    const legMat = matStandard(PAL.copperBright, 0.4, 0.48);
    const steelMat = matStandard(PAL.steelLight, 0.48, 0.6);

    [[-1.6, -2.4], [1.6, -2.4], [-1.6, 2.4], [1.6, 2.4]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 7.8, 0.34), legMat);
      leg.position.set(x, 3.9, z);
      leg.castShadow = true;
      crane.add(leg);
    });

    // Horizontal cross-ties
    [-1.6, 1.6].forEach((x) => {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 4.9), steelMat);
      tie.position.set(x, 4.4, 0);
      crane.add(tie);
    });

    const boom = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.5, 12.6), legMat);
    boom.position.set(0, 7.7, 2.6);
    boom.castShadow = true;
    crane.add(boom);

    const trolley = new THREE.Group();
    trolley.position.set(0, 7.3, 0);

    const carriage = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.4, 1.85), steelMat);
    trolley.add(carriage);

    const hoist = new THREE.Group();
    [-0.95, 0.95].forEach((cz) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.4, 6), steelMat);
      cable.position.set(0, -1.2, cz);
      hoist.add(cable);
    });
    const spreader = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.2, 2.45), legMat);
    spreader.position.set(0, -2.4, 0);
    hoist.add(spreader);

    const carriedBox = createShippingContainer(PAL.copperBright, 3.8);
    carriedBox.scale.set(0.75, 0.75, 0.75);
    carriedBox.rotation.y = Math.PI / 2;
    carriedBox.position.set(0, -4.1, 0);
    hoist.add(carriedBox);

    trolley.add(hoist);
    crane.add(trolley);

    crane.userData.trolley = trolley;
    crane.userData.hoist = hoist;
    return crane;
  }

  /**
   * SCENE 1 — FROM INDIAN FARMS
   * 3D rice paddy terraces, pulses/lentil rows, spice bushes, harvesting farmers & baskets.
   */
  function createIndianFarmScene(isMobile = false) {
    const group = new THREE.Group();
    const soilMat = matStandard(0x523121, 0.92, 0.02);
    const grassMat = matStandard(0x4b6a35, 0.85, 0.02);
    const waterMat = matStandard(0x3a2820, 0.16, 0.55);
    const woodMat = matStandard(PAL.wood, 0.85, 0.04);
    const skinMat = matStandard(0x8d583b, 0.75, 0.02);
    const kurtaMat = matStandard(PAL.ivory, 0.75, 0.04);
    const turbanMat = matStandard(PAL.copperBright, 0.65, 0.05);

    // Base farmland terrace steps
    const terrain = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.2, 0.5, 36), soilMat);
    terrain.position.y = -0.25;
    terrain.receiveShadow = true;
    group.add(terrain);

    // Rice paddy flooded beds + bund walls
    const paddyPatch = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 6.2), grassMat);
    paddyPatch.position.set(-2.4, 0.06, -0.4);
    paddyPatch.receiveShadow = true;
    group.add(paddyPatch);

    const paddyWater = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 5.6), waterMat);
    paddyWater.rotation.x = -Math.PI / 2;
    paddyWater.position.set(-2.4, 0.15, -0.4);
    group.add(paddyWater);

    // Bund pathway
    const bund = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 9.2), soilMat);
    bund.position.set(2.1, 0.12, 0);
    group.add(bund);

    // Instanced Rice Stalks blowing in gentle wind
    const stalkCount = isMobile ? 260 : 520;
    const stalkGeo = new THREE.ConeGeometry(0.045, 0.72, 5);
    stalkGeo.translate(0, 0.36, 0);
    const stalkMat = matStandard(PAL.paddyGold, 0.72, 0.04);
    const riceStalks = new THREE.InstancedMesh(stalkGeo, stalkMat, stalkCount);
    const stalkData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < stalkCount; i++) {
      const sx = -6.2 + ((i * 37) % 100) / 100 * 7.8;
      const sz = -2.9 + (Math.floor(i * 1.73) % 100) / 100 * 5.2;
      const hScale = 0.75 + (i % 5) * 0.11;
      stalkData.push({ x: sx, z: sz, h: hScale, phase: sx * 0.9 + sz * 0.6 });
      dummy.position.set(sx, 0.14, sz);
      dummy.scale.set(1, hScale, 1);
      dummy.updateMatrix();
      riceStalks.setMatrixAt(i, dummy.matrix);
    }
    group.add(riceStalks);

    // Pulses & Lentil Raised Beds (+X side)
    const pulseBed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 6.4), soilMat);
    pulseBed.position.set(4.6, 0.1, -0.4);
    group.add(pulseBed);

    const pulseBushMat = matStandard(PAL.paddyGreen, 0.8, 0.03);
    const podMat = matStandard(PAL.grainGold, 0.55, 0.12);
    const spiceMat = matStandard(PAL.chiliRed, 0.48, 0.15);

    for (let r = -2.2; r <= 2.2; r += 0.9) {
      for (let c = 3.1; c <= 6.1; c += 0.72) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), pulseBushMat);
        bush.position.set(c, 0.36, r);
        bush.castShadow = true;
        group.add(bush);

        const isSpiceRow = r > 0.2;
        const pod = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 6, 5),
          isSpiceRow ? spiceMat : podMat
        );
        pod.position.set(c + 0.08, 0.48, r + 0.06);
        group.add(pod);
      }
    }

    // Stylized Harvesting Farmers (warm ivory + copper turbans)
    const farmers = [];
    function addFarmer(x, z, rotY) {
      const f = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.62, 10), kurtaMat);
      torso.position.y = 0.62;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinMat);
      head.position.y = 1.06;
      const turban = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.06, 8, 16), turbanMat);
      turban.rotation.x = Math.PI / 2;
      turban.position.y = 1.14;
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.4, 8), kurtaMat);
      legs.position.y = 0.2;

      const armPivot = new THREE.Group();
      armPivot.position.set(0.12, 0.85, 0.14);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), skinMat);
      arm.position.set(0, -0.18, 0.1);
      arm.rotation.x = -0.6;
      const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.38, 7), stalkMat);
      sheaf.position.set(0, -0.34, 0.24);
      armPivot.add(arm, sheaf);

      f.add(legs, torso, head, turban, armPivot);
      f.position.set(x, 0.15, z);
      f.rotation.y = rotY;
      f.userData.armPivot = armPivot;
      group.add(f);
      farmers.push(f);
    }

    addFarmer(-1.1, 0.6, 0.9);
    addFarmer(0.5, -1.3, 2.2);
    addFarmer(3.2, 1.3, -1.2);

    // Harvested Baskets & Woven Grain Sacks along bund
    for (let i = 0; i < 3; i++) {
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.34, 12), woodMat);
      basket.position.set(2.1, 0.38, -1.6 + i * 1.45);
      basket.castShadow = true;
      const grainTop = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), podMat);
      grainTop.scale.set(1, 0.45, 1);
      grainTop.position.set(2.1, 0.54, -1.6 + i * 1.45);
      group.add(basket, grainTop);
    }

    group.userData.update = function (timeSec, s) {
      // Natural breeze ripple across rice field
      for (let i = 0; i < stalkCount; i++) {
        const d = stalkData[i];
        const sway = Math.sin(timeSec * 1.85 + d.phase) * 0.16;
        dummy.position.set(d.x, 0.14, d.z);
        dummy.rotation.set(sway * 0.5, 0, sway);
        dummy.scale.set(1, d.h, 1);
        dummy.updateMatrix();
        riceStalks.setMatrixAt(i, dummy.matrix);
      }
      riceStalks.instanceMatrix.needsUpdate = true;

      farmers.forEach((f, idx) => {
        const bob = Math.sin(timeSec * 2.2 + idx * 1.4 + s * 4);
        f.rotation.x = 0.22 + bob * 0.08;
        f.userData.armPivot.rotation.x = bob * 0.35;
      });
    };

    return group;
  }

  /**
   * SCENE 2 — PRODUCT PROCESSING
   * Grain cleaning hopper, vibrating grading sieves, optical inspection light-bridge & rotary polishers.
   */
  function createProcessingPlantScene() {
    const group = new THREE.Group();
    const floorMat = matStandard(0xe6e1db, 0.72, 0.08);
    const steelMat = matStandard(0x7c746e, 0.35, 0.68);
    const copperMat = matStandard(PAL.copperBright, 0.38, 0.42);
    const ivoryMat = matStandard(PAL.ivory, 0.35, 0.18);
    const grainMat = matStandard(PAL.grainGold, 0.55, 0.1);
    const scanGlowMat = new THREE.MeshStandardMaterial({
      color: PAL.amberGlow,
      emissive: 0xc45b3d,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.78
    });

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.26, 36), floorMat);
    floor.position.y = -0.13;
    floor.receiveShadow = true;
    group.add(floor);

    // Tall Stainless Steel Intake Hopper Silo
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.3, 20), steelMat);
    silo.position.set(-3.4, 2.75, 0);
    silo.castShadow = true;
    const siloCone = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.28, 0.9, 20), copperMat);
    siloCone.position.set(-3.4, 1.25, 0);
    group.add(silo, siloCone);

    // Vibrating Multi-Tier Grading & Sorting Sieve Deck
    const sieveFrame = new THREE.Group();
    sieveFrame.position.set(-0.6, 1.15, 0);
    sieveFrame.rotation.z = -0.12;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 1.55), copperMat);
    tray.castShadow = true;
    const meshBed = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 1.38), ivoryMat);
    meshBed.position.y = 0.16;
    sieveFrame.add(tray, meshBed);
    group.add(sieveFrame);

    // Quality Inspection Optical Arch & Scanner Beam
    const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 0.24), steelMat);
    archLeft.position.set(1.65, 1.2, 0.95);
    const archRight = archLeft.clone();
    archRight.position.z = -0.95;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 2.2), copperMat);
    archTop.position.set(1.65, 2.45, 0);
    const scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 1.7), scanGlowMat);
    scanBeam.rotation.y = Math.PI / 2;
    scanBeam.position.set(1.65, 1.5, 0);
    group.add(archLeft, archRight, archTop, scanBeam);

    // Twin Rotating Polishing / Grading Drums
    const rollers = [];
    for (let r = 0; r < 2; r++) {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.65, 16), steelMat);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(2.85 + r * 1.05, 0.92 - r * 0.12, 0);
      roller.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 20), copperMat);
      roller.add(ring);
      group.add(roller);
      rollers.push(roller);
    }

    // Output Quality Inspection Collection Bins
    for (let b = -1; b <= 1; b++) {
      const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 0.55, 16), copperMat);
      bin.position.set(4.5, 0.28, b * 1.05);
      const grainPile = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), grainMat);
      grainPile.scale.set(1, 0.45, 1);
      grainPile.position.set(4.5, 0.55, b * 1.05);
      group.add(bin, grainPile);
    }

    // Moving Grain Flow Particles from Hopper -> Sieve -> Inspection -> Bins
    const grains = [];
    const grainGeo = new THREE.SphereGeometry(0.065, 7, 6);
    for (let i = 0; i < 42; i++) {
      const g = new THREE.Mesh(grainGeo, grainMat);
      group.add(g);
      grains.push({ mesh: g, offset: i / 42, zOff: ((i % 7) - 3) * 0.16 });
    }

    group.userData.update = function (timeSec, s) {
      sieveFrame.position.y = 1.15 + Math.sin(timeSec * 24) * 0.025;
      scanBeam.material.opacity = 0.55 + Math.sin(timeSec * 5) * 0.25;
      rollers.forEach((r, idx) => {
        r.rotation.y = timeSec * (idx === 0 ? 3.5 : -3.5) + s * 8;
      });
      grains.forEach((g) => {
        const t = (g.offset + timeSec * 0.36 + s * 0.9) % 1;
        let gx;
        let gy;
        if (t < 0.22) {
          gx = -3.4;
          gy = 1.15 - (t / 0.22) * 0.12;
        } else if (t < 0.72) {
          const u = (t - 0.22) / 0.5;
          gx = -3.1 + u * 5.2;
          gy = 1.38 - u * 0.42 + Math.abs(Math.sin(timeSec * 20 + g.offset * 12)) * 0.06;
        } else {
          const u = (t - 0.72) / 0.28;
          gx = 2.1 + u * 2.4;
          gy = 0.96 - u * 0.4;
        }
        g.mesh.position.set(gx, gy, g.zOff);
      });
    };

    return group;
  }

  /**
   * SCENE 3 — PREMIUM PACKAGING
   * Animated filling spouts, moving conveyor belts with rice bags, pulse sacks & spice cartons + warehouse racks.
   */
  function createPackagingWarehouseScene() {
    const group = new THREE.Group();
    const floorMat = matStandard(0xe8e3dc, 0.75, 0.06);
    const frameMat = matStandard(0x78706a, 0.45, 0.62);
    const beltMat = matStandard(0x3a3634, 0.82, 0.12);
    const copperMat = matStandard(PAL.copperBright, 0.4, 0.35);
    const ivoryMat = matStandard(PAL.ivory, 0.42, 0.1, { map: getMagilBrandingTexture() });
    const burlapMat = matStandard(PAL.burlap, 0.85, 0.04);
    const spiceBoxMat = matStandard(PAL.copper, 0.48, 0.2);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.24, 12), floorMat);
    floor.position.y = -0.12;
    floor.receiveShadow = true;
    group.add(floor);

    // Dual Conveyor Belts
    const beltBody = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.28, 1.5), frameMat);
    beltBody.position.set(0, 0.85, 0.6);
    beltBody.castShadow = true;
    const beltSurface = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.06, 1.28), beltMat);
    beltSurface.position.set(0, 1.0, 0.6);
    group.add(beltBody, beltSurface);

    for (let lx = -4.5; lx <= 4.5; lx += 2.25) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 1.25), frameMat);
      leg.position.set(lx, 0.42, 0.6);
      group.add(leg);
    }

    // Bag Filling Spout Funnel over left side of conveyor
    const fillNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.24, 1.15, 14), copperMat);
    fillNozzle.position.set(-3.2, 2.35, 0.6);
    group.add(fillNozzle);

    // Animated Packages along the Conveyor (Rice Bag, Pulse Sack, Spice Carton cycling cleanly)
    const packages = [];
    for (let i = 0; i < 6; i++) {
      const pkg = new THREE.Group();
      const type = i % 3;
      if (type === 0) {
        // Export Rice Bag
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.52), ivoryMat);
        bag.castShadow = true;
        pkg.add(bag);
      } else if (type === 1) {
        // Plump Burlap Pulse Sack
        const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), burlapMat);
        sack.scale.set(1.2, 0.55, 0.9);
        sack.castShadow = true;
        pkg.add(sack);
      } else {
        // Branded Spice Box
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.54), spiceBoxMat);
        box.castShadow = true;
        const lbl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.56), ivoryMat);
        pkg.add(box, lbl);
      }
      group.add(pkg);
      packages.push({ mesh: pkg, offset: i / 6 });
    }

    // Background High-Bay Warehouse Storage Racks + Palletized Inventory
    for (let rx = -3.8; rx <= 3.8; rx += 3.8) {
      const rackPostL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.8, 1.4), frameMat);
      rackPostL.position.set(rx - 1.5, 1.9, -2.6);
      const rackPostR = rackPostL.clone();
      rackPostR.position.x = rx + 1.5;
      group.add(rackPostL, rackPostR);

      [1.25, 2.65].forEach((shelfY) => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 1.45), copperMat);
        shelf.position.set(rx, shelfY, -2.6);
        group.add(shelf);

        [-0.75, 0.75].forEach((px) => {
          const stack = createAgriculturalCargo();
          stack.scale.set(0.52, 0.52, 0.52);
          stack.position.set(rx + px, shelfY + 0.05, -2.6);
          group.add(stack);
        });
      });
    }

    group.userData.update = function (timeSec, s) {
      packages.forEach((p) => {
        const t = (p.offset + timeSec * 0.16 + s * 0.85) % 1;
        const px = -4.6 + t * 9.2;
        const dropPop = t < 0.16 ? 1.55 - (t / 0.16) * 0.38 : 1.17;
        p.mesh.position.set(px, dropPop, 0.6);
      });
    };

    return group;
  }

  /**
   * SCENE 7 — GLOBAL DELIVERY (Destination International Port Terminal)
   * Arriving ship, unloading gantry crane, landed MAGIL container & retail/export showcase pallets.
   */
  function createDestinationPortScene() {
    const group = new THREE.Group();
    const quayMat = matStandard(0xe4dfd9, 0.72, 0.1);
    const roadMat = matStandard(0xd6d1cb, 0.75, 0.1);

    const quay = new THREE.Mesh(new THREE.BoxGeometry(24, 0.9, 10), quayMat);
    quay.position.set(0, -0.45, 0);
    quay.receiveShadow = true;
    group.add(quay);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 0.35), matStandard(PAL.copperBright, 0.5, 0.2));
    stripe.position.set(0, 0.02, 2.2);
    group.add(stripe);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26),
      matStandard(0xd5dee4, 0.28, 0.52)
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.55, 13);
    group.add(water);

    const ship = createCargoShip();
    ship.scale.set(0.85, 0.85, 0.85);
    ship.position.set(-4.2, -0.6, 8.2);
    ship.rotation.y = 0.08;
    group.add(ship);

    const crane = createGantryCrane();
    crane.position.set(-1.5, 0, 2.4);
    crane.userData.trolley.position.set(0, 6.2, 2.2);
    group.add(crane);

    // Arrived Magil Container beside destination warehouse distribution pallets
    const arrivedContainer = createShippingContainer(PAL.copperBright, 5.2);
    arrivedContainer.position.set(3.2, 0, 0.5);
    arrivedContainer.rotation.y = -0.18;
    arrivedContainer.userData.leftDoor.rotation.y = Math.PI * 0.52;
    arrivedContainer.userData.rightDoor.rotation.y = -Math.PI * 0.52;
    group.add(arrivedContainer);

    const deliveryPallet = createAgriculturalCargo();
    deliveryPallet.position.set(6.4, 0, 1.4);
    deliveryPallet.rotation.y = 0.45;
    group.add(deliveryPallet);

    const yardFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.05, 5), roadMat);
    yardFloor.position.set(0, 0.01, -2.5);
    group.add(yardFloor);

    group.userData.ship = ship;
    group.userData.crane = crane;
    return group;
  }

  /**
   * Procedural 1024x512 Equirectangular Texture highlighting continents + glowing India
   */
  function createEarthCanvasTexture() {
    const W = 1024;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
    oceanGrad.addColorStop(0, "#1c110c");
    oceanGrad.addColorStop(0.5, "#281710");
    oceanGrad.addColorStop(1, "#1c110c");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(245, 238, 230, 0.08)";
    ctx.lineWidth = 1;
    for (let y = 64; y < H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = 64; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    const toPx = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

    const continents = [
      [[-168,66],[-145,70],[-120,71],[-88,72],[-62,54],[-54,47],[-70,42],[-81,26],[-88,30],[-97,26],[-96,19],[-84,11],[-79,8],[-93,15],[-105,20],[-118,33],[-125,49],[-152,60],[-168,66]],
      [[-52,60],[-42,60],[-22,70],[-20,81],[-48,82],[-66,76],[-54,68],[-52,60]],
      [[-78,9],[-62,10],[-50,1],[-35,-6],[-38,-14],[-41,-22],[-48,-28],[-54,-34],[-68,-52],[-73,-54],[-75,-45],[-71,-18],[-81,-5],[-78,9]],
      [[-9,37],[-9,43],[-4,48],[2,51],[8,55],[6,61],[18,70],[42,67],[58,69],[58,54],[45,45],[29,41],[24,38],[15,38],[12,44],[2,40],[-9,37]],
      [[-6,50],[1.5,51],[0,55],[-4,58],[-10,53],[-6,50]],
      [[-17,15],[-12,29],[-5,36],[12,37],[28,32],[33,30],[44,12],[51,12],[44,-2],[39,-16],[34,-26],[22,-34],[16,-33],[13,-16],[9,4],[-7,5],[-17,15]],
      [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17],[44,-25]],
      [[34,32],[29,41],[46,42],[58,54],[60,69],[95,73],[145,71],[175,67],[158,54],[136,44],[124,37],[120,24],[109,16],[104,2],[96,12],[90,22],[86,20],[72,22],[60,25],[49,29],[57,22],[45,13],[36,24],[34,32]],
      [[130,31],[136,34],[141,38],[145,44],[140,45],[136,37],[130,31]],
      [[96,5],[104,0],[106,-6],[116,-8],[116,4],[109,2],[96,5]],
      [[114,-22],[129,-12],[142,-11],[153,-26],[150,-36],[138,-35],[123,-34],[114,-22]],
      [[166,-46],[172,-41],[178,-37],[175,-35],[170,-43],[166,-46]]
    ];

    const indiaPoly = [[68.2,23.8],[71,24.8],[74.5,32.5],[77.5,35.4],[81,30],[88.5,27.8],[95,28],[93,23],[89,21.8],[86.8,20.4],[83.4,17.7],[80.3,13],[77.5,8.1],[74.2,14.5],[72.2,21.5],[68.2,23.8]];

    ctx.fillStyle = "#5a392a";
    ctx.strokeStyle = "rgba(217, 154, 136, 0.72)";
    ctx.lineWidth = 1.6;

    continents.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const [x, y] = toPx(lon, lat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    ctx.save();
    ctx.shadowColor = "rgba(217, 110, 79, 0.95)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#d96e4f";
    ctx.strokeStyle = "#F5EEE6";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    indiaPoly.forEach(([lon, lat], i) => {
      const [x, y] = toPx(lon, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  }

  /**
   * Controls progressive route drawing along any globe route tube
   */
  function setRouteDrawFraction(routeMesh, frac) {
    const clamped = Math.max(0, Math.min(1, frac));
    const idxCount = routeMesh.totalIndices || 0;
    if (idxCount > 0) {
      routeMesh.tube.geometry.setDrawRange(0, Math.floor(idxCount * clamped));
    }
    routeMesh.tube.visible = clamped > 0.01;
    routeMesh.destMarker.visible = clamped > 0.88;
    routeMesh.packet.visible = clamped > 0.06;
  }

  /**
   * Builds rotating 3D Globe with highlighted India + progressive 3D copper routes
   */
  function createWorldGlobe(radius = 2.6, routes = []) {
    const root = new THREE.Group();
    const tex = createEarthCanvasTexture();

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 64, 48),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.62,
        metalness: 0.16
      })
    );
    root.add(sphere);

    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.05, 40, 30),
      new THREE.MeshBasicMaterial({
        color: PAL.copperBright,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide
      })
    );
    root.add(atmo);

    const graticule = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.005, 24, 16),
      new THREE.MeshBasicMaterial({
        color: PAL.ivory,
        wireframe: true,
        transparent: true,
        opacity: 0.06
      })
    );
    root.add(graticule);

    const originVec = latLonToVector3(19.5, 78.9, radius * 1.015);
    const originBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 12),
      new THREE.MeshBasicMaterial({ color: PAL.ivory })
    );
    originBeacon.position.copy(originVec);
    root.add(originBeacon);

    const originRing = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.16, 24),
      new THREE.MeshBasicMaterial({
        color: PAL.copperBright,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      })
    );
    originRing.position.copy(originVec.clone().multiplyScalar(1.005));
    originRing.lookAt(originVec.clone().multiplyScalar(2));
    root.add(originRing);

    const routeMeshes = [];
    routes.forEach((rt, idx) => {
      const startVec = latLonToVector3(19.5, 78.9, radius);
      const endVec = latLonToVector3(rt.lat, rt.lon, radius);
      const midVec = startVec.clone().add(endVec).multiplyScalar(0.5);
      const dist = startVec.distanceTo(endVec);
      const arcHeight = radius + Math.min(1.5, dist * 0.28);
      midVec.normalize().multiplyScalar(arcHeight);

      const curve = new THREE.QuadraticBezierCurve3(startVec, midVec, endVec);
      const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.025, 8, false);
      const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
      const tubeMat = new THREE.MeshBasicMaterial({
        color: PAL.copperBright,
        transparent: true,
        opacity: 0.85
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      root.add(tube);

      const destMarker = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 12, 10),
        new THREE.MeshBasicMaterial({ color: PAL.ivory })
      );
      destMarker.position.copy(endVec.clone().normalize().multiplyScalar(radius * 1.015));
      root.add(destMarker);

      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 10, 8),
        new THREE.MeshBasicMaterial({ color: PAL.ivory })
      );
      root.add(packet);

      routeMeshes.push({
        id: rt.id,
        label: rt.label,
        curve,
        tube,
        tubeMat,
        totalIndices,
        destMarker,
        packet,
        lat: rt.lat,
        lon: rt.lon,
        phase: idx * 0.19
      });
    });

    root.userData.routeMeshes = routeMeshes;
    root.userData.originRing = originRing;
    root.userData.radius = radius;
    return root;
  }

  global.MAGIL_3D = {
    PAL,
    configureRenderer,
    createWarmSkyDome,
    createLightSkyDome,
    createAgriculturalCargo,
    createShippingContainer,
    createCargoTruck,
    createCargoShip,
    createGantryCrane,
    createIndianFarmScene,
    createProcessingPlantScene,
    createPackagingWarehouseScene,
    createDestinationPortScene,
    createWorldGlobe,
    setRouteDrawFraction,
    latLonToVector3
  };
})(window);
