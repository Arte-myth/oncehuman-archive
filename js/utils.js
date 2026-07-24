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

window.fetchCommunityBuilds = async function() {
  if (window.communityBuildsFetched) return;
  
  if (typeof window.supabase !== 'undefined' && !window.supabaseClient) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  if (!window.supabaseClient) return;

  try {
    const { data, error } = await window.supabaseClient.from(TABLE_NAME).select('build_json');
    if (error) throw error;

    if (data && data.length > 0) {
      // Prepend or append community builds to the global BUILDS array
      // Prepending puts newer community builds first
      const fetchedBuilds = data.map(row => row.build_json);
      // Ensure we don't duplicate if called multiple times (though boolean protects this)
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
  </ul>
  <div class="hamburger" id="hamburger">
    <span></span><span></span><span></span>
  </div>
</nav>`;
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
});
