// ============================================================
// api.js : fungsi bersama (apiFetch, sesi, navigasi, helper UI)
// Dimuat setelah config.js di setiap halaman.
// ============================================================

const Session = {
  getToken: () => localStorage.getItem('token'),
  getRole: () => localStorage.getItem('userRole'),
  getName: () => localStorage.getItem('userName'),
  isLoggedIn: () => !!localStorage.getItem('token'),
  isCreator: () => localStorage.getItem('userRole') === 'creator',
  save(result) {
    localStorage.setItem('token', result.token);
    localStorage.setItem('userRole', result.user.role);
    localStorage.setItem('userName', result.user.name);
  },
  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
  },
};

function setFlash(message, type = 'error') {
  sessionStorage.setItem('flash', JSON.stringify({ message, type }));
}
function consumeFlash() {
  const raw = sessionStorage.getItem('flash');
  sessionStorage.removeItem('flash');
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function handleExpiredSession() {
  Session.clear();
  setFlash('Sesi kamu telah berakhir, silakan login kembali.', 'error');
  window.location.href = 'login.html';
}

async function apiFetch(endpoint, options = {}) {
  const { skip401Handling = false, ...fetchOptions } = options;
  const token = Session.getToken();

  const headers = {
    Accept: 'application/json',
    ...fetchOptions.headers,
  };

  if (!(fetchOptions.body instanceof FormData) && fetchOptions.body) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 401 && !skip401Handling) {
    handleExpiredSession();
    const expired = new Error('Sesi berakhir, silakan login ulang.');
    expired.status = 401;
    throw expired;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(errorBody?.message || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

function describeError(error) {
  if (error.status === 401) return error.message;
  if (error.status === 403) return 'Kamu tidak punya akses untuk melakukan aksi ini (403).';
  if (error.status === 404) return 'Data tidak ditemukan, mungkin sudah dihapus.';
  if (error.status === 422) return 'Data belum valid, periksa isian di bawah.';
  if (error instanceof TypeError) {
    return 'Tidak bisa terhubung ke server. Pastikan backend berjalan dan CORS sudah benar.';
  }
  return error.message || 'Terjadi kesalahan.';
}

function showMessage(el, message, type = 'error') {
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type}`;
  el.hidden = !message;
}

function clearFieldErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach((el) => { el.textContent = ''; });
  form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
}

function showFieldErrors(form, errors = {}) {
  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`[data-error-for="${field}"]`);
    if (errorEl) errorEl.textContent = messages[0];
    const input = form.querySelector(`[name="${field}"]`);
    if (input) input.classList.add('invalid');
  });
}

function setLoading(button, isLoading, loadingText = 'Memproses...') {
  if (!button) return;
  if (isLoading) {
    button.dataset.label = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label || button.textContent;
    button.disabled = false;
  }
}

function createThumbnail(media) {
  const img = document.createElement('img');
  img.className = 'thumb';
  img.alt = media.title;
  img.loading = 'lazy';
  const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" fill="#64748b" font-family="Arial" font-size="16" text-anchor="middle">Tanpa cover</text></svg>'
  );
  img.src = media.thumbnail_url || placeholder;
  img.onerror = () => { img.onerror = null; img.src = placeholder; };
  return img;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // textContent: aman dari XSS
  return node;
}

function renderNavigation() {
  const loggedIn = Session.isLoggedIn();
  const toggle = (id, visible) => {
    const node = document.getElementById(id);
    if (node) node.classList.toggle('hidden', !visible);
  };
  toggle('creator-studio-menu', loggedIn && Session.isCreator());
  toggle('nav-login', !loggedIn);
  toggle('nav-register', !loggedIn);
  toggle('nav-user', loggedIn);
  toggle('btn-logout', loggedIn);

  const userEl = document.getElementById('nav-user');
  if (userEl && loggedIn) {
    userEl.textContent = `${Session.getName() || 'Pengguna'} (${Session.getRole()})`;
  }
  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = '1';
    logoutBtn.addEventListener('click', logout);
  }
}

async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST', skip401Handling: true });
  } catch (e) {
  } finally {
    Session.clear();
    setFlash('Kamu sudah logout.', 'success');
    window.location.href = 'login.html';
  }
}
