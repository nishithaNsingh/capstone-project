// ─── MindMate App Controller ─────────────────────────────────────────────────
// Handles: routing, auth state, navigation, toast notifications

let currentUser = null;
let currentPage = 'dashboard';

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  onAuthChange(user => {
    if (user) {
      currentUser = user;
      showApp(user);
    } else {
      currentUser = null;
      showAuthPage();
    }
  });
});

// ─── Auth Flow ────────────────────────────────────────────────────────────────

function showAuthPage() {
  document.getElementById('app-root').innerHTML = renderAuthPage();
  bindAuthEvents();
}

function renderAuthPage() {
  return `
    <div class="auth-page">
      <div class="auth-hero">
        <div class="hero-content">
          <div class="hero-logo">MindMate</div>
          <div class="hero-sub">Student Wellness Platform</div>
          <div class="hero-tagline">Your mental health matters. You deserve support.</div>
          <ul class="hero-features">
            <li>Talk to Maya, your AI wellness companion</li>
            <li>Daily mood tracking & insights</li>
            <li>Book counselling sessions</li>
            <li>Peer support community</li>
            <li>Curated mental wellness resources</li>
          </ul>
        </div>
      </div>
      <div class="auth-form-wrap">
        <div class="auth-box">
          <div class="auth-tabs">
            <button class="auth-tab active" onclick="switchAuthTab('login')">Log In</button>
            <button class="auth-tab" onclick="switchAuthTab('register')">Register</button>
          </div>
          <div id="auth-error" class="auth-error"></div>

          <!-- Login Form -->
          <div id="form-login" class="auth-form">
            <div class="form-group">
              <label class="form-label">Institutional Email</label>
              <input type="email" id="login-email" placeholder="student@college.edu" />
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" id="login-password" placeholder="••••••••" />
            </div>
            <button class="btn-primary" id="btn-login" onclick="handleLogin()">Log In</button>
          </div>

          <!-- Register Form -->
          <div id="form-register" class="auth-form" style="display:none">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" id="reg-name" placeholder="Your name" />
              </div>
              <div class="form-group">
                <label class="form-label">Roll Number</label>
                <input type="text" id="reg-roll" placeholder="2024CS001" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Department</label>
              <select id="reg-dept">
                <option value="">Select department</option>
                <option>Computer Science</option>
                <option>Electronics & Communication</option>
                <option>Mechanical Engineering</option>
                <option>Civil Engineering</option>
                <option>Business Administration</option>
                <option>Psychology</option>
                <option>Arts & Humanities</option>
                <option>Science</option>
                <option>Other</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Institutional Email</label>
              <input type="email" id="reg-email" placeholder="student@college.edu" />
            </div>
            <div class="form-group">
              <label class="form-label">Password (min 6 characters)</label>
              <input type="password" id="reg-password" placeholder="Create a password" />
            </div>
            <button class="btn-primary" id="btn-register" onclick="handleRegister()">Create Account</button>
          </div>
        </div>
      </div>
    </div>`;
}

function bindAuthEvents() {
  // Enter key submits
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const loginForm = document.getElementById('form-login');
      if (loginForm && loginForm.style.display !== 'none') handleLogin();
    }
  });
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) => {
    t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
  document.getElementById('form-login').style.display    = tab === 'login'    ? 'flex' : 'none';
  document.getElementById('form-register').style.display = tab === 'register' ? 'flex' : 'none';
  clearAuthError();
}

async function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  if (!email || !password) { showAuthError('Please fill in all fields.'); return; }
  setAuthLoading('btn-login', true);
  try {
    await loginUser(email, password);
  } catch (err) {
    showAuthError(friendlyAuthError(err.code));
    setAuthLoading('btn-login', false);
  }
}

async function handleRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const roll     = document.getElementById('reg-roll').value.trim();
  const dept     = document.getElementById('reg-dept').value;
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  if (!name || !roll || !dept || !email || !password) { showAuthError('Please fill in all fields.'); return; }
  if (password.length < 6) { showAuthError('Password must be at least 6 characters.'); return; }
  setAuthLoading('btn-register', true);
  try {
    await registerStudent(email, password, name, roll, dept);
  } catch (err) {
    showAuthError(friendlyAuthError(err.code));
    setAuthLoading('btn-register', false);
  }
}

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}
function clearAuthError() {
  const el = document.getElementById('auth-error');
  if (el) { el.style.display = 'none'; }
}
function setAuthLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (btn) { btn.disabled = loading; btn.textContent = loading ? 'Please wait…' : (btnId === 'btn-login' ? 'Log In' : 'Create Account'); }
}
function friendlyAuthError(code) {
  const map = {
    'auth/user-not-found':        'No account found with this email.',
    'auth/wrong-password':        'Incorrect password. Please try again.',
    'auth/email-already-in-use':  'An account with this email already exists.',
    'auth/invalid-email':         'Please enter a valid email address.',
    'auth/weak-password':         'Password should be at least 6 characters.',
    'auth/network-request-failed':'Network error. Please check your connection.',
  };
  return map[code] || 'Something went wrong. Please try again.';
}

// ─── App Shell ────────────────────────────────────────────────────────────────

function showApp(user) {
  const initials = (user.displayName || user.email).split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
  document.getElementById('app-root').innerHTML = `
    <nav class="app-nav">
      <div class="nav-logo">
        <div class="logo-dot"></div>MindMate
      </div>
      <div class="nav-links" id="nav-links">
        <button class="nav-link active" data-page="dashboard" onclick="navigate('dashboard')">🏠 Home</button>
        <button class="nav-link" data-page="checkin"    onclick="navigate('checkin')">😊 Mood</button>
        <button class="nav-link" data-page="maya"       onclick="navigate('maya')">💬 Talk to Maya</button>
        <button class="nav-link" data-page="booking"    onclick="navigate('booking')">📅 Counselling</button>
        <button class="nav-link" data-page="forum"      onclick="navigate('forum')">👥 Peer Support</button>
        <button class="nav-link" data-page="resources"  onclick="navigate('resources')">📚 Resources</button>
        <button class="nav-link" data-page="anon"       onclick="navigate('anon')">🔒 Anonymous Help</button>
      </div>
      <div class="nav-user">
        <div class="avatar">${initials}</div>
        <span>${user.displayName || 'Student'}</span>
        <button class="btn-logout" onclick="handleLogout()">Logout</button>
      </div>
    </nav>
    <div class="page-body">
      <div id="page-content"></div>
    </div>
    <div id="toast" class="toast"></div>`;

  navigate('dashboard');
}

function navigate(page) {
  currentPage = page;
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });
  const content = document.getElementById('page-content');
  content.innerHTML = '';

  switch(page) {
    case 'dashboard':  renderDashboard(content); break;
    case 'checkin':    renderCheckin(content); break;
    case 'maya':       renderMaya(content); break;
    case 'booking':    renderBooking(content); break;
    case 'forum':      renderForum(content); break;
    case 'resources':  renderResources(content); break;
    case 'anon':       renderAnon(content); break;
    case 'admin':      renderAdmin(content); break;
  }
}

async function handleLogout() {
  await logoutUser();
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => { t.classList.remove('show'); }, 3500);
}
