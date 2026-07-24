// ============================================================
// Once Human Build Archive — Homepage Logic
// ============================================================

let activeElement = 'All';
let activeCategory = 'All';
let searchQuery = '';

// ---- Build card renderer ----
function renderBuildCard(build) {
  const el = getElement(build.element);

  return `
<a class="build-card reveal" 
   href="build.html?id=${build.id}" 
   data-element="${build.element}" 
   data-category="${build.category}">

  <div class="card-image-wrap">
    <div class="card-image-placeholder" id="card-ph-${build.id}">
      WEAPON
    </div>
    <img 
      src="${build.primaryWeapon.image}" 
      alt="${build.weaponName}"
      class="card-weapon-img"
      style="position:absolute;inset:0;"
      onerror="this.style.display='none'"
      loading="lazy"
    />
    ${build.featured ? '<span class="card-featured">Featured</span>' : ''}
    <div class="card-element-strip" style="background: ${el.gradient};"></div>
  </div>

  <div class="card-body">
    <div class="card-weapon-name">${build.weaponName}</div>
    <div class="card-build-name">${build.buildName}</div>

    <div class="card-badges">
      ${renderElementBadge(build.element)}
    </div>

    <div class="card-tags">
      ${build.tags.map(t => `<span class="card-tag">${t}</span>`).join('')}
    </div>
  </div>

  <div class="card-footer">
    <div class="card-category">
      <span>${build.category}</span>
    </div>
    <div class="card-arrow">→</div>
  </div>
</a>`;
}

// ---- Filter logic ----
function getFilteredBuilds() {
  return BUILDS.filter(b => {
    const matchEl  = activeElement === 'All'   || b.element === activeElement;
    const matchCat = activeCategory === 'All'  || b.category === activeCategory;
    const matchQ   = !searchQuery ||
      b.weaponName.toLowerCase().includes(searchQuery) ||
      b.buildName.toLowerCase().includes(searchQuery) ||
      b.element.toLowerCase().includes(searchQuery) ||
      b.tags.some(t => t.toLowerCase().includes(searchQuery));
    return matchEl && matchCat && matchQ;
  });
}

function renderBuilds() {
  const grid = document.getElementById('builds-grid');
  const countEl = document.getElementById('builds-count');
  if (!grid) return;

  const filtered = getFilteredBuilds();
  countEl.innerHTML = `Showing <strong>${filtered.length}</strong> build${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <h3>No builds found</h3>
        <p>Try a different search or remove filters.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(renderBuildCard).join('');
  initReveal();
}

// ---- Chip generation ----
function buildElementChips() {
  const wrap = document.getElementById('element-chips');
  if (!wrap) return;
  wrap.innerHTML = FILTER_ELEMENTS.map(el => {
    const conf = el === 'All' ? null : getElement(el);
    const style = conf
      ? `style="background: ${conf.glow}; border-color: ${conf.color}40; color: ${conf.color};"`
      : '';
    return `<span class="chip element-chip ${el === activeElement ? 'active' : ''}" 
                  data-element="${el}" ${style}>${conf ? conf.icon + ' ' : ''}${el}</span>`;
  }).join('');

  wrap.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeElement = chip.dataset.element;
      wrap.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderBuilds();
    });
  });
}

function buildCategoryChips() {
  const wrap = document.getElementById('category-chips');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(cat => {
    const icon = cat === 'All' ? '🗂️' : getCategoryIcon(cat);
    return `<span class="chip category-chip ${cat === activeCategory ? 'active' : ''}" 
                  data-category="${cat}">${icon} ${cat}</span>`;
  }).join('');

  wrap.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeCategory = chip.dataset.category;
      wrap.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderBuilds();
    });
  });
}

// ---- URL param preselection ----
function applyURLParams() {
  const params = new URLSearchParams(window.location.search);
  const el = params.get('element');
  const cat = params.get('category');
  if (el && FILTER_ELEMENTS.includes(el)) activeElement = el;
  if (cat && CATEGORIES.includes(cat)) activeCategory = cat;
}

// ---- Main init ----
document.addEventListener('DOMContentLoaded', async () => {
  // Only run homepage logic if the builds grid exists
  if (!document.getElementById('builds-grid')) return;

  // Inject navbar + footer
  const navSlot = document.getElementById('nav-slot');
  const footSlot = document.getElementById('footer-slot');
  if (navSlot) navSlot.innerHTML = renderNavbar();
  if (footSlot) footSlot.innerHTML = renderFooter();

  // Fetch community builds before rendering
  await window.fetchCommunityBuilds();

  applyURLParams();
  buildElementChips();
  buildCategoryChips();

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderBuilds();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val === 'dps') BUILDS.sort((a, b) => b.dps - a.dps);
      else if (val === 'difficulty') BUILDS.sort((a, b) => a.difficulty - b.difficulty);
      else if (val === 'name') BUILDS.sort((a, b) => a.weaponName.localeCompare(b.weaponName));
      renderBuilds();
    });
  }

  renderBuilds();

  // Animate stats counter
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + (el.dataset.suffix || '');
      if (current >= target) clearInterval(timer);
    }, 30);
  });
});

