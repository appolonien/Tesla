// Prévisualisation 3D photo-réaliste de la vraie Tesla Model 3 (2021)
// Charge le modèle 3D officiel CC-BY-4.0 (assets/tesla_model_3.glb) avec Chrome-Delete 2021
// et projection UV exacte par panneau vers teslamotors/custom-wraps/model3/template.png

let THREE = null;
let OrbitControls = null;
let GLTFLoader = null;
let DRACOLoader = null;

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
      const [threeMod, orbitMod, gltfMod, dracoMod] = await Promise.all([
        import("https://esm.sh/three@0.170.0"),
        import("https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js"),
        import("https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js"),
        import("https://esm.sh/three@0.170.0/examples/jsm/loaders/DRACOLoader.js")
      ]);
      THREE = threeMod;
      OrbitControls = orbitMod.OrbitControls;
      GLTFLoader = gltfMod.GLTFLoader;
      DRACOLoader = dracoMod.DRACOLoader;
    } catch {
      if (this.statusEl) {
        this.statusEl.textContent = "Aperçu 3D indisponible hors-ligne (éditeur 2D actif).";
      }
      return false;
    }

    const w = this.container.clientWidth || 560;
    const h = this.container.clientHeight || 420;
    const aspect = w / h;
    const distScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1.0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0e14);
    this.scene.fog = new THREE.Fog(0x0b0e14, 13, 30);

    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 100);
    // Front of GLB is +Z, Driver (Left) is +X -> 3/4 Front-Left view!
    this.camera.position.set(4.4 * distScale, 1.85, 4.6 * distScale);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = false;

    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 10.0;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.025;
    this.controls.target.set(0, 0.62, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 0.65;

    this._setupLighting();
    this._setupStudioFloor();
    this._setupWrapMaterial(sourceCanvas);

    window.addEventListener("resize", () => this.resize());
    this.ready = true;
    this._animate();

    if (this.statusEl) this.statusEl.textContent = "Chargement du modèle 3D Tesla Model 3 (2021)...";
    await this._loadRealModel3();
    return true;
  }

  _setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.2));

    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(6, 9, 6);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.4);
    rim.position.set(-6, 5, -6);
    this.scene.add(rim);

    const overhead = new THREE.DirectionalLight(0xffffff, 1.5);
    overhead.position.set(0, 11, 0);
    this.scene.add(overhead);

    const frontFill = new THREE.DirectionalLight(0xf8fafc, 1.0);
    frontFill.position.set(-2, 2.5, 8);
    this.scene.add(frontFill);

    const rearFill = new THREE.DirectionalLight(0xe2e8f0, 0.85);
    rearFill.position.set(2, 2.5, -8);
    this.scene.add(rearFill);
  }

  _setupStudioFloor() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(16, 64),
      new THREE.MeshStandardMaterial({ color: 0x0e131c, roughness: 0.35, metalness: 0.3 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Crisp soft contact shadow directly under the Model 3
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256; shadowCanvas.height = 512;
    const sctx = shadowCanvas.getContext("2d");
    const g = sctx.createRadialGradient(128, 256, 20, 128, 256, 230);
    g.addColorStop(0, "rgba(0,0,0,0.82)");
    g.addColorStop(0.55, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 256, 512);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 5.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.003;
    this.scene.add(shadowPlane);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.9, 2.95, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    this.scene.add(ring);
  }

  _setupWrapMaterial(sourceCanvas) {
    this.wrapTexture = new THREE.CanvasTexture(sourceCanvas);
    this.wrapTexture.colorSpace = THREE.SRGBColorSpace;
    this.wrapTexture.anisotropy = 8;

    this.bodyMaterial = new THREE.MeshPhysicalMaterial({
      map: this.wrapTexture,
      roughness: 0.15,
      metalness: 0.16,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08
    });
  }

  // Project exact Tesla Model 3 official template.png UVs onto each painted mesh of the real GLB
  _applyExactTeslaUVs(mesh) {
    const geo = mesh.geometry;
    if (!geo || !geo.attributes || !geo.attributes.position) return;

    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    const vWorld = new THREE.Vector3();
    const matWorld = mesh.matrixWorld;
    const name = mesh.name || "";

    const isFrontBumper = name.includes("front_bumper");
    const isBonnet = name.includes("bonnet");
    const isBoot = name.includes("boot");
    const isRearBumper = name.includes("rear_bumper");
    const isDoorOrSill = name.includes("door_") || name.includes("bodysills");

    for (let i = 0; i < pos.count; i++) {
      vWorld.fromBufferAttribute(pos, i).applyMatrix4(matWorld);
      const wx = vWorld.x; // +X = Left (Driver), -X = Right (Passenger)
      const wy = vWorld.y; // 0 = ground, 1.40 = roof
      const wz = vWorld.z; // +2.35 = Front, -2.35 = Rear

      let u = 0.5;
      let v = 0.5;

      if (isFrontBumper) {
        u = clamp(0.5 - (wx / 1.50) * 0.28, 0.27, 0.73);
        const yNorm = clamp((wy - 0.14) / 0.51, 0, 1);
        v = lerp(0.965, 0.845, yNorm);
      } else if (isBonnet) {
        u = clamp(0.5 - (wx / 1.50) * 0.28, 0.36, 0.64);
        const zNorm = clamp((2.27 - wz) / (2.27 - 1.18), 0, 1);
        v = lerp(0.83, 0.61, zNorm);
      } else if (isBoot) {
        u = clamp(0.5 - (wx / 1.50) * 0.28, 0.36, 0.64);
        const zNorm = clamp((-1.50 - wz) / (-1.50 - -2.31), 0, 1);
        v = lerp(0.32, 0.15, zNorm);
      } else if (isRearBumper) {
        u = clamp(0.5 - (wx / 1.50) * 0.28, 0.27, 0.73);
        const yNorm = clamp((wy - 0.19) / 0.58, 0, 1);
        v = lerp(0.02, 0.135, yNorm);
      } else if (isDoorOrSill) {
        const isLeft = wx >= 0;
        if (Math.abs(wx) > 0.955 && wy > 0.80) {
          u = isLeft ? 0.265 : 0.735;
          v = 0.562;
        } else {
          const zNorm = clamp((2.18 - wz) / 4.23, 0, 1);
          const yNorm = clamp((wy - 0.14) / 0.84, 0, 1);
          v = lerp(0.86, 0.04, zNorm);
          u = isLeft ? lerp(0.025, 0.205, yNorm) : lerp(0.975, 0.795, yNorm);
        }
      } else {
        const isLeft = wx >= 0;
        if (wy > 0.99 && Math.abs(wx) < 0.78) {
          u = isLeft ? 0.31 : 0.69;
          v = lerp(0.80, 0.35, clamp((1.20 - wz) / 2.80, 0, 1));
        } else {
          const zNorm = clamp((2.18 - wz) / 4.23, 0, 1);
          const yNorm = clamp((wy - 0.14) / 0.84, 0, 1);
          v = lerp(0.86, 0.04, zNorm);
          u = isLeft ? lerp(0.025, 0.205, yNorm) : lerp(0.975, 0.795, yNorm);
        }
      }

      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
    }

    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geo.attributes.uv.needsUpdate = true;
  }

  async _loadRealModel3() {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    loader.setDRACOLoader(draco);

    const candidateUrls = [
      "./assets/tesla_model_3.glb",
      "/assets/tesla_model_3.glb",
      "https://cdn.jsdelivr.net/gh/Threep79/tesla-model-3-2020-3d@main/public/models/tesla_model_3_2020.glb",
      "https://raw.githubusercontent.com/Threep79/tesla-model-3-2020-3d/main/public/models/tesla_model_3_2020.glb"
    ];

    let gltf = null;
    for (const url of candidateUrls) {
      if (window.location.protocol === "file:" && !url.startsWith("http")) continue;
      try {
        gltf = await new Promise((resolve, reject) => {
          loader.load(url, resolve, undefined, reject);
        });
        break;
      } catch {
        // Try next candidate
      }
    }

    if (!gltf) {
      if (this.statusEl) this.statusEl.textContent = "Modèle 3D hors-ligne impossible à charger.";
      return;
    }

    this.carGroup = gltf.scene;
    this.carGroup.updateMatrixWorld(true);

    // 2021 Model 3 Chrome-Delete matte black trim material
    const trim2021Mat = new THREE.MeshStandardMaterial({
      color: 0x161920,
      roughness: 0.42,
      metalness: 0.35
    });

    const hideInternalRe = /Batterie|Motor|Inverter|Kabel|HV_|Frunk_|Kuehler|Superbottle|PTC|Klima|Rohkarosserie|Kofferraumwanne|Ladeport_|Zelle|Penthouse|BMS|Unterfahrschutz/i;

    this.carGroup.traverse((obj) => {
      if (!obj.isMesh) return;
      const meshName = obj.name || "";
      if (hideInternalRe.test(meshName)) {
        obj.visible = false;
        return;
      }

      const matName = obj.material?.name || "";

      if (matName === "MAT_CarPaint" || matName === "MAT_CarPaint_Sill") {
        this._applyExactTeslaUVs(obj);
        obj.material = this.bodyMaterial;
      } else if (
        matName === "MAT_Chrome" &&
        !meshName.includes("bonnet") &&
        !meshName.includes("chrome.001") &&
        !meshName.includes("mirror_inside")
      ) {
        // Authentic 2021 Model 3 satin-black chrome-delete (window trim, handles, side cameras)
        obj.material = trim2021Mat;
      } else if (matName === "MAT_Glass") {
        obj.material = new THREE.MeshPhysicalMaterial({
          color: 0x090e16,
          roughness: 0.05,
          metalness: 0.12,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.86
        });
      }
    });

    this.scene.add(this.carGroup);
    if (this.statusEl) this.statusEl.textContent = "Tesla Model 3 (2021) 3D • Glissez pour pivoter";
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
        this.bodyMaterial.roughness = 0.15; this.bodyMaterial.metalness = 0.16; this.bodyMaterial.clearcoat = 0.95;
    }
    this.bodyMaterial.needsUpdate = true;
  }

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    this.controls.autoRotate = false;
    const aspect = this.camera.aspect || 1;
    const distScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1.0;
    // Front is +Z, Driver (Left) is +X
    if (preset === "top") this.camera.position.set(0.01, 6.8 * distScale, 0.01);
    else if (preset === "side") this.camera.position.set(6.4 * distScale, 1.15, 0);
    else if (preset === "rear") this.camera.position.set(-4.3 * distScale, 1.75, -4.5 * distScale);
    else this.camera.position.set(4.4 * distScale, 1.85, 4.6 * distScale);
    this.controls.target.set(0, 0.62, 0);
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
