// ============================================================
// Once Human Build Archive — WYSIWYG Build Submitter
// ============================================================

// --- SUPABASE CONFIGURATION ---
// IMPORTANT: Replace these with your actual Supabase project details.
const SUPABASE_URL = 'https://xqvazkqwvrmsvqxbyhgx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxdmF6a3F3dnJtc3ZxeGJ5aGd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDg3NDcsImV4cCI6MjEwMDQ4NDc0N30.I4YVGvk9keJYma2dIIEhFj83TGz_5vxaRYVdCGbpWjU';
const BUCKET_NAME = 'build-images'; // Must be a public bucket
const TABLE_NAME = 'community_builds'; // Must have an 'id' and 'build_json' column

let supabase = null;
try {
  if (typeof window.supabase !== 'undefined') {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch(e) {
  console.error("Supabase init error:", e);
}

// --- STATE MANAGEMENT ---
// This object mirrors the structure of builds in data/builds.js
let currentBuild = {
  id: "custom-" + Date.now(),
  weaponName: "Weapon Name",
  buildName: "Build Title",
  element: "Frost",
  category: "Assault Rifles",
  tags: ["PvE", "Bossing"],
  primaryWeapon: {
    name: "Weapon Name",
    image: null,
    imageAspect: "weapon",
    calibration: "Lightweight Style",
    attribute: "Crit Rate",
    mod: "Mod Name",
    modKeyword: "Keyword",
    modImage: null
  },
  secondaryWeapon: {
    name: "Secondary Name",
    image: null,
    calibration: "Rapid Shot Style",
    attribute: "Weakspot DMG",
    mod: "Mod Name",
    modKeyword: "Keyword",
    modImage: null
  },
  gear: [
    { slot: "Helmet", icon: "🪖", name: "Helmet Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null },
    { slot: "Mask", icon: "🎭", name: "Mask Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null },
    { slot: "Chest", icon: "👕", name: "Chest Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null },
    { slot: "Pants", icon: "👖", name: "Pants Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null },
    { slot: "Gloves", icon: "🧤", name: "Gloves Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null },
    { slot: "Boots", icon: "👢", name: "Boots Name", image: null, mod: "Mod Name", modKeyword: "Keyword", modImage: null, skin: "None", bossmod: null }
  ],
  gearsUsed: [
    { text: "3x Set Name", keyGear: false },
    { text: "2x Set Name", keyGear: false },
    { text: "Key Gear Name", keyGear: true }
  ],
  skinBonus: { set: "Skin Set Name", bonus: "Skin Bonus Description" },
  deviation: {
    name: "Deviation Name",
    image: null,
    traitsImage: null,
    description: "Deviation description",
    recommendedTrait: "Recommended Trait",
    traitDesc: "Trait effect"
  },
  cradleImage: null,
  cradleNodes: "Nodes (e.g. 1, 2, 3)",
  notes: [
    "Important tip 1"
  ],
  drinks: [],
  foods: [],
  accessories: []
};

// Map to store File objects for uploading. Key: JSON path (e.g., 'primaryWeapon.image'), Value: File object
const filesToUpload = new Map();

// Helper to bind contenteditable fields to state
function bindEdit(element, path) {
  element.addEventListener('blur', (e) => {
    let val = e.target.innerText.trim();
    setPath(currentBuild, path, val);
  });
}

// Helper to get/set nested object paths
function setPath(obj, path, value) {
  const parts = path.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (!obj[parts[i]]) obj[parts[i]] = {};
    obj = obj[parts[i]];
  }
  obj[parts[parts.length - 1]] = value;
}
function getPath(obj, path) {
  return path.split('.').reduce((o, i) => (o ? o[i] : null), obj);
}

// --- UI RENDERING ---

function renderEditableImage(path, aspectRatio = 'auto', minHeight = '120px') {
  const currentSrc = getPath(currentBuild, path);
  const hasImage = !!currentSrc;
  
  return `
    <div class="img-upload-zone ${hasImage ? 'has-image' : ''}" style="aspect-ratio: ${aspectRatio}; min-height: ${minHeight};" data-path="${path}">
      <input type="file" accept="image/*" onchange="handleImageUpload(event, '${path}')">
      <div class="img-upload-label">
        <i>📷</i>
        <span>Upload</span>
      </div>
      ${hasImage ? `<img src="${currentSrc}" style="width:100%; height:100%; object-fit:contain; position:absolute; inset:0;" />` : ''}
    </div>
  `;
}

function handleImageUpload(event, path) {
  const file = event.target.files[0];
  if (!file) return;

  const url = URL.createObjectURL(file);
  setPath(currentBuild, path, url);
  filesToUpload.set(path, file);
  
  // Re-render everything to show the image
  renderBuilder();
}

function renderBuilder() {
  const el = getElement(currentBuild.element);
  
  // Hero
  let heroHtml = `
    <div class="build-hero">
      <div class="build-hero-bg"></div>
      <div class="build-hero-blob" style="background:radial-gradient(ellipse at 30% 50%,${el.glow} 0%,transparent 60%);"></div>
      <div class="build-hero-content">
        <div class="container">
          <div class="build-hero-inner">
            <div class="build-hero-img-col">
              ${renderEditableImage('primaryWeapon.image', 'auto', '200px')}
            </div>
            <div class="build-hero-meta">
              <h1 class="build-hero-title" contenteditable="true" data-path="weaponName">${currentBuild.weaponName}</h1>
              <p style="font-size:1.1rem;color:var(--text-secondary);font-weight:500;" contenteditable="true" data-path="buildName">${currentBuild.buildName}</p>
              
              <div style="display:flex;gap:10px;align-items:center;">
                <select class="editable-select" onchange="currentBuild.element=this.value; renderBuilder();">
                  ${FILTER_ELEMENTS.filter(e => e !== 'All').map(e => `<option value="${e}" ${e === currentBuild.element ? 'selected' : ''}>${e}</option>`).join('')}
                </select>
                <select class="editable-select" onchange="currentBuild.category=this.value; renderBuilder();">
                  ${CATEGORIES.filter(c => c !== 'All').map(c => `<option value="${c}" ${c === currentBuild.category ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('submit-hero-slot').innerHTML = heroHtml;

  // Main Content
  let mainHtml = `
    <!-- WEAPONS -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Weapons</h2></div>
      <div class="weapons-grid">
        ${renderEditableWeaponCard(currentBuild.primaryWeapon, 'Primary Weapon', 'primaryWeapon')}
        ${renderEditableWeaponCard(currentBuild.secondaryWeapon, 'Secondary Weapon', 'secondaryWeapon')}
      </div>
    </section>

    <!-- GEARS USED -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Gears Used</h2></div>
      <div class="gears-used-grid">
        ${currentBuild.gearsUsed.map((g, i) => `
          <div class="gears-used-card ${g.keyGear ? 'key-gear-card' : ''}">
            ${g.keyGear ? '<div class="key-gear-label">Key Gear</div>' : ''}
            <div class="gears-used-text" contenteditable="true" data-path="gearsUsed.${i}.text">${g.text}</div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- GEAR SET -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Gear Set</h2></div>
      <div class="gear-grid">
        ${currentBuild.gear.map((g, i) => renderEditableGearCard(g, `gear.${i}`)).join('')}
      </div>
    </section>

    <!-- DEVIATION -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Deviation</h2></div>
      <div class="deviation-clean-card">
        <div class="deviation-images-row">
          <div class="deviation-clean-img-wrap">${renderEditableImage('deviation.image')}</div>
          <div class="deviation-clean-img-wrap">${renderEditableImage('deviation.traitsImage')}</div>
        </div>
        <div class="deviation-clean-name" contenteditable="true" data-path="deviation.name">${currentBuild.deviation.name}</div>
      </div>
    </section>

    <!-- CRADLE -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Cradle Overrides</h2></div>
      <div class="cradle-img-wrap">
        ${renderEditableImage('cradleImage', 'auto', '300px')}
      </div>
    </section>
  `;
  document.getElementById('submit-main-content').innerHTML = mainHtml;

  // Re-bind all contenteditables
  document.querySelectorAll('[contenteditable="true"]').forEach(el => {
    bindEdit(el, el.getAttribute('data-path'));
  });
}

function renderEditableWeaponCard(w, title, path) {
  return `
    <div class="weapon-card">
      <div class="weapon-card-header">${title}</div>
      <div class="weapon-card-body">
        <div class="weapon-field">
          <span class="weapon-field-label">Weapon Name</span>
          <span class="weapon-field-value" contenteditable="true" data-path="${path}.name">${w.name}</span>
        </div>
        <div class="weapon-field">
          <span class="weapon-field-label">Calibration</span>
          <span class="weapon-field-value" contenteditable="true" data-path="${path}.calibration">${w.calibration}</span>
          <span class="weapon-field-sub" style="display:flex;gap:4px;">Attribute: <span contenteditable="true" data-path="${path}.attribute">${w.attribute}</span></span>
        </div>
        <div class="weapon-field">
          <span class="weapon-field-label">Weapon Mod Image</span>
          ${renderEditableImage(`${path}.modImage`, 'auto', '100px')}
        </div>
      </div>
    </div>
  `;
}

function renderEditableGearCard(g, path) {
  return `
    <div class="gear-card">
      <div class="gear-card-slot">${g.slot}</div>
      <div class="gear-card-body">
        <div class="gear-field">
          <span class="gear-field-label">Gear</span>
          <span class="gear-field-value" contenteditable="true" data-path="${path}.name">${g.name}</span>
        </div>
        <div class="gear-field">
          <span class="gear-field-label">Mod Image</span>
          ${renderEditableImage(`${path}.modImage`, 'auto', '80px')}
        </div>
      </div>
    </div>
  `;
}

// --- SUBMIT LOGIC ---

async function submitBuild() {
  const statusEl = document.getElementById('submit-status');
  
  if (!supabase) {
    alert("Supabase is not configured! Please open js/submit.js and add your SUPABASE_URL and SUPABASE_ANON_KEY to test the upload feature.");
    return;
  }

  const btn = document.getElementById('btn-submit-build');
  btn.disabled = true;
  btn.innerText = "Uploading images...";
  statusEl.innerText = "Processing images...";

  try {
    // 1. Upload all files
    for (const [path, file] of filesToUpload.entries()) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `builds/${fileName}`;

      const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(filePath, file);
      if (error) throw error;

      // Get public URL
      const { data: publicData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
      
      // Update JSON payload with the public URL instead of blob URL
      setPath(currentBuild, path, publicData.publicUrl);
    }

    // 2. Insert into database
    btn.innerText = "Saving build data...";
    statusEl.innerText = "Saving to database...";

    const { data: dbData, error: dbError } = await supabase
      .from(TABLE_NAME)
      .insert([
        { id: currentBuild.id, build_json: currentBuild }
      ]);

    if (dbError) throw dbError;

    statusEl.innerText = "";
    alert("Build submitted successfully!");
    window.location.href = "index.html";

  } catch (err) {
    console.error(err);
    alert("Error submitting build: " + err.message);
    btn.disabled = false;
    btn.innerText = "Publish Build";
    statusEl.innerText = "Upload failed.";
  }
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
  const navSlot  = document.getElementById('nav-slot');
  const footSlot = document.getElementById('footer-slot');
  if (navSlot)  navSlot.innerHTML  = renderNavbar();
  if (footSlot) footSlot.innerHTML = renderFooter();

  // Handle submit button
  const submitBtn = document.getElementById('btn-submit-build');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitBuild);
  }

  // Initial render
  try {
    renderBuilder();
  } catch(e) {
    document.getElementById('submit-main-content').innerHTML = `<div style="color:red; padding: 2rem; background: #220000;"><h1>Error rendering builder</h1><pre>${e.stack}</pre></div>`;
  }
});

// Global error handler
window.addEventListener('error', function(e) {
  const errDiv = document.createElement('div');
  errDiv.style = "position:fixed;top:0;left:0;z-index:9999;background:red;color:white;padding:20px;width:100%;";
  errDiv.innerHTML = `<strong>Global Error:</strong> ${e.message} <br> ${e.filename}:${e.lineno}`;
  document.body.appendChild(errDiv);
});
