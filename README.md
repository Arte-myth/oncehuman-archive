# Once Human Build Archive

A premium community weapon build website for Once Human.

## 📁 Project Structure

```
oncehuman/
├── index.html          # Homepage
├── build.html          # Build detail page (URL: build.html?id=BUILD_ID)
├── css/
│   ├── main.css        # Global design system, variables, utilities
│   ├── home.css        # Homepage-specific styles
│   ├── build.css       # Build detail page styles
│   └── footer.css      # Footer styles
├── js/
│   ├── utils.js        # Shared utilities (star ratings, badges, navbar, footer)
│   ├── home.js         # Homepage logic (filtering, rendering cards)
│   └── build.js        # Build detail page logic
├── data/
│   └── builds.js       # ⭐ ALL BUILD DATA LIVES HERE
└── assets/
    └── images/
        ├── weapons/    # Weapon images (e.g. s700_finale.png)
        ├── gear/       # Gear images (e.g. cage_helmet.png)
        ├── mods/       # Mod images
        ├── food/       # Food item images
        ├── deviations/ # Deviation images
        └── accessories/# Accessory images
```

## ➕ Adding a New Build

Open `data/builds.js` and add a new object to the `BUILDS` array.

Follow the structure of existing builds. Key fields:

```js
{
  id: "unique-slug",          // Used in URL: build.html?id=unique-slug
  weaponName: "Weapon Name",
  buildName: "Build Name",
  element: "Frost",           // Must match ELEMENTS keys
  category: "Assault Rifles", // Must match CATEGORIES list
  difficulty: 3,              // 1–5
  dps: 4,                     // 1–5 stars
  survivability: 3,           // 1–5 stars
  shortDesc: "Short description for card",
  tags: ["Tag1", "Tag2"],
  featured: false,

  primaryWeapon: { ... },
  secondaryWeapon: { ... },
  gear: [ ...6 items... ],
  armorSet: [ ...2-3 sets... ],
  accessories: [ ...4 items... ],
  drinks: [ ... ],
  foods: [ ... ],
  deviation: { ... },
  cradle: [ ...6 overrides... ],
  notes: [ "note1", "note2" ]
}
```

## 🖼️ Adding Images

Place images in `assets/images/<category>/`.

Image paths in builds.js:
- `assets/images/weapons/s700_finale.png`
- `assets/images/gear/cage_helmet.png`
- etc.

**Images gracefully degrade** — if an image fails to load, a placeholder emoji is shown automatically. You can add images at any time without breaking anything.

## 🌈 Supported Elements

| Element         | Color         | Icon |
|----------------|---------------|------|
| Frost          | Frost Blue    | ❄️   |
| Power Surge    | Electric Purple | ⚡  |
| Shrapnel       | Orange        | 💥   |
| Bounce         | Green         | 🔄   |
| Burn           | Red           | 🔥   |
| Unstable Bomber| Pink          | 💣   |
| Bullseye       | Yellow        | 🎯   |

## 🚀 Running Locally

Just open `index.html` in your browser. No build step required.

For the best experience (no CORS issues with images), serve via a local HTTP server:

```bash
# Python 3
python -m http.server 8080

# Node.js
npx serve .
```

Then open `http://localhost:8080`
