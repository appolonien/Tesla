// Prévisualisation 3D interactive fidèle à la Tesla Model 3 (2021)
// avec mapping UV exact vers les panneaux du gabarit officiel (template.png)

let THREE = null;
let OrbitControls = null;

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
    this.scene.fog = new THREE.Fog(0x0b0e14, 11, 26);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    this.camera.position.set(4.15, 1.75, -4.35);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 9.5;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.target.set(0, 0.56, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 0.9;

    this._setupLighting();
    this._setupStudioFloor();
    this._buildModel3_2021(sourceCanvas);

    window.addEventListener("resize", () => this.resize());
    this.ready = true;
    if (this.statusEl) this.statusEl.textContent = "Model 3 (2021) 3D • Glissez pour pivoter";
    this._animate();
    return true;
  }

  _setupLighting() {
    this.scene.add(new THREE.AmbientLight(0xe2e8f0, 0.8));

    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(5, 8, -5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.25);
    rim.position.set(-6, 4, 5);
    this.scene.add(rim);

    const overhead = new THREE.DirectionalLight(0xffffff, 1.2);
    overhead.position.set(0, 10, 0);
    this.scene.add(overhead);

    const frontFill = new THREE.DirectionalLight(0xf8fafc, 0.75);
    frontFill.position.set(0, 2.5, -7);
    this.scene.add(frontFill);
  }

  _setupStudioFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.MeshStandardMaterial({ color: 0x0f141d, roughness: 0.42, metalness: 0.25 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 2.9, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    this.scene.add(ring);
  }

  // Exact UV projection matching teslamotors/custom-wraps/model3/template.png
  _mapModel3UVs(geom) {
    geom.computeVertexNormals();
    const pos = geom.attributes.position;
    const norm = geom.attributes.normal;
    const uv = geom.attributes.uv;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i); // -2.35 (front) .. +2.35 (rear)
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);

      let u = 0.5;
      let v = 0.5;

      // Side panels (left: x < 0 -> u in [0.05, 0.21], right: x > 0 -> u in [0.79, 0.95])
      if (Math.abs(nx) > 0.45 && Math.abs(x) > 0.65) {
        const zNorm = THREE.MathUtils.clamp((z + 2.35) / 4.7, 0, 1); // 0=front, 1=rear
        const yNorm = THREE.MathUtils.clamp((y - 0.2) / 0.72, 0, 1);
        v = THREE.MathUtils.lerp(0.84, 0.08, zNorm);
        if (x < 0) {
          u = THREE.MathUtils.lerp(0.06, 0.20, yNorm);
        } else {
          u = THREE.MathUtils.lerp(0.94, 0.80, yNorm);
        }
      } else if (z < -1.82 && nz < -0.35) {
        // Front bumper
        u = THREE.MathUtils.clamp(0.5 + (x / 1.85) * 0.42, 0.28, 0.72);
        v = THREE.MathUtils.clamp(0.85 + ((y - 0.22) / 0.52) * 0.11, 0.85, 0.96);
      } else if (z > 1.82 && nz > 0.35) {
        // Rear bumper
        u = THREE.MathUtils.clamp(0.5 + (x / 1.85) * 0.42, 0.28, 0.72);
        v = THREE.MathUtils.clamp(0.02 + ((y - 0.25) / 0.58) * 0.09, 0.02, 0.11);
      } else if (z < -0.65 && ny > 0.2) {
        // Hood / Frunk
        const zNorm = THREE.MathUtils.clamp((z + 2.2) / 1.55, 0, 1); // 0=front, 1=windshield
        u = THREE.MathUtils.clamp(0.5 + (x / 1.5) * 0.24, 0.37, 0.63);
        v = THREE.MathUtils.lerp(0.81, 0.62, zNorm);
      } else if (z > 1.25 && ny > 0.2) {
        // Trunk lid
        const zNorm = THREE.MathUtils.clamp((z - 1.25) / 1.0, 0, 1);
        u = THREE.MathUtils.clamp(0.5 + (x / 1.5) * 0.24, 0.37, 0.63);
        v = THREE.MathUtils.lerp(0.32, 0.14, zNorm);
      } else {
        // Fallback planar projection
        u = THREE.MathUtils.clamp(0.5 + x / 2.2, 0.36, 0.64);
        v = THREE.MathUtils.clamp(0.5 - z / 4.8, 0.05, 0.95);
      }

      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
  }

  _buildModel3_2021(sourceCanvas) {
    this.carGroup = new THREE.Group();

    this.wrapTexture = new THREE.CanvasTexture(sourceCanvas);
    this.wrapTexture.colorSpace = THREE.SRGBColorSpace;
    this.wrapTexture.anisotropy = 8;

    this.bodyMaterial = new THREE.MeshPhysicalMaterial({
      map: this.wrapTexture,
      roughness: 0.16,
      metalness: 0.15,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x070b12,
      roughness: 0.04,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9
    });

    const trimMat = new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.55, metalness: 0.35 });

    // 1. Sculpted Lower Body Shell (4.69m x 1.85m, Model 3 2021 silhouette)
    const bodyGeo = new THREE.BoxGeometry(1.85, 0.56, 4.66, 32, 12, 52);
    const pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i); // -0.28 .. +0.28
      let z = pos.getZ(i); // -2.33 .. +2.33

      const zNorm = z / 2.33; // -1 front, +1 rear
      // Plan-view taper at nose & tail
      const taper = 1 - 0.17 * Math.pow(Math.abs(zNorm), 2.5);
      x *= taper;

      // Tumblehome (upper beltline narrows slightly)
      if (y > 0) x *= 1 - (y / 0.28) * 0.055;

      // Sculpted Model 3 low nose & sloped hood (-z)
      if (z < -0.75) {
        const f = Math.abs(z + 0.75) / 1.58;
        if (y > 0) {
          // Center hood dips lower than front fender peaks
          const centerDip = Math.max(0, 1 - Math.abs(x) / 0.72);
          y -= f * (0.14 + 0.045 * centerDip);
        }
        // Rounded front bumper chin
        if (z < -2.1) {
          z += Math.pow(Math.abs(x) / 0.92, 2) * 0.14;
        }
      }

      // Rear fastback decklid & integrated ducktail spoiler (+z)
      if (z > 1.35 && y > 0) {
        const r = (z - 1.35) / 0.98;
        y += 0.045 - r * 0.03;
        if (z > 2.15) y += 0.02; // Ducktail lip
      }

      // Subtle rocker panel undercut
      if (y < -0.18) {
        x *= 0.95;
      }

      // Wheel arch cutouts (front z=-1.42, rear z=+1.42)
      const distFront = Math.hypot(z + 1.42, (y + 0.16) * 0.9);
      const distRear = Math.hypot(z - 1.42, (y + 0.16) * 0.9);
      if (Math.abs(x) > 0.72 && (distFront < 0.39 || distRear < 0.39)) {
        x *= 0.86;
      }

      pos.setXYZ(i, x, y + 0.54, z);
    }
    this._mapModel3UVs(bodyGeo);

    const bodyMesh = new THREE.Mesh(bodyGeo, this.bodyMaterial);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.carGroup.add(bodyMesh);

    // 2. Model 3 Fastback Panoramic Glass Greenhouse
    const cabinGeo = new THREE.BoxGeometry(1.50, 0.52, 2.55, 24, 10, 32);
    const cPos = cabinGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      let x = cPos.getX(i);
      let y = cPos.getY(i); // -0.26 .. +0.26
      let z = cPos.getZ(i); // -1.275 .. +1.275

      const yNorm = (y + 0.26) / 0.52; // 0 bottom .. 1 roof
      // Sleek inward greenhouse taper
      x *= 1 - yNorm * 0.19;

      // Swept windshield (-z) and continuous fastback rear glass (+z)
      if (z < -0.25) {
        const wf = Math.abs(z + 0.25) / 1.025;
        y -= Math.pow(wf, 1.45) * 0.23 * yNorm;
        z += yNorm * 0.28 * wf;
      } else if (z > 0.15) {
        const rf = (z - 0.15) / 1.125;
        y -= Math.pow(rf, 1.35) * 0.27 * yNorm;
        z -= yNorm * 0.22 * rf;
      }

      // Roof crown arch
      if (y > 0.15) {
        y += (1 - Math.pow(x / 0.75, 2)) * 0.035;
      }

      cPos.setXYZ(i, x, y + 0.98, z + 0.14);
    }
    cabinGeo.computeVertexNormals();
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
    cabinMesh.castShadow = true;
    this.carGroup.add(cabinMesh);

    // 3. Painted Roof Rails (A/B/C Pillars) mapped to template inner rails
    [-1, 1].forEach((side) => {
      const railGeo = new THREE.BoxGeometry(0.08, 0.055, 2.1, 4, 2, 16);
      const rPos = railGeo.attributes.position;
      const rUv = railGeo.attributes.uv;
      for (let i = 0; i < rPos.count; i++) {
        let rx = rPos.getX(i);
        let ry = rPos.getY(i);
        let rz = rPos.getZ(i);
        const zn = (rz + 1.05) / 2.1; // 0 front .. 1 rear
        // Follow roof arch
        ry += Math.sin(zn * Math.PI) * 0.12 - (zn > 0.5 ? (zn - 0.5) * 0.24 : (0.5 - zn) * 0.16);
        rx += side * (0.61 - Math.sin(zn * Math.PI) * 0.03);
        rPos.setXYZ(i, rx, ry + 1.11, rz + 0.14);
        rUv.setXY(i, side < 0 ? 0.30 : 0.70, THREE.MathUtils.lerp(0.80, 0.36, zn));
      }
      railGeo.computeVertexNormals();
      rUv.needsUpdate = true;
      this.carGroup.add(new THREE.Mesh(railGeo, this.bodyMaterial));
    });

    // 4. Side Mirrors (mapped to mirror islands on template)
    [-1, 1].forEach((side) => {
      const mGeo = new THREE.BoxGeometry(0.17, 0.09, 0.16);
      const mUv = mGeo.attributes.uv;
      for (let i = 0; i < mUv.count; i++) {
        mUv.setXY(i, side < 0 ? 0.265 : 0.735, 0.56);
      }
      mUv.needsUpdate = true;
      const mirror = new THREE.Mesh(mGeo, this.bodyMaterial);
      mirror.position.set(side * 0.96, 0.84, -0.58);
      this.carGroup.add(mirror);
    });

    // 5. 19" Sport / Aero Wheels + Red Performance Brake Calipers
    const wheelCoords = [
      [-0.86, 0.34, -1.42],
      [0.86, 0.34, -1.42],
      [-0.86, 0.34, 1.42],
      [0.86, 0.34, 1.42]
    ];
    const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 32);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.25, 20);
    rimGeo.rotateZ(Math.PI / 2);
    const calGeo = new THREE.BoxGeometry(0.08, 0.12, 0.08);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.28, metalness: 0.85 });
    const calMat = new THREE.MeshStandardMaterial({ color: 0xe31937, roughness: 0.3, metalness: 0.5 });

    wheelCoords.forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, wy, wz);
      tire.castShadow = true;
      this.carGroup.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(wx, wy, wz);
      this.carGroup.add(rim);

      const cal = new THREE.Mesh(calGeo, calMat);
      cal.position.set(wx * 0.94, wy + 0.05, wz - 0.11);
      this.carGroup.add(cal);
    });

    // 6. Signature Model 3 Swept LED Headlights & C-Shaped Taillights
    const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    [-0.63, 0.63].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.14), headMat);
      hl.position.set(hx, 0.58, -2.19);
      hl.rotation.y = hx < 0 ? 0.35 : -0.35;
      this.carGroup.add(hl);
    });

    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [-0.62, 0.62].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.075, 0.08), tailMat);
      tl.position.set(tx, 0.74, 2.27);
      tl.rotation.y = tx < 0 ? -0.22 : 0.22;
      this.carGroup.add(tl);
    });

    // Lower rear diffuser & front aero lip
    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.11, 0.14), trimMat);
    diff.position.set(0, 0.29, 2.24);
    this.carGroup.add(diff);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.12), trimMat);
    lip.position.set(0, 0.27, -2.23);
    this.carGroup.add(lip);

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
        this.bodyMaterial.roughness = 0.42; this.bodyMaterial.metalness = 0.22; this.bodyMaterial.clearcoat = 0.35; break;
      case "metallic":
        this.bodyMaterial.roughness = 0.20; this.bodyMaterial.metalness = 0.75; this.bodyMaterial.clearcoat = 0.95; break;
      default:
        this.bodyMaterial.roughness = 0.14; this.bodyMaterial.metalness = 0.15; this.bodyMaterial.clearcoat = 1.0;
    }
    this.bodyMaterial.needsUpdate = true;
  }

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    this.controls.autoRotate = false;
    if (preset === "top") this.camera.position.set(0.01, 6.4, 0.01);
    else if (preset === "side") this.camera.position.set(5.8, 1.15, 0);
    else if (preset === "rear") this.camera.position.set(-3.9, 1.65, 4.2);
    else this.camera.position.set(4.15, 1.75, -4.35);
    this.controls.target.set(0, 0.56, 0);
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
