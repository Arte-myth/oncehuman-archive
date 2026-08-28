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
  "Frost":            { color: "#00e5ff", glow: "rgba(0, 229, 255, 0.2)",  gradient: "linear-gradient(135deg, #022026, #00e5ff)" },
  "Power Surge":      { color: "#d946ef", glow: "rgba(217, 70, 239, 0.2)", gradient: "linear-gradient(135deg, #2b0230, #d946ef)" },
  "Shrapnel":         { color: "#facc15", glow: "rgba(250, 204, 21, 0.2)", gradient: "linear-gradient(135deg, #332900, #facc15)" },
  "Bounce":           { color: "#4ade80", glow: "rgba(74, 222, 128, 0.2)", gradient: "linear-gradient(135deg, #092e15, #4ade80)" },
  "Burn":             { color: "#ef4444", glow: "rgba(239, 68, 68, 0.2)",  gradient: "linear-gradient(135deg, #330505, #ef4444)" },
  "Unstable Bomber":  { color: "#ec4899", glow: "rgba(236, 72, 153, 0.2)", gradient: "linear-gradient(135deg, #33051c, #ec4899)" },
  "Bullseye":         { color: "#eab308", glow: "rgba(234, 179, 8, 0.2)",  gradient: "linear-gradient(135deg, #332200, #eab308)" },
  "Fortress Warfare": { color: "#a8a29e", glow: "rgba(168, 162, 158, 0.2)",gradient: "linear-gradient(135deg, #292524, #a8a29e)" },
  "Fast Gunner":      { color: "#94a3b8", glow: "rgba(148, 163, 184, 0.2)",gradient: "linear-gradient(135deg, #1e293b, #94a3b8)" }
};

const CATEGORIES = ["All", "Assault Rifles", "SMGs", "Sniper Rifles", "Shotguns", "Bows", "Pistols", "LMGs"];
const FILTER_ELEMENTS = ["All", "Frost", "Power Surge", "Shrapnel", "Bounce", "Burn", "Unstable Bomber", "Bullseye", "Fortress Warfare", "Fast Gunner"];
const BUILD_TAGS = ["PvE", "PvP", "Bossing", "Silos", "Echoes", "Farming", "Exploration", "Crit", "Weakspot", "Status", "Survival", "Speedrun"];
