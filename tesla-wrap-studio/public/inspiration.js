// Module d'inspiration & générateur procédural d'effets, formes et textures IA

export const INSPIRATION_UNIVERSES = [
  {
    id: "sport",
    label: "Sport & Racing",
    icon: "🏁",
    ideas: [
      {
        title: "Gulf Heritage Aero",
        finish: "gloss",
        finishLabel: "Brillant",
        mode: "solid",
        colors: ["#6EC1E4", "#FF6B1A", "#1C2430"],
        patternType: "racing-gulf",
        description: "Bandes racing centrales & latérales orange mandarine sur bleu glacier avec numéro '03' sur le capot et les portières.",
        prompt: "Seamless automotive vinyl wrap texture, iconic Gulf racing livery, powder blue #6EC1E4 base with bold tangerine orange #FF6B1A racing stripe, flat 2D UV layout --ar 1:1"
      },
      {
        title: "Track Carbon Crimson",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "solid",
        colors: ["#14161B", "#2B303A", "#E31937"],
        patternType: "carbon-crimson",
        description: "Trame carbone tissée 2×2 haute définition traversée par des lames aérodynamiques rouge Performance.",
        prompt: "Seamless woven carbon fiber car wrap texture with sharp diagonal crimson red #E31937 aero accents, satin finish --ar 1:1"
      },
      {
        title: "Alpine Apex Tricolore",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 45,
        colors: ["#0D47A1", "#E8EEF5", "#D32F2F"],
        patternType: "alpine-tricolore",
        description: "Bleu compétition métallisé avec chevrons tricolores dynamiques sur le capot et les flancs.",
        prompt: "Metallic racing blue #0D47A1 automotive wrap texture with crisp white and crimson speed chevrons --ar 1:1"
      }
    ]
  },
  {
    id: "minimal",
    label: "Minimaliste Chic",
    icon: "✨",
    ideas: [
      {
        title: "Champagne Satiné",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 160,
        colors: ["#D8C8B8", "#BFA992", "#8E7A67"],
        patternType: "satin-pearl",
        description: "Beige champagne soyeux avec subtils reflets nacrés et liseré architectural discret.",
        prompt: "Luxury satin champagne gold #D8C8B8 automotive vinyl wrap texture, subtle warm metallic pearl sheen --ar 1:1"
      },
      {
        title: "Nardo Stealth",
        finish: "matte",
        finishLabel: "Mat",
        mode: "solid",
        colors: ["#5C636E", "#2F353D", "#E31937"],
        patternType: "nardo-minimal",
        description: "Gris minéral mat intemporel rehaussé d'une fine ligne de signature rouge sur les bas de caisse.",
        prompt: "Minimalist Nardo grey #5C636E matte automotive wrap texture, clean anodized finish --ar 1:1"
      }
    ]
  },
  {
    id: "cyberpunk",
    label: "Cyberpunk & Néon",
    icon: "⚡",
    ideas: [
      {
        title: "Synthwave Horizon",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 180,
        colors: ["#120428", "#7A04EB", "#FF2A85", "#00F0FF"],
        patternType: "synthwave-grid",
        description: "Grille laser néon en perspective, horizon synthwave et éclairs cyan sur fond violet profond.",
        prompt: "Cyberpunk synthwave automotive wrap texture, midnight purple #120428 with neon magenta #FF2A85 and cyan #00F0FF laser grid --ar 1:1"
      },
      {
        title: "Neo-Tokyo Circuit",
        finish: "gloss",
        finishLabel: "Brillant",
        mode: "solid",
        colors: ["#0A0E17", "#00F5D4", "#F72585"],
        patternType: "cyber-circuit",
        description: "Tracés de circuits imprimés lumineux cyan et magenta avec nœuds hexagonaux sur noir obsidienne.",
        prompt: "Futuristic Neo-Tokyo cyberpunk car wrap texture, black #0A0E17 base with glowing cyan #00F5D4 and pink #F72585 circuitry lines --ar 1:1"
      }
    ]
  },
  {
    id: "camo",
    label: "Camouflage Urbain",
    icon: "🛡️",
    ideas: [
      {
        title: "Arctic Digital",
        finish: "matte",
        finishLabel: "Mat",
        mode: "solid",
        colors: ["#E6ECEF", "#9AA8B2", "#3B4650"],
        patternType: "arctic-camo",
        description: "Éclats géométriques angulaires blanc polaire, gris ardoise et anthracite mat.",
        prompt: "Arctic urban digital camouflage car wrap texture, angular geometric shards in snow white #E6ECEF and charcoal #3B4650 --ar 1:1"
      },
      {
        title: "Stealth Geometric",
        finish: "matte",
        finishLabel: "Mat",
        mode: "solid",
        colors: ["#111317", "#242933", "#3D4452"],
        patternType: "stealth-geo",
        description: "Polygones furtifs ton sur ton noir mat et graphite inspirés des avions furtifs.",
        prompt: "Stealth fighter jet geometric camouflage vinyl wrap texture, matte black #111317 and gunmetal #3D4452 polygons --ar 1:1"
      }
    ]
  },
  {
    id: "artistic",
    label: "Artistique & Abstrait",
    icon: "🎨",
    ideas: [
      {
        title: "Kintsugi Or & Encre",
        finish: "gloss",
        finishLabel: "Brillant",
        mode: "solid",
        colors: ["#101216", "#232830", "#D4AF37"],
        patternType: "kintsugi-gold",
        description: "Noir laqué profond traversé par des veines organiques d'or liquide façon Kintsugi japonais.",
        prompt: "Japanese Kintsugi luxury car wrap texture, deep ink black #101216 with glowing metallic gold #D4AF37 fracture veins --ar 1:1"
      },
      {
        title: "Sakura Futuriste",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 135,
        colors: ["#1E1B2E", "#F4A4C0", "#FFF0F5"],
        patternType: "sakura-petals",
        description: "Pétales de cerisier en mouvement et ondes poétiques sur fond indigo nocturne.",
        prompt: "Modern artistic cherry blossom sakura car wrap texture, midnight indigo #1E1B2E with flowing pink #F4A4C0 petals --ar 1:1"
      },
      {
        title: "Liquid Chrome",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 60,
        colors: ["#4CC9F0", "#B5179E", "#F72585", "#7209B7"],
        patternType: "liquid-chrome",
        description: "Ondes fluides effet métal liquide caméléon du bleu lagon au magenta.",
        prompt: "Liquid chrome iridescent chameleon car wrap texture, fluid metallic ripples turquoise #4CC9F0 to magenta #F72585 --ar 1:1"
      }
    ]
  },
  {
    id: "limited",
    label: "Édition Limitée",
    icon: "👑",
    ideas: [
      {
        title: "Founders Copper",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 145,
        colors: ["#1B120E", "#8C4A27", "#D98A4E"],
        patternType: "brushed-copper",
        description: "Métal brossé directionnel cuivre et bronze chaud avec badge série limitée.",
        prompt: "Bespoke limited edition brushed copper #D98A4E and dark bronze #1B120E automotive wrap texture --ar 1:1"
      },
      {
        title: "Aurora Borealis",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 110,
        colors: ["#071A26", "#0D7377", "#14FFEC", "#6B2D5C"],
        patternType: "aurora-ribbons",
        description: "Voiles lumineux d'aurore boréale émeraude et reflets cosmiques sur nuit arctique.",
        prompt: "Aurora borealis automotive wrap texture, arctic night #071A26 with flowing emerald #14FFEC ribbons --ar 1:1"
      }
    ]
  }
];

// Formes & Effets générables individuellement en 1 clic comme calque déplaçable
export const PROCEDURAL_STAMPS = [
  { id: "stripe-twin", label: "🏁 Double Bande Racing", color: "#E31937" },
  { id: "bolt-neon", label: "⚡ Éclair Néon", color: "#00F0FF" },
  { id: "hex-cluster", label: "⬡ Nid d'abeille Tech", color: "#38BDF8" },
  { id: "number-03", label: "🔢 Rond Numéro 03", color: "#FF6B1A" },
  { id: "sakura-branch", label: "🌸 Nuage Sakura", color: "#F4A4C0" },
  { id: "geo-shards", label: "🔺 Éclats Géométriques", color: "#D4AF37" }
];

// Deterministic pseudo-random generator for crisp repeatable patterns
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateProceduralArtwork(patternType, colors, size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const rand = mulberry32(patternType.split("").reduce((acc, c) => acc + c.charCodeAt(0), 42));

  const c0 = colors[0] || "#1e3a8a";
  const c1 = colors[1] || "#38bdf8";
  const c2 = colors[2] || "#ffffff";

  if (patternType === "racing-gulf") {
    // Center racing stripe (hood, bumpers, trunk)
    ctx.fillStyle = c1;
    ctx.fillRect(size * 0.455, 0, size * 0.09, size);
    ctx.fillStyle = c2;
    ctx.fillRect(size * 0.448, 0, size * 0.005, size);
    ctx.fillRect(size * 0.547, 0, size * 0.005, size);
    // Side rocker stripes
    ctx.fillStyle = c1;
    ctx.fillRect(size * 0.04, 0, size * 0.025, size);
    ctx.fillRect(size * 0.935, 0, size * 0.025, size);
    // Number 03 roundels on hood & doors
    [
      [size * 0.5, size * 0.28, 46],
      [size * 0.125, size * 0.48, 34],
      [size * 0.875, size * 0.48, 34]
    ].forEach(([cx, cy, r]) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = c2;
      ctx.font = `900 ${Math.round(r * 0.95)}px sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("03", cx, cy + 2);
    });
  } else if (patternType === "carbon-crimson") {
    // 2x2 Carbon fiber weave pattern
    const pat = document.createElement("canvas");
    pat.width = 16; pat.height = 16;
    const pctx = pat.getContext("2d");
    pctx.fillStyle = "#14161b"; pctx.fillRect(0, 0, 16, 16);
    pctx.fillStyle = "#232832"; pctx.fillRect(0, 0, 8, 8); pctx.fillRect(8, 8, 8, 8);
    pctx.fillStyle = "#1b1f27"; pctx.fillRect(8, 0, 8, 4); pctx.fillRect(0, 8, 8, 4);
    ctx.fillStyle = ctx.createPattern(pat, "repeat");
    ctx.fillRect(0, 0, size, size);

    // Sharp crimson aero blades
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(size * 0.38, size * 0.04); ctx.lineTo(size * 0.62, size * 0.04);
    ctx.lineTo(size * 0.56, size * 0.14); ctx.lineTo(size * 0.44, size * 0.14); ctx.closePath(); ctx.fill();
    // Side speed slashes
    ctx.fillRect(size * 0.07, size * 0.35, size * 0.015, size * 0.35);
    ctx.fillRect(size * 0.915, size * 0.35, size * 0.015, size * 0.35);
  } else if (patternType === "alpine-tricolore") {
    // Dynamic racing chevrons
    [c1, c2].forEach((col, idx) => {
      ctx.fillStyle = col;
      const offset = idx * 24;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.18 + offset);
      ctx.lineTo(size * 0.64, size * 0.32 + offset);
      ctx.lineTo(size * 0.64, size * 0.34 + offset);
      ctx.lineTo(size * 0.5, size * 0.20 + offset);
      ctx.lineTo(size * 0.36, size * 0.34 + offset);
      ctx.lineTo(size * 0.36, size * 0.32 + offset);
      ctx.closePath();
      ctx.fill();
    });
  } else if (patternType === "synthwave-grid") {
    // Neon laser grid
    ctx.strokeStyle = "rgba(0, 240, 255, 0.42)";
    ctx.lineWidth = 2;
    const step = 48;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
    // Glowing magenta speed beams
    ctx.strokeStyle = c2;
    ctx.shadowColor = c2;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 6;
    [0.14, 0.5, 0.86].forEach((xr) => {
      ctx.beginPath(); ctx.moveTo(size * xr, 0); ctx.lineTo(size * xr, size); ctx.stroke();
    });
    ctx.shadowBlur = 0;
  } else if (patternType === "cyber-circuit") {
    // Glowing PCB circuit traces
    ctx.lineWidth = 3;
    for (let i = 0; i < 65; i++) {
      const col = i % 3 === 0 ? c2 : c1;
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      let x = Math.floor(rand() * 32) * 32;
      let y = Math.floor(rand() * 32) * 32;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        const dir = Math.floor(rand() * 4);
        const len = (1 + Math.floor(rand() * 4)) * 32;
        if (dir === 0) x += len;
        else if (dir === 1) x -= len;
        else if (dir === 2) y += len;
        else y -= len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else if (patternType === "arctic-camo" || patternType === "stealth-geo") {
    // Crisp multi-tone polygonal geometric camo
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      const cx = rand() * size;
      const cy = rand() * size;
      const sides = 3 + Math.floor(rand() * 3);
      const rad = 35 + rand() * 95;
      ctx.beginPath();
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2 + rand() * 0.6;
        const r = rad * (0.6 + rand() * 0.6);
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (patternType === "kintsugi-gold") {
    // Organic branching gold-leaf veins
    ctx.strokeStyle = c2;
    ctx.shadowColor = c2;
    ctx.shadowBlur = 12;
    for (let b = 0; b < 18; b++) {
      let x = rand() * size;
      let y = rand() * size;
      let angle = rand() * Math.PI * 2;
      ctx.lineWidth = 2 + rand() * 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let step = 0; step < 16; step++) {
        angle += (rand() - 0.5) * 0.9;
        x += Math.cos(angle) * (25 + rand() * 35);
        y += Math.sin(angle) * (25 + rand() * 35);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  } else if (patternType === "sakura-petals") {
    // Flowing sakura cherry blossom petals
    for (let i = 0; i < 140; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const pr = 6 + rand() * 14;
      const rot = rand() * Math.PI * 2;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = rand() > 0.35 ? c1 : c2;
      ctx.globalAlpha = 0.65 + rand() * 0.35;
      ctx.beginPath();
      ctx.moveTo(0, -pr);
      ctx.quadraticCurveTo(pr, -pr * 0.2, 0, pr);
      ctx.quadraticCurveTo(-pr, -pr * 0.2, 0, -pr);
      ctx.fill();
      ctx.restore();
    }
  } else if (patternType === "liquid-chrome" || patternType === "aurora-ribbons") {
    // Flowing organic light ribbons
    for (let w = 0; w < 14; w++) {
      ctx.strokeStyle = colors[w % colors.length];
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 24 + rand() * 48;
      ctx.beginPath();
      const yBase = (w / 14) * size;
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(size * 0.33, yBase - 140 + rand() * 280, size * 0.66, yBase - 140 + rand() * 280, size, yBase);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (patternType === "brushed-copper") {
    // Fine directional metallic brushed grain
    ctx.strokeStyle = "rgba(255, 215, 175, 0.08)";
    ctx.lineWidth = 1;
    for (let y = 0; y < size; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rand() - 0.5) * 6);
      ctx.stroke();
    }
  } else {
    // Subtle minimalist accent pinstripe
    ctx.strokeStyle = c2;
    ctx.lineWidth = 4;
    ctx.strokeRect(size * 0.045, size * 0.045, size * 0.91, size * 0.91);
  }

  return canvas;
}

export function generateProceduralStamp(stampId, color = "#38BDF8") {
  const s = 420;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const ctx = c.getContext("2d");

  if (stampId === "stripe-twin") {
    ctx.fillStyle = color;
    ctx.fillRect(s * 0.32, 20, s * 0.14, s - 40);
    ctx.fillRect(s * 0.54, 20, s * 0.14, s - 40);
  } else if (stampId === "bolt-neon") {
    ctx.fillStyle = color;
    ctx.shadowColor = color; ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(s * 0.56, 30); ctx.lineTo(s * 0.25, s * 0.55); ctx.lineTo(s * 0.48, s * 0.55);
    ctx.lineTo(s * 0.40, s - 30); ctx.lineTo(s * 0.75, s * 0.44); ctx.lineTo(s * 0.52, s * 0.44);
    ctx.closePath(); ctx.fill();
  } else if (stampId === "hex-cluster") {
    ctx.strokeStyle = color; ctx.lineWidth = 6;
    const drawHex = (cx, cy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    };
    [[210, 210, 62], [210, 96, 52], [308, 153, 52], [112, 153, 52], [308, 267, 52], [112, 267, 52]].forEach(([x,y,r]) => drawHex(x,y,r));
  } else if (stampId === "number-03") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(s/2, s/2, 150, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = "#111827"; ctx.font = "900 150px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("03", s/2, s/2 + 8);
  } else if (stampId === "sakura-branch") {
    const rand = mulberry32(99);
    for (let i = 0; i < 28; i++) {
      const px = 70 + rand() * 280, py = 70 + rand() * 280, pr = 12 + rand() * 18;
      ctx.save(); ctx.translate(px, py); ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = color; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(0, -pr); ctx.quadraticCurveTo(pr, 0, 0, pr); ctx.quadraticCurveTo(-pr, 0, 0, -pr); ctx.fill();
      ctx.restore();
    }
  } else {
    // geo-shards
    const rand = mulberry32(77);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = color; ctx.globalAlpha = 0.45 + rand() * 0.55;
      const cx = 80 + rand() * 260, cy = 80 + rand() * 260, r = 30 + rand() * 55;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy + r * 0.6); ctx.lineTo(cx - r * 0.8, cy + r * 0.4);
      ctx.closePath(); ctx.fill();
    }
  }
  return c;
}
