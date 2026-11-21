// Prévisualisation 3D interactive du Tesla Model 3 avec Three.js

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
    this.animId = null;
  }

  async init(sourceCanvas) {
    try {
      const [threeMod, orbitMod] = await Promise.all([
        import("https://esm.sh/three@0.170.0"),
        import("https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js")
      ]);
      THREE = threeMod;
      OrbitControls = orbitMod.OrbitControls;
    } catch (err) {
      if (this.statusEl) {
        this.statusEl.textContent = "Aperçu 3D indisponible hors-ligne (la vue 2D reste active).";
      }
      return false;
    }

    const w = this.container.clientWidth || 560;
    const h = this.container.clientHeight || 420;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0e14);
    this.scene.fog = new THREE.Fog(0x0b0e14, 10, 26);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    this.camera.position.set(4.3, 2.0, 4.6);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 9.5;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.target.set(0, 0.58, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 1.0;

    this._setupLighting();
    this._setupStudioFloor();
    this._buildModel3(sourceCanvas);

    window.addEventListener("resize", () => this.resize());
    this.ready = true;
    if (this.statusEl) this.statusEl.textContent = "3D temps réel actif • Glissez pour pivoter";
    this._animate();
    return true;
  }

  _setupLighting() {
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.75);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rimLight.position.set(-6, 4, -5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xfef2f2, 0.7);
    fillLight.position.set(0, 3, -6);
    this.scene.add(fillLight);

    // Overhead studio softbox strip
    const rectLight = new THREE.DirectionalLight(0xffffff, 1.1);
    rectLight.position.set(0, 10, 0);
    this.scene.add(rectLight);
  }

  _setupStudioFloor() {
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0f141d,
      roughness: 0.45,
      metalness: 0.25
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ringGeo = new THREE.RingGeometry(2.85, 2.9, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    this.scene.add(ring);
  }

  _buildModel3(sourceCanvas) {
    this.carGroup = new THREE.Group();

    this.wrapTexture = new THREE.CanvasTexture(sourceCanvas);
    this.wrapTexture.colorSpace = THREE.SRGBColorSpace;
    this.wrapTexture.anisotropy = 8;

    this.bodyMaterial = new THREE.MeshPhysicalMaterial({
      map: this.wrapTexture,
      roughness: 0.16,
      metalness: 0.15,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0f16,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x151820,
      roughness: 0.5,
      metalness: 0.4
    });

    // Helper to assign top-down UV coordinates matching Tesla's 1024x1024 layout
    const applyTopDownUVs = (geom) => {
      const pos = geom.attributes.position;
      const uv = geom.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        // Map car X (-1.05..1.05) -> U (0.12..0.88), Z (-2.35..2.35) -> V (0.05..0.95)
        const u = THREE.MathUtils.clamp(0.5 + x / 2.6, 0.05, 0.95);
        const v = THREE.MathUtils.clamp(0.5 - z / 5.2, 0.05, 0.95);
        uv.setXY(i, u, v);
      }
      uv.needsUpdate = true;
    };

    // Lower chassis / body shell (4.69m x 1.85m proportions)
    const bodyGeo = new THREE.BoxGeometry(1.86, 0.54, 4.58, 24, 8, 36);
    const pos = bodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Taper front nose & rear tail slightly
      const zNorm = z / 2.29; // -1 (front) to +1 (rear)
      const widthScale = 1 - 0.12 * Math.pow(Math.abs(zNorm), 2.4);
      x *= widthScale;

      // Sculpt hood slope (front is -z)
      if (y > 0 && z < -0.5) {
        y -= Math.abs(z + 0.5) * 0.075;
      }
      // Subtle fender flare & rounded corners
      if (y > 0.15) {
        x *= 0.94;
      }
      pos.setXYZ(i, x, y, z);
    }
    bodyGeo.computeVertexNormals();
    applyTopDownUVs(bodyGeo);

    const bodyMesh = new THREE.Mesh(bodyGeo, this.bodyMaterial);
    bodyMesh.position.y = 0.54;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.carGroup.add(bodyMesh);

    // Fastback cabin / greenhouse
    const cabinGeo = new THREE.BoxGeometry(1.52, 0.44, 2.35, 16, 6, 20);
    const cPos = cabinGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      let x = cPos.getX(i);
      let y = cPos.getY(i);
      let z = cPos.getZ(i);
      if (y > 0) {
        x *= 0.84;
        z *= 0.72;
      }
      // Fastback rear slope
      if (z > 0.3 && y > 0) {
        y -= (z - 0.3) * 0.18;
      }
      cPos.setXYZ(i, x, y, z);
    }
    cabinGeo.computeVertexNormals();
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
    cabinMesh.position.set(0, 0.98, 0.12);
    cabinMesh.castShadow = true;
    this.carGroup.add(cabinMesh);

    // Painted roof rails (A/B/C pillars)
    [-0.66, 0.66].forEach((sideX) => {
      const railGeo = new THREE.BoxGeometry(0.11, 0.07, 1.9);
      applyTopDownUVs(railGeo);
      const rail = new THREE.Mesh(railGeo, this.bodyMaterial);
      rail.position.set(sideX, 1.15, 0.12);
      rail.rotation.z = sideX < 0 ? 0.25 : -0.25;
      this.carGroup.add(rail);
    });

    // Side mirrors (wrapped)
    [-0.99, 0.99].forEach((sideX) => {
      const mirrorGeo = new THREE.BoxGeometry(0.16, 0.09, 0.18);
      applyTopDownUVs(mirrorGeo);
      const mirror = new THREE.Mesh(mirrorGeo, this.bodyMaterial);
      mirror.position.set(sideX, 0.85, -0.62);
      this.carGroup.add(mirror);
    });

    // Aero Wheels (4x)
    const wheelPositions = [
      [-0.87, 0.34, -1.42],
      [0.87, 0.34, -1.42],
      [-0.87, 0.34, 1.42],
      [0.87, 0.34, 1.42]
    ];
    const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.25, 16);
    rimGeo.rotateZ(Math.PI / 2);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.3, metalness: 0.8 });

    wheelPositions.forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, wy, wz);
      tire.castShadow = true;
      this.carGroup.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(wx, wy, wz);
      this.carGroup.add(rim);
    });

    // Headlights (LED white-cyan)
    const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    [-0.64, 0.64].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), headMat);
      hl.position.set(hx, 0.62, -2.28);
      this.carGroup.add(hl);
    });

    // Taillights (Tesla signature red)
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [-0.64, 0.64].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.07), tailMat);
      tl.position.set(tx, 0.72, 2.28);
      this.carGroup.add(tl);
    });

    // Lower diffuser
    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.14), trimMat);
    diff.position.set(0, 0.28, 2.25);
    this.carGroup.add(diff);

    this.scene.add(this.carGroup);
  }

  updateTexture() {
    if (this.wrapTexture) {
      this.wrapTexture.needsUpdate = true;
    }
  }

  setFinish(finish) {
    if (!this.bodyMaterial) return;
    switch (finish) {
      case "matte":
        this.bodyMaterial.roughness = 0.78;
        this.bodyMaterial.metalness = 0.08;
        this.bodyMaterial.clearcoat = 0.05;
        this.bodyMaterial.clearcoatRoughness = 0.8;
        break;
      case "satin":
        this.bodyMaterial.roughness = 0.42;
        this.bodyMaterial.metalness = 0.22;
        this.bodyMaterial.clearcoat = 0.35;
        this.bodyMaterial.clearcoatRoughness = 0.45;
        break;
      case "metallic":
        this.bodyMaterial.roughness = 0.2;
        this.bodyMaterial.metalness = 0.75;
        this.bodyMaterial.clearcoat = 0.95;
        this.bodyMaterial.clearcoatRoughness = 0.08;
        break;
      case "gloss":
      default:
        this.bodyMaterial.roughness = 0.14;
        this.bodyMaterial.metalness = 0.15;
        this.bodyMaterial.clearcoat = 1.0;
        this.bodyMaterial.clearcoatRoughness = 0.06;
        break;
    }
    this.bodyMaterial.needsUpdate = true;
  }

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    this.controls.autoRotate = false;
    if (preset === "top") {
      this.camera.position.set(0.01, 6.4, 0.01);
    } else if (preset === "side") {
      this.camera.position.set(5.8, 1.15, 0);
    } else {
      this.camera.position.set(4.3, 2.0, 4.6);
    }
    this.controls.target.set(0, 0.58, 0);
    this.controls.update();
  }

  toggleAutoRotate(enabled) {
    this.autoRotate = enabled;
    if (this.controls) {
      this.controls.autoRotate = enabled;
    }
  }

  resize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w > 0 && h > 0) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }

  _animate() {
    this.animId = requestAnimationFrame(() => this._animate());
    if (this.controls) this.controls.update();
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
