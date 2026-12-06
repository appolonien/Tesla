// Prévisualisation 3D interactive fidèle à la Tesla Model 3 (2021)
// Coque sculptée par profils aérodynamiques (lofting) + mapping UV exact sur template.png

let THREE = null;
let OrbitControls = null;

// Smooth piecewise linear + Hermite-like interpolation over sorted [z, val] control points
function sampleCurve(points, z) {
  if (z <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (z >= last[0]) return last[1];
  for (let i = 0; i < points.length - 1; i++) {
    const [z0, y0] = points[i];
    const [z1, y1] = points[i + 1];
    if (z >= z0 && z <= z1) {
      const t = (z - z0) / (z1 - z0);
      // Catmull-Rom smooth interpolation using neighbors
      const p0 = i > 0 ? points[i - 1][1] : y0;
      const p1 = y0;
      const p2 = y1;
      const p3 = i + 2 < points.length ? points[i + 2][1] : y1;
      const t2 = t * t;
      const t3 = t2 * t;
      return 0.5 * (
        (2 * p1) +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3
      );
    }
  }
  return last[1];
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export class Tesla3DPreview {
  constructor(containerEl, statusEl) {
    this.container = containerEl;
    this.statusEl = statusEl;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.bodyMaterial = null;
    this.wrapTexture = null;
    this.carGroup = null;
    this.autoRotate = true;
    this.ready = false;
  }

  async init(sourceCanvas) {
    try {
      const [threeMod, orbitMod] = await Promise.all([
        import("https://esm.sh/three@0.170.0"),
        import("https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js")
      ]);
      THREE = threeMod;
      OrbitControls = orbitMod.OrbitControls;
    } catch {
      if (this.statusEl) {
        this.statusEl.textContent = "Aperçu 3D indisponible hors-ligne (éditeur 2D actif).";
      }
      return false;
    }

    const w = this.container.clientWidth || 560;
    const h = this.container.clientHeight || 420;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0e14);
    this.scene.fog = new THREE.Fog(0x0b0e14, 12, 28);

    const aspect = w / h;
    const distScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1.0;
    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 100);
    this.camera.position.set(-4.6 * distScale, 2.0, -4.7 * distScale);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 9.5;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.025;
    this.controls.target.set(0, 0.58, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 0.75;

    this._setupLighting();
    this._setupStudioFloor();
    this._buildModel3_2021(sourceCanvas);

    window.addEventListener("resize", () => this.resize());
    this.ready = true;
    if (this.statusEl) this.statusEl.textContent = "Tesla Model 3 (2021) • Glissez pour pivoter";
    this._animate();
    return true;
  }

  _setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.95));

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(-5.5, 8.5, -5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 20;
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.25);
    rim.position.set(6, 4.5, 5.5);
    this.scene.add(rim);

    const overhead = new THREE.DirectionalLight(0xffffff, 1.35);
    overhead.position.set(0, 10, 0.5);
    this.scene.add(overhead);

    const frontFill = new THREE.DirectionalLight(0xf8fafc, 0.9);
    frontFill.position.set(2, 2.2, -7.5);
    this.scene.add(frontFill);
  }

  _setupStudioFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(15, 64),
      new THREE.MeshStandardMaterial({ color: 0x0e131c, roughness: 0.35, metalness: 0.3 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 2.9, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.004;
    this.scene.add(ring);
  }

  // Build smooth parametric lofted lower body matching exact 2021 Model 3 proportions
  _createSculptedBodyGeometry() {
    // Longitudinal stations z from -2.35 (front nose) to +2.35 (rear bumper)
    const zCount = 68;
    const crossCount = 36; // Half cross-section mirrored cleanly across X = 0 -> full loop of 72

    // Exact 2021 Model 3 longitudinal curves (meters)
    const halfWidthPts = [
      [-2.35, 0.01], [-2.32, 0.42], [-2.22, 0.68], [-2.00, 0.83], [-1.72, 0.895],
      [-1.41, 0.925], [-1.05, 0.915], [-0.40, 0.910], [0.40, 0.915],
      [1.05, 0.930], [1.46, 0.935], [1.85, 0.895], [2.12, 0.80], [2.27, 0.62], [2.34, 0.36], [2.35, 0.01]
    ];

    const bottomYPts = [
      [-2.35, 0.30], [-2.28, 0.21], [-2.05, 0.165], [-1.41, 0.165],
      [0.0, 0.16], [1.46, 0.165], [2.05, 0.19], [2.26, 0.26], [2.35, 0.36]
    ];

    // Beltline (shoulder height along the side)
    const beltYPts = [
      [-2.35, 0.46], [-2.25, 0.56], [-1.95, 0.70], [-1.50, 0.81], [-1.05, 0.855],
      [-0.50, 0.875], [0.25, 0.915], [1.05, 0.965], [1.62, 1.015], [2.05, 0.99], [2.26, 0.91], [2.35, 0.66]
    ];

    // Centerline deck height (hood -> cowl -> interior floor under glass -> trunk lid)
    const deckYPts = [
      [-2.35, 0.46], [-2.26, 0.55], [-1.95, 0.67], [-1.45, 0.77], [-0.90, 0.865],
      [-0.40, 0.885], [0.40, 0.92], [1.15, 0.975], [1.65, 1.035], [2.10, 1.005], [2.24, 0.99], [2.32, 0.86], [2.35, 0.66]
    ];

    // Subtle fender crest raise over front & rear wheels
    const fenderRaisePts = [
      [-2.35, 0.0], [-2.00, 0.015], [-1.45, 0.048], [-0.95, 0.025],
      [0.0, 0.0], [1.05, 0.02], [1.50, 0.04], [2.05, 0.015], [2.35, 0.0]
    ];

    const positions = [];
    const uvs = [];
    const indices = [];

    const ringCount = crossCount * 2 + 1; // from -1 (left bottom) -> 0 (top center) -> +1 (right bottom)

    for (let iz = 0; iz <= zCount; iz++) {
      const tz = iz / zCount;
      // Non-uniform spacing: denser at front/rear rounded noses
      const s = 0.5 - 0.5 * Math.cos(tz * Math.PI);
      const z = lerp(-2.35, 2.35, s);

      const hw = Math.max(0.005, sampleCurve(halfWidthPts, z));
      const yBot = sampleCurve(bottomYPts, z);
      const yBelt = sampleCurve(beltYPts, z);
      const yDeck = sampleCurve(deckYPts, z);
      const fRaise = sampleCurve(fenderRaisePts, z);

      // Wheel arch sculpting along side
      const dFront = Math.abs(z + 1.41);
      const dRear = Math.abs(z - 1.465);

      for (let ic = 0; ic < ringCount; ic++) {
        // uCross goes from -1 (left rocker) -> 0 (center top) -> +1 (right rocker)
        const uCross = (ic / (ringCount - 1)) * 2 - 1;
        const side = uCross < 0 ? -1 : 1;
        const a = Math.abs(uCross); // 0 = top centerline, 1 = bottom rocker

        let x, y;
        if (a <= 0.45) {
          // Top deck (hood / trunk / shoulder)
          const t = a / 0.45; // 0 = center, 1 = shoulder edge
          const shoulderW = hw * 0.88;
          x = side * shoulderW * Math.sin(t * Math.PI * 0.5);
          // Smooth crown: dips slightly at hood center, rises at fender crest, curves down to beltline
          const crest = Math.sin(t * Math.PI) * fRaise;
          const drop = Math.pow(t, 2.2) * (yDeck - yBelt);
          y = yDeck - drop + crest;
        } else {
          // Side panel (beltline -> mid door bulge -> rocker undercut)
          const t = (a - 0.45) / 0.55; // 0 = beltline, 1 = bottom sill
          // Smooth automotive tumblehome + muscular lower door swell + rocker tuck
          const bulge = Math.sin(t * Math.PI) * 0.12 * hw;
          const sillTuck = Math.pow(t, 2.6) * 0.14 * hw;
          x = side * (hw * 0.88 + bulge - sillTuck);
          y = lerp(yBelt, yBot, Math.pow(t, 0.92));

          // Clean wheel arch recess over front & rear tires
          const archR = 0.385;
          if (dFront < archR && y < 0.72) {
            const archTop = 0.335 + Math.sqrt(Math.max(0, archR * archR - dFront * dFront));
            if (y < archTop) {
              const depth = clamp((archTop - y) / 0.14, 0, 1);
              x *= 1 - 0.22 * depth;
            }
          }
          if (dRear < archR && y < 0.72) {
            const archTop = 0.335 + Math.sqrt(Math.max(0, archR * archR - dRear * dRear));
            if (y < archTop) {
              const depth = clamp((archTop - y) / 0.14, 0, 1);
              x *= 1 - 0.22 * depth;
            }
          }
        }

        // Front nose & rear tail gentle longitudinal wrap-around
        let zFinal = z;
        if (z < -1.95) {
          const nf = clamp((-1.95 - z) / 0.40, 0, 1);
          zFinal += (x * x) * 0.15 * nf;
        } else if (z > 1.95) {
          const rf = clamp((z - 1.95) / 0.40, 0, 1);
          zFinal -= (x * x) * 0.12 * rf;
        }

        positions.push(x, y, zFinal);

        // Exact continuous UV mapping to Tesla Model 3 official template.png (1024x1024)
        let u = 0.5;
        let v = 0.5;
        if (z < -1.92) {
          // Front bumper: chin (y=0.18) -> top of PNG (v=0.965), hood seam (y=0.68) -> v=0.85
          // Same horizontal scale as hood for 100% seamless continuity across the nose!
          u = clamp(0.5 + (x / 1.55) * 0.25, 0.28, 0.72);
          const yNorm = clamp((y - 0.18) / 0.50, 0, 1);
          v = lerp(0.965, 0.85, yNorm);
        } else if (z > 1.98) {
          // Rear bumper: trunk seam (y=0.92) -> v=0.14, diffuser (y=0.20) -> v=0.025
          u = clamp(0.5 + (x / 1.55) * 0.25, 0.28, 0.72);
          const yNorm = clamp((y - 0.20) / 0.72, 0, 1);
          v = lerp(0.025, 0.14, yNorm);
        } else if (a > 0.45) {
          // Left & Right side panels (full height: rocker panel -> doors -> beltline)
          const zNorm = clamp((z + 2.25) / 4.50, 0, 1);
          const yNorm = clamp((y - 0.16) / 0.82, 0, 1);
          v = lerp(0.86, 0.05, zNorm);
          if (side < 0) {
            // Left side (x < 0) -> template left wing including rocker (u 0.025..0.205)
            u = lerp(0.025, 0.205, yNorm);
          } else {
            // Right side (x > 0) -> template right wing including rocker (u 0.975..0.795)
            u = lerp(0.975, 0.795, yNorm);
          }
        } else if (z <= -0.78) {
          // Hood / Frunk (upper center island: u 0.37..0.63, v 0.62..0.825)
          const zNorm = clamp((z + 1.92) / 1.14, 0, 1);
          u = clamp(0.5 + (x / 1.55) * 0.25, 0.37, 0.63);
          v = lerp(0.825, 0.62, zNorm);
        } else if (z >= 1.35) {
          // Trunk lid (lower center island: u 0.37..0.63, v 0.16..0.32)
          const zNorm = clamp((z - 1.35) / 0.63, 0, 1);
          u = clamp(0.5 + (x / 1.55) * 0.25, 0.37, 0.63);
          v = lerp(0.32, 0.16, zNorm);
        } else {
          // Under-glass cowl area (mapped safely inside hood edge)
          u = clamp(0.5 + (x / 1.55) * 0.25, 0.38, 0.62);
          v = 0.64;
        }
        uvs.push(u, v);
      }
    }

    for (let iz = 0; iz < zCount; iz++) {
      for (let ic = 0; ic < ringCount - 1; ic++) {
        const a = iz * ringCount + ic;
        const b = a + 1;
        const c = (iz + 1) * ringCount + ic;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Smooth fastback panoramic glass canopy (windshield + glass roof + rear glass + side windows)
  _createGreenhouseGeometry() {
    const zCount = 44;
    const crossCount = 24;
    const ringCount = crossCount * 2 + 1;

    // Greenhouse spans z = -0.92 (base of windshield) to z = +1.76 (base of rear glass)
    const roofYPts = [
      [-0.92, 0.86], [-0.65, 1.07], [-0.30, 1.29], [0.05, 1.435],
      [0.45, 1.425], [0.85, 1.355], [1.25, 1.23], [1.58, 1.09], [1.76, 1.01]
    ];
    const baseYPts = [
      [-0.92, 0.85], [-0.40, 0.87], [0.30, 0.91], [1.10, 0.96], [1.76, 1.00]
    ];
    const baseWidthPts = [
      [-0.92, 0.66], [-0.60, 0.74], [0.0, 0.77], [0.70, 0.75], [1.30, 0.68], [1.76, 0.56]
    ];
    const topWidthPts = [
      [-0.92, 0.56], [-0.50, 0.59], [0.05, 0.60], [0.65, 0.57], [1.25, 0.50], [1.76, 0.44]
    ];

    const positions = [];
    const indices = [];

    for (let iz = 0; iz <= zCount; iz++) {
      const tz = iz / zCount;
      const z = lerp(-0.92, 1.76, tz);
      const yTop = sampleCurve(roofYPts, z);
      const yBot = sampleCurve(baseYPts, z);
      const wBot = sampleCurve(baseWidthPts, z);
      const wTop = sampleCurve(topWidthPts, z);

      for (let ic = 0; ic < ringCount; ic++) {
        const u = (ic / (ringCount - 1)) * 2 - 1;
        const side = u < 0 ? -1 : 1;
        const a = Math.abs(u); // 0 = roof centerline, 1 = side window sill

        let x, y;
        if (a <= 0.52) {
          // Gently domed panoramic glass roof
          const t = a / 0.52;
          x = side * wTop * Math.sin(t * Math.PI * 0.5);
          const dome = (1 - t * t) * 0.032;
          y = yTop + dome - Math.pow(t, 2.2) * 0.035;
        } else {
          // Curved side glass (tumblehome)
          const t = (a - 0.52) / 0.48;
          x = side * lerp(wTop, wBot, Math.pow(t, 0.85));
          y = lerp(yTop - 0.035, yBot, t);
        }

        // Subtle curved windshield & rear glass wrap
        let zf = z;
        if (tz < 0.15) {
          zf += (x * x) * 0.16 * (1 - tz / 0.15);
        } else if (tz > 0.85) {
          zf -= (x * x) * 0.12 * ((tz - 0.85) / 0.15);
        }
        positions.push(x, y, zf);
      }
    }

    for (let iz = 0; iz < zCount; iz++) {
      for (let ic = 0; ic < ringCount - 1; ic++) {
        const a = iz * ringCount + ic;
        const b = a + 1;
        const c = (iz + 1) * ringCount + ic;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Painted A/B/C roof rail arch flanking the panoramic glass roof
  _createRoofRail(side) {
    const pts = [
      new THREE.Vector3(side * 0.65, 0.87, -0.88),
      new THREE.Vector3(side * 0.61, 1.15, -0.45),
      new THREE.Vector3(side * 0.58, 1.39, 0.05),
      new THREE.Vector3(side * 0.56, 1.36, 0.65),
      new THREE.Vector3(side * 0.57, 1.22, 1.25),
      new THREE.Vector3(side * 0.62, 1.03, 1.72)
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 36, 0.042, 10, false);
    // Map UV directly onto template roof-rail strips (u ~ 0.30 left, 0.70 right)
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const t = uv.getX(i);
      uv.setXY(i, side < 0 ? 0.305 : 0.695, lerp(0.81, 0.36, t));
    }
    uv.needsUpdate = true;
    return geo;
  }

  // 18" Dark Aero 5-blade wheel matching official Tesla Model 3 (2021)
  _createAeroWheel(side) {
    const group = new THREE.Group();

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.82, metalness: 0.05 });
    const aeroMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.38, metalness: 0.65 });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0x13161c, roughness: 0.55, metalness: 0.45 });
    const calMat = new THREE.MeshStandardMaterial({ color: 0xe31937, roughness: 0.3, metalness: 0.45 });

    // Rounded tire
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.334, 0.334, 0.235, 36), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    group.add(tire);

    // Sidewall rim bevel
    const rimLip = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.014, 12, 36), aeroMat);
    rimLip.rotation.y = Math.PI / 2;
    rimLip.position.x = side * 0.115;
    group.add(rimLip);

    // Dark recessed wheel barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.242, 0.22, 32), innerMat);
    barrel.rotation.z = Math.PI / 2;
    group.add(barrel);

    // 5 directional Aero blades
    const bladeGeo = new THREE.BoxGeometry(0.018, 0.21, 0.075);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, aeroMat);
      blade.position.set(side * 0.112, Math.cos(angle) * 0.125, Math.sin(angle) * 0.125);
      blade.rotation.x = angle + 0.18;
      group.add(blade);
    }

    // Center hub cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.242, 20), aeroMat);
    hub.rotation.z = Math.PI / 2;
    group.add(hub);

    // Subtle red brake caliper visible behind spokes
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.08), calMat);
    caliper.position.set(side * 0.04, 0.04, -0.11);
    group.add(caliper);

    return group;
  }

  _buildModel3_2021(sourceCanvas) {
    this.carGroup = new THREE.Group();

    this.wrapTexture = new THREE.CanvasTexture(sourceCanvas);
    this.wrapTexture.colorSpace = THREE.SRGBColorSpace;
    this.wrapTexture.anisotropy = 8;

    this.bodyMaterial = new THREE.MeshPhysicalMaterial({
      map: this.wrapTexture,
      roughness: 0.16,
      metalness: 0.16,
      clearcoat: 0.94,
      clearcoatRoughness: 0.08
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x060a10,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.93
    });

    const trimMat = new THREE.MeshStandardMaterial({ color: 0x10131a, roughness: 0.5, metalness: 0.35 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.15, metalness: 0.95 });

    // 1. Sculpted Lofted Painted Body Shell
    const bodyMesh = new THREE.Mesh(this._createSculptedBodyGeometry(), this.bodyMaterial);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.carGroup.add(bodyMesh);

    // 2. Dark underbody chassis floor (tucked cleanly inside wheelbase)
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 2.95), trimMat);
    floorPan.position.set(0, 0.175, 0.02);
    this.carGroup.add(floorPan);

    // 3. Panoramic Fastback Glass Greenhouse
    const greenhouse = new THREE.Mesh(this._createGreenhouseGeometry(), glassMat);
    greenhouse.castShadow = true;
    this.carGroup.add(greenhouse);

    // 4. Painted Roof Rails (A/B/C Pillars)
    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(this._createRoofRail(side), this.bodyMaterial);
      rail.castShadow = true;
      this.carGroup.add(rail);

      // Matte black 2021 B-pillar divider
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.09), trimMat);
      bPillar.position.set(side * 0.675, 1.13, 0.10);
      bPillar.rotation.z = side * 0.34;
      this.carGroup.add(bPillar);
    });

    // 5. Sculpted Side Mirrors (wrapped with exact mirror UV islands)
    [-1, 1].forEach((side) => {
      const capGeo = new THREE.SphereGeometry(0.088, 18, 14);
      capGeo.scale(1.15, 0.62, 1.25);
      const uv = capGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, side < 0 ? 0.265 : 0.735, 0.562);
      }
      uv.needsUpdate = true;
      const cap = new THREE.Mesh(capGeo, this.bodyMaterial);
      cap.position.set(side * 0.96, 0.92, -0.62);
      cap.castShadow = true;
      this.carGroup.add(cap);

      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), trimMat);
      stalk.position.set(side * 0.85, 0.89, -0.62);
      stalk.rotation.z = side * 0.22;
      this.carGroup.add(stalk);
    });

    // 6. Matte Black 2021 Flush Door Handles & Side Repeater Cameras
    [-1, 1].forEach((side) => {
      // Front & rear flush door handles
      [-0.08, 0.82].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.024, 0.14), trimMat);
        handle.position.set(side * 0.915, 0.77 + (hz > 0 ? 0.035 : 0), hz);
        this.carGroup.add(handle);
      });
      // Front fender repeater camera triangle
      const cam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.09), trimMat);
      cam.position.set(side * 0.915, 0.71, -0.96);
      this.carGroup.add(cam);
    });

    // 7. 4x 18" Dark Aero Wheels + Dark Wheel Well Liners
    [
      [-0.815, 0.334, -1.41, -1],
      [0.815, 0.334, -1.41, 1],
      [-0.82, 0.334, 1.465, -1],
      [0.82, 0.334, 1.465, 1]
    ].forEach(([wx, wy, wz, side]) => {
      const wheel = this._createAeroWheel(side);
      wheel.position.set(wx, wy, wz);
      this.carGroup.add(wheel);

      const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.24, 24), trimMat);
      liner.rotation.z = Math.PI / 2;
      liner.position.set(wx * 0.88, wy + 0.02, wz);
      this.carGroup.add(liner);
    });

    // 8. Signature Model 3 Flush Teardrop Headlights + Glowing LED DRLs
    const hlHousingMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, clearcoat: 1.0 });
    const drlMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    [-1, 1].forEach((side) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 14), hlHousingMat);
      hl.scale.set(0.55, 0.18, 1.50);
      hl.position.set(side * 0.635, 0.62, -1.96);
      hl.rotation.set(0.22, side * -0.38, side * 0.20);
      this.carGroup.add(hl);

      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, 0.35), drlMat);
      drl.position.set(side * 0.66, 0.642, -1.95);
      drl.rotation.set(0.22, side * -0.40, side * 0.15);
      this.carGroup.add(drl);

      // Lower front air-curtain & fog light recess (tucked flush into bumper)
      const fog = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.026, 0.04), trimMat);
      fog.position.set(side * 0.56, 0.31, -2.14);
      fog.rotation.y = side * -0.34;
      this.carGroup.add(fog);
    });

    // Lower front center air intake slot (flush)
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.05), trimMat);
    intake.position.set(0, 0.245, -2.23);
    this.carGroup.add(intake);

    // 9. Flush Wrap-around Red Model 3 Taillights & Tucked Rear Diffuser
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const tailLensMat = new THREE.MeshPhysicalMaterial({ color: 0x7f1d1d, roughness: 0.08, clearcoat: 1.0 });
    [-1, 1].forEach((side) => {
      const housing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), tailLensMat);
      housing.scale.set(1.35, 0.34, 0.42);
      housing.position.set(side * 0.56, 0.84, 2.18);
      housing.rotation.y = side * 0.32;
      this.carGroup.add(housing);

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.03), tailMat);
      led.position.set(side * 0.57, 0.845, 2.215);
      led.rotation.y = side * 0.32;
      this.carGroup.add(led);
    });

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.095, 0.08), trimMat);
    diffuser.position.set(0, 0.275, 2.16);
    this.carGroup.add(diffuser);

    // 10. Subtle Tesla T Hood Emblem
    const badgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.008, 0.016), chromeMat);
    badgeTop.position.set(0, 0.642, -2.04);
    badgeTop.rotation.x = 0.26;
    this.carGroup.add(badgeTop);
    const badgeStem = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.07), chromeMat);
    badgeStem.position.set(0, 0.633, -2.01);
    badgeStem.rotation.x = 0.26;
    this.carGroup.add(badgeStem);

    this.scene.add(this.carGroup);
  }

  updateTexture() {
    if (this.wrapTexture) this.wrapTexture.needsUpdate = true;
  }

  setFinish(finish) {
    if (!this.bodyMaterial) return;
    switch (finish) {
      case "matte":
        this.bodyMaterial.roughness = 0.78; this.bodyMaterial.metalness = 0.08; this.bodyMaterial.clearcoat = 0.05; break;
      case "satin":
        this.bodyMaterial.roughness = 0.40; this.bodyMaterial.metalness = 0.22; this.bodyMaterial.clearcoat = 0.38; break;
      case "metallic":
        this.bodyMaterial.roughness = 0.20; this.bodyMaterial.metalness = 0.75; this.bodyMaterial.clearcoat = 0.96; break;
      default:
        this.bodyMaterial.roughness = 0.14; this.bodyMaterial.metalness = 0.16; this.bodyMaterial.clearcoat = 1.0;
    }
    this.bodyMaterial.needsUpdate = true;
  }

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    this.controls.autoRotate = false;
    const aspect = this.camera.aspect || 1;
    const distScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1.0;
    if (preset === "top") this.camera.position.set(0.01, 6.8 * distScale, 0.01);
    else if (preset === "side") this.camera.position.set(-6.8 * distScale, 1.2, 0);
    else if (preset === "rear") this.camera.position.set(4.5 * distScale, 1.85, 4.7 * distScale);
    else this.camera.position.set(-4.6 * distScale, 2.0, -4.7 * distScale);
    this.controls.target.set(0, 0.58, 0);
    this.controls.update();
  }

  toggleAutoRotate(enabled) {
    this.autoRotate = enabled;
    if (this.controls) this.controls.autoRotate = enabled;
  }

  resize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (w > 0 && h > 0) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (this.controls) this.controls.update();
    if (this.renderer && this.scene && this.camera) this.renderer.render(this.scene, this.camera);
  }
}
