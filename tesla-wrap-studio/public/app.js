import {
  INSPIRATION_UNIVERSES,
  PROCEDURAL_STAMPS,
  generateProceduralArtwork,
  generateProceduralStamp
} from "/inspiration.js";
import { Tesla3DPreview } from "/preview3d.js";

const SIZE = 1024;

const state = {
  paintMode: "solid", // 'solid' | 'gradient'
  finish: "gloss",    // 'matte' | 'satin' | 'gloss' | 'metallic'
  colors: ["#1e3a8a", "#38bdf8"],
  gradientAngle: 135,
  showBody: true,
  showImages: true,
  showNonEditable: true,
  guideOpacity: 0.65,
  baseExampleImg: null,
  imageLayers: [], // { id, name, img, x, y, scale, rotation, flipH, flipV, visible }
  selectedLayerId: null,
  activeUniverse: INSPIRATION_UNIVERSES[0].id
};

// Canvases
const uvCanvas = document.getElementById("uvCanvas");
const uvCtx = uvCanvas.getContext("2d");

const exportCanvas = document.createElement("canvas");
exportCanvas.width = SIZE;
exportCanvas.height = SIZE;
const exportCtx = exportCanvas.getContext("2d");

const texture3dCanvas = document.createElement("canvas");
texture3dCanvas.width = SIZE;
texture3dCanvas.height = SIZE;
const texture3dCtx = texture3dCanvas.getContext("2d");

const maskCanvas = document.createElement("canvas");
maskCanvas.width = SIZE;
maskCanvas.height = SIZE;
const maskCtx = maskCanvas.getContext("2d");

const guideCanvas = document.createElement("canvas");
guideCanvas.width = SIZE;
guideCanvas.height = SIZE;
const guideCtx = guideCanvas.getContext("2d");

let templateLoaded = false;
let preview3d = null;
let dragging = false;
let dragOffset = { x: 0, y: 0 };

// --- Initialization ---
async function init() {
  const infoRes = await fetch("/api/model-info");
  const modelInfo = await infoRes.json();

  document.getElementById("modelLabel").textContent = `${modelInfo.label} • ${modelInfo.width}×${modelInfo.height} px`;
  renderExamples(modelInfo.examples || []);
  renderStamps();
  renderInspiration();
  renderColorStops();
  bindEvents();

  await loadOfficialTemplate(modelInfo.templateUrl);
  renderAll();

  // Initialize 3D Preview
  const container3d = document.getElementById("preview3dContainer");
  const status3d = document.getElementById("status3d");
  preview3d = new Tesla3DPreview(container3d, status3d);
  await preview3d.init(texture3dCanvas);
  preview3d.setFinish(state.finish);
}

function loadOfficialTemplate(url) {
  return new Promise((resolve) => {
    const img = new Image();
    if (!url.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onerror = () => resolve();
    img.onload = () => {
      // Build bodywork mask (alpha > 10) and cutting guide (dark outline pixels)
      const temp = document.createElement("canvas");
      temp.width = SIZE;
      temp.height = SIZE;
      const tCtx = temp.getContext("2d");
      tCtx.drawImage(img, 0, 0, SIZE, SIZE);
      const data = tCtx.getImageData(0, 0, SIZE, SIZE);
      const px = data.data;

      const maskData = maskCtx.createImageData(SIZE, SIZE);
      const guideData = guideCtx.createImageData(SIZE, SIZE);

      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
        if (a > 10) {
          // Inside vehicle panels
          maskData.data[i] = 255;
          maskData.data[i + 1] = 255;
          maskData.data[i + 2] = 255;
          maskData.data[i + 3] = 255;

          // Dark outline lines from official template
          const lum = (r + g + b) / 3;
          if (lum < 200) {
            guideData.data[i] = 20;
            guideData.data[i + 1] = 24;
            guideData.data[i + 2] = 32;
            guideData.data[i + 3] = Math.min(255, Math.round((255 - lum) * 1.3));
          }
        }
      }
      maskCtx.putImageData(maskData, 0, 0);
      guideCtx.putImageData(guideData, 0, 0);
      templateLoaded = true;
      resolve();
    };
    img.src = url;
  });
}

// --- Continuous Drape Engine (Mode Drap — ferme automatiquement les trous entre panneaux) ---
function drawTopDrape(ctx, layer) {
  const ox = layer.offsetX || 0;
  const oy = layer.offsetY || 0;
  const cx = 512 + ox;
  const cy = 240 + oy;
  const panels = [
    // Front bumper (shifted +16px down to close the 16px UV gap to hood)
    { clip: [245, 0, 534, 168], dx: 0, dy: 16 },
    // Hood (exact hood island, keeps A-pillar roof rails clean)
    { clip: [355, 168, 314, 240], dx: 0, dy: 0 },
    // Trunk (exact trunk island)
    { clip: [355, 678, 314, 212], dx: 0, dy: 0 },
    // Rear bumper (shifted -10px up to close seam to trunk)
    { clip: [245, 890, 534, 134], dx: 0, dy: -10 }
  ];
  for (const p of panels) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.clip[0], p.clip[1], p.clip[2], p.clip[3]);
    ctx.clip();
    ctx.translate(cx + p.dx, cy + p.dy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale * (layer.flipH ? -1 : 1), layer.scale * (layer.flipV ? -1 : 1));
    ctx.drawImage(layer.img, -layer.img.width / 2, -layer.img.height / 2);
    ctx.restore();
  }
}

function drawSideDrape(ctx, layer, side, mirrorFlip = false) {
  const isLeft = side === "left";
  const ox = layer.offsetX || 0;
  const oy = layer.offsetY || 0;
  // On Left side: front->rear is +Y, top->bottom is -X. Base rotation +90° keeps image upright!
  // On Right side: front->rear is +Y, top->bottom is +X. Base rotation -90° keeps image upright!
  const cx = isLeft ? 128 - oy : 896 + oy;
  const cy = 560 + (isLeft ? ox : -ox);
  const baseRot = isLeft ? Math.PI / 2 : -Math.PI / 2;
  const flipH = mirrorFlip ? !layer.flipH : layer.flipH;

  const panels = isLeft
    ? [
        { clip: [0, 120, 250, 255], dx: 0, dy: 10 },   // Front fender -> closes 10px gap to front door
        { clip: [70, 375, 180, 234], dx: 0, dy: 0 },   // Front door (reference)
        { clip: [65, 609, 185, 224], dx: 0, dy: -8 },  // Rear door -> closes 8px gap
        { clip: [0, 833, 250, 191], dx: 0, dy: -18 },  // Rear quarter -> closes 10px gap
        { clip: [0, 375, 70, 458], dx: 14, dy: -4 }    // Rocker strip -> closes 14px horizontal gap to doors
      ]
    : [
        { clip: [774, 120, 250, 255], dx: 0, dy: 10 },
        { clip: [774, 375, 180, 234], dx: 0, dy: 0 },
        { clip: [774, 609, 185, 224], dx: 0, dy: -8 },
        { clip: [774, 833, 250, 191], dx: 0, dy: -18 },
        { clip: [954, 375, 70, 458], dx: -14, dy: -4 }
      ];

  for (const p of panels) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.clip[0], p.clip[1], p.clip[2], p.clip[3]);
    ctx.clip();
    ctx.translate(cx + p.dx, cy + p.dy);
    ctx.rotate(baseRot + (layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale * (flipH ? -1 : 1), layer.scale * (layer.flipV ? -1 : 1));
    ctx.drawImage(layer.img, -layer.img.width / 2, -layer.img.height / 2);
    ctx.restore();
  }
}

function drawLayerWithDrape(ctx, layer) {
  const mode = layer.drapeMode || "free";
  if (mode === "drape-top") {
    drawTopDrape(ctx, layer);
  } else if (mode === "drape-left") {
    drawSideDrape(ctx, layer, "left", false);
  } else if (mode === "drape-right") {
    drawSideDrape(ctx, layer, "right", false);
  } else if (mode === "drape-sides") {
    drawSideDrape(ctx, layer, "left", false);
    drawSideDrape(ctx, layer, "right", true);
  } else if (mode === "drape-full") {
    drawTopDrape(ctx, layer);
    drawSideDrape(ctx, layer, "left", false);
    drawSideDrape(ctx, layer, "right", true);
  } else {
    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale * (layer.flipH ? -1 : 1), layer.scale * (layer.flipV ? -1 : 1));
    ctx.drawImage(layer.img, -layer.img.width / 2, -layer.img.height / 2);
    ctx.restore();
  }
}

// --- Rendering ---
function renderExportLayer() {
  exportCtx.clearRect(0, 0, SIZE, SIZE);

  if (state.showBody) {
    if (state.baseExampleImg) {
      exportCtx.drawImage(state.baseExampleImg, 0, 0, SIZE, SIZE);
    } else if (state.paintMode === "solid") {
      exportCtx.fillStyle = state.colors[0] || "#1e3a8a";
      exportCtx.fillRect(0, 0, SIZE, SIZE);
    } else {
      const rad = (state.gradientAngle * Math.PI) / 180;
      const cx = SIZE / 2, cy = SIZE / 2, r = SIZE * 0.72;
      const x0 = cx - Math.cos(rad) * r;
      const y0 = cy - Math.sin(rad) * r;
      const x1 = cx + Math.cos(rad) * r;
      const y1 = cy + Math.sin(rad) * r;
      const grad = exportCtx.createLinearGradient(x0, y0, x1, y1);
      const stops = state.colors.length ? state.colors : ["#1e3a8a", "#38bdf8"];
      stops.forEach((c, idx) => {
        grad.addColorStop(stops.length === 1 ? 0 : idx / (stops.length - 1), c);
      });
      exportCtx.fillStyle = grad;
      exportCtx.fillRect(0, 0, SIZE, SIZE);
    }

    // Subtle finish sheen baked gently for realism
    if (state.finish === "metallic") {
      const sheen = exportCtx.createRadialGradient(SIZE * 0.5, SIZE * 0.3, 40, SIZE * 0.5, SIZE * 0.5, SIZE * 0.7);
      sheen.addColorStop(0, "rgba(255,255,255,0.14)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0.03)");
      sheen.addColorStop(1, "rgba(0,0,0,0.12)");
      exportCtx.fillStyle = sheen;
      exportCtx.fillRect(0, 0, SIZE, SIZE);
    }
  }

  // Image / Logo Layers (with Continuous Drape Engine)
  if (state.showImages) {
    for (const layer of state.imageLayers) {
      if (!layer.visible) continue;
      drawLayerWithDrape(exportCtx, layer);
    }
  }

  // Copy full-bleed artwork for 3D preview (no black transparent seam artifacts)
  texture3dCtx.fillStyle = state.colors[0] || "#1e3a8a";
  texture3dCtx.fillRect(0, 0, SIZE, SIZE);
  texture3dCtx.drawImage(exportCanvas, 0, 0);

  // Strict clip to official Tesla bodywork UV mask
  if (templateLoaded) {
    exportCtx.save();
    exportCtx.globalCompositeOperation = "destination-in";
    exportCtx.drawImage(maskCanvas, 0, 0);
    exportCtx.restore();
  }
}

function renderAll() {
  renderExportLayer();

  uvCtx.clearRect(0, 0, SIZE, SIZE);

  // Highlight non-editable zones if enabled
  if (state.showNonEditable) {
    uvCtx.fillStyle = "rgba(15, 23, 42, 0.55)";
    uvCtx.fillRect(0, 0, SIZE, SIZE);
  }

  // Draw clean wrap artwork
  uvCtx.drawImage(exportCanvas, 0, 0);

  // Draw cutting guide lines with adjustable opacity
  if (templateLoaded && state.guideOpacity > 0) {
    uvCtx.save();
    uvCtx.globalAlpha = state.guideOpacity;
    uvCtx.drawImage(guideCanvas, 0, 0);
    uvCtx.restore();
  }

  // Draw selection frame for active image layer (in free mode)
  const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
  if (sel && sel.visible && state.showImages && (!sel.drapeMode || sel.drapeMode === "free")) {
    const w = sel.img.width * sel.scale;
    const h = sel.img.height * sel.scale;
    uvCtx.save();
    uvCtx.translate(sel.x, sel.y);
    uvCtx.rotate((sel.rotation * Math.PI) / 180);
    uvCtx.strokeStyle = "#38bdf8";
    uvCtx.lineWidth = 3;
    uvCtx.setLineDash([10, 6]);
    uvCtx.strokeRect(-w / 2, -h / 2, w, h);
    uvCtx.restore();
  }

  if (preview3d && preview3d.ready) {
    preview3d.updateTexture();
  }
}

// --- UI Helpers ---
function renderColorStops() {
  const container = document.getElementById("colorStopsContainer");
  container.innerHTML = "";

  const count = state.paintMode === "solid" ? 1 : state.colors.length;
  for (let i = 0; i < count; i++) {
    const wrap = document.createElement("div");
    wrap.className = "color-stop";

    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = state.colors[i];
    picker.addEventListener("input", (e) => {
      state.baseExampleImg = null;
      state.colors[i] = e.target.value;
      renderAll();
    });

    const label = document.createElement("span");
    label.style.fontSize = "11px";
    label.style.color = "var(--text-muted)";
    label.textContent = state.colors[i].toUpperCase();

    picker.addEventListener("input", () => {
      label.textContent = picker.value.toUpperCase();
    });

    wrap.appendChild(picker);
    wrap.appendChild(label);

    if (state.paintMode === "gradient" && state.colors.length > 2) {
      const del = document.createElement("button");
      del.className = "icon-btn";
      del.textContent = "×";
      del.title = "Supprimer cette couleur";
      del.addEventListener("click", () => {
        state.colors.splice(i, 1);
        renderColorStops();
        renderAll();
      });
      wrap.appendChild(del);
    }

    container.appendChild(wrap);
  }

  document.getElementById("gradientControls").classList.toggle("hidden", state.paintMode !== "gradient");
}

function renderImageLayersList() {
  const list = document.getElementById("imageLayersList");
  const controls = document.getElementById("selectedImageControls");

  if (state.imageLayers.length === 0) {
    list.innerHTML = '<div style="font-size:12px;color:var(--text-muted);">Aucune image importée. Ajoutez un logo, motif ou texture IA.</div>';
    controls.classList.add("hidden");
    return;
  }

  list.innerHTML = "";
  for (const layer of [...state.imageLayers].reverse()) {
    const row = document.createElement("div");
    row.className = `layer-item ${layer.id === state.selectedLayerId ? "selected" : ""}`;

    const name = document.createElement("span");
    name.className = "layer-name";
    name.textContent = `🖼️ ${layer.name}`;
    name.addEventListener("click", () => {
      state.selectedLayerId = layer.id;
      renderImageLayersList();
      renderAll();
    });

    const vis = document.createElement("input");
    vis.type = "checkbox";
    vis.checked = layer.visible;
    vis.addEventListener("change", () => {
      layer.visible = vis.checked;
      renderAll();
    });

    const del = document.createElement("button");
    del.className = "icon-btn";
    del.textContent = "🗑";
    del.addEventListener("click", () => {
      state.imageLayers = state.imageLayers.filter((l) => l.id !== layer.id);
      if (state.selectedLayerId === layer.id) {
        state.selectedLayerId = state.imageLayers[0]?.id || null;
      }
      renderImageLayersList();
      renderAll();
    });

    row.appendChild(name);
    row.appendChild(vis);
    row.appendChild(del);
    list.appendChild(row);
  }

  const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
  if (sel) {
    controls.classList.remove("hidden");
    const mode = sel.drapeMode || "free";
    document.querySelectorAll("#drapeModeGroup .pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.drape === mode);
    });
    const pct = Math.round(sel.scale * 100);
    document.getElementById("imgScaleRange").value = pct;
    document.getElementById("imgScaleVal").textContent = `${pct}%`;
    const ox = Math.round(sel.offsetX || 0);
    const oy = Math.round(sel.offsetY || 0);
    const oxEl = document.getElementById("imgOffsetXRange");
    const oyEl = document.getElementById("imgOffsetYRange");
    if (oxEl) { oxEl.value = ox; document.getElementById("imgOffsetXVal").textContent = `${ox}`; }
    if (oyEl) { oyEl.value = oy; document.getElementById("imgOffsetYVal").textContent = `${oy}`; }
    document.getElementById("imgRotRange").value = sel.rotation;
    document.getElementById("imgRotVal").textContent = `${sel.rotation}°`;
  } else {
    controls.classList.add("hidden");
  }
}

function renderStamps() {
  const grid = document.getElementById("stampsGrid");
  if (!grid) return;
  grid.innerHTML = "";
  for (const st of PROCEDURAL_STAMPS) {
    const btn = document.createElement("button");
    btn.className = "pill-btn";
    btn.textContent = st.label;
    btn.addEventListener("click", () => {
      const color = document.getElementById("stampColorPicker")?.value || st.color;
      const stampCanvas = generateProceduralStamp(st.id, color);
      const layer = {
        id: Date.now() + Math.random(),
        name: st.label,
        img: stampCanvas,
        x: SIZE / 2,
        y: SIZE * 0.28, // Default on hood so it's immediately visible in 3D!
        scale: 0.48,
        rotation: 0,
        flipH: false,
        flipV: false,
        visible: true
      };
      state.imageLayers.push(layer);
      state.selectedLayerId = layer.id;
      renderImageLayersList();
      renderAll();
    });
    grid.appendChild(btn);
  }
}

function renderInspiration() {
  const tabs = document.getElementById("universeTabs");
  const container = document.getElementById("ideasContainer");
  tabs.innerHTML = "";

  for (const u of INSPIRATION_UNIVERSES) {
    const chip = document.createElement("button");
    chip.className = `universe-chip ${u.id === state.activeUniverse ? "active" : ""}`;
    chip.textContent = `${u.icon} ${u.label}`;
    chip.addEventListener("click", () => {
      state.activeUniverse = u.id;
      renderInspiration();
    });
    tabs.appendChild(chip);
  }

  const active = INSPIRATION_UNIVERSES.find((u) => u.id === state.activeUniverse);
  container.innerHTML = "";
  if (!active) return;

  for (const idea of active.ideas) {
    const card = document.createElement("div");
    card.className = "idea-card";

    const swatchesHtml = idea.colors
      .map((c) => `<div class="swatch" style="background:${c}" title="${c}"></div>`)
      .join("");

    card.innerHTML = `
      <div class="idea-header">
        <span>${idea.title}</span>
        <span class="finish-badge">${idea.finishLabel}</span>
      </div>
      <div class="palette-swatches">${swatchesHtml}</div>
      <div class="idea-desc">${idea.description}</div>
      <div class="prompt-box">${idea.prompt}</div>
      <div class="idea-actions">
        <button class="btn btn-sm btn-accent apply-idea-btn">🎨 Appliquer</button>
        <button class="btn btn-sm copy-prompt-btn">📋 Copier prompt</button>
      </div>
    `;

    card.querySelector(".apply-idea-btn").addEventListener("click", () => {
      state.baseExampleImg = null;
      state.paintMode = idea.mode;
      state.finish = idea.finish;
      state.colors = [...idea.colors];
      state.gradientAngle = idea.angle ?? 135;

      // Replace previous AI procedural pattern layer with new generated artwork
      state.imageLayers = state.imageLayers.filter((l) => !l.isAiPattern);
      if (idea.patternType) {
        const artCanvas = generateProceduralArtwork(idea.patternType, idea.colors, SIZE);
        const layer = {
          id: Date.now() + Math.random(),
          name: `✨ Motif : ${idea.title}`,
          img: artCanvas,
          x: SIZE / 2,
          y: SIZE / 2,
          scale: 1,
          rotation: 0,
          flipH: false,
          flipV: false,
          visible: true,
          isAiPattern: true
        };
        state.imageLayers.unshift(layer);
      }

      // Update UI buttons
      document.querySelectorAll("#paintModeGroup .pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === state.paintMode);
      });
      document.querySelectorAll("#finishGroup .pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.finish === state.finish);
      });
      document.getElementById("gradientAngleRange").value = state.gradientAngle;
      document.getElementById("gradientAngleVal").textContent = `${state.gradientAngle}°`;

      if (preview3d) preview3d.setFinish(state.finish);
      renderColorStops();
      renderImageLayersList();
      renderAll();
    });

    const copyBtn = card.querySelector(".copy-prompt-btn");
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(idea.prompt);
        copyBtn.textContent = "✅ Copié !";
        setTimeout(() => (copyBtn.textContent = "📋 Copier prompt"), 1800);
      } catch {
        copyBtn.textContent = "Sélectionnez le texte";
      }
    });

    container.appendChild(card);
  }
}

function renderExamples(examples) {
  const grid = document.getElementById("examplesGrid");
  grid.innerHTML = "";
  for (const ex of examples) {
    const thumb = document.createElement("div");
    thumb.className = "example-thumb";
    thumb.title = `Charger l'exemple officiel : ${ex.name}`;
    thumb.innerHTML = `<img src="${ex.url}" alt="${ex.name}" loading="lazy" />`;
    thumb.addEventListener("click", () => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        state.baseExampleImg = img;
        document.getElementById("wrapNameInput").value = ex.name.replace(/\s+/g, "_");
        renderAll();
      };
      img.src = ex.url;
    });
    grid.appendChild(thumb);
  }
}

// --- Event Bindings ---
function bindEvents() {
  // Layer toggles
  document.getElementById("toggleBodyLayer").addEventListener("change", (e) => {
    state.showBody = e.target.checked;
    renderAll();
  });
  document.getElementById("toggleImagesLayer").addEventListener("change", (e) => {
    state.showImages = e.target.checked;
    renderAll();
  });
  document.getElementById("toggleNonEditable").addEventListener("change", (e) => {
    state.showNonEditable = e.target.checked;
    renderAll();
  });
  document.getElementById("guideOpacityRange").addEventListener("input", (e) => {
    state.guideOpacity = Number(e.target.value) / 100;
    document.getElementById("guideOpacityVal").textContent = `${e.target.value}%`;
    renderAll();
  });

  // Paint Mode
  document.querySelectorAll("#paintModeGroup .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.baseExampleImg = null;
      state.paintMode = btn.dataset.mode;
      document.querySelectorAll("#paintModeGroup .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (state.paintMode === "gradient" && state.colors.length < 2) {
        state.colors.push("#38bdf8");
      }
      renderColorStops();
      renderAll();
    });
  });

  // Finish
  document.querySelectorAll("#finishGroup .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.finish = btn.dataset.finish;
      document.querySelectorAll("#finishGroup .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (preview3d) preview3d.setFinish(state.finish);
      renderAll();
    });
  });

  // Gradient stop & angle
  document.getElementById("addStopBtn").addEventListener("click", () => {
    if (state.colors.length < 4) {
      state.colors.push("#f43f5e");
      renderColorStops();
      renderAll();
    }
  });
  document.getElementById("gradientAngleRange").addEventListener("input", (e) => {
    state.gradientAngle = Number(e.target.value);
    document.getElementById("gradientAngleVal").textContent = `${state.gradientAngle}°`;
    renderAll();
  });

  function computeFitScale(img, mode) {
    if (mode === "drape-left" || mode === "drape-right" || mode === "drape-sides") {
      // Fit cleanly across side height (~230px) & side length (~760px)
      return Math.min(760 / img.width, 240 / img.height);
    }
    if (mode === "drape-top") {
      // Fit cleanly across hood + front bumper (~440px wide, ~380px tall)
      return Math.min(460 / img.width, 380 / img.height);
    }
    if (mode === "drape-full") {
      return Math.min(760 / img.width, 460 / img.height);
    }
    return Math.min(0.45, 360 / Math.max(img.width, img.height));
  }

  // Image Upload (defaults to Continuous Drape mode so there are zero missing gaps!)
  document.getElementById("imageUploadInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const defaultMode = "drape-top";
        const layer = {
          id: Date.now() + Math.random(),
          name: file.name,
          img,
          drapeMode: defaultMode,
          x: SIZE / 2,
          y: SIZE / 2,
          offsetX: 0,
          offsetY: 0,
          scale: computeFitScale(img, defaultMode),
          rotation: 0,
          flipH: false,
          flipV: false,
          visible: true
        };
        state.imageLayers.push(layer);
        state.selectedLayerId = layer.id;
        renderImageLayersList();
        renderAll();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });

  // Drape Mode Selector (Continuous Projection without template holes)
  document.querySelectorAll("#drapeModeGroup .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
      if (!sel) return;
      sel.drapeMode = btn.dataset.drape;
      sel.offsetX = 0;
      sel.offsetY = 0;
      sel.rotation = 0;
      sel.scale = computeFitScale(sel.img, sel.drapeMode);
      renderImageLayersList();
      renderAll();
    });
  });

  // Selected Image Transform Controls
  document.getElementById("imgScaleRange").addEventListener("input", (e) => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.scale = Number(e.target.value) / 100;
    document.getElementById("imgScaleVal").textContent = `${e.target.value}%`;
    renderAll();
  });

  document.getElementById("imgOffsetXRange")?.addEventListener("input", (e) => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.offsetX = Number(e.target.value);
    document.getElementById("imgOffsetXVal").textContent = `${sel.offsetX}`;
    renderAll();
  });

  document.getElementById("imgOffsetYRange")?.addEventListener("input", (e) => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.offsetY = Number(e.target.value);
    document.getElementById("imgOffsetYVal").textContent = `${sel.offsetY}`;
    renderAll();
  });

  document.getElementById("imgRotRange").addEventListener("input", (e) => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.rotation = Number(e.target.value);
    document.getElementById("imgRotVal").textContent = `${e.target.value}°`;
    renderAll();
  });

  document.getElementById("flipHBtn").addEventListener("click", () => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.flipH = !sel.flipH;
    renderAll();
  });

  document.getElementById("flipVBtn").addEventListener("click", () => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    sel.flipV = !sel.flipV;
    renderAll();
  });

  document.getElementById("mirrorSideBtn").addEventListener("click", () => {
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    if (sel.drapeMode === "drape-left") {
      sel.drapeMode = "drape-sides";
      renderImageLayersList();
      renderAll();
      return;
    }
    if (sel.drapeMode === "drape-right") {
      sel.drapeMode = "drape-sides";
      renderImageLayersList();
      renderAll();
      return;
    }
    const mirrored = {
      ...sel,
      id: Date.now() + Math.random(),
      name: `${sel.name} (Miroir)`,
      x: SIZE - sel.x,
      offsetX: -(sel.offsetX || 0),
      flipH: !sel.flipH,
      rotation: -sel.rotation
    };
    state.imageLayers.push(mirrored);
    state.selectedLayerId = mirrored.id;
    renderImageLayersList();
    renderAll();
  });

  // Direct Canvas Dragging for selected image (works in both Drape & Free modes)
  const getCanvasCoords = (evt) => {
    const rect = uvCanvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * SIZE,
      y: ((evt.clientY - rect.top) / rect.height) * SIZE
    };
  };

  let dragStartPt = { x: 0, y: 0 };
  let dragStartLayer = { x: 0, y: 0, ox: 0, oy: 0 };

  uvCanvas.addEventListener("mousedown", (e) => {
    const pt = getCanvasCoords(e);
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (sel && sel.visible && sel.drapeMode && sel.drapeMode !== "free") {
      dragging = true;
      dragStartPt = pt;
      dragStartLayer = { x: sel.x, y: sel.y, ox: sel.offsetX || 0, oy: sel.offsetY || 0 };
      return;
    }
    // Free mode: find topmost image under cursor
    for (let i = state.imageLayers.length - 1; i >= 0; i--) {
      const l = state.imageLayers[i];
      if (!l.visible) continue;
      if (l.drapeMode && l.drapeMode !== "free") continue;
      const hw = (l.img.width * l.scale) / 2;
      const hh = (l.img.height * l.scale) / 2;
      if (Math.abs(pt.x - l.x) <= Math.max(hw, 30) && Math.abs(pt.y - l.y) <= Math.max(hh, 30)) {
        state.selectedLayerId = l.id;
        dragging = true;
        dragOffset = { x: pt.x - l.x, y: pt.y - l.y };
        renderImageLayersList();
        renderAll();
        return;
      }
    }
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const sel = state.imageLayers.find((l) => l.id === state.selectedLayerId);
    if (!sel) return;
    const pt = getCanvasCoords(e);
    if (sel.drapeMode && sel.drapeMode !== "free") {
      const dx = pt.x - dragStartPt.x;
      const dy = pt.y - dragStartPt.y;
      if (sel.drapeMode === "drape-left" || sel.drapeMode === "drape-sides") {
        sel.offsetX = Math.round(dragStartLayer.ox + dy);
        sel.offsetY = Math.round(dragStartLayer.oy - dx);
      } else if (sel.drapeMode === "drape-right") {
        sel.offsetX = Math.round(dragStartLayer.ox - dy);
        sel.offsetY = Math.round(dragStartLayer.oy + dx);
      } else {
        sel.offsetX = Math.round(dragStartLayer.ox + dx);
        sel.offsetY = Math.round(dragStartLayer.oy + dy);
      }
      renderImageLayersList();
    } else {
      sel.x = pt.x - dragOffset.x;
      sel.y = pt.y - dragOffset.y;
    }
    renderAll();
  });

  window.addEventListener("mouseup", () => {
    dragging = false;
  });

  // View Mode Switcher
  document.querySelectorAll("#viewModeGroup .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#viewModeGroup .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.view;
      const stage = document.getElementById("canvasStage");
      const s2d = document.getElementById("stage2dCard");
      const s3d = document.getElementById("stage3dCard");

      stage.classList.remove("single-2d", "single-3d");
      s2d.classList.remove("hidden");
      s3d.classList.remove("hidden");

      if (mode === "2d") {
        stage.classList.add("single-2d");
        s3d.classList.add("hidden");
      } else if (mode === "3d") {
        stage.classList.add("single-3d");
        s2d.classList.add("hidden");
      }
      setTimeout(() => preview3d && preview3d.resize(), 50);
    });
  });

  // 3D Camera Presets
  document.getElementById("cam34Btn").addEventListener("click", () => preview3d?.setCameraPreset("34"));
  document.getElementById("camRearBtn").addEventListener("click", () => preview3d?.setCameraPreset("rear"));
  document.getElementById("camTopBtn").addEventListener("click", () => preview3d?.setCameraPreset("top"));
  document.getElementById("camSideBtn").addEventListener("click", () => preview3d?.setCameraPreset("side"));

  const autoBtn = document.getElementById("autoRotateBtn");
  autoBtn.addEventListener("click", () => {
    const next = !(preview3d?.autoRotate ?? true);
    preview3d?.toggleAutoRotate(next);
    autoBtn.textContent = `⟳ Rotation: ${next ? "ON" : "OFF"}`;
  });

  // Reset
  document.getElementById("resetBtn").addEventListener("click", () => {
    state.baseExampleImg = null;
    state.imageLayers = [];
    state.selectedLayerId = null;
    state.paintMode = "solid";
    state.colors = ["#1e3a8a", "#38bdf8"];
    renderColorStops();
    renderImageLayersList();
    renderAll();
  });

  // Export for Tesla
  document.getElementById("exportBtn").addEventListener("click", exportForTesla);
  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("exportModal").classList.remove("open");
  });
  document.getElementById("closeModalBtn2").addEventListener("click", () => {
    document.getElementById("exportModal").classList.remove("open");
  });
}

async function exportForTesla() {
  const btn = document.getElementById("exportBtn");
  const prevText = btn.textContent;
  btn.textContent = "⏳ Validation & Export...";
  btn.disabled = true;

  try {
    renderExportLayer();
    const imageData = exportCanvas.toDataURL("image/png");
    const filename = document.getElementById("wrapNameInput").value || "Mon_Wrap_Model3";

    const res = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename, imageData })
    });
    const report = await res.json();
    if (!res.ok || !report.ok) {
      alert(report.error || "Erreur lors de l'export.");
      return;
    }

    const checks = document.getElementById("complianceChecks");
    checks.innerHTML = `
      <div class="check-row">
        <span>Dimensions exactes (Gabarit Model 3)</span>
        <span class="status-ok">✔ ${report.width} × ${report.height} px</span>
      </div>
      <div class="check-row">
        <span>Format & Transparence hors-zone</span>
        <span class="status-ok">✔ PNG RGBA</span>
      </div>
      <div class="check-row">
        <span>Poids du fichier (Max 1 Mo)</span>
        <span class="status-ok">✔ ${report.sizeKB} Ko</span>
      </div>
      <div class="check-row">
        <span>Nom nettoyé (≤ 30 car., alphanumérique)</span>
        <span class="status-ok">✔ ${report.filename}</span>
      </div>
      <div class="check-row">
        <span>Enregistré dans le dossier officiel</span>
        <span class="status-ok">✔ Wraps/${report.filename}</span>
      </div>
    `;

    const dl = document.getElementById("downloadPngLink");
    dl.href = report.downloadUrl;
    dl.download = report.filename;

    document.getElementById("exportModal").classList.add("open");
  } finally {
    btn.textContent = prevText;
    btn.disabled = false;
  }
}

init();
