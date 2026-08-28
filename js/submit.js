// ============================================================
// Once Human Build Archive — WYSIWYG Build Submitter
// ============================================================

// --- INDEXEDDB DRAFT SYSTEM ---
const DB_NAME = "OHArchiveDrafts";
const STORE_NAME = "drafts";

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveDraft() {
  const btn = document.getElementById('btn-save-draft');
  const statusEl = document.getElementById('submit-status');
  btn.innerText = "Saving...";
  
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    
    const draft = {
      build: JSON.parse(JSON.stringify(currentBuild)),
      files: Array.from(filesToUpload.entries())
    };
    
    await new Promise((resolve, reject) => {
      const req = store.put(draft, "current_draft");
      req.onsuccess = resolve;
      req.onerror = reject;
    });
    
    statusEl.innerText = "Draft saved successfully!";
    setTimeout(() => { if (statusEl.innerText === "Draft saved successfully!") statusEl.innerText = ""; }, 3000);
  } catch(e) {
    console.error(e);
    statusEl.innerText = "Failed to save draft.";
  }
  btn.innerText = "Save Draft";
}

async function checkDraft() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get("current_draft");
    req.onsuccess = () => {
      if (req.result) {
        document.getElementById('btn-load-draft').style.display = 'flex';
      }
    };
  } catch(e) {
    console.error(e);
  }
}

async function loadDraft() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get("current_draft");
    
    req.onsuccess = () => {
      if (req.result) {
        const draft = req.result;
        currentBuild = draft.build;
        filesToUpload.clear();
        
        for (const [path, file] of draft.files) {
          filesToUpload.set(path, file);
          const newUrl = URL.createObjectURL(file);
          setPath(currentBuild, path, newUrl);
        }
        
        renderBuilder();
        document.getElementById('submit-status').innerText = "Draft loaded!";
        setTimeout(() => { document.getElementById('submit-status').innerText = ""; }, 3000);
      }
    };
  } catch(e) {
    console.error(e);
  }
}

// --- STATE MANAGEMENT ---
// This object mirrors the structure of builds in data/builds.js
let currentBuild = {
  id: "custom-" + Date.now(),
  weaponName: "",
  buildName: "",
  element: "Frost",
  category: "Assault Rifles",
  tags: [],
  shortDesc: "",
  difficulty: 3,
  dps: 3,
  survivability: 3,
  primaryWeapon: {
    name: "",
    image: null,
    imageAspect: "weapon",
    calibration: "",
    attribute: "",
    mod: "",
    modKeyword: "",
    modImage: null
  },
  secondaryWeapon: {
    name: "",
    image: null,
    calibration: "",
    attribute: "",
    mod: "",
    modKeyword: "",
    modImage: null
  },
  gear: [
    { slot: "Helmet", icon: "🪖", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null },
    { slot: "Mask", icon: "🎭", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null },
    { slot: "Chest", icon: "👕", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null },
    { slot: "Pants", icon: "👖", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null },
    { slot: "Gloves", icon: "🧤", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null },
    { slot: "Boots", icon: "👢", name: "", image: null, mod: "", modKeyword: "", modImage: null, skin: "", bossmod: null }
  ],
  gearPanelImage: null,
  gearsUsed: [
    { text: "", keyGear: false },
    { text: "", keyGear: false },
    { text: "", keyGear: true }
  ],
  skinBonus: { set: "", bonus: "" },
  deviation: {
    name: "",
    image: null,
    traitsImage: null,
    description: "",
    recommendedTrait: "",
    traitDesc: ""
  },
  cradleImage: null,
  cradleNodes: "",
  notes: [
    ""
  ],
  drinks: [],
  foods: [],
  accessories: []
};

// Map to store File objects for uploading. Key: JSON path (e.g., 'primaryWeapon.image'), Value: File object
const filesToUpload = new Map();

window.toggleTag = function(tag) {
  if (currentBuild.tags.includes(tag)) {
    currentBuild.tags = currentBuild.tags.filter(t => t !== tag);
  } else {
    currentBuild.tags.push(tag);
  }
  renderBuilder();
};

window.setRating = function(field, value) {
  currentBuild[field] = parseInt(value);
  renderBuilder();
};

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
    <div class="img-upload-zone ${hasImage ? 'has-image' : ''}" style="aspect-ratio: ${aspectRatio}; min-height: ${minHeight}; width: 100%;" data-path="${path}">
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
              ${renderEditableImage('primaryWeapon.image', '3.3/1', '130px')}
            </div>
            <div class="build-hero-meta">
              <h1 class="build-hero-title" contenteditable="true" data-path="weaponName" data-placeholder="Weapon Name">${currentBuild.weaponName}</h1>
              <p style="font-size:1.1rem;color:var(--text-secondary);font-weight:500;" contenteditable="true" data-path="buildName" data-placeholder="Build Title">${currentBuild.buildName}</p>
              
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:1rem;">
                <select class="editable-select" onchange="currentBuild.element=this.value; renderBuilder();">
                  ${FILTER_ELEMENTS.filter(e => e !== 'All').map(e => `<option value="${e}" ${e === currentBuild.element ? 'selected' : ''}>${e}</option>`).join('')}
                </select>
                <select class="editable-select" onchange="currentBuild.category=this.value; renderBuilder();">
                  ${CATEGORIES.filter(c => c !== 'All').map(c => `<option value="${c}" ${c === currentBuild.category ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <p class="submit-shortdesc" contenteditable="true" data-path="shortDesc" data-placeholder="Short description...">${currentBuild.shortDesc}</p>
              <div class="submit-tags-selector">
                ${(typeof BUILD_TAGS !== 'undefined' ? BUILD_TAGS : ["PvE", "PvP", "Bossing", "Silos", "Echoes", "Farming", "Exploration"]).map(tag => `
                  <label class="submit-tag-label ${currentBuild.tags.includes(tag) ? 'active' : ''}">
                    <input type="checkbox" style="display:none;" value="${tag}" onchange="toggleTag(this.value)" ${currentBuild.tags.includes(tag) ? 'checked' : ''}>
                    ${tag}
                  </label>
                `).join('')}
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
          <div class="gears-used-card editable-card-wrapper ${g.keyGear ? 'key-gear-card' : ''}">
            <button class="btn-remove-item" onclick="removeItem('gearsUsed', ${i})">×</button>
            ${g.keyGear ? '<div class="key-gear-label">Key Gear</div>' : ''}
            <div class="gears-used-text" contenteditable="true" data-path="gearsUsed.${i}.text" data-placeholder="e.g. 3x Lonewolf">${g.text}</div>
            <div style="font-size:0.7rem; color:var(--text-muted); margin-top:8px; cursor:pointer;" onclick="toggleKeyGear(${i})">Toggle Key Gear</div>
          </div>
        `).join('')}
        <div class="btn-add-item" style="min-height: 80px;" onclick="addItem('gearsUsed')"><span>+ Add Gear</span></div>
      </div>
      <div class="gear-panel-wrap" style="margin-top: 1.5rem;">
        ${renderEditableImage('gearPanelImage', '2.7/1', '180px')}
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
          <div class="deviation-clean-img-wrap">${renderEditableImage('deviation.image', '2/1', '150px')}</div>
          <div class="deviation-clean-img-wrap">${renderEditableImage('deviation.traitsImage', '9/10', '250px')}</div>
        </div>
        <div class="deviation-clean-name" contenteditable="true" data-path="deviation.name" data-placeholder="Deviation Name">${currentBuild.deviation.name}</div>
      </div>
    </section>

    <!-- CRADLE -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Cradle Overrides</h2></div>
      <div class="cradle-img-wrap">
        ${renderEditableImage('cradleImage', '5/3', '300px')}
      </div>
    </section>

    <!-- SKINS -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Skins</h2></div>
      <div class="skin-bonus-banner">
        <div class="skin-bonus-tag-wrap">
          <span class="skin-bonus-badge">SET BONUS</span>
          <span class="skin-bonus-set" contenteditable="true" data-path="skinBonus.set" data-placeholder="Skin Set Name">${currentBuild.skinBonus.set}</span>
        </div>
        <div class="skin-bonus-value" contenteditable="true" data-path="skinBonus.bonus" data-placeholder="Bonus Description">${currentBuild.skinBonus.bonus}</div>
      </div>
      <div class="skin-grid-clean">
        ${currentBuild.gear.map((g, i) => `
          <div class="skin-text-card">
            <div class="skin-slot-header">${g.slot}</div>
            <div class="skin-name-display" contenteditable="true" data-path="gear.${i}.skin" data-placeholder="Skin Name">${g.skin}</div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- ACCESSORIES -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Accessories</h2></div>
      <div class="accessories-grid">
        ${currentBuild.accessories.map((a, i) => `
          <div class="editable-card-wrapper">
            <button class="btn-remove-item" onclick="removeItem('accessories', ${i})">×</button>
            <div class="accessory-card">
              <div class="accessory-info">
                <div class="accessory-slot" contenteditable="true" data-path="accessories.${i}.slot" data-placeholder="Slot (e.g. Muzzle)">${a.slot}</div>
                <div class="accessory-name" contenteditable="true" data-path="accessories.${i}.name" data-placeholder="Accessory Name">${a.name}</div>
                <div class="accessory-desc" contenteditable="true" data-path="accessories.${i}.desc" data-placeholder="Description">${a.desc}</div>
              </div>
            </div>
          </div>
        `).join('')}
        <div class="btn-add-item" onclick="addItem('accessories')">
          <span>+ Add Accessory</span>
        </div>
      </div>
    </section>

    <!-- FOOD BUFFS -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Food Buffs</h2></div>
      <div class="food-sections">
        <div>
          <div class="food-group-label">Drinks</div>
          <div class="food-list">
            ${currentBuild.drinks.map((d, i) => `
              <div class="editable-card-wrapper">
                <button class="btn-remove-item" onclick="removeItem('drinks', ${i})">×</button>
                <div class="food-card">
                  <div class="food-card-info">
                    <div class="food-name" contenteditable="true" data-path="drinks.${i}.name" data-placeholder="Drink Name">${d.name}</div>
                    <div class="food-buff" contenteditable="true" data-path="drinks.${i}.buff" data-placeholder="Buff Effect">${d.buff}</div>
                  </div>
                </div>
              </div>
            `).join('')}
            <div class="btn-add-item" style="min-height: 80px;" onclick="addItem('drinks')"><span>+ Add Drink</span></div>
          </div>
        </div>
        <div>
          <div class="food-group-label">Foods</div>
          <div class="food-list">
            ${currentBuild.foods.map((f, i) => `
              <div class="editable-card-wrapper">
                <button class="btn-remove-item" onclick="removeItem('foods', ${i})">×</button>
                <div class="food-card">
                  <div class="food-card-info">
                    <div class="food-name" contenteditable="true" data-path="foods.${i}.name" data-placeholder="Food Name">${f.name}</div>
                    <div class="food-buff" contenteditable="true" data-path="foods.${i}.buff" data-placeholder="Buff Effect">${f.buff}</div>
                  </div>
                </div>
              </div>
            `).join('')}
            <div class="btn-add-item" style="min-height: 80px;" onclick="addItem('foods')"><span>+ Add Food</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- NOTES -->
    <section class="build-section">
      <div class="build-section-header"><h2 class="build-section-title">Notes</h2></div>
      <div class="notes-list">
        ${currentBuild.notes.map((n, i) => `
          <div class="note-item editable-card-wrapper">
            <button class="btn-remove-item" style="right:-30px; top:0;" onclick="removeItem('notes', ${i})">×</button>
            <span class="note-bullet">—</span>
            <span class="note-text" contenteditable="true" data-path="notes.${i}" data-placeholder="Add a note...">${n}</span>
          </div>
        `).join('')}
        <div class="btn-add-item" style="min-height: 40px; padding: 0.5rem; justify-content: flex-start; margin-top: 10px;" onclick="addItem('notes')">
          <span>+ Add Note</span>
        </div>
      </div>
    </section>
  `;
  document.getElementById('submit-main-content').innerHTML = mainHtml;
  
  // Ratings Sidebar
  let ratingsHtml = `
    <div class="sidebar-card-header">Build Ratings</div>
    <div class="sidebar-card-body" style="display:flex; flex-direction:column; gap:1rem;">
      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.8rem; color:var(--text-secondary);">
          <span>Difficulty</span><span>${currentBuild.difficulty}/5</span>
        </div>
        <input type="range" min="1" max="5" value="${currentBuild.difficulty}" onchange="setRating('difficulty', this.value)" style="width:100%;">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.8rem; color:var(--text-secondary);">
          <span>DPS</span><span>${currentBuild.dps}/5</span>
        </div>
        <input type="range" min="1" max="5" value="${currentBuild.dps}" onchange="setRating('dps', this.value)" style="width:100%;">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.8rem; color:var(--text-secondary);">
          <span>Survivability</span><span>${currentBuild.survivability}/5</span>
        </div>
        <input type="range" min="1" max="5" value="${currentBuild.survivability}" onchange="setRating('survivability', this.value)" style="width:100%;">
      </div>
    </div>
  `;
  const ratingsCard = document.getElementById('submit-ratings-card');
  if (ratingsCard) ratingsCard.innerHTML = ratingsHtml;

  // Re-bind contenteditable events
  document.querySelectorAll('[contenteditable="true"]').forEach(el => {
    bindEdit(el, el.getAttribute('data-path'));
  });
}

function renderEditableWeaponCard(w, title, path) {
  return `
    <div class="weapon-card">
      <div class="weapon-card-header">${title}</div>
      <div class="weapon-img-landscape">
        ${renderEditableImage(`${path}.image`, '3.3/1', '100px')}
      </div>
      <div class="weapon-card-body">
        <div class="weapon-field">
          <span class="weapon-field-label">Weapon</span>
          <span class="weapon-field-value" contenteditable="true" data-path="${path}.name" data-placeholder="Weapon Name">${w.name}</span>
        </div>
        <div class="weapon-field">
          <span class="weapon-field-label">Calibration</span>
          <span class="weapon-field-value" contenteditable="true" data-path="${path}.calibration" data-placeholder="Calibration Style">${w.calibration}</span>
          <span class="weapon-field-sub" style="display:flex;gap:4px;">Attribute: <span contenteditable="true" data-path="${path}.attribute" data-placeholder="Attribute">${w.attribute}</span></span>
        </div>
        <div class="weapon-field">
          <span class="weapon-field-label">Weapon Mod</span>
          <div class="mod-img-card" style="margin-top: 4px;">
            ${renderEditableImage(`${path}.modImage`, '2.5/1', '80px')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderEditableGearCard(g, path) {
  const hasBoss = g.bossmod && g.bossmod !== 'None' && g.bossmod !== '';
  const bossSection = hasBoss ? `
        <div class="gear-field boss-mod-field">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="gear-field-label boss-label">Boss Swap</span>
            <button class="btn-remove-boss" onclick="removeBossMod('${path}')" title="Remove boss swap" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:0.9rem;padding:2px 6px;">✕</button>
          </div>
          <div class="mod-img-card mod-img-card--gear mod-img-card--boss" style="margin-top: 6px;">
            ${renderEditableImage(`${path}.bossmodImage`, '2.5/1', '70px')}
          </div>
        </div>` : `
        <div style="text-align:center; margin-top: 8px;">
          <button class="btn-add-boss" onclick="addBossMod('${path}')" title="Add boss swap mod">＋</button>
        </div>`;

  return `
    <div class="gear-card">
      <div class="gear-card-slot">${g.slot}</div>
      <div class="gear-card-body">
        <div class="gear-field">
          <span class="gear-field-label">Gear Piece</span>
          <span class="gear-field-value" contenteditable="true" data-path="${path}.name" data-placeholder="Gear Name">${g.name}</span>
        </div>
        <div class="gear-field">
          <span class="gear-field-label">Mod</span>
          <div class="mod-img-card mod-img-card--gear" style="margin-top: 4px;">
            ${renderEditableImage(`${path}.modImage`, '2.5/1', '70px')}
          </div>
        </div>
        ${bossSection}
      </div>
    </div>
  `;
}

// --- DYNAMIC LIST HELPERS ---

window.addItem = function(listName) {
  if (listName === 'accessories') {
    currentBuild.accessories.push({ slot: "", name: "", desc: "" });
  } else if (listName === 'drinks') {
    currentBuild.drinks.push({ name: "", buff: "" });
  } else if (listName === 'foods') {
    currentBuild.foods.push({ name: "", buff: "" });
  } else if (listName === 'gearsUsed') {
    currentBuild.gearsUsed.push({ text: "", keyGear: false });
  } else if (listName === 'notes') {
    currentBuild.notes.push("");
  }
  renderBuilder();
};

window.removeItem = function(listName, index) {
  if (currentBuild[listName]) {
    currentBuild[listName].splice(index, 1);
    renderBuilder();
  }
};

window.toggleKeyGear = function(index) {
  if (currentBuild.gearsUsed && currentBuild.gearsUsed[index]) {
    currentBuild.gearsUsed[index].keyGear = !currentBuild.gearsUsed[index].keyGear;
    renderBuilder();
  }
};

window.addBossMod = function(path) {
  // path is like "gear.2" — set bossmod to a placeholder so it shows up
  setPath(currentBuild, path + '.bossmod', 'Boss Swap');
  setPath(currentBuild, path + '.bossmodImage', null);
  renderBuilder();
};

window.removeBossMod = function(path) {
  setPath(currentBuild, path + '.bossmod', null);
  setPath(currentBuild, path + '.bossmodImage', null);
  filesToUpload.delete(path + '.bossmodImage');
  renderBuilder();
};

// --- SUBMIT LOGIC ---

async function submitBuild() {
  const statusEl = document.getElementById('submit-status');
  
  if (!window.supabaseClient && typeof window.supabase !== 'undefined') {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  if (!window.supabaseClient) {
    await window.gamingAlert("System Error", "Supabase is not configured! Please check your SUPABASE_URL and SUPABASE_ANON_KEY in js/utils.js.");
    return;
  }

  if (!window.currentUser) {
    await window.gamingAlert("Login Required", "You must be logged in to submit a build.");
    return;
  }

  let nickname = window.currentUser.user_metadata?.nickname;
  if (!nickname) {
    nickname = await window.gamingPrompt("Nickname Required", "Please enter an author nickname to publish this build:", "e.g. MetaSlayer99");
    if (!nickname) return; // User cancelled
    
    statusEl.innerText = "Saving nickname...";
    const { data, error } = await window.supabaseClient.auth.updateUser({
      data: { nickname: nickname }
    });
    if (error) {
      await window.gamingAlert("Error", "Failed to save nickname: " + error.message);
      statusEl.innerText = "";
      return;
    }
    window.currentUser = data.user;
  }

  const btn = document.getElementById('btn-submit-build');
  btn.disabled = true;
  btn.innerText = "Uploading images...";
  statusEl.innerText = "Processing images...";

  try {
    // 1. Upload all image files to Supabase Storage
    const totalFiles = filesToUpload.size;
    let uploadedCount = 0;

    for (const [path, file] of filesToUpload.entries()) {
      uploadedCount++;
      statusEl.innerText = `Uploading image ${uploadedCount}/${totalFiles}...`;
      console.log(`Uploading: ${path} (${file.name}, ${file.size} bytes)`);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `builds/${fileName}`;

      try {
        const { data, error } = await window.supabaseClient.storage.from(BUCKET_NAME).upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

        if (error) {
          console.error(`Storage upload error for ${path}:`, error);
          throw new Error(`Image upload failed for "${path}": ${error.message}`);
        }

        // Get public URL
        const { data: publicData } = window.supabaseClient.storage.from(BUCKET_NAME).getPublicUrl(filePath);
        setPath(currentBuild, path, publicData.publicUrl);
        console.log(`Uploaded ${path} → ${publicData.publicUrl}`);
      } catch (uploadErr) {
        // If storage fails, try to continue without images
        console.error(`Failed to upload ${path}:`, uploadErr);
        throw uploadErr;
      }
    }

    // 2. Clean up any remaining blob: URLs
    const buildJson = JSON.parse(JSON.stringify(currentBuild, (key, value) => {
      if (typeof value === 'string' && value.startsWith('blob:')) return null;
      return value;
    }));

    // Attach author
    buildJson.author = nickname;

    // 3. Upsert into database
    btn.innerText = "Saving build data...";
    statusEl.innerText = "Saving to database...";
    console.log("Upserting build into database:", buildJson.id);

    const { data: dbData, error: dbError } = await window.supabaseClient
      .from(TABLE_NAME)
      .upsert([
        { 
          id: buildJson.id, 
          build_json: buildJson,
          user_id: buildJson.user_id || window.currentUser.id 
        }
      ], { onConflict: 'id' });

    if (dbError) {
      console.error("Database upsert error:", dbError);
      throw new Error(`Database error: ${dbError.message}`);
    }

    statusEl.innerText = "";
    await window.gamingAlert("Success", "Build submitted successfully!");
    window.location.href = "index.html";

  } catch (err) {
    console.error("Submit error:", err);
    await window.gamingAlert("Error", "Error submitting build: " + err.message);
    btn.disabled = false;
    btn.innerText = "Publish Build";
    statusEl.innerText = "Upload failed. Check console for details.";
  }
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
  const navSlot  = document.getElementById('nav-slot');
  const footSlot = document.getElementById('footer-slot');
  if (navSlot) {
    navSlot.innerHTML = renderNavbar();
    if (typeof updateNavbarAuthUI === 'function') updateNavbarAuthUI();
  }
  if (footSlot) footSlot.innerHTML = renderFooter();

  // Enforce login on submit page
  if (typeof window.supabase !== 'undefined' && window.supabaseClient) {
    window.supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        document.getElementById('builder-container').innerHTML = 
          '<div style="padding: 4rem; text-align: center;">' +
            '<h2>Login Required</h2>' +
            '<p style="color: var(--text-muted); margin: 1rem 0;">You must be logged in to submit a build.</p>' +
            '<button onclick="window.login()" class="btn btn-primary">Login with Google</button>' +
          '</div>';
      }
    });
  }

  // Handle submit and draft buttons
  const submitBtn = document.getElementById('btn-submit-build');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitBuild);
  }
  
  const saveBtn = document.getElementById('btn-save-draft');
  if (saveBtn) {
    saveBtn.addEventListener('click', saveDraft);
  }
  
  const loadBtn = document.getElementById('btn-load-draft');
  if (loadBtn) {
    loadBtn.addEventListener('click', loadDraft);
  }
  
  // Check for edit draft from localStorage
  const editDraftStr = localStorage.getItem('oncehuman_draft_build');
  if (editDraftStr) {
    try {
      currentBuild = JSON.parse(editDraftStr);
      localStorage.removeItem('oncehuman_draft_build');
      document.getElementById('submit-status').innerText = "Loaded build for editing.";
      setTimeout(() => { document.getElementById('submit-status').innerText = ""; }, 3000);
    } catch(err) {
      console.error("Failed to parse edit draft", err);
    }
  }
  
  // Check for existing IDB draft
  checkDraft();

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
