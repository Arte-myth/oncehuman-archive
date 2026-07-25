// ============================================================
// Once Human Build Archive — Build Data Store
// Add new builds here. The website auto-generates all pages.
// ============================================================

const BUILDS = [
  // ---- COMPOUND BOW BOUNCE BUILD ----
  {
    id: "compound-bow-bounce",
    weaponName: "Compound Bow",
    buildName: "Multi-Bounce Build",
    element: "Bounce",
    category: "Bows",
    difficulty: 4,
    dps: 5,
    survivability: 3,
    shortDesc: "High-damage bounce build focused on crit and airborne weakspot multipliers for chained multi-target destruction.",
    tags: ["Bounce", "Crit", "Weakspot", "Airborne"],
    featured: true,

    primaryWeapon: {
      name: "Compound Bow",
      image: "images/compound bow bounce.png",
      imageAspect: "weapon",
      calibration: "Portable Style",
      attribute: "Crit Damage",
      mod: "Multi-Bounce",
      modKeyword: "Bounce",
      modImage: "images/multibounce.png"
    },

    secondaryWeapon: {
      name: "Bingo",
      image: "images/aws bingo secondary weapon.png",
      imageAspect: "weapon",
      calibration: "Rapid Shot Style",
      attribute: "Crit Rate",
      mod: "Vulnerability Amplifier",
      modKeyword: "Bullseye",
      modImage: "images/vulnerability amplifier.png"
    },

    gearPanelImage: "images/gear 3x savior 2x treach key gar - sharpblade pants.png",

    gear: [
      {
        slot: "Helmet", icon: "🪖", name: "Savior Helmet", image: null,
        mod: "First-Move Advantage", modKeyword: "Violent",
        modImage: "images/first move advantage.png",
        skin: "Lunar Rabbit Fur",
        bossmod: "Precise Strike", bossmodKeyword: "Violent",
        bossmodImage: "images/precise strike violnt.png"
      },
      {
        slot: "Mask", icon: "😷", name: "Treacherous Mask", image: null,
        mod: "Precision Bounce", modKeyword: "Bounce",
        modImage: "images/precesion bounce bounce.png",
        skin: "Starfall Cow Hide",
        bossmod: "Targeted Strike", bossmodKeyword: "Violent",
        bossmodImage: "images/targeted strike violent.png"
      },
      {
        slot: "Chest", icon: "🦺", name: "Savior Vest", image: null,
        mod: "Rejuvenating", modKeyword: "Violent",
        modImage: "images/rejuvenating violent.png",
        skin: "Lunar Rabbit Fur",
        bossmod: null
      },
      {
        slot: "Pants", icon: "👖", name: "Sharp Blade Pants", image: null,
        mod: "Critical Surge", modKeyword: "Aero",
        modImage: "images/critical surge.png",
        skin: "Wasteland Wolf Skin",
        bossmod: "Deadshot", bossmodKeyword: "Aero",
        bossmodImage: "images/deadshot aero.png"
      },
      {
        slot: "Gloves", icon: "🧤", name: "Treacherous Grips", image: null,
        mod: "Crit Amplifier", modKeyword: "Aero",
        modImage: "images/crit amplifier.png",
        skin: "Lunar Rabbit Fur",
        bossmod: null
      },
      {
        slot: "Boots", icon: "👢", name: "Savior Boots", image: null,
        mod: "Rush Hour", modKeyword: "Phantasmal",
        modImage: "images/rush hour phantasmal.png",
        skin: "Lunar Rabbit Fur",
        bossmod: null
      }
    ],

    gearsUsed: [
      { text: "3x Savior" },
      { text: "2x Treacherous" },
      { text: "Sharp Blade Pants", keyGear: true }
    ],

    skinBonus: {
      set: "4x Lunar Rabbit Fur",
      bonus: "+20% Weakspot Damage while airborne"
    },

    deviation: {
      name: "Butterfly's Emissary",
      image: "images/butterflys emmisery.png",
      traitsImage: "images/butterfly traits.png",
      description: "A psychic butterfly companion that amplifies deviant power on weakspot hits. At night, deviant energy and mood recovery rates are increased.",
      recommendedTrait: "Weakspot Master — Glistening Blue",
      traitDesc: "When synced, hitting a Weakspot increases Deviant Power by 1 additional point. Cooldown: 3s."
    },

    cradleImage: "images/cradle override.png",
    cradleNodes: "34, 135, 14, 4",
    cradle: [
      { slot: 1, name: "Node 34",  desc: "Cradle override node 34" },
      { slot: 2, name: "Node 135", desc: "Cradle override node 135" },
      { slot: 3, name: "Node 14",  desc: "Cradle override node 14" },
      { slot: 4, name: "Node 4",   desc: "Cradle override node 4" }
    ],

    drinks: [],
    foods: [],
    accessories: [],

    notes: [
      "4x Lunar Rabbit Fur skin set gives +20% Weakspot Damage while airborne — this is a core buff.",
      "Stay airborne as much as possible — jump before firing for the skin bonus to proc.",
      "Cradle nodes: 34, 135, 14, 4.",
      "Switch Helmet to Precise Strike, Mask to Targeted Strike, Pants to Deadshot for boss fights.",
      "Butterfly's Emissary Weakspot Master trait is essential — sync it for the extra Deviant Power.",
      "Vulnerability Amplifier on Bingo applies The Bull's Eye debuff, massively boosting bounce chains."
    ]
  }
];

// --- Element Configuration ---
const ELEMENTS = {
  "Frost":            { color: "#e5e5e5", glow: "rgba(255,255,255,0.2)",  gradient: "linear-gradient(135deg, #404040, #e5e5e5)" },
  "Power Surge":      { color: "#d4d4d4", glow: "rgba(212,212,212,0.2)", gradient: "linear-gradient(135deg, #262626, #d4d4d4)" },
  "Shrapnel":         { color: "#a3a3a3", glow: "rgba(163,163,163,0.2)",  gradient: "linear-gradient(135deg, #171717, #a3a3a3)" },
  "Bounce":           { color: "#f5f5f5", glow: "rgba(245,245,245,0.2)", gradient: "linear-gradient(135deg, #525252, #f5f5f5)" },
  "Burn":             { color: "#737373", glow: "rgba(115,115,115,0.2)",   gradient: "linear-gradient(135deg, #0a0a0a, #737373)" },
  "Unstable Bomber":  { color: "#a3a3a3", glow: "rgba(163,163,163,0.2)", gradient: "linear-gradient(135deg, #1f1f1f, #a3a3a3)" },
  "Bullseye":         { color: "#d4d4d4", glow: "rgba(212,212,212,0.2)",  gradient: "linear-gradient(135deg, #262626, #d4d4d4)" },
  "Fortress Warfare": { color: "#e5e5e5", glow: "rgba(255,255,255,0.2)",  gradient: "linear-gradient(135deg, #525252, #a3a3a3)" },
  "Fast Gunner":      { color: "#f5f5f5", glow: "rgba(245,245,245,0.2)",  gradient: "linear-gradient(135deg, #737373, #f5f5f5)" }
};

const CATEGORIES = ["All", "Assault Rifles", "SMGs", "Sniper Rifles", "Shotguns", "Bows", "Pistols", "LMGs"];
const FILTER_ELEMENTS = ["All", "Frost", "Power Surge", "Shrapnel", "Bounce", "Burn", "Unstable Bomber", "Bullseye", "Fortress Warfare", "Fast Gunner"];

