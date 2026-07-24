// ============================================================
// Once Human Build Archive — Build Data Store
// Add new builds here. The website auto-generates all pages.
// ============================================================

const BUILDS = [
  {
    id: "s700-shrapnel",
    weaponName: "S700 Finale",
    buildName: "Shrapnel Crit Build",
    element: "Shrapnel",
    category: "Sniper Rifles",
    difficulty: 4,         // 1–5
    dps: 5,                // 1–5 stars
    survivability: 3,
    shortDesc: "Critical-focused sniper build with devastating shrapnel explosions for boss fights.",
    tags: ["Boss Killer", "High Damage", "Crit"],
    featured: true,

    // --- PRIMARY WEAPON ---
    primaryWeapon: {
      name: "S700 Finale",
      image: "assets/images/weapons/s700_finale.png",
      calibration: "Rapid Shot Style",
      attribute: "Critical Rate",
      mod: "Shatter Them All",
      modKeyword: "Shrapnel",
      modImage: "assets/images/mods/shatter_them_all.png"
    },

    // --- SECONDARY WEAPON ---
    secondaryWeapon: {
      name: "Bingo",
      image: "assets/images/weapons/bingo.png",
      calibration: "Rapid Shot Style",
      attribute: "Weakspot Damage",
      mod: "Vulnerability Amplifier",
      modKeyword: "Debuff",
      modImage: "assets/images/mods/vulnerability_amplifier.png"
    },

    // --- GEAR ---
    gear: [
      {
        slot: "Helmet",
        icon: "🪖",
        name: "Cage Helmet",
        image: "assets/images/gear/cage_helmet.png",
        mod: "Precise Strike",
        attribute: "Violent",
        skin: "Lunar Rabbit Fur"
      },
      {
        slot: "Mask",
        icon: "😷",
        name: "Tactical Veil",
        image: "assets/images/gear/tactical_veil.png",
        mod: "Weak Point Focus",
        attribute: "Precise",
        skin: "Starfall Cowhide"
      },
      {
        slot: "Chest",
        icon: "🦺",
        name: "Savior Plate",
        image: "assets/images/gear/savior_plate.png",
        mod: "Critical Surge",
        attribute: "Violent",
        skin: "Lunar Rabbit Fur"
      },
      {
        slot: "Pants",
        icon: "👖",
        name: "Lone Wolf Trousers",
        image: "assets/images/gear/lone_wolf_trousers.png",
        mod: "Evasion Boost",
        attribute: "Mobile",
        skin: "Wasteland Wolf Skin"
      },
      {
        slot: "Gloves",
        icon: "🧤",
        name: "Savior Gauntlets",
        image: "assets/images/gear/savior_gauntlets.png",
        mod: "Grip Enhancement",
        attribute: "Fierce",
        skin: "Lunar Rabbit Fur"
      },
      {
        slot: "Boots",
        icon: "👢",
        name: "Lone Wolf Boots",
        image: "assets/images/gear/lone_wolf_boots.png",
        mod: "Swift Movement",
        attribute: "Agile",
        skin: "Lunar Rabbit Fur"
      }
    ],

    // --- ARMOR SET ---
    armorSet: [
      { name: "Savior", count: 3, bonus: "Critical hit damage +25%", icon: "⚔️" },
      { name: "Lone Wolf", count: 2, bonus: "Solo survival boost +20%", icon: "🐺" }
    ],

    // --- ACCESSORIES ---
    accessories: [
      { slot: "Suppressor", name: "Carbon Suppressor", icon: "🔇", image: "assets/images/accessories/suppressor.png", desc: "Reduces sound signature, slight velocity boost" },
      { slot: "Sight", name: "8x Precision Scope", icon: "🔭", image: "assets/images/accessories/scope.png", desc: "Magnified optic for long-range engagements" },
      { slot: "Laser", name: "Infrared Laser Sight", icon: "🔴", image: "assets/images/accessories/laser.png", desc: "Hip-fire accuracy improvement" },
      { slot: "Magazine", name: "Extended Mag Mk.II", icon: "📦", image: "assets/images/accessories/magazine.png", desc: "Increased capacity, slight reload penalty" }
    ],

    // --- FOOD BUFFS ---
    drinks: [
      { name: "Whimsikal Drink", image: "assets/images/food/whimsikal_drink.png", buff: "+8% Critical Rate for 30 min" },
      { name: "Stardust Mushroom Soup", image: "assets/images/food/stardust_soup.png", buff: "+12% Weakspot Damage for 30 min" }
    ],
    foods: [
      { name: "Mixed Fried Hot Dog", image: "assets/images/food/fried_hotdog.png", buff: "+5% All Damage for 30 min" },
      { name: "Bone-in Devisted Sausage", image: "assets/images/food/devisted_sausage.png", buff: "+10% Shrapnel Damage for 30 min" }
    ],

    // --- DEVIATION ---
    deviation: {
      name: "Butterfly's Emissary",
      image: "assets/images/deviations/butterfly_emissary.png",
      description: "A spectral butterfly companion that amplifies critical damage by channeling psychic energy through the user.",
      recommendedTrait: "Psychic Kid",
      traitDesc: "Enhances psychic synergy, boosting crit rate by an additional 5%."
    },

    // --- CRADLE OVERRIDES ---
    cradle: [
      { slot: 1, name: "Override Alpha", icon: "⚡", desc: "Placeholder — replace with actual cradle ability" },
      { slot: 2, name: "Override Beta", icon: "🔥", desc: "Placeholder — replace with actual cradle ability" },
      { slot: 3, name: "Override Gamma", icon: "❄️", desc: "Placeholder — replace with actual cradle ability" },
      { slot: 4, name: "Override Delta", icon: "💥", desc: "Placeholder — replace with actual cradle ability" },
      { slot: 5, name: "Override Epsilon", icon: "🌀", desc: "Placeholder — replace with actual cradle ability" },
      { slot: 6, name: "Override Zeta", icon: "🛡️", desc: "Placeholder — replace with actual cradle ability" }
    ],

    // --- NOTES ---
    notes: [
      "Recommended for boss fights and high-value single targets.",
      "Prioritize Critical Rate when choosing gear attributes.",
      "Works best with a Weakspot playstyle — aim for head/weak points.",
      "Swap Bingo secondary for a shotgun in close quarters.",
      "Stardust Mushroom Soup is the highest priority food buff."
    ]
  },

  // ---- SECOND DEMO BUILD (Power Surge) ----
  {
    id: "tec9-power-surge",
    weaponName: "TEC-9",
    buildName: "Power Surge Build",
    element: "Power Surge",
    category: "SMGs",
    difficulty: 3,
    dps: 4,
    survivability: 4,
    shortDesc: "High fire-rate SMG build channeling electric burst damage for mob clearing.",
    tags: ["Mob Clear", "Electric", "Sustained DPS"],
    featured: true,

    primaryWeapon: {
      name: "TEC-9",
      image: "assets/images/weapons/tec9.png",
      calibration: "Rapid Fire Style",
      attribute: "Fire Rate",
      mod: "Arc Discharge",
      modKeyword: "Power Surge",
      modImage: "assets/images/mods/arc_discharge.png"
    },
    secondaryWeapon: {
      name: "Rescue Revolver",
      image: "assets/images/weapons/rescue_revolver.png",
      calibration: "Iron Sight Style",
      attribute: "Stability",
      mod: "Shock Amplifier",
      modKeyword: "Electrify",
      modImage: "assets/images/mods/shock_amplifier.png"
    },
    gear: [
      { slot: "Helmet", icon: "🪖", name: "Warden Cap", image: "assets/images/gear/warden_cap.png", mod: "Static Field", attribute: "Energized", skin: "Circuit Skin" },
      { slot: "Mask", icon: "😷", name: "Volt Visor", image: "assets/images/gear/volt_visor.png", mod: "Conductor", attribute: "Charged", skin: "Neon Circuit" },
      { slot: "Chest", icon: "🦺", name: "Warden Vest", image: "assets/images/gear/warden_vest.png", mod: "Overload", attribute: "Energized", skin: "Circuit Skin" },
      { slot: "Pants", icon: "👖", name: "Grid Pants", image: "assets/images/gear/grid_pants.png", mod: "Ground Surge", attribute: "Swift", skin: "Neon Circuit" },
      { slot: "Gloves", icon: "🧤", name: "Shock Grips", image: "assets/images/gear/shock_grips.png", mod: "Conductive Palms", attribute: "Energized", skin: "Circuit Skin" },
      { slot: "Boots", icon: "👢", name: "Warden Stompers", image: "assets/images/gear/warden_stompers.png", mod: "Surge Step", attribute: "Agile", skin: "Circuit Skin" }
    ],
    armorSet: [
      { name: "Warden", count: 3, bonus: "Electrical damage +20%", icon: "⚡" },
      { name: "Grid Runner", count: 2, bonus: "Movement speed +15%", icon: "🏃" }
    ],
    accessories: [
      { slot: "Suppressor", name: "Volt Muzzle", icon: "🔇", image: "assets/images/accessories/suppressor.png", desc: "Adds electric proc chance" },
      { slot: "Sight", name: "Reflex Sight", icon: "🔭", image: "assets/images/accessories/scope.png", desc: "Fast acquisition sight" },
      { slot: "Laser", name: "Pulse Laser", icon: "🔴", image: "assets/images/accessories/laser.png", desc: "Boosts close-range accuracy" },
      { slot: "Magazine", name: "High-Cap Drum", icon: "📦", image: "assets/images/accessories/magazine.png", desc: "50 rounds, sustained suppression" }
    ],
    drinks: [
      { name: "Volt Energy Brew", image: "assets/images/food/volt_brew.png", buff: "+10% Electric Damage for 30 min" },
      { name: "Thunder Tea", image: "assets/images/food/thunder_tea.png", buff: "+6% Fire Rate for 30 min" }
    ],
    foods: [
      { name: "Crackling Jerky", image: "assets/images/food/crackling_jerky.png", buff: "+8% Sustained DPS for 30 min" },
      { name: "Shock Stew", image: "assets/images/food/shock_stew.png", buff: "+15% Chain Lightning Proc for 30 min" }
    ],
    deviation: {
      name: "Storm Whelpling",
      image: "assets/images/deviations/storm_whelpling.png",
      description: "A tiny electric drake that triggers chain lightning bursts between enemies.",
      recommendedTrait: "Voltaic Soul",
      traitDesc: "Amplifies chain lightning radius and damage by 20%."
    },
    cradle: [
      { slot: 1, name: "Override Alpha", icon: "⚡", desc: "Placeholder" },
      { slot: 2, name: "Override Beta", icon: "🔥", desc: "Placeholder" },
      { slot: 3, name: "Override Gamma", icon: "❄️", desc: "Placeholder" },
      { slot: 4, name: "Override Delta", icon: "💥", desc: "Placeholder" },
      { slot: 5, name: "Override Epsilon", icon: "🌀", desc: "Placeholder" },
      { slot: 6, name: "Override Zeta", icon: "🛡️", desc: "Placeholder" }
    ],
    notes: [
      "Best used for mob clearing and open-world PvE content.",
      "Prioritize Fire Rate and Stability attributes.",
      "Chain lightning can hit multiple targets in tight groups.",
      "Keep moving — Grid Runner bonus rewards aggressive play."
    ]
  },

  // ---- THIRD DEMO BUILD (Frost) ----
  {
    id: "m416-frost-vortex",
    weaponName: "M416",
    buildName: "Frost Vortex Build",
    element: "Frost",
    category: "Assault Rifles",
    difficulty: 3,
    dps: 4,
    survivability: 4,
    shortDesc: "Versatile AR build applying frostbite stacks to slow and shatter frozen enemies.",
    tags: ["Control", "Frost", "Team Support"],
    featured: true,

    primaryWeapon: {
      name: "M416",
      image: "assets/images/weapons/m416.png",
      calibration: "Precision Burst Style",
      attribute: "Frost Accumulation",
      mod: "Permafrost Core",
      modKeyword: "Frost",
      modImage: "assets/images/mods/permafrost_core.png"
    },
    secondaryWeapon: {
      name: "Ice Pick Pistol",
      image: "assets/images/weapons/ice_pick.png",
      calibration: "Quick Draw Style",
      attribute: "Reload Speed",
      mod: "Shatter Burst",
      modKeyword: "Freeze",
      modImage: "assets/images/mods/shatter_burst.png"
    },
    gear: [
      { slot: "Helmet", icon: "🪖", name: "Arctic Cap", image: "assets/images/gear/arctic_cap.png", mod: "Cryo Field", attribute: "Cold", skin: "Permafrost Skin" },
      { slot: "Mask", icon: "😷", name: "Frost Visor", image: "assets/images/gear/frost_visor.png", mod: "Ice Lens", attribute: "Cryo", skin: "Glacier Glass" },
      { slot: "Chest", icon: "🦺", name: "Tundra Vest", image: "assets/images/gear/tundra_vest.png", mod: "Cold Front", attribute: "Cold", skin: "Permafrost Skin" },
      { slot: "Pants", icon: "👖", name: "Arctic Trousers", image: "assets/images/gear/arctic_trousers.png", mod: "Ice Step", attribute: "Nimble", skin: "Glacier Glass" },
      { slot: "Gloves", icon: "🧤", name: "Cryo Grips", image: "assets/images/gear/cryo_grips.png", mod: "Freeze Touch", attribute: "Cold", skin: "Permafrost Skin" },
      { slot: "Boots", icon: "👢", name: "Snowfall Boots", image: "assets/images/gear/snowfall_boots.png", mod: "Blizzard Step", attribute: "Swift", skin: "Permafrost Skin" }
    ],
    armorSet: [
      { name: "Arctic", count: 3, bonus: "Frost accumulation rate +30%", icon: "❄️" },
      { name: "Blizzard", count: 2, bonus: "Freeze duration +25%", icon: "🌨️" }
    ],
    accessories: [
      { slot: "Suppressor", name: "Cryo Muzzle", icon: "🔇", image: "assets/images/accessories/suppressor.png", desc: "Adds frost proc on bullets" },
      { slot: "Sight", name: "4x ACOG", icon: "🔭", image: "assets/images/accessories/scope.png", desc: "Mid-range engagement optic" },
      { slot: "Laser", name: "Blue Laser", icon: "🔴", image: "assets/images/accessories/laser.png", desc: "Cold-calibrated aiming laser" },
      { slot: "Magazine", name: "Cryo-Mag", icon: "📦", image: "assets/images/accessories/magazine.png", desc: "Bullets carry extra frost charge" }
    ],
    drinks: [
      { name: "Glacier Smoothie", image: "assets/images/food/glacier_smoothie.png", buff: "+10% Frost Damage for 30 min" },
      { name: "Permafrost Brew", image: "assets/images/food/permafrost_brew.png", buff: "+8% Freeze Duration for 30 min" }
    ],
    foods: [
      { name: "Frozen Dumplings", image: "assets/images/food/frozen_dumplings.png", buff: "+12% Frost Accumulation for 30 min" },
      { name: "Blizzard Broth", image: "assets/images/food/blizzard_broth.png", buff: "+5% All Elemental Damage for 30 min" }
    ],
    deviation: {
      name: "Frostling Sprite",
      image: "assets/images/deviations/frostling_sprite.png",
      description: "A tiny ice elemental that periodically releases frost nova bursts around the player.",
      recommendedTrait: "Cryo Channeler",
      traitDesc: "Increases frost nova radius and stacks applied by 30%."
    },
    cradle: [
      { slot: 1, name: "Override Alpha", icon: "⚡", desc: "Placeholder" },
      { slot: 2, name: "Override Beta", icon: "🔥", desc: "Placeholder" },
      { slot: 3, name: "Override Gamma", icon: "❄️", desc: "Placeholder" },
      { slot: 4, name: "Override Delta", icon: "💥", desc: "Placeholder" },
      { slot: 5, name: "Override Epsilon", icon: "🌀", desc: "Placeholder" },
      { slot: 6, name: "Override Zeta", icon: "🛡️", desc: "Placeholder" }
    ],
    notes: [
      "Excellent for team play — frozen enemies take bonus damage from allies.",
      "Focus frost accumulation attributes for faster freeze uptime.",
      "Shatter Burst secondary ensures frozen enemies can be detonated.",
      "Works well in enclosed areas and dungeon content."
    ]
  },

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
  "Bullseye":         { color: "#d4d4d4", glow: "rgba(212,212,212,0.2)",  gradient: "linear-gradient(135deg, #262626, #d4d4d4)" }
};

const CATEGORIES = ["All", "Assault Rifles", "SMGs", "Sniper Rifles", "Shotguns", "Bows", "Pistols", "LMGs"];
const FILTER_ELEMENTS = ["All", "Frost", "Power Surge", "Shrapnel", "Bounce", "Burn", "Unstable Bomber", "Bullseye"];

