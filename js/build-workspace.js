// ============================================================
// Once Human Build Archive — Interactive Loadout Workspace
// build-workspace.js — Layout controller + Three.js 3D viewer
// ============================================================

(function () {
  'use strict';

  // --------------------------------------------------------
  // STATE
  // --------------------------------------------------------
  var currentBuild    = null;
  var currentSection  = 'gear'; // Gear is default

  // Three.js handles
  var THREE           = null;
  var threeRenderer   = null;
  var threeScene      = null;
  var threeCamera     = null;
  var threeModel      = null;
  var targetRotation  = 0;
  var currentRotation = 0;
  var threeAnimMixer  = null;
  var threeClock      = null;
  var modelLoaded     = false;

  // Annotations setup
  var annotationsData = []; // populated from build.gear
  var bonesCache      = {};

  // Hardcoded UI layout for the 6 standard slots on desktop
  // These dictate where the HTML callouts float on screen.
  var CALLOUT_LAYOUT = {
    'Helmet': { side: 'left',  left: '28%', top: '22%', anchor: [0, 1.76, 0] },
    'Mask':   { side: 'right', left: '72%', top: '22%', anchor: [0, 1.55, 0.1] },
    'Chest':  { side: 'right', left: '72%', top: '45%', anchor: [0, 1.2, 0.1] },
    'Gloves': { side: 'left',  left: '28%', top: '45%', anchor: [-0.4, 0.9, 0] },
    'Pants':  { side: 'right', left: '72%', top: '68%', anchor: [0.1, 0.6, 0] },
    'Boots':  { side: 'left',  left: '28%', top: '68%', anchor: [-0.1, 0.1, 0] },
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

    if (typeof window.fetchCommunityBuilds === 'function') {
      await window.fetchCommunityBuilds();
    }

    var params  = new URLSearchParams(window.location.search);
    var buildId = params.get('id');
    if (!buildId) { window.location.href = 'index.html'; return; }

    var build = BUILDS.find(function (b) { return b.id === buildId; });
    if (!build) {
      document.getElementById('ws-center-content').innerHTML =
        '<div class="no-data-center"><div><h2>Build not found</h2>' +
        '<p style="margin:1rem 0;color:var(--text-muted)">The requested build does not exist.</p>' +
        '<a href="builds.html" class="btn btn-primary">Back to Archive</a></div></div>';
      return;
    }

    currentBuild = build;
    document.title = build.weaponName + ' — ' + build.buildName + ' | Once Human Archive';

    initWorkspace(build);

    // Admin & Related
    if (typeof window.renderAdminActions === 'function') {
      window.renderAdminActions(build);
    }
    document.addEventListener('authReady', function () {
      if (typeof window.renderAdminActions === 'function') window.renderAdminActions(build);
    });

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
    initBottomNav(build);
    showSection('overview', build); // Overview is default
  }

  // --------------------------------------------------------
  // IDENTITY BAR
  // --------------------------------------------------------
  function renderIdentityBar(build) {
    var bar = document.getElementById('build-id-bar');
    if (!bar) return;

    var badgesHtml = (typeof renderElementBadge === 'function') ? renderElementBadge(build.element) : '';
    var tagsHtml = (build.tags || []).slice(0, 3)
      .map(function (t) { return '<span class="build-tag">' + t + '</span>'; }).join('');

    bar.innerHTML =
      '<div class="build-id-inner">' +
        '<div class="build-id-left">' +
          '<div class="build-id-breadcrumb">' +
            '<a href="builds.html">Archive</a><span>›</span>' +
            '<span>' + build.category + '</span><span>›</span>' +
            '<span class="build-id-current">' + build.weaponName + '</span>' +
          '</div>' +
          '<div class="build-id-title-row">' +
            '<h1 class="build-id-name">' + build.weaponName + '</h1>' +
            '<span class="build-id-subname">' + build.buildName + '</span>' +
            '<div class="build-id-badges">' + badgesHtml + tagsHtml + '</div>' +
          '</div>' +
          (build.author ? '<div class="build-id-author">by ' + build.author + '</div>' : '') +
        '</div>' +
        '<div><a href="builds.html" class="id-bar-btn">← Archive</a></div>' +
      '</div>';
  }

  // --------------------------------------------------------
  // BOTTOM NAVIGATION
  // --------------------------------------------------------
  function initBottomNav(build) {
    var wsTabs = document.querySelectorAll('.ws-bottom-tab');
    wsTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var section = this.getAttribute('data-section');
        showSection(section, currentBuild);

        wsTabs.forEach(function (t) { t.classList.remove('active'); });
        this.classList.add('active');
      });
    });

    // Sub-navigation for Gear section
    var gearSubTabs = document.querySelectorAll('.gear-sub-tab');
    gearSubTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var view = this.getAttribute('id').replace('btn-gear-', '');
        
        gearSubTabs.forEach(function (t) { t.classList.remove('active'); });
        this.classList.add('active');

        var loadoutView = document.getElementById('gear-loadout-view');
        var setView = document.getElementById('gear-set-view');
        
        if (view === 'loadout') {
          loadoutView.style.display = 'block';
          setView.style.display = 'none';
        } else if (view === 'set') {
          loadoutView.style.display = 'none';
          setView.style.display = 'flex';
        }
      });
    });
  }

  // --------------------------------------------------------
  // SECTION SWITCHING
  // --------------------------------------------------------
  function showSection(section, build) {
    currentSection = section;

    var wsLayout        = document.getElementById('ws-layout');
    var wsCenterContent = document.getElementById('ws-center-content');
    var gear3dWrapper   = document.getElementById('gear-3d-wrapper');

    // Handle layout class
    if (wsLayout) {
      setTimeout(function() {
        window.dispatchEvent(new Event('resize'));
      }, 310);
    }

    // Reset
    if (gear3dWrapper) gear3dWrapper.style.display = 'none';
    if (wsCenterContent) { wsCenterContent.style.display = 'block'; wsCenterContent.innerHTML = ''; }

    switch (section) {
      case 'overview':  renderOverview(build, wsCenterContent);   break;
      case 'weapons':   renderWeapons(build, wsCenterContent);    break;
      case 'gear':      renderGear(build, wsCenterContent, gear3dWrapper); break;
      case 'deviation': renderDeviation(build, wsCenterContent);  break;
      case 'cradle':    renderCradle(build, wsCenterContent);     break;
      case 'food':      renderFood(build, wsCenterContent);       break;
      case 'notes':     renderNotes(build, wsCenterContent);      break;
    }
  }

  // --------------------------------------------------------
  // OVERVIEW (Dashboard)
  // --------------------------------------------------------
  function renderOverview(build, center) {
    var weaponImgHtml = build.primaryWeapon.image ?
      '<img src="' + build.primaryWeapon.image + '" alt="' + build.primaryWeapon.name + '"' +
      ' style="width: 100%; max-height: 250px; object-fit: contain; filter: drop-shadow(0 10px 30px rgba(0,0,0,0.5)); margin-top: 1rem;">' : '';

    var badgeHtml = (typeof renderElementBadge === 'function') ? renderElementBadge(build.element) : build.element;
    
    var gearSetName = 'Custom Set';
    if (build.gearsUsed && build.gearsUsed.length) {
      gearSetName = build.gearsUsed.map(function (g) { return g.text; }).join(' + ');
    }

    center.innerHTML =
      '<div class="ov-dashboard" style="max-width:1200px; margin:0 auto; padding: 2rem;">' +
        '<div class="ov-build-desc" style="text-align:center; font-size:1.1rem; color:var(--text-secondary); margin-bottom: 3rem;">' + 
          (build.shortDesc || build.buildName) + 
        '</div>' +

        '<div style="display:flex; gap:2rem; flex-wrap:wrap; justify-content:center;">' +
          
          '<!-- Primary Weapon Card -->' +
          '<div style="flex:1; min-width:300px; max-width:500px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:2rem; text-align:center;">' +
            '<h3 style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase; letter-spacing:1px; margin-bottom:1rem; font-weight:700;">Primary Weapon</h3>' +
            '<div style="font-size:1.5rem; font-weight:800; color:var(--text-primary);">' + build.primaryWeapon.name + '</div>' +
            weaponImgHtml +
          '</div>' +

          '<!-- Details Card -->' +
          '<div style="flex:1; min-width:300px; max-width:500px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:2.5rem 2rem; display:flex; flex-direction:column; justify-content:center; gap:1.5rem;">' +
            
            '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:1rem;">' +
              '<span style="color:var(--text-muted); font-size:0.9rem;">Weapon Type</span>' +
              '<span style="color:var(--text-primary); font-weight:600;">' + build.category + '</span>' +
            '</div>' +

            '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:1rem;">' +
              '<span style="color:var(--text-muted); font-size:0.9rem;">Element</span>' +
              '<span style="color:var(--text-primary); font-weight:600;">' + badgeHtml + '</span>' +
            '</div>' +

            '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:1rem;">' +
              '<span style="color:var(--text-muted); font-size:0.9rem;">Secondary Weapon</span>' +
              '<span style="color:var(--text-primary); font-weight:600;">' + build.secondaryWeapon.name + '</span>' +
            '</div>' +

            '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:1rem;">' +
              '<span style="color:var(--text-muted); font-size:0.9rem;">Gear Set</span>' +
              '<span style="color:var(--text-primary); font-weight:600; text-align:right;">' + gearSetName + '</span>' +
            '</div>' +

            '<div style="display:flex; justify-content:space-between; align-items:center;">' +
              '<span style="color:var(--text-muted); font-size:0.9rem;">Deviation</span>' +
              '<span style="color:var(--text-primary); font-weight:600;">' + build.deviation.name + '</span>' +
            '</div>' +

          '</div>' +
        '</div>' +
      '</div>';
  }

  // --------------------------------------------------------
  // WEAPONS
  // --------------------------------------------------------
  function renderWeapons(build, center) {
    center.innerHTML = '<div class="weapons-layout">' +
      createWeaponCard(build.primaryWeapon, 'Primary') +
      createWeaponCard(build.secondaryWeapon, 'Secondary') +
    '</div>';
  }

function createWeaponCard(w, label) {
    var modHtml = w.modImage ?
      '<div class="wcg-mod" style="margin-top: 12px;"><img src="' + w.modImage + '" alt="' + w.mod + '" class="wcg-mod-img"></div>' :
      '<div class="wcg-value" style="margin-top: 8px;">' + (w.mod || '—') + '</div>';

    return '<div class="weapon-card-ws" style="display: block;">' +
      '<div class="weapon-card-label">' + label + '</div>' +
      '<div class="weapon-card-name">' + w.name + '</div>' +
      
      '<div style="display: flex; gap: 40px; flex-wrap: wrap; align-items: center; margin-top: 1rem;">' +
        '<div class="weapon-card-img-wrap">' +
          (w.image ? '<img src="' + w.image + '" class="weapon-card-img">' : '') +
        '</div>' +
        
        '<div style="display: flex; flex-direction: column; gap: 24px; min-width: 200px;">' +
          '<div class="wcg-item"><div class="wcg-label">Calibration</div><div class="wcg-value">' + w.calibration + '</div></div>' +
          '<div class="wcg-item"><div class="wcg-label">Attribute</div><div class="wcg-value">' + w.attribute + '</div></div>' +
        '</div>' +
        
        '<div style="flex: 1; min-width: 250px; border-left: 1px solid rgba(255,255,255,0.05); padding-left: 40px;">' +
          '<div class="wcg-label" style="margin-bottom: 8px;">Equipped Mod</div>' +
          modHtml +
        '</div>' +
      '</div>' +
    '</div>';
  }

  // --------------------------------------------------------
  // GEAR — 3D INTERACTIVE ANNOTATIONS
  // --------------------------------------------------------
  function renderGear(build, centerContent, gear3dWrapper) {
    gear3dWrapper.style.display = 'block';
    centerContent.style.display = 'none';

    // Prepare annotation data from build.gear
    annotationsData = [];
    if (build.gear) {
      build.gear.forEach(function (g) {
        var layout = CALLOUT_LAYOUT[g.slot];
        if (layout) {
          annotationsData.push({
            id: 'callout-' + g.slot,
            slot: g.slot,
            modName: g.mod,
            modImg: g.modImage,
            fur: g.skin,
            layout: layout
          });
        }
      });
    }

    renderAnnotationsDOM();

    if (!threeRenderer) {
      initThreeViewer(build);
    }
  }

  function renderAnnotationsDOM() {
    var container = document.getElementById('gear-annotations');
    var svg       = document.getElementById('gear-svg-overlay');
    if (!container || !svg) return;

    var html = '';
    var svgHtml = '';

    var gearSetImg = document.getElementById('gear-set-view-img');
    var btnGearSet = document.getElementById('btn-gear-set');
    var gearSetBonuses = document.getElementById('gear-set-bonuses');
    
    if (gearSetImg && btnGearSet) {
      if (currentBuild && currentBuild.gearPanelImage) {
        gearSetImg.src = currentBuild.gearPanelImage;
        btnGearSet.style.display = 'inline-block';
        
        // Render gears used (set bonuses / key gear)
        var gearsUsedData = currentBuild.gearsUsed;
        if (!gearsUsedData || gearsUsedData.length === 0) {
          if (currentBuild.gear && currentBuild.gear.length > 0) {
            gearsUsedData = [];
            var setCounts = {};
            var keyGears = [];
            var knownSets = ["Savior", "Treacherous", "Renegade", "Falcon", "Lonewolf", "Heavy Duty", "Bastille", "Rustic", "Scout", "Agent", "Shelter", "Stormweaver", "Fireproof", "Shaman"];
            
            currentBuild.gear.forEach(function(g) {
              if (!g.name) return;
              var isSet = false;
              for(var i = 0; i < knownSets.length; i++) {
                if (g.name.indexOf(knownSets[i]) !== -1) {
                  setCounts[knownSets[i]] = (setCounts[knownSets[i]] || 0) + 1;
                  isSet = true;
                  break;
                }
              }
              if (!isSet) {
                 keyGears.push(g.name);
              }
            });
            for (var key in setCounts) {
              gearsUsedData.push({ text: setCounts[key] + "x " + key, keyGear: false });
            }
            keyGears.forEach(function(kg) {
              gearsUsedData.push({ text: kg, keyGear: true });
            });
          }
        }

        if (gearSetBonuses && gearsUsedData && gearsUsedData.length > 0) {
          var bonusHtml = '';
          gearsUsedData.forEach(function(g) {
            var dot = g.keyGear ? '<span style="color:var(--accent-amber);">✦</span>' : '<span style="color:var(--accent-blue);">▪</span>';
            var cl = g.keyGear ? 'gear-set-bonus-item key-gear' : 'gear-set-bonus-item';
            bonusHtml += '<div class="' + cl + '">' + dot + ' ' + g.text + '</div>';
          });
          gearSetBonuses.innerHTML = bonusHtml;
          gearSetBonuses.style.display = 'flex';
        } else if (gearSetBonuses) {
          gearSetBonuses.style.display = 'none';
        }
        
      } else {
        gearSetImg.src = '';
        btnGearSet.style.display = 'none';
        if (gearSetBonuses) gearSetBonuses.style.display = 'none';
      }
    }

    annotationsData.forEach(function (ann) {
      // Build HTML Callout
      var alignClass = ann.layout.side === 'left' ? 'align-left' : 'align-right';
      var posStyle   = ann.layout.left ? ('left:' + ann.layout.left + ';') : ('right:' + ann.layout.right + ';');
      posStyle      += 'top:' + ann.layout.top + ';';

      var modImg = ann.modImg
        ? '<div class="gear-callout-modimg-wrap">' +
            '<img src="' + ann.modImg + '" class="gear-callout-modimg">' +
          '</div>'
        : '<div class="gear-callout-modimg-wrap" style="width:160px; height:48px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:0.8rem; color:var(--text-muted);">' + (ann.modName || 'None') + '</div>';

      var furHtml = ann.fur
        ? '<div class="gear-callout-fur">' +
            '<span class="fur-label">MAT</span>' +
            '<span class="fur-value">' + ann.fur + '</span>' +
          '</div>'
        : '';

      html +=
        '<div id="' + ann.id + '" class="gear-callout ' + alignClass + '" style="' + posStyle + '">' +
          '<div class="gear-callout-title">' + ann.slot + '</div>' +
          modImg +
          furHtml +
        '</div>';

      // Build SVG line
      svgHtml +=
        '<path id="wire-' + ann.id + '" class="gear-wire" d="M0,0 L0,0"></path>' +
        '<circle id="dot-' + ann.id + '" class="gear-wire-end" cx="0" cy="0" r="2.5"></circle>';
    });

    container.innerHTML = html;
    svg.innerHTML = svgHtml;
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

    // resetBtn onclick moved below where targetRotation is accessible

    try {
      THREE = (await import('three'));
      var GLTFLoaderMod = await import('three/addons/loaders/GLTFLoader.js');
      var GLTFLoader = GLTFLoaderMod.GLTFLoader;

      var w = wrapper.clientWidth;
      var h = wrapper.clientHeight;

      threeRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      threeRenderer.setSize(w, h);
      threeRenderer.outputColorSpace = THREE.SRGBColorSpace;
      threeRenderer.toneMapping      = THREE.ACESFilmicToneMapping;
      threeRenderer.toneMappingExposure = 1.15;

      threeScene = new THREE.Scene();

      threeCamera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      threeCamera.position.set(0, 0.85, 3.0); // Panned down to shift character up, fully exposing boots

      var ambient = new THREE.AmbientLight(0xffffff, 0.6);
      threeScene.add(ambient);

      var key = new THREE.DirectionalLight(0xfff4e0, 1.5);
      key.position.set(2, 4, 3);
      threeScene.add(key);

      var fill = new THREE.DirectionalLight(0xd0e0ff, 0.8);
      fill.position.set(-3, 1, -2);
      threeScene.add(fill);

      var rim = new THREE.DirectionalLight(0xffffff, 1.0);
      rim.position.set(0, 3, -5);
      threeScene.add(rim);

      threeCamera.lookAt(0, 0.85, 0);

      // Manual Turntable Controls (Rotate model instead of camera)
      var isDragging = false;
      var previousMousePositionX = 0;

      canvas.addEventListener('pointerdown', function(e) {
        isDragging = true;
        previousMousePositionX = e.clientX;
        canvas.style.cursor = 'grabbing';
      });

      window.addEventListener('pointermove', function(e) {
        if (isDragging) {
          var deltaMove = e.clientX - previousMousePositionX;
          targetRotation += deltaMove * 0.01;
          previousMousePositionX = e.clientX;
        }
      });

      window.addEventListener('pointerup', function(e) {
        isDragging = false;
        canvas.style.cursor = 'grab';
      });
      canvas.style.cursor = 'grab';
      
      var resetBtn = document.getElementById('gear-reset-cam');
      if (resetBtn) {
        resetBtn.onclick = function () {
          targetRotation = 0;
        };
      }

      threeClock = new THREE.Clock();

      var loader = new GLTFLoader();
      loader.load(
        'images/soldier_full_tactical_gear.glb',
        function (gltf) {
          if (loadEl) loadEl.style.display = 'none';
          modelLoaded = true;
          threeModel  = gltf.scene;

          // Cache bones for annotations
          threeModel.traverse(function (child) {
            if (child.isBone) {
              bonesCache[child.name] = child;
            }
          });

          threeScene.add(threeModel);

          if (gltf.animations && gltf.animations.length > 0) {
            threeAnimMixer = new THREE.AnimationMixer(threeModel);
            var action = threeAnimMixer.clipAction(gltf.animations[0]);
            action.setEffectiveTimeScale(1.0);
            action.play();
          }
        },
        function (progress) {
          if (loadText && progress.total > 0) {
            var pct = Math.round(progress.loaded / progress.total * 100);
            loadText.textContent = 'Loading model… ' + pct + '%';
          }
        },
        function (err) {
          console.warn('GLB load error:', err);
          if (loadEl) loadEl.style.display = 'none';
        }
      );

      function animate() {
        requestAnimationFrame(animate);
        var dt = threeClock.getDelta();
        if (threeAnimMixer) threeAnimMixer.update(dt);
        if (threeModel) {
          currentRotation += (targetRotation - currentRotation) * 0.1;
          threeModel.rotation.y = currentRotation;
        }
        threeRenderer.render(threeScene, threeCamera);
        updateAnnotations(); // update SVG wires
      }
      animate();

      window.addEventListener('resize', onThreeResize);

    } catch (err) {
      console.error('Three.js init failed:', err);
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

  var tempVec = null; // will hold THREE.Vector3

  function updateAnnotations() {
    if (!modelLoaded || !threeCamera || annotationsData.length === 0) return;
    if (!tempVec) tempVec = new THREE.Vector3();

    var wrapper = document.getElementById('gear-3d-wrapper');
    if (!wrapper) return;
    var rect = wrapper.getBoundingClientRect();
    var halfW = rect.width / 2;
    var halfH = rect.height / 2;

    annotationsData.forEach(function (ann) {
      var anchorPos = ann.layout.anchor;
      if (!anchorPos) return;

      // 1. Calculate world position based on model
      tempVec.set(anchorPos[0], anchorPos[1], anchorPos[2]);
      if (threeModel) {
        tempVec.applyMatrix4(threeModel.matrixWorld);
      }

      // 2. Project to 2D screen space
      tempVec.project(threeCamera);
      
      // Check if behind camera
      if (tempVec.z > 1) return;

      var screenX = (tempVec.x * halfW) + halfW;
      var screenY = -(tempVec.y * halfH) + halfH;

      // 3. Find the callout HTML element
      var calloutEl = document.getElementById(ann.id);
      if (!calloutEl) return;
      
      // Calculate attachment point on the callout DOM element
      var calloutRect = calloutEl.getBoundingClientRect();
      var wrapperRect = wrapper.getBoundingClientRect();
      
      // Callout coordinates relative to the wrapper SVG
      var elLeft = calloutRect.left - wrapperRect.left;
      var elTop  = calloutRect.top - wrapperRect.top;
      
      var attachX, attachY;
      
      if (ann.layout.side === 'left') {
        // Wire attaches to the right edge of the left callout
        attachX = elLeft + calloutRect.width + 10;
        attachY = elTop + (calloutRect.height / 2);
      } else {
        // Wire attaches to the left edge of the right callout
        attachX = elLeft - 10;
        attachY = elTop + (calloutRect.height / 2);
      }

      // 4. Update SVG path and dot
      var path = document.getElementById('wire-' + ann.id);
      var dot  = document.getElementById('dot-' + ann.id);

      if (path && dot) {
        // Draw a path from callout attach point to bone
        // Optional: draw an angled path (straight out horizontally, then diagonal to bone)
        var dx = (ann.layout.side === 'left') ? 20 : -20;
        var p1x = attachX;
        var p1y = attachY;
        var p2x = attachX + dx;
        var p2y = attachY;
        var p3x = screenX;
        var p3y = screenY;
        
        path.setAttribute('d', 'M' + p1x + ',' + p1y + ' L' + p2x + ',' + p2y + ' L' + p3x + ',' + p3y);
        
        dot.setAttribute('cx', p3x);
        dot.setAttribute('cy', p3y);
      }
    });
  }

  // --------------------------------------------------------
  // OTHER TABS
  // --------------------------------------------------------
  function renderDeviation(build, center) {
    var dev = build.deviation;
    var imgHtml = dev.image ? '<img src="' + dev.image + '" class="dev-ws-img">' : '';
    center.innerHTML =
      '<div class="dev-ws-layout">' +
        '<div class="dev-ws-img-col">' + imgHtml + '</div>' +
        '<div class="dev-ws-info-col">' +
          '<div class="dev-ws-name">' + dev.name + '</div>' +
          '<div class="dev-ws-desc">' + (dev.description || '') + '</div>' +
          '<div class="dev-ws-field"><div class="dev-ws-flabel">Recommended Trait</div>' +
          '<div class="dev-ws-fvalue">' + (dev.recommendedTrait || '—') + '</div></div>' +
          '<div class="dev-ws-field"><div class="dev-ws-flabel">Effect</div>' +
          '<div class="dev-ws-fvalue">' + (dev.traitDesc || '—') + '</div></div>' +
        '</div>' +
      '</div>';
  }

  function renderCradle(build, center) {
    var nodesHtml = (build.cradle || []).map(function(n) {
      return '<div class="sidebar-lo-item"><span class="sidebar-lo-icon">⬡</span>' +
        '<div class="sidebar-lo-content"><div class="sidebar-lo-value">' + n.name + '</div>' +
        (n.desc ? '<div class="sidebar-lo-label">' + n.desc + '</div>' : '') + '</div></div>';
    }).join('');

    var imgHtml = build.cradleImage ? '<img src="' + build.cradleImage + '" class="cradle-ws-img">' : '';

    center.innerHTML =
      '<div class="cradle-ws-layout">' +
        '<div><div class="cradle-ws-nodes-label">Active Nodes</div>' +
        '<div class="cradle-ws-nodes-display">' + build.cradleNodes + '</div></div>' +
        '<div>' + nodesHtml + '</div>' +
        imgHtml +
      '</div>';
  }

  function renderFood(build, center) {
    var hasDrinks = build.drinks && build.drinks.length;
    var hasFoods  = build.foods && build.foods.length;
    if (!hasDrinks && !hasFoods) {
      center.innerHTML = '<div class="no-data-center">No food buffs specified for this build.</div>';
      return;
    }
    var html = '<div class="food-workspace">';
    if (hasDrinks) {
      html += '<div><div class="food-group-heading">Drinks</div>' + build.drinks.map(function (f) {
        return '<div class="food-item"><div class="food-item-name">' + f.name + '</div>' +
          (f.buff ? '<div class="food-item-buff">' + f.buff + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (hasFoods) {
      html += '<div><div class="food-group-heading">Food</div>' + build.foods.map(function (f) {
        return '<div class="food-item"><div class="food-item-name">' + f.name + '</div>' +
          (f.buff ? '<div class="food-item-buff">' + f.buff + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    }
    html += '</div>';
    center.innerHTML = html;
  }

  function renderNotes(build, center) {
    var html = build.notes.map(function (n, i) {
      return '<div class="note-item-ws"><span class="note-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="note-text-ws">' + n + '</span></div>';
    }).join('');
    center.innerHTML = '<div class="notes-workspace"><div class="notes-title">Build Notes</div>' + html + '</div>';
  }

})();
