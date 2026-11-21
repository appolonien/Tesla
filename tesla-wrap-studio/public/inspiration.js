// Module d'inspiration & direction artistique — Tesla Wrap Studio

export const INSPIRATION_UNIVERSES = [
  {
    id: "sport",
    label: "Sport & Livrée Racing",
    icon: "🏁",
    ideas: [
      {
        title: "Gulf Heritage Aero",
        finish: "gloss",
        finishLabel: "Brillant",
        mode: "gradient",
        angle: 90,
        colors: ["#6EC1E4", "#FF6B1A", "#1C2430"],
        description: "L'iconique bleu glacier et orange mandarine des 24 Heures du Mans, réinterprété avec des lignes tendues pour la silhouette fastback de la Model 3.",
        prompt: "Seamless automotive vinyl wrap texture, iconic Gulf racing livery, powder blue #6EC1E4 base with bold tangerine orange #FF6B1A racing stripe and thin anthracite #1C2430 pinstripes, ultra-clean vector motorsport graphics, flat top-down UV wrap layout, 8k, no car, texture only --ar 1:1"
      },
      {
        title: "Track Carbon Crimson",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 135,
        colors: ["#14161B", "#2B303A", "#E31937"],
        description: "Fibre de carbone satinée sombre soulignée par des accents rouge Tesla Performance pour un look circuit agressif et raffiné.",
        prompt: "Seamless woven carbon fiber car wrap texture with sharp diagonal crimson red #E31937 geometric aero accents, satin finish, motorsport GT3 aesthetic, flat 2D texture pattern, ultra high detail --ar 1:1"
      },
      {
        title: "Alpine Apex Tricolore",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 45,
        colors: ["#0D47A1", "#E8EEF5", "#D32F2F"],
        description: "Bleu compétition métallisé profond traversé par une dynamique tricolore moderne inspirée de l'endurance européenne.",
        prompt: "Metallic racing blue #0D47A1 automotive wrap texture with crisp white and crimson speed lines, sleek aerodynamic motorsport livery, flat seamless UV pattern --ar 1:1"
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
        description: "Un beige champagne soyeux aux reflets chauds qui sublime les galbes des ailes de la Model 3 sans ostentation.",
        prompt: "Luxury satin champagne gold #D8C8B8 automotive vinyl wrap texture, subtle warm metallic pearl sheen, minimalist architectural elegance, smooth seamless surface --ar 1:1"
      },
      {
        title: "Nardo Stealth",
        finish: "matte",
        finishLabel: "Mat",
        mode: "solid",
        colors: ["#5C636E", "#3F454E"],
        description: "Gris minéral mat intemporel, sobre et sculptural, idéal pour mettre en valeur les jantes noires et les vitres teintées.",
        prompt: "Minimalist Nardo grey #5C636E matte automotive wrap texture, ultra-smooth fine grain anodized finish, clean monochrome studio lighting, flat texture --ar 1:1"
      },
      {
        title: "Vert Sauge Nordique",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 180,
        colors: ["#8DA399", "#697F75", "#43534C"],
        description: "Teinte botanique apaisante et contemporaine, entre gris ardoise et vert céladon, finition velours satiné.",
        prompt: "Nordic sage green #8DA399 satin car wrap texture, soft velvety pearl finish, Scandinavian minimalist design, seamless smooth gradient --ar 1:1"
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
        description: "Dégradé nocturne violet profond vers magenta électrique et cyan laser, inspiré des autoroutes futuristes des années 80.",
        prompt: "Cyberpunk synthwave automotive wrap texture, deep midnight purple #120428 fading into neon magenta #FF2A85 and electric cyan #00F0FF laser grid lines, retro-futuristic, flat 2D seamless pattern --ar 1:1"
      },
      {
        title: "Neo-Tokyo Circuit",
        finish: "gloss",
        finishLabel: "Brillant",
        mode: "gradient",
        angle: 135,
        colors: ["#0A0E17", "#00F5D4", "#F72585"],
        description: "Noir obsidienne parcouru de tracés lumineux façon circuits imprimés et typographies tech japonaises.",
        prompt: "Futuristic Neo-Tokyo cyberpunk car wrap texture, matte black #0A0E17 base with glowing cyan #00F5D4 and neon pink #F72585 micro-circuitry lines, techwear automotive style, flat seamless texture --ar 1:1"
      },
      {
        title: "Ion Storm",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 45,
        colors: ["#091E3A", "#2F80ED", "#56CCF2"],
        description: "Bleu électrique haute tension avec reflets plasma glacés, parfait pour l'univers 100% électrique.",
        prompt: "Electric ion storm automotive wrap texture, deep cobalt #091E3A to glowing ice cyan #56CCF2 energy arcs, sleek sci-fi metallic finish, flat seamless texture --ar 1:1"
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
        mode: "gradient",
        angle: 120,
        colors: ["#E6ECEF", "#9AA8B2", "#3B4650"],
        description: "Camouflage géométrique hivernal mêlant blanc polaire, gris béton et anthracite mat.",
        prompt: "Arctic urban digital camouflage car wrap texture, crisp angular geometric shards in snow white #E6ECEF, slate grey #9AA8B2 and charcoal #3B4650, matte tactical finish, seamless flat pattern --ar 1:1"
      },
      {
        title: "Stealth Geometric",
        finish: "matte",
        finishLabel: "Mat",
        mode: "gradient",
        angle: 135,
        colors: ["#111317", "#242933", "#3D4452"],
        description: "Furtivité absolue : polygones ton sur ton noir mat et graphite inspirés de l'aviation furtive.",
        prompt: "Stealth fighter jet geometric camouflage vinyl wrap texture, tonal matte black #111317, dark graphite #242933 and gunmetal #3D4452 polygons, subtle satin edge contrast, seamless flat pattern --ar 1:1"
      },
      {
        title: "Desert Dune",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 90,
        colors: ["#C8B59B", "#8F7A60", "#4A3F35"],
        description: "Motif topographique sable et terre brûlée, esprit rallye-raid contemporain.",
        prompt: "Modern desert sand topographic camouflage car wrap texture, warm beige #C8B59B, khaki #8F7A60 and espresso #4A3F35 organic contour lines, satin finish, seamless flat texture --ar 1:1"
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
        mode: "gradient",
        angle: 150,
        colors: ["#101216", "#232830", "#D4AF37"],
        description: "Inspiré de l'art japonais du Kintsugi : un noir laqué profond traversé par de fines veines d'or liquide.",
        prompt: "Japanese Kintsugi inspired luxury car wrap texture, deep sumi ink black #101216 porcelain base with delicate glowing metallic gold #D4AF37 fracture veins, high-gloss artistic finish, seamless flat texture --ar 1:1"
      },
      {
        title: "Sakura Futuriste",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 135,
        colors: ["#1E1B2E", "#F4A4C0", "#FFF0F5"],
        description: "Contraste poétique entre un fond indigo nocturne et des pétales de cerisier rose poudré en mouvement.",
        prompt: "Modern artistic cherry blossom sakura car wrap texture, midnight indigo #1E1B2E background with flowing minimalist sakura pink #F4A4C0 petals in motion, Japanese contemporary art, flat seamless texture --ar 1:1"
      },
      {
        title: "Liquid Chrome Iridescent",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 60,
        colors: ["#4CC9F0", "#B5179E", "#F72585", "#7209B7"],
        description: "Effet métal liquide caméléon passant du bleu lagon au violet prisme selon l'angle de la lumière.",
        prompt: "Liquid chrome iridescent chameleon car wrap texture, fluid metallic ripples shifting between turquoise #4CC9F0, orchid purple #B5179E and magenta #F72585, ultra-smooth 3D fluid art, seamless texture --ar 1:1"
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
        description: "Cuivre brossé sombre et bronze chaud, une signature exclusive digne d'une série limitée numérotée.",
        prompt: "Bespoke limited edition brushed copper #D98A4E and dark bronze #1B120E automotive wrap texture, fine directional metallic grain, luxury hypercar finish, seamless flat pattern --ar 1:1"
      },
      {
        title: "Aurora Borealis",
        finish: "metallic",
        finishLabel: "Métallisé",
        mode: "gradient",
        angle: 110,
        colors: ["#071A26", "#0D7377", "#14FFEC", "#6B2D5C"],
        description: "Aurore boréale polaire mêlant émeraude luminescente et nuit arctique profonde.",
        prompt: "Aurora borealis northern lights automotive wrap texture, deep arctic night #071A26 with flowing emerald #14FFEC and subtle violet #6B2D5C atmospheric ribbons, metallic pearl finish, seamless flat texture --ar 1:1"
      },
      {
        title: "Solaris Eclipse",
        finish: "satin",
        finishLabel: "Satiné",
        mode: "gradient",
        angle: 180,
        colors: ["#0D0D10", "#3A1C1A", "#FF5400"],
        description: "Noir éclipse satiné réchauffé par un halo solaire ambre-orange sur les flancs inférieurs.",
        prompt: "Solar eclipse luxury car wrap texture, deep obsidian satin black #0D0D10 with a glowing molten amber orange #FF5400 horizon fade, minimalist bespoke automotive design, flat seamless texture --ar 1:1"
      }
    ]
  }
];
