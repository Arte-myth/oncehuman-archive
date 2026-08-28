// ============================================================
// Once Human Build Archive — Interactive Loadout Workspace
// build-workspace.js — Section controller + Three.js 3D viewer
// ============================================================

(function () {
  'use strict';

  // --------------------------------------------------------
  // STATE
  // --------------------------------------------------------
  var currentBuild    = null;
  var currentSection  = 'overview';
  var selectedSlot    = null;   // Gear slot name
  var selectedWeapon  = 'primary';

  // Three.js handles
  var THREE           = null;
  var threeRenderer   = null;
  var threeScene      = null;
  var threeCamera     = null;
  var threeControls   = null;
  var threeModel      = null;
  var threeAnimMixer  = null;
  var threeClock      = null;
  var gearMeshMap     = {};   // materialName -> [mesh, ...]
  var cameraTargetPos = null;
  var cameraTargetLook= null;
  var modelLoaded     = false;

  // Equipment slot -> material names in the GLB
  var SLOT_MATERIALS = {
    'Helmet': ['Mark_Helmet1'],
    'Mask':   ['Mark_SunGlusses_Glus', 'Mark_HeadMasked'],
    'Chest':  ['Mark_Kitel_1'],
    'Pants':  ['Mark_Pants_1'],
    'Gloves': ['Mark_Gloves_1'],
    'Boots':  ['Mark_Boots_2'],
  };

  // Camera pos + look-at target per slot
  var SLOT_CAM = {
    'Helmet': { pos: [0, 1.72, 1.7],   look: [0, 1.60, 0] },
    'Mask':   { pos: [0, 1.72, 1.7],   look: [0, 1.60, 0] },
    'Chest':  { pos: [0, 1.22, 1.8],   look: [0, 1.10, 0] },
    'Pants':  { pos: [0, 0.72, 2.1],   look: [0, 0.68, 0] },
    'Gloves': { pos: [0.5, 0.98, 1.9], look: [0, 0.85, 0] },
    'Boots':  { pos: [0, 0.18, 2.0],   look: [0, 0.08, 0] },
    'default':{ pos: [0, 0.90, 3.0],   look: [0, 0.90, 0] },
  };

  // --------------------------------------------------------
  // INIT
  // --------------------------------------------------------
  document.addEventListener('DOMContentLoaded', async function () {
    var navSlot  = document.getElementById('nav-slot');
    var footSlot = document.getElementById('footer-slot');

    if (navSlot && typeof renderNavbar === 'function') {
      navSlot.innerHTML = renderNavbar();
      if (typeof updateNavbarAuthUI === 'function') updateNavbarAuthUI();
      var homeLink = navSlot.querySelector('.notch-links a[href="builds.html"]');
      if (homeLink) homeLink.classList.add('active');
    }
    if (footSlot && typeof renderFooter === 'function') {
      footSlot.innerHTML = renderFooter();
    }

    // Fetch community builds
    if (typeof window.fetchCommunityBuilds === 'function') {
      await window.fetchCommunityBuilds();
    }

    // Get build id
    var params  = new URLSearchParams(window.location.search);
    var buildId = params.get('id');

    if (!buildId) { window.location.href = 'index.html'; return; }

    var build = BUILDS.find(function (b) { return b.id === buildId; });

    if (!build) {
      var center = document.getElementById('ws-center-content');
      if (center) center.innerHTML =
        '<div class="no-data-center"><div><h2>Build not found</h2>' +
        '<p style="margin:1rem 0;color:var(--text-muted)">The requested build does not exist.</p>' +
        '<a href="builds.html" class="btn btn-primary">Back to Archive</a></div></div>';
      return;
    }

    currentBuild = build;
    document.title = build.weaponName + ' — ' + build.buildName + ' | Once Human Archive';

    initWorkspace(build);

    // Admin actions (from build.js)
    if (typeof window.renderAdminActions === 'function') {
      window.renderAdminActions(build);
    }
    document.addEventListener('authReady', function () {
      if (typeof window.renderAdminActions === 'function') {
        window.renderAdminActions(build);
      }
    });

    // Related builds (renderRelated comes from build.js; renderBuildCard from home.js)
    var relatedSlot = document.getElementById('related-slot');
    if (relatedSlot && typeof renderRelated === 'function') {
      relatedSlot.innerHTML = renderRelated(build.id);
      if (typeof initReveal === 'function') initReveal();
    }
  });

  // --------------------------------------------------------
  // WORKSPACE INIT
  // --------------------------------------------------------
  function initWorkspace(build) {
    renderIdentityBar(build);
    initTabs(build);
    showSection('overview', build);
  }

  // --------------------------------------------------------
  // IDENTITY BAR
  // --------------------------------------------------------
  function renderIdentityBar(build) {
    var bar = document.getElementById('build-id-bar');
    if (!bar) return;

    var badgesHtml = (typeof renderElementBadge === 'function')
      ? renderElementBadge(build.element) : '';
    var tagsHtml = (build.tags || []).slice(0, 3)
      .map(function (t) { return '<span class="build-tag">' + t + '</span>'; })
      .join('');

    bar.innerHTML =
      '<div class="build-id-inner">' +
        '<div class="build-id-left">' +
          '<div class="build-id-breadcrumb">' +
            '<a href="builds.html">Archive</a>' +
            '<span>›</span>' +
            '<span>' + build.category + '</span>' +
            '<span>›</span>' +
            '<span class="build-id-current">' + build.weaponName + '</span>' +
          '</div>' +
          '<div class="build-id-title-row">' +
            '<h1 class="build-id-name">' + build.weaponName + '</h1>' +
            '<span class="build-id-subname">' + build.buildName + '</span>' +
            '<div class="build-id-badges">' + badgesHtml + tagsHtml + '</div>' +
          '</div>' +
          (build.author ? '<div class="build-id-author">by ' + build.author + '</div>' : '') +
        '</div>' +
        '<div>' +
          '<a href="builds.html" class="id-bar-btn">← Archive</a>' +
        '</div>' +
      '</div>';
  }

  // --------------------------------------------------------
  // TABS
  // --------------------------------------------------------
  function initTabs(build) {
    var tabs = document.querySelectorAll('.ws-tab');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        showSection(btn.dataset.section, build);
      });
    });
  }

  // Allow other code to switch sections programmatically
  window.switchToSection = function (section) {
    var btn = document.querySelector('.ws-tab[data-section="' + section + '"]');
    if (btn) btn.click();
  };

  // --------------------------------------------------------
  // SECTION SWITCHING
  // --------------------------------------------------------
  function showSection(section, build) {
    currentSection = section;

    var wsLeft          = document.getElementById('ws-left');
    var wsCenter        = document.getElementById('ws-center');
    var wsCenterContent = document.getElementById('ws-center-content');
    var wsRight         = document.getElementById('ws-right');
    var gear3dWrapper   = document.getElementById('gear-3d-wrapper');
    var wsLayout        = document.getElementById('ws-layout');

    // Reset
    if (gear3dWrapper) gear3dWrapper.style.display = 'none';
    if (wsCenterContent) { wsCenterContent.style.display = 'block'; wsCenterContent.innerHTML = ''; }
    if (wsLeft)  wsLeft.innerHTML  = '';
    if (wsRight) wsRight.innerHTML = '';

    // Update layout class
    wsLayout.className = 'ws-layout ws-layout--' + section;

    switch (section) {
      case 'overview':  renderOverview(build, wsLeft, wsCenterContent, wsRight);   break;
      case 'weapons':   renderWeapons(build, wsLeft, wsCenterContent, wsRight);    break;
      case 'gear':      renderGear(build, wsLeft, wsCenter, wsCenterContent, wsRight, gear3dWrapper); break;
      case 'deviation': renderDeviation(build, wsLeft, wsCenterContent, wsRight);  break;
      case 'cradle':    renderCradle(build, wsLeft, wsCenterContent, wsRight);     break;
      case 'food':      renderFood(build, wsLeft, wsCenterContent, wsRight);       break;
      case 'notes':     renderNotes(build, wsLeft, wsCenterContent, wsRight);      break;
    }
  }

  // --------------------------------------------------------
  // OVERVIEW
  // --------------------------------------------------------
  function renderOverview(build, left, center, right) {
    var gearSetName = '';
    if (build.gearsUsed && build.gearsUsed.length) {
      gearSetName = build.gearsUsed.map(function (g) { return g.text; }).join(' + ');
    } else {
      gearSetName = 'Custom Set';
    }

    var wPrimary = build.primaryWeapon || {};
    var wSecondary = build.secondaryWeapon || {};
    var pName = wPrimary.name || 'Unknown Weapon';
    var sName = wSecondary.name || 'Unknown Weapon';

    left.innerHTML =
      '<div class="overview-nav">' +
        '<div class="ws-panel-title">Loadout</div>' +
        navItem('⚔', 'Primary Weapon', pName, 'weapons') +
        navItem('🔫', 'Secondary Weapon', sName, 'weapons') +
        navItem('🦺', 'Gear Set', gearSetName, 'gear') +
        navItem('🦋', 'Deviation', (build.deviation ? build.deviation.name : 'None'), 'deviation') +
        (build.cradleNodes ? navItem('⬡', 'Cradle Nodes', build.cradleNodes, 'cradle') : '') +
      '</div>';

    var weaponImgHtml = '';
    if (wPrimary.image) {
      weaponImgHtml =
        '<div class="ov-weapon-img-wrap">' +
          '<img src="' + wPrimary.image + '" alt="' + pName + '"' +
          ' class="ov-weapon-img" onerror="this.parentElement.style.display=\'none\'">' +
        '</div>';
    }

    var skinBonusHtml = '';
    if (build.skinBonus && build.skinBonus.set) {
      skinBonusHtml =
        '<div class="ov-skin-bonus">' +
          '<span class="ov-sb-label">Skin Bonus</span>' +
          '<span class="ov-sb-set">' + build.skinBonus.set + '</span>' +
          '<span class="ov-sb-value">' + build.skinBonus.bonus + '</span>' +
        '</div>';
    }

    center.innerHTML =
      '<div class="ov-center">' +
        (build.shortDesc ? '<div class="ov-build-desc">' + build.shortDesc + '</div>' : '') +
        '<div class="ov-weapon-preview">' +
          weaponImgHtml +
          '<div class="ov-weapon-meta">' +
            '<div class="ov-meta-label">Primary Weapon</div>' +
            '<div class="ov-meta-name">' + pName + '</div>' +
            '<div class="ov-meta-detail">' + (wPrimary.calibration || '—') +
              ' · ' + (wPrimary.attribute || '—') + '</div>' +
          '</div>' +
        '</div>' +
        skinBonusHtml +
      '</div>';

    var badge = (typeof renderElementBadge === 'function') ? renderElementBadge(build.element) : '';
    var tagsHtml = (build.tags || []).map(function (t) {
      return '<span class="build-tag">' + t + '</span>';
    }).join('');

    right.innerHTML =
      '<div class="ov-stats-panel">' +
        '<div class="ov-stats-title">Build Info</div>' +
        (build.author ? statRow('Author', build.author) : '') +
        '<div class="ov-stat-row"><span class="ov-stat-label">Element</span>' + badge + '</div>' +
        statRow('Category', build.category) +
        (build.difficulty ? '<div class="ov-stat-row"><span class="ov-stat-label">Difficulty</span>' +
          '<span class="ov-stat-value">' + renderDots(build.difficulty, 5) + '</span></div>' : '') +
        (build.dps ? '<div class="ov-stat-row"><span class="ov-stat-label">DPS</span>' +
          '<span class="ov-stat-value">' + renderDots(build.dps, 5) + '</span></div>' : '') +
        (build.survivability ? '<div class="ov-stat-row"><span class="ov-stat-label">Survivability</span>' +
          '<span class="ov-stat-value">' + renderDots(build.survivability, 5) + '</span></div>' : '') +
        (build.tags && build.tags.length ?
          '<div class="ov-stat-row ov-stat-tags">' +
            '<span class="ov-stat-label">Tags</span>' +
            '<div class="ov-tags-wrap">' + tagsHtml + '</div>' +
          '</div>' : '') +
      '</div>';
  }

  function navItem(icon, label, value, section) {
    return '<button class="ov-nav-item" onclick="window.switchToSection(\'' + section + '\')">' +
      '<span class="ov-nav-icon">' + icon + '</span>' +
      '<div class="ov-nav-content">' +
        '<div class="ov-nav-label">' + label + '</div>' +
        '<div class="ov-nav-value">' + truncate(value, 28) + '</div>' +
      '</div>' +
    '</button>';
  }

  function statRow(label, value) {
    return '<div class="ov-stat-row">' +
      '<span class="ov-stat-label">' + label + '</span>' +
      '<span class="ov-stat-value">' + value + '</span>' +
    '</div>';
  }

  function renderDots(count, max) {
    var html = '<span class="rating-dots">';
    for (var i = 1; i <= max; i++) {
      html += '<span class="rating-dot' + (i <= count ? ' filled' : '') + '"></span>';
    }
    return html + '</span>';
  }

  function truncate(str, n) {
    if (!str) return '';
    return str.length > n ? str.slice(0, n) + '…' : str;
  }

  // --------------------------------------------------------
  // WEAPONS
  // --------------------------------------------------------
  function renderWeapons(build, left, center, right) {
    var wPrimary = build.primaryWeapon || {};
    var wSecondary = build.secondaryWeapon || {};
    
    left.innerHTML =
      '<div class="weapon-selector">' +
        '<div class="ws-panel-title">Weapons</div>' +
        '<button class="weapon-sel-btn ' + (selectedWeapon === 'primary' ? 'active' : '') +
          '" data-weapon="primary">' +
          '<span class="weapon-sel-label">Primary</span>' +
          '<span class="weapon-sel-name">' + (wPrimary.name || '—') + '</span>' +
        '</button>' +
        '<button class="weapon-sel-btn ' + (selectedWeapon === 'secondary' ? 'active' : '') +
          '" data-weapon="secondary">' +
          '<span class="weapon-sel-label">Secondary</span>' +
          '<span class="weapon-sel-name">' + (wSecondary.name || '—') + '</span>' +
        '</button>' +
      '</div>';

    left.querySelectorAll('.weapon-sel-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedWeapon = btn.dataset.weapon;
        left.querySelectorAll('.weapon-sel-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        var w = selectedWeapon === 'primary' ? wPrimary : wSecondary;
        updateWeaponCenter(w, center);
        updateWeaponRight(w, right);
      });
    });

    var initial = selectedWeapon === 'primary' ? wPrimary : wSecondary;
    updateWeaponCenter(initial, center);
    updateWeaponRight(initial, right);
  }

  function updateWeaponCenter(weapon, center) {
    weapon = weapon || {};
    if (weapon.image) {
      center.innerHTML =
        '<div class="weapon-center">' +
          '<div class="weapon-img-stage">' +
            '<img src="' + weapon.image + '" alt="' + weapon.name +
            '" class="weapon-stage-img" onerror="this.parentElement.style.display=\'none\'">' +
          '</div>' +
        '</div>';
    } else {
      center.innerHTML = '<div class="weapon-center weapon-center--noimg">No image available</div>';
    }
  }

  function updateWeaponRight(weapon, right) {
    weapon = weapon || {};
    var modHtml;
    if (weapon.modImage) {
      modHtml = '<div class="wdp-mod">' +
        '<img src="' + weapon.modImage + '" alt="' + weapon.mod + '" class="wdp-mod-img"' +
        ' onerror="this.style.display=\'none\'">' +
        '<span class="wdp-mod-name">' + weapon.mod + '</span>' +
      '</div>';
    } else {
      modHtml = '<div class="wdp-field-value">' + (weapon.mod || '—') + '</div>';
    }

    right.innerHTML =
      '<div class="weapon-detail-panel">' +
        '<div class="wdp-name">' + (weapon.name || 'Unknown') + '</div>' +
        '<div class="wdp-field">' +
          '<div class="wdp-field-label">Calibration</div>' +
          '<div class="wdp-field-value">' + (weapon.calibration || '—') + '</div>' +
        '</div>' +
        '<div class="wdp-field">' +
          '<div class="wdp-field-label">Attribute</div>' +
          '<div class="wdp-field-value">' + (weapon.attribute || '—') + '</div>' +
        '</div>' +
        '<div class="wdp-field">' +
          '<div class="wdp-field-label">Weapon Mod</div>' +
          modHtml +
        '</div>' +
      '</div>';
  }

  // --------------------------------------------------------
  // GEAR — 3D Interactive
  // --------------------------------------------------------
  function renderGear(build, left, wsCenter, centerContent, right, gear3dWrapper) {
    // Show 3D canvas, hide regular content div
    gear3dWrapper.style.display = 'block';
    centerContent.style.display = 'none';

    // In HUD mode, the center panel takes full width. We clear the old left/right content.
    left.innerHTML = '';
    right.innerHTML = '';

    var slots = build.gear || [];
    
    // Create the HUD overlay container if it doesn't exist
    var overlay = document.getElementById('gear-hud-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'gear-hud-overlay';
      overlay.className = 'gear-hud-overlay';
      gear3dWrapper.appendChild(overlay);
    }

    var svgNS = "http://www.w3.org/2000/svg";
    var overlayHtml = '<svg class="hud-svg" id="hud-svg"></svg>';
    
    var slotOrder = ['Helmet', 'Mask', 'Chest', 'Gloves', 'Pants', 'Boots'];
    slotOrder.forEach(function(slotName) {
      var gearItem = slots.find(function(g) { return g.slot === slotName; }) || { slot: slotName };
      
      var modHtml = '';
      if (gearItem.modImage) {
        modHtml = '<div class="hud-info-mod"><img src="' + gearItem.modImage + '" onerror="this.style.display=\'none\'"><span>' + gearItem.mod + '</span></div>';
      } else {
        modHtml = '<div class="hud-info-mod"><span>' + (gearItem.mod || '—') + '</span></div>';
      }
      
      var skinHtml = gearItem.skin ? '<div class="hud-info-skin">Skin: <span>' + gearItem.skin + '</span></div>' : '';
      
      overlayHtml += 
        '<div class="hud-anchor" data-slot="' + slotName + '" id="anchor-' + slotName + '"></div>' +
        '<div class="hud-info" id="info-' + slotName + '">' +
          '<div class="hud-info-title">' + slotName + '</div>' +
          '<div class="hud-info-name">' + (gearItem.name || 'Unknown') + '</div>' +
          modHtml +
          skinHtml +
        '</div>';
    });
    
    overlay.innerHTML = overlayHtml;
    
    // Create SVG lines dynamically
    var svg = overlay.querySelector('#hud-svg');
    slotOrder.forEach(function(slotName) {
      var path = document.createElementNS(svgNS, 'path');
      path.setAttribute('id', 'line-' + slotName);
      path.setAttribute('class', 'hud-line');
      svg.appendChild(path);
    });

    // Interaction handlers
    var anchors = overlay.querySelectorAll('.hud-anchor');
    anchors.forEach(function(anchor) {
      anchor.addEventListener('click', function(e) {
        var slot = this.dataset.slot;
        if (selectedSlot === slot) {
          // Deselect
          selectedSlot = null;
          clearHighlights();
          overlay.classList.remove('has-active');
          anchors.forEach(function(a) { a.classList.remove('active'); });
          overlay.querySelectorAll('.hud-info').forEach(function(el) { el.classList.remove('active'); });
          overlay.querySelectorAll('.hud-line').forEach(function(el) { el.classList.remove('active'); });
        } else {
          // Select
          selectedSlot = slot;
          highlightMeshes(slot);
          overlay.classList.add('has-active');
          anchors.forEach(function(a) { a.classList.remove('active'); });
          this.classList.add('active');
          
          overlay.querySelectorAll('.hud-info').forEach(function(el) { el.classList.remove('active'); });
          var info = document.getElementById('info-' + slot);
          if (info) info.classList.add('active');
          
          overlay.querySelectorAll('.hud-line').forEach(function(el) { el.classList.remove('active'); });
          var line = document.getElementById('line-' + slot);
          if (line) line.classList.add('active');
        }
      });
    });

    // Init Three.js viewer
    if (!threeRenderer) {
      initThreeViewer(build);
    }
  }

  function renderGearRightEmpty(right) {
    // Deprecated in HUD mode
  }

  function renderGearRight(g, right) {
    // Deprecated in HUD mode
  }

  // --------------------------------------------------------
  // THREE.JS VIEWER
  // --------------------------------------------------------
  async function initThreeViewer(build) {
    var wrapper  = document.getElementById('gear-3d-wrapper');
    var canvas   = document.getElementById('gear-canvas');
    var loadEl   = document.getElementById('gear-loading');
    var loadText = document.getElementById('gear-loading-text');
    if (!wrapper || !canvas) return;

    try {
      // Dynamic imports — keeps this a regular script while using ESM Three.js via import maps
      THREE = await import('three');
      var GLTFLoaderMod   = await import('three/addons/loaders/GLTFLoader.js');
      var OrbitControlsMod= await import('three/addons/controls/OrbitControls.js');
      var GLTFLoader    = GLTFLoaderMod.GLTFLoader;
      var OrbitControls = OrbitControlsMod.OrbitControls;

      var w = wrapper.clientWidth  || 600;
      var h = wrapper.clientHeight || 400;

      // --- Renderer ---
      threeRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      threeRenderer.setSize(w, h);
      threeRenderer.outputColorSpace = THREE.SRGBColorSpace;
      threeRenderer.toneMapping      = THREE.ACESFilmicToneMapping;
      threeRenderer.toneMappingExposure = 1.15;
      threeRenderer.shadowMap.enabled   = true;

      // --- Scene ---
      threeScene = new THREE.Scene();
      // Transparent background for immersion
      // No threeScene.background, alpha is true on renderer.

      // --- Camera ---
      threeCamera = new THREE.PerspectiveCamera(45, w / h, 0.05, 60);
      threeCamera.position.set(0, 0.9, 3.2);
      threeCamera.lookAt(0, 0.9, 0);

      // --- Lights ---
      var ambient = new THREE.AmbientLight(0xffffff, 0.55);
      threeScene.add(ambient);

      var key = new THREE.DirectionalLight(0xfff4e0, 1.3);
      key.position.set(2.5, 4, 2.5);
      key.castShadow = true;
      key.shadow.mapSize.width = 1024;
      key.shadow.mapSize.height = 1024;
      threeScene.add(key);

      var fill = new THREE.DirectionalLight(0xd0e0ff, 0.5);
      fill.position.set(-3, 1, -2);
      threeScene.add(fill);

      var rim = new THREE.DirectionalLight(0xffffff, 0.25);
      rim.position.set(0, 3, -4);
      threeScene.add(rim);

      // --- Controls (HUD Mode Constraints) ---
      threeControls = new OrbitControls(threeCamera, threeRenderer.domElement);
      threeControls.enableDamping    = true;
      threeControls.dampingFactor    = 0.07;
      threeControls.enablePan        = false;
      threeControls.enableZoom       = false; // Lock zoom for pure horizontal inspect
      // Lock vertical rotation
      threeControls.minPolarAngle    = Math.PI / 2.05;
      threeControls.maxPolarAngle    = Math.PI / 2.05;
      threeControls.target.set(0, 0.9, 0);
      threeControls.update();

      threeClock = new THREE.Clock();
      cameraTargetPos  = null;
      cameraTargetLook = null;

      // --- Load model ---
      var loader = new GLTFLoader();
      loader.load(
        'images/soldier_full_tactical_gear.glb',
        function (gltf) {
          if (loadEl) loadEl.style.display = 'none';
          modelLoaded = true;
          threeModel  = gltf.scene;

          // Cast + receive shadows
          threeModel.traverse(function (child) {
            if (child.isMesh) {
              child.castShadow    = true;
              child.receiveShadow = true;
              // Index meshes by material name
              var matName = child.material ? (child.material.name || '') : '';
              if (!gearMeshMap[matName]) gearMeshMap[matName] = [];
              gearMeshMap[matName].push(child);
              // Store original emissive so we can restore it
              if (child.material.emissive) {
                child.userData.origEmissive          = child.material.emissive.clone();
                child.userData.origEmissiveIntensity = child.material.emissiveIntensity || 0;
              } else {
                child.userData.origEmissive          = new THREE.Color(0, 0, 0);
                child.userData.origEmissiveIntensity = 0;
              }
            }
          });

          threeScene.add(threeModel);

          // Play idle animation
          if (gltf.animations && gltf.animations.length > 0) {
            threeAnimMixer = new THREE.AnimationMixer(threeModel);
            var clip   = gltf.animations[0]; // Mark_Idle_Pose
            var action = threeAnimMixer.clipAction(clip);
            action.setEffectiveTimeScale(1.0);
            action.play();
          }

          // Restore previously selected slot highlight (user may have clicked before model loaded)
          if (selectedSlot) {
            highlightMeshes(selectedSlot);
          }

          // Raycasting for click-on-model interaction disabled in HUD mode
          // setupRaycasting(build);
        },
        function (progress) {
          if (loadText && progress.total > 0) {
            var pct = Math.round(progress.loaded / progress.total * 100);
            loadText.textContent = 'Loading model… ' + pct + '%';
          }
        },
        function (err) {
          console.warn('GLB load error:', err);
          if (loadEl) {
            var spinner = loadEl.querySelector('.gear-loading-ring');
            if (spinner) spinner.style.display = 'none';
            if (loadText) loadText.textContent = 'Model unavailable';
          }
        }
      );

      // --- Animation loop ---
      function animate() {
        requestAnimationFrame(animate);
        var dt = threeClock.getDelta();
        if (threeAnimMixer) threeAnimMixer.update(dt * 0.6); // slow idle slightly

        // Smooth camera lerp
        if (cameraTargetPos && cameraTargetLook) {
          threeCamera.position.lerp(cameraTargetPos, 0.07);
          threeControls.target.lerp(cameraTargetLook, 0.07);
          if (threeCamera.position.distanceTo(cameraTargetPos) < 0.015) {
            threeCamera.position.copy(cameraTargetPos);
            threeControls.target.copy(cameraTargetLook);
            cameraTargetPos  = null;
            cameraTargetLook = null;
          }
        }

        // HUD 3D-to-2D Projection
        var hudOverlay = document.getElementById('gear-hud-overlay');
        if (hudOverlay && wrapper) {
          var hw = wrapper.clientWidth / 2;
          var hh = wrapper.clientHeight / 2;
          var slots = ['Helmet', 'Mask', 'Chest', 'Gloves', 'Pants', 'Boots'];
          
          slots.forEach(function(slot) {
            if (SLOT_CAM[slot]) {
              // Convert the predefined center 'look' target into a Vector3
              var p = SLOT_CAM[slot].look;
              var pos3d = new THREE.Vector3(p[0], p[1], p[2]);
              
              // Project world space -> NDC space -> Screen space
              pos3d.project(threeCamera);
              var sx = (pos3d.x * hw) + hw;
              var sy = -(pos3d.y * hh) + hh;
              
              // Update anchor dot position
              var anchor = document.getElementById('anchor-' + slot);
              if (anchor) {
                anchor.style.left = sx + 'px';
                anchor.style.top = sy + 'px';
              }
              
              // Update active SVG connector and Info panel
              var line = document.getElementById('line-' + slot);
              var info = document.getElementById('info-' + slot);
              if (line && info && line.classList.contains('active')) {
                // Info panel offset (dynamic based on side of screen)
                var offsetX = sx > hw ? -240 : 80;
                var offsetY = -20;
                
                var ix = sx + offsetX;
                var iy = sy + offsetY;
                
                info.style.left = ix + 'px';
                info.style.top = iy + 'px';
                
                // Draw connecting line from anchor (sx, sy) to info panel edge
                var lineEndX = sx > hw ? ix + 220 : ix;
                var lineEndY = iy + 24; // vertically centered relative to info padding
                line.setAttribute('d', 'M ' + sx + ' ' + sy + ' L ' + lineEndX + ' ' + lineEndY);
              }
            }
          });
        }

        threeControls.update();
        threeRenderer.render(threeScene, threeCamera);
      }
      animate();

      // Resize handler
      window.addEventListener('resize', onThreeResize);

    } catch (err) {
      console.error('Three.js init failed:', err);
      var loadEl2 = document.getElementById('gear-loading');
      if (loadEl2) loadEl2.querySelector('.gear-loading-text').textContent = '3D viewer unavailable';
    }
  }

  function onThreeResize() {
    var wrapper = document.getElementById('gear-3d-wrapper');
    if (!threeRenderer || !threeCamera || !wrapper) return;
    var w = wrapper.clientWidth;
    var h = wrapper.clientHeight;
    threeRenderer.setSize(w, h);
    threeCamera.aspect = w / h;
    threeCamera.updateProjectionMatrix();
  }

  function setupRaycasting(build) {
    var canvas = document.getElementById('gear-canvas');
    if (!canvas || !THREE) return;

    var raycaster = new THREE.Raycaster();
    var mouse     = new THREE.Vector2();

    canvas.addEventListener('click', function (e) {
      var rect  = canvas.getBoundingClientRect();
      mouse.x   = ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      mouse.y   = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, threeCamera);

      var meshes = [];
      if (threeModel) threeModel.traverse(function (c) { if (c.isMesh) meshes.push(c); });
      var hits = raycaster.intersectObjects(meshes, false);

      if (hits.length > 0) {
        var matName = hits[0].object.material ? hits[0].object.material.name : '';
        for (var slot in SLOT_MATERIALS) {
          if (SLOT_MATERIALS[slot].indexOf(matName) !== -1) {
            var btn = document.querySelector('.gear-slot-btn[data-slot="' + slot + '"]');
            if (btn) btn.click();
            break;
          }
        }
      }
    });

    canvas.addEventListener('mousemove', function (e) {
      if (!threeModel) return;
      var rect = canvas.getBoundingClientRect();
      mouse.x  = ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      mouse.y  = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, threeCamera);
      var meshes = [];
      threeModel.traverse(function (c) { if (c.isMesh) meshes.push(c); });
      var hits = raycaster.intersectObjects(meshes, false);
      // Only change cursor if hovering over a known slot mesh
      var overSlot = false;
      if (hits.length > 0) {
        var mn = hits[0].object.material ? hits[0].object.material.name : '';
        for (var s in SLOT_MATERIALS) {
          if (SLOT_MATERIALS[s].indexOf(mn) !== -1) { overSlot = true; break; }
        }
      }
      canvas.style.cursor = overSlot ? 'pointer' : 'grab';
    });
  }

  function highlightMeshes(slot) {
    if (!THREE || !threeModel) return;
    var activeMats = SLOT_MATERIALS[slot] || [];

    // Reset all meshes first
    threeModel.traverse(function (child) {
      if (child.isMesh && child.material && child.userData.origEmissive) {
        child.material.emissive          = child.userData.origEmissive.clone();
        child.material.emissiveIntensity = child.userData.origEmissiveIntensity;
      }
    });

    // Highlight the selected slot's meshes with a warm glow
    activeMats.forEach(function (matName) {
      var meshes = gearMeshMap[matName] || [];
      meshes.forEach(function (mesh) {
        if (mesh.material) {
          mesh.material.emissive          = new THREE.Color(0.18, 0.14, 0.06);
          mesh.material.emissiveIntensity = 1.0;
        }
      });
    });
  }

  function clearHighlights() {
    if (!THREE || !threeModel) return;
    threeModel.traverse(function (child) {
      if (child.isMesh && child.material && child.userData.origEmissive) {
        child.material.emissive          = child.userData.origEmissive.clone();
        child.material.emissiveIntensity = child.userData.origEmissiveIntensity;
      }
    });
  }

  function animCameraToSlot(slot) {
    var cam = SLOT_CAM[slot] || SLOT_CAM.default;
    triggerCameraAnim(cam);
  }

  function triggerCameraAnim(cam) {
    if (!THREE) return;
    cameraTargetPos  = new THREE.Vector3(cam.pos[0],  cam.pos[1],  cam.pos[2]);
    cameraTargetLook = new THREE.Vector3(cam.look[0], cam.look[1], cam.look[2]);
  }

  // --------------------------------------------------------
  // DEVIATION
  // --------------------------------------------------------
  function renderDeviation(build, left, center, right) {
    var dev = build.deviation || { name: 'None', image: null, traitsImage: null, description: '', recommendedTrait: '', traitDesc: '' };

    left.innerHTML =
      '<div class="dev-left">' +
        '<div class="ws-panel-title">Deviation</div>' +
        '<div class="dev-name-large">' + (dev.name || 'None') + '</div>' +
      '</div>';

    var mainImg = dev.image
      ? '<div class="dev-img-wrap"><img src="' + dev.image + '" alt="' + dev.name +
        '" class="dev-img" onerror="this.parentElement.style.display=\'none\'"></div>'
      : '';
    var traitsImg = dev.traitsImage
      ? '<div class="dev-traits-wrap"><div class="dev-traits-label">Traits</div>' +
        '<img src="' + dev.traitsImage + '" alt="Traits" class="dev-traits-img"' +
        ' onerror="this.parentElement.style.display=\'none\'"></div>'
      : '';

    center.innerHTML = '<div class="dev-center">' + mainImg + traitsImg + '</div>';

    right.innerHTML =
      '<div class="dev-info-panel">' +
        '<div class="ws-panel-title">Details</div>' +
        (dev.description ? '<div class="dev-desc">' + dev.description + '</div>' : '') +
        (dev.recommendedTrait ?
          '<div class="dev-field"><div class="dev-field-label">Recommended Trait</div>' +
          '<div class="dev-field-value">' + dev.recommendedTrait + '</div></div>' : '') +
        (dev.traitDesc ?
          '<div class="dev-field"><div class="dev-field-label">Effect</div>' +
          '<div class="dev-field-value">' + dev.traitDesc + '</div></div>' : '') +
      '</div>';
  }

  // --------------------------------------------------------
  // CRADLE
  // --------------------------------------------------------
  function renderCradle(build, left, center, right) {
    var nodesHtml = '';
    if (build.cradle && build.cradle.length) {
      nodesHtml = '<div class="cradle-node-list">' +
        build.cradle.map(function (n) {
          return '<div class="cradle-node-item">' +
            '<span class="cradle-node-name">' + n.name + '</span>' +
            (n.desc ? '<span class="cradle-node-desc">' + n.desc + '</span>' : '') +
          '</div>';
        }).join('') +
      '</div>';
    }

    left.innerHTML =
      '<div class="cradle-left">' +
        '<div class="ws-panel-title">Cradle Overrides</div>' +
        (build.cradleNodes ?
          '<div class="cradle-nodes-label">Active Nodes</div>' +
          '<div class="cradle-nodes-display">' + build.cradleNodes + '</div>' : '') +
        nodesHtml +
      '</div>';

    center.innerHTML = build.cradleImage
      ? '<div class="cradle-center"><img src="' + build.cradleImage +
        '" alt="Cradle Overrides" class="cradle-img"' +
        ' onerror="this.parentElement.innerHTML=\'<div class=no-data-center>No cradle image</div>\'"></div>'
      : '<div class="no-data-center">No cradle image available</div>';

    right.innerHTML = '';
  }

  // --------------------------------------------------------
  // FOOD
  // --------------------------------------------------------
  function renderFood(build, left, center, right) {
    var hasDrinks = build.drinks && build.drinks.length;
    var hasFoods  = build.foods && build.foods.length;

    if (!hasDrinks && !hasFoods) {
      center.innerHTML = '<div class="no-data-center">No food buffs specified for this build.</div>';
    } else {
      var drinkHtml = '';
      if (hasDrinks) {
        drinkHtml = '<div class="food-group"><div class="food-group-heading">Drinks</div>' +
          build.drinks.map(function (f) {
            return '<div class="food-item"><div class="food-item-name">' + f.name + '</div>' +
              (f.buff ? '<div class="food-item-buff">' + f.buff + '</div>' : '') + '</div>';
          }).join('') + '</div>';
      }
      var foodHtml = '';
      if (hasFoods) {
        foodHtml = '<div class="food-group"><div class="food-group-heading">Food</div>' +
          build.foods.map(function (f) {
            return '<div class="food-item"><div class="food-item-name">' + f.name + '</div>' +
              (f.buff ? '<div class="food-item-buff">' + f.buff + '</div>' : '') + '</div>';
          }).join('') + '</div>';
      }
      center.innerHTML = '<div class="food-workspace">' + drinkHtml + foodHtml + '</div>';
    }

    left.innerHTML  = '';
    right.innerHTML = '';
  }

  // --------------------------------------------------------
  // NOTES
  // --------------------------------------------------------
  function renderNotes(build, left, center, right) {
    var notes = build.notes || [];
    if (!notes.length || (notes.length === 1 && !notes[0])) {
      center.innerHTML = '<div class="no-data-center">No build notes specified.</div>';
      left.innerHTML  = '';
      right.innerHTML = '';
      return;
    }
    
    var notesHtml = notes.map(function (n, i) {
      if (!n) return '';
      return '<div class="note-item-ws">' +
        '<span class="note-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="note-text-ws">' + n + '</span>' +
      '</div>';
    }).join('');

    center.innerHTML =
      '<div class="notes-workspace">' +
        '<div class="notes-title">Build Notes</div>' +
        '<div class="notes-list-ws">' + notesHtml + '</div>' +
      '</div>';

    left.innerHTML  = '';
    right.innerHTML = '';
  }

})();
