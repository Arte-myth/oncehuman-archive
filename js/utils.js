// ============================================================
// Once Human Build Archive — Shared Utilities
// ============================================================

// --- SUPABASE CONFIGURATION ---
const SUPABASE_URL = 'https://xqvazkqwvrmsvqxbyhgx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxdmF6a3F3dnJtc3ZxeGJ5aGd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDg3NDcsImV4cCI6MjEwMDQ4NDc0N30.I4YVGvk9keJYma2dIIEhFj83TGz_5vxaRYVdCGbpWjU';
const BUCKET_NAME = 'build-images';
const TABLE_NAME = 'community_builds';

window.supabaseClient = null;
window.communityBuildsFetched = false;
window.currentUser = null;
window.isAdminUser = false;

window.isAdmin = function() {
  return window.isAdminUser;
};

// Initialize Supabase immediately
if (typeof window.supabase !== 'undefined') {
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  
  const checkAdminStatus = async (user) => {
    if (!user) {
      window.isAdminUser = false;
      return;
    }
    // Check if this user's ID exists in the admins table
    const { data } = await window.supabaseClient.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
    window.isAdminUser = !!data;
  };

  // Get initial session
  window.supabaseClient.auth.getSession().then(async ({ data: { session } }) => {
    window.currentUser = session ? session.user : null;
    await checkAdminStatus(window.currentUser);
    updateNavbarAuthUI();
    document.dispatchEvent(new CustomEvent('authReady'));
  });

  // Listen for auth changes
  window.supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    window.currentUser = session ? session.user : null;
    await checkAdminStatus(window.currentUser);
    updateNavbarAuthUI();
    document.dispatchEvent(new CustomEvent('authReady'));
  });
}

window.login = async function() {
  if (!window.supabaseClient) return;
  const { error } = await window.supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) console.error("Login error:", error.message);
};

window.logout = async function() {
  if (!window.supabaseClient) return;
  await window.supabaseClient.auth.signOut();
  window.location.reload();
};

window.fetchCommunityBuilds = async function() {
  if (window.communityBuildsFetched) return;
  if (!window.supabaseClient) return;

  try {
    const { data, error } = await window.supabaseClient.from(TABLE_NAME).select('id, user_id, build_json');
    if (error) throw error;

    if (data && data.length > 0) {
      const fetchedBuilds = data.map(row => {
        let b = row.build_json;
        b.user_id = row.user_id; // Attach DB user_id to the JSON object in memory
        return b;
      });
      BUILDS.unshift(...fetchedBuilds);
    }
  } catch (err) {
    console.error("Error fetching community builds:", err);
  } finally {
    window.communityBuildsFetched = true;
  }
};

/**
 * Render star rating HTML
 */
function renderStars(count, max = 5, color = '#ffd54f') {
  let html = '<div class="star-rating">';
  for (let i = 1; i <= max; i++) {
    html += `<span class="star ${i <= count ? 'filled' : ''}" style="${i <= count ? `color: ${color}` : ''}">★</span>`;
  }
  html += '</div>';
  return html;
}

/**
 * Get element config from ELEMENTS map
 */
function getElement(name) {
  return ELEMENTS[name] || { color: '#8a9bb5', glow: 'rgba(138,155,181,0.3)', gradient: 'linear-gradient(135deg, #1a1a2e, #8a9bb5)' };
}

/**
 * Render an element badge
 */
function renderElementBadge(element) {
  const el = getElement(element);
  return `<span class="element-badge" style="background: ${el.glow}; border: 1px solid ${el.color}40; color: ${el.color};">
    <span class="element-dot" style="background: ${el.color}; width: 6px; height: 6px; border-radius: 50%; display: inline-block;"></span> ${element}
  </span>`;
}

/**
 * Render a difficulty display (dots)
 */
function renderDifficulty(count, max = 5) {
  let html = '<div class="difficulty-display">';
  for (let i = 1; i <= max; i++) {
    html += `<span class="diff-dot ${i <= count ? 'filled' : ''}"></span>`;
  }
  html += '</div>';
  return html;
}

/**
 * Build weapon category icon (returns empty string)
 */
function getCategoryIcon(cat) {
  return '';
}

/**
 * Scroll reveal: observe all .reveal elements
 */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 60);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  items.forEach(el => observer.observe(el));
}

/**
 * Navbar scroll effect
 */
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Hamburger
  const ham = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (ham && navLinks) {
    ham.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }
}

/**
 * Show toast notification
 */
function showToast(msg, duration = 3000) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/**
 * Intercept clicks on submit links if not logged in
 */
function initAuthInterceptor() {
  document.body.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="submit.html"]');
    if (link) {
      if (!window.currentUser) {
        e.preventDefault();
        showLoginModal();
      }
    }
  });
}

function showLoginModal() {
  let modal = document.getElementById('login-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'login-modal';
    modal.innerHTML = `
      <div style="position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:9999; backdrop-filter:blur(4px);">
        <div style="background:var(--bg-card); padding:2.5rem; border-radius:12px; border:1px solid rgba(255,255,255,0.1); max-width:400px; width:90%; text-align:center; position:relative; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
          <button id="close-login-modal" style="position:absolute; top:12px; right:12px; background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:1.2rem;">✕</button>
          <h2 style="margin-bottom:1rem; font-size:1.5rem; color:var(--text-primary);">Sign up to submit</h2>
          <p style="color:var(--text-secondary); margin-bottom:2rem; font-size:0.95rem; line-height:1.5;">You need an account to create and publish your own builds to the community archive.</p>
          <button onclick="window.login()" class="btn btn-primary" style="width:100%; justify-content:center; padding:0.8rem;">
            Sign up / Login with Google
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('close-login-modal').addEventListener('click', () => {
      modal.remove();
    });
  }
}

/**
 * Render navbar HTML
 */
function renderNavbar() {
  return `
<nav class="navbar" id="navbar">
  <div class="nav-logo">
    <div class="logo-icon"><span style="font-weight:900; font-size:0.8rem; letter-spacing:1px; color:#fff;">OH</span></div>
    <div class="logo-text"><span>Once Human</span> Archive</div>
  </div>
  <ul class="nav-links" id="nav-links">
    <li><a href="index.html">Home</a></li>
    <li><a href="index.html#builds">Builds</a></li>
    <li><a href="submit.html" class="nav-cta">+ Submit Build</a></li>
    <li id="nav-auth-slot" style="margin-left: 10px;">
      <!-- Auth UI injected here by updateNavbarAuthUI() -->
    </li>
  </ul>
  <!-- Hamburger hidden on mobile now in CSS, but keeping HTML for structural backward compatibility -->
  <div class="hamburger" id="hamburger" style="display:none;">
    <span></span><span></span><span></span>
  </div>
</nav>

<!-- Mobile Bottom Nav -->
<nav class="mobile-bottom-nav">
  <a href="index.html" class="mobile-nav-item">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </a>
  <a href="index.html#builds" class="mobile-nav-item">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
    <span>Builds</span>
  </a>
  <a href="submit.html" class="mobile-nav-item mobile-nav-submit">
    <div class="submit-btn-inner">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
    </div>
  </a>
  <div class="mobile-nav-item" id="mobile-nav-auth-slot" style="cursor:pointer;">
    <!-- Auth UI injected here -->
  </div>
</nav>
`;
}

function updateNavbarAuthUI() {
  const slot = document.getElementById('nav-auth-slot');
  const mobileSlot = document.getElementById('mobile-nav-auth-slot');

  if (window.currentUser) {
    const avatarUrl = window.currentUser.user_metadata?.avatar_url || '';
    
    if (slot) {
      slot.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
          ${avatarUrl ? `<img src="${avatarUrl}" alt="Avatar" style="width:28px; height:28px; border-radius:50%;">` : ''}
          <button onclick="window.logout()" style="background:transparent; border:none; color:var(--text-secondary); cursor:pointer; font-family:var(--font-heading); font-size:0.9rem;" title="Logout">Logout</button>
        </div>
      `;
    }
    if (mobileSlot) {
      mobileSlot.innerHTML = `
        <div onclick="window.logout()" style="display:flex; flex-direction:column; align-items:center; width:100%; height:100%; justify-content:center;">
          ${avatarUrl ? `<img src="${avatarUrl}" alt="Avatar" style="width:24px; height:24px; border-radius:50%; margin-bottom: 4px;">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 4px;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`}
          <span>Logout</span>
        </div>
      `;
    }
  } else {
    if (slot) {
      slot.innerHTML = `
        <button onclick="window.login()" style="background:transparent; border:1px solid rgba(255,255,255,0.2); border-radius:4px; padding:4px 10px; color:var(--text-primary); cursor:pointer; font-family:var(--font-heading); font-size:0.9rem;">
          Login
        </button>
      `;
    }
    if (mobileSlot) {
      mobileSlot.innerHTML = `
        <div onclick="window.login()" style="display:flex; flex-direction:column; align-items:center; width:100%; height:100%; justify-content:center;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 4px;"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>
          <span>Login</span>
        </div>
      `;
    }
  }
}

/**
 * Render footer HTML
 */
function renderFooter() {
  return `
<footer class="footer">
  <div class="container">
    <div class="footer-inner">
      <div class="footer-brand">
        <div class="nav-logo" style="margin-bottom:0.75rem;">
          <div class="logo-icon"><span style="font-weight:900; font-size:0.8rem; letter-spacing:1px; color:#fff;">OH</span></div>
          <div class="logo-text"><span>Once Human</span> Archive</div>
        </div>
        <p class="footer-tagline">Community-driven weapon build repository for Once Human survivors. Organized, optimized, and always updated.</p>
      </div>
      <div>
        <div class="footer-heading">Builds</div>
        <ul class="footer-links">
          <li><a href="index.html">All Builds</a></li>
          <li><a href="index.html?element=Frost">Frost Builds</a></li>
          <li><a href="index.html?element=Shrapnel">Shrapnel Builds</a></li>
          <li><a href="index.html?element=Burn">Burn Builds</a></li>
          <li><a href="index.html?element=Power+Surge">Power Surge</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-heading">Weapons</div>
        <ul class="footer-links">
          <li><a href="index.html?category=Sniper+Rifles">Sniper Rifles</a></li>
          <li><a href="index.html?category=Assault+Rifles">Assault Rifles</a></li>
          <li><a href="index.html?category=SMGs">SMGs</a></li>
          <li><a href="index.html?category=Shotguns">Shotguns</a></li>
          <li><a href="index.html?category=Bows">Bows</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-heading">Info</div>
        <ul class="footer-links">
          <li><a href="#">About</a></li>
          <li><a href="#">Submit Build</a></li>
          <li><a href="#">Changelog</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="footer-copy">© 2024 <span>Once Human Archive</span>. Fan-made community site.</div>
      <div class="footer-disclaimer">Not affiliated with Starry Studio or NetEase Games. Once Human is a trademark of NetEase, Inc.</div>
    </div>
  </div>
</footer>`;
}

// Init shared on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initReveal();
  initAuthInterceptor();
});

// ============================================================
// CUSTOM GAMING MODALS
// ============================================================
window.gamingAlert = function(title, message) {
  return new Promise((resolve) => {
    createModal(title, message, false, resolve);
  });
};

window.gamingConfirm = function(title, message) {
  return new Promise((resolve) => {
    createModal(title, message, true, resolve);
  });
};

function createModal(title, message, isConfirm, resolve) {
  const overlay = document.createElement('div');
  overlay.className = 'gaming-modal-overlay';
  
  const modal = document.createElement('div');
  modal.className = 'gaming-modal';
  
  const h3 = document.createElement('h3');
  h3.textContent = title;
  
  const p = document.createElement('p');
  p.textContent = message;
  
  const actions = document.createElement('div');
  actions.className = 'gaming-modal-actions';
  
  const btnOk = document.createElement('button');
  btnOk.className = 'btn btn-primary';
  btnOk.textContent = isConfirm ? 'CONFIRM' : 'OK';
  btnOk.onclick = () => {
    document.body.removeChild(overlay);
    resolve(true);
  };
  actions.appendChild(btnOk);
  
  if (isConfirm) {
    const btnCancel = document.createElement('button');
    btnCancel.className = 'btn btn-ghost';
    btnCancel.textContent = 'CANCEL';
    btnCancel.onclick = () => {
      document.body.removeChild(overlay);
      resolve(false);
    };
    actions.appendChild(btnCancel);
  }
  
  modal.appendChild(h3);
  modal.appendChild(p);
  modal.appendChild(actions);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
}
