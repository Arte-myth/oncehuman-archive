// ============================================================
// Once Human Build Archive — Build Detail Page Logic (v4)
// ============================================================

function getBuildById(id) {
  return BUILDS.find(b => b.id === id) || null;
}

// ---- helper: mod image row (used in weapons and gear) ----
function modImgRow(modImage, modName, modKeyword, extraClass) {
  extraClass = extraClass || '';
  if (modImage) {
    return '<div class="mod-img-card ' + extraClass + '">' +
      '<img src="' + modImage + '" alt="' + modName + '" class="mod-img"' +
      ' onerror="this.parentElement.style.opacity=\'0.4\'" loading="lazy" /></div>';
  }
  return '<span class="weapon-field-value">' + modName +
    ' <em style="color:var(--text-muted);font-size:.75rem;">&lt;' + modKeyword + '&gt;</em></span>';
}

// ============================================================
// WEAPON CARD
// ============================================================
function renderWeaponCard(weapon, label) {
  var imgHtml = '';
  if (weapon.image) {
    imgHtml = '<div class="weapon-img-landscape">' +
      '<img src="' + weapon.image + '" alt="' + weapon.name + '" class="weapon-landscape-img"' +
      ' onerror="this.parentElement.style.display=\'none\'" loading="lazy" />' +
      '</div>';
  }

  var modHtml = modImgRow(weapon.modImage, weapon.mod, weapon.modKeyword, '');

  return '<div class="weapon-card reveal">' +
    '<div class="weapon-card-header">' + label + '</div>' +
    imgHtml +
    '<div class="weapon-card-body">' +
      '<div class="weapon-field">' +
        '<span class="weapon-field-label">Weapon</span>' +
        '<span class="weapon-field-value">' + weapon.name + '</span>' +
      '</div>' +
      '<div class="weapon-field">' +
        '<span class="weapon-field-label">Calibration</span>' +
        '<span class="weapon-field-value">' + weapon.calibration + '</span>' +
        '<span class="weapon-field-sub">Attribute: ' + weapon.attribute + '</span>' +
      '</div>' +
      '<div class="weapon-field">' +
        '<span class="weapon-field-label">Weapon Mod</span>' +
        modHtml +
      '</div>' +
    '</div>' +
  '</div>';
}

// ============================================================
// GEARS USED (Placed Above Gear Set)
// ============================================================
function renderGearsUsed(build) {
  var items = build.gearsUsed || [];
  if (!items.length && build.armorSet) {
    items = build.armorSet.map(function(s) {
      return {
        text: (s.count ? s.count + 'x ' : '') + s.name,
        keyGear: s.name.toLowerCase().includes('pants') || s.name.toLowerCase().includes('sharp')
      };
    });
  }

  var html = '<div class="gears-used-grid reveal">';
  items.forEach(function(item) {
    var txt = item.text || item.name;
    var isKey = item.keyGear || item.isKeyGear || txt.toLowerCase().includes('sharp blade');
    
    html += '<div class="gears-used-card' + (isKey ? ' key-gear-card' : '') + '">' +
      (isKey ? '<span class="key-gear-label">Key Gear</span>' : '') +
      '<span class="gears-used-text">' + txt + '</span>' +
    '</div>';
  });
  html += '</div>';

  if (build.gearPanelImage) {
    html += '<div class="gear-panel-wrap reveal" style="margin-top: 1.5rem;">' +
      '<img src="' + build.gearPanelImage + '" alt="Gear set overview" class="gear-panel-img"' +
      ' onerror="this.parentElement.style.display=\'none\'" loading="lazy" />' +
      '</div>';
  }
  return html;
}

// ============================================================
// GEAR SET SECTION (Panel Image + Cards — NO SKINS)
// ============================================================
function renderGearSection(build) {
  var cardsHtml = build.gear.map(renderGearCard).join('');
  return '<div class="gear-grid">' + cardsHtml + '</div>';
}

function renderGearCard(g) {
  var slotHdr = '<div class="gear-card-slot">' + g.slot + '</div>';

  var modHtml = modImgRow(g.modImage, g.mod, g.modKeyword, 'mod-img-card--gear');

  var bossHtml = '';
  if (g.bossmod) {
    var bossMod = modImgRow(g.bossmodImage, g.bossmod, g.bossmodKeyword, 'mod-img-card--gear mod-img-card--boss');
    bossHtml = '<div class="gear-field boss-mod-field">' +
      '<span class="gear-field-label boss-label">Boss Swap</span>' +
      bossMod +
    '</div>';
  }

  return '<div class="gear-card reveal">' +
    slotHdr +
    '<div class="gear-card-body">' +
      '<div class="gear-field">' +
        '<span class="gear-field-label">Gear Piece</span>' +
        '<span class="gear-field-value">' + (g.name || g.slot + ' Piece') + '</span>' +
      '</div>' +
      '<div class="gear-field">' +
        '<span class="gear-field-label">Mod</span>' + modHtml +
      '</div>' +
      bossHtml +
    '</div>' +
  '</div>';
}

// ============================================================
// SKINS (Redesigned: Pure Text & Tactical Companion UI)
// ============================================================
function renderSkins(gear, skinBonus) {
  var bannerHtml = '';
  if (skinBonus && skinBonus.set && skinBonus.bonus) {
    bannerHtml = '<div class="skin-bonus-banner reveal">' +
      '<div class="skin-bonus-tag-wrap">' +
        '<span class="skin-bonus-badge">SET BONUS</span>' +
        '<span class="skin-bonus-set">' + skinBonus.set + '</span>' +
      '</div>' +
      '<div class="skin-bonus-value">' + skinBonus.bonus + '</div>' +
    '</div>';
  }

  var cards = gear.map(function(g) {
    return '<div class="skin-text-card reveal">' +
      '<div class="skin-slot-header">' + g.slot + '</div>' +
      '<div class="skin-name-display">' + g.skin + '</div>' +
    '</div>';
  }).join('');

  return bannerHtml + '<div class="skin-grid-clean">' + cards + '</div>';
}

// ============================================================
// ACCESSORIES
// ============================================================
function renderAccessories(accessories) {
  if (!accessories || !accessories.length) {
    return '<div class="no-data-note">No accessories specified for this build.</div>';
  }
  var html = '<div class="accessories-grid">';
  accessories.forEach(function(a) {
    html += '<div class="accessory-card reveal">' +
      '<div class="accessory-info">' +
        '<div class="accessory-slot">' + a.slot + '</div>' +
        '<div class="accessory-name">' + a.name + '</div>' +
        (a.desc ? '<div class="accessory-desc">' + a.desc + '</div>' : '') +
      '</div>' +
    '</div>';
  });
  html += '</div>';
  return html;
}

// ============================================================
// FOOD BUFFS
// ============================================================
function renderFoodSection(drinks, foods) {
  if ((!drinks || !drinks.length) && (!foods || !foods.length)) {
    return '<div class="no-data-note">No food buffs specified for this build.</div>';
  }
  function foodCard(f) {
    return '<div class="food-card reveal">' +
      '<div class="food-card-info">' +
        '<div class="food-name">' + f.name + '</div>' +
        (f.buff ? '<div class="food-buff">' + f.buff + '</div>' : '') +
      '</div>' +
    '</div>';
  }
  var html = '<div class="food-sections">';
  if (drinks && drinks.length) {
    html += '<div><div class="food-group-label">Drinks</div><div class="food-list">' +
      drinks.map(foodCard).join('') + '</div></div>';
  }
  if (foods && foods.length) {
    html += '<div><div class="food-group-label">Foods</div><div class="food-list">' +
      foods.map(foodCard).join('') + '</div></div>';
  }
  html += '</div>';
  return html;
}

// ============================================================
// DEVIATION (Clean: Both Images and Name)
// ============================================================
function renderDeviation(dev) {
  var mainImgHtml = '';
  if (dev.image) {
    mainImgHtml = '<div class="deviation-clean-img-wrap">' +
      '<img src="' + dev.image + '" alt="' + dev.name + '" class="deviation-clean-img"' +
      ' onerror="this.parentElement.style.display=\'none\'" loading="lazy" />' +
    '</div>';
  }
  var traitsImgHtml = '';
  if (dev.traitsImage) {
    traitsImgHtml = '<div class="deviation-clean-img-wrap">' +
      '<img src="' + dev.traitsImage + '" alt="Traits" class="deviation-clean-img"' +
      ' onerror="this.parentElement.style.display=\'none\'" loading="lazy" />' +
    '</div>';
  }
  return '<div class="deviation-clean-card reveal">' +
    '<div class="deviation-images-row">' + mainImgHtml + traitsImgHtml + '</div>' +
    '<div class="deviation-clean-name">' + dev.name + '</div>' +
  '</div>';
}

// ============================================================
// CRADLE OVERRIDES (Clean: Just Image)
// ============================================================
function renderCradle(build) {
  if (build.cradleImage) {
    return '<div class="cradle-img-wrap reveal">' +
      '<img src="' + build.cradleImage + '" alt="Cradle Overrides" class="cradle-full-img"' +
      ' onerror="this.parentElement.style.display=\'none\'" loading="lazy" />' +
    '</div>';
  }
  return '<div class="no-data-note">No cradle override image specified for this build.</div>';
}

// ============================================================
// NOTES
// ============================================================
function renderNotes(notes) {
  var html = '<div class="notes-list">';
  notes.forEach(function(n) {
    html += '<div class="note-item reveal">' +
      '<span class="note-bullet">—</span>' +
      '<span class="note-text">' + n + '</span>' +
    '</div>';
  });
  html += '</div>';
  return html;
}

// ============================================================
// RELATED BUILDS
// ============================================================
function renderRelated(currentId) {
  var current = getBuildById(currentId);
  if (!current) return '';
  var related = BUILDS.filter(function(b) {
    return b.id !== currentId && (b.element === current.element || b.category === current.category);
  }).slice(0, 3);
  if (!related.length) return '';

  return '<section class="related-section">' +
    '<div class="container">' +
      '<h2 style="margin-bottom:0.5rem;">Related Builds</h2>' +
      '<p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:1.5rem;">Other builds you might enjoy</p>' +
      '<div class="related-grid">' + related.map(renderBuildCard).join('') + '</div>' +
    '</div>' +
  '</section>';
}

// ============================================================
// TABLE OF CONTENTS (TOC)
// ============================================================
function renderTOC(build) {
  var hasAcc  = build.accessories && build.accessories.length;

  var sections = [
    { href: '#weapons',     label: 'Weapons',     show: true },
    { href: '#gears-used',  label: 'Gears Used',  show: true },
    { href: '#gear',        label: 'Gear Set',    show: true },
    { href: '#skins',       label: 'Skins',       show: true },
    { href: '#accessories', label: 'Accessories', show: hasAcc },
    { href: '#food',        label: 'Food Buffs',  show: true },
    { href: '#deviation',   label: 'Deviation',   show: true },
    { href: '#cradle',      label: 'Cradle',      show: true },
    { href: '#notes',       label: 'Notes',       show: true },
  ];

  var html = '<div class="toc-list">';
  sections.forEach(function(s) {
    if (!s.show) return;
    html += '<a class="toc-item" href="' + s.href + '">' +
      '<span>' + s.label + '</span>' +
    '</a>';
  });
  html += '</div>';
  return html;
}

// ============================================================
// HERO
// ============================================================
function renderBuildHero(build) {
  var el = getElement(build.element);
  var isWide = build.primaryWeapon.imageAspect === 'weapon';

  var imgHtml = '';
  if (build.primaryWeapon.image) {
    imgHtml = '<img src="' + build.primaryWeapon.image + '" alt="' + build.weaponName + '"' +
      ' class="build-hero-weapon-img' + (isWide ? ' build-hero-weapon-img--wide' : '') + '"' +
      ' style="display:none;"' +
      ' onerror="this.style.display=\'none\'"' +
      ' onload="this.style.display=\'block\';"' +
      ' loading="eager" />';
  }

  return '<div class="build-hero">' +
    '<div class="build-hero-bg"></div>' +
    '<div class="build-hero-blob" style="background:radial-gradient(ellipse at 30% 50%,' + el.glow + ' 0%,transparent 60%);"></div>' +
    '<div class="build-hero-content">' +
      '<div class="container">' +
        '<div class="build-hero-inner">' +
          '<div class="build-hero-img-col' + (isWide ? ' wide-weapon' : '') + '">' +
            imgHtml +
          '</div>' +
          '<div class="build-hero-meta">' +
            '<div class="build-breadcrumb">' +
              '<a href="index.html">Home</a>' +
              '<span class="sep">›</span>' +
              '<a href="index.html?category=' + encodeURIComponent(build.category) + '">' + build.category + '</a>' +
              '<span class="sep">›</span>' +
              '<span style="color:var(--text-secondary);">' + build.weaponName + '</span>' +
            '</div>' +
            '<h1 class="build-hero-title">' + build.weaponName + '</h1>' +
            '<p style="font-size:1.1rem;color:var(--text-secondary);font-weight:500;">' + build.buildName + '</p>' +
            renderElementBadge(build.element) +
            '<div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.5rem;">' +
              build.tags.map(function(t) { return '<span class="card-tag">' + t + '</span>'; }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

// ============================================================
// SECTION WRAPPER
// ============================================================
function mkSection(id, title, content) {
  return '<section class="build-section" id="' + id + '">' +
    '<div class="build-section-header">' +
      '<h2 class="build-section-title">' + title + '</h2>' +
    '</div>' +
    content +
  '</section>';
}

// ============================================================
// FULL PAGE RENDER
// ============================================================
function renderBuildPage(build) {
  try {
    var el = getElement(build.element);
    var hasAcc  = build.accessories && build.accessories.length;

    // Hero
    document.getElementById('build-hero-slot').innerHTML = renderBuildHero(build);

    // TOC
    document.getElementById('build-toc').innerHTML = renderTOC(build);

    // Sidebar stats
    document.getElementById('sidebar-stats').innerHTML =
      '<div style="display:flex;flex-direction:column;gap:12px;">' +
        (build.author ? '<div><div class="gear-field-label" style="margin-bottom:4px;">Author</div><span style="font-weight:600; color:var(--text-primary);">' + build.author + '</span></div>' : '') +
        '<div><div class="gear-field-label" style="margin-bottom:4px;">Element</div>' + renderElementBadge(build.element) + '</div>' +
        '<div><div class="gear-field-label" style="margin-bottom:4px;">Category</div>' +
          '<span style="font-weight:600;">' + build.category + '</span></div>' +
      '</div>';

    // Main sections (ORDER: Weapons -> Gears Used -> Gear Set -> Skins -> Accessories -> Food -> Deviation -> Cradle -> Notes)
    var sections = [];
    sections.push(mkSection('weapons', 'Weapons',
      '<div class="weapons-grid">' +
        renderWeaponCard(build.primaryWeapon, 'Primary Weapon') +
        renderWeaponCard(build.secondaryWeapon, 'Secondary Weapon') +
      '</div>'));

    sections.push(mkSection('gears-used', 'Gears Used', renderGearsUsed(build)));

    sections.push(mkSection('gear', 'Gear Set', renderGearSection(build)));

    sections.push(mkSection('skins', 'Skins', renderSkins(build.gear, build.skinBonus)));

    if (hasAcc) {
      sections.push(mkSection('accessories', 'Accessories', renderAccessories(build.accessories)));
    }

    sections.push(mkSection('food', 'Food Buffs', renderFoodSection(build.drinks, build.foods)));

    sections.push(mkSection('deviation', 'Deviation', renderDeviation(build.deviation)));
    sections.push(mkSection('cradle', 'Cradle Overrides', renderCradle(build)));
    sections.push(mkSection('notes', 'Notes', renderNotes(build.notes)));

    document.getElementById('build-main-content').innerHTML = sections.join('');

    // Admin / Owner Actions
    window.renderAdminActions(build);

    // Related
    document.getElementById('related-slot').innerHTML = renderRelated(build.id);

    // TOC tracking
    initTOCTracking();

    // Re-run reveal observer NOW that content is injected
    initReveal();

    // Page title
    document.title = build.weaponName + ' — ' + build.buildName + ' | Once Human Archive';

  } catch(err) {
    console.error('renderBuildPage error:', err);
    document.getElementById('build-main-content').innerHTML =
      '<div style="padding:2rem;color:#ef5350;font-family:monospace;">' +
      '<b>Render Error:</b> ' + err.message + '</div>';
  }
}

// ============================================================
// TOC ACTIVE STATE
// ============================================================
function initTOCTracking() {
  var sections = document.querySelectorAll('section[id]');
  var tocItems = document.querySelectorAll('.toc-item');
  if (!sections.length || !tocItems.length) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        tocItems.forEach(function(item) {
          item.classList.toggle('active', item.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-20% 0% -60% 0%' });

  sections.forEach(function(s) { observer.observe(s); });
}

// ============================================================
// ADMIN / OWNER ACTIONS
// ============================================================
window.renderAdminActions = function(build) {
  var adminSlot = document.getElementById('admin-actions-slot');
  if (!adminSlot) return;

  if (window.currentUser && (window.isAdmin() || window.currentUser.id === build.user_id)) {
    adminSlot.innerHTML = 
      '<div class="sidebar-card" style="border-color: rgba(239, 83, 80, 0.3);">' +
        '<div class="sidebar-card-header" style="color: #ef5350;">Manage Build</div>' +
        '<div class="sidebar-card-body" style="display:flex; flex-direction:column; gap:10px;">' +
          '<button onclick="editBuild(\'' + build.id + '\')" class="btn btn-ghost" style="width:100%; justify-content:center; border: 1px solid rgba(255,255,255,0.2);">Edit Build</button>' +
          '<button onclick="deleteBuild(\'' + build.id + '\')" class="btn btn-ghost" style="width:100%; justify-content:center; color:#ef5350; border: 1px solid rgba(239, 83, 80, 0.3);">Delete Build</button>' +
        '</div>' +
      '</div>';
  } else {
    adminSlot.innerHTML = '';
  }
};

window.editBuild = function(buildId) {
  var build = getBuildById(buildId);
  if (!build) return;
  // Save to the exact same key that submit.js uses for loadDraft
  localStorage.setItem('oncehuman_draft_build', JSON.stringify(build));
  window.location.href = 'submit.html';
};

window.deleteBuild = async function(buildId) {
  const confirmed = await window.gamingConfirm("Delete Build", "Are you sure you want to delete this build? This cannot be undone.");
  if (!confirmed) return;

  if (!window.supabaseClient) {
    await window.gamingAlert("System Error", "Database connection not available.");
    return;
  }

  try {
    // 1. Delete from database
    const { error: dbError } = await window.supabaseClient
      .from('community_builds')
      .delete()
      .eq('id', buildId);

    if (dbError) throw dbError;

    // 2. (Optional) In a full production app, you would also loop through the build's JSON
    // to find all image URLs (primaryWeapon.image, etc.) and call supabase.storage.from('build-images').remove([paths])
    // to delete the orphaned images. For now, deleting the DB row is the primary action.

    await window.gamingAlert("Success", "Build deleted successfully!");
    window.location.href = "index.html";

  } catch(err) {
    console.error("Delete error:", err);
    await window.gamingAlert("Error", "Failed to delete build: " + err.message);
  }
};

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async function() {
  var navSlot  = document.getElementById('nav-slot');
  var footSlot = document.getElementById('footer-slot');
  if (navSlot) {
    navSlot.innerHTML = renderNavbar();
    if (typeof updateNavbarAuthUI === 'function') updateNavbarAuthUI();
  }
  if (footSlot) footSlot.innerHTML = renderFooter();

  // Fetch community builds before checking ID
  await window.fetchCommunityBuilds();

  var params  = new URLSearchParams(window.location.search);
  var buildId = params.get('id');

  if (!buildId) { window.location.href = 'index.html'; return; }

  var build = getBuildById(buildId);
  if (!build) {
    document.getElementById('build-hero-slot').innerHTML =
      '<div style="min-height:60vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:4rem 2rem;">' +
        '<div>' +
          '<h2>Build not found</h2>' +
          '<p style="color:var(--text-muted);margin:1rem 0;">The requested build does not exist.</p>' +
          '<a href="index.html" class="btn btn-primary">Back to Archive</a>' +
        '</div>' +
      '</div>';
    return;
  }

  renderBuildPage(build);

  document.addEventListener('authReady', () => {
    window.renderAdminActions(build);
  });
});
