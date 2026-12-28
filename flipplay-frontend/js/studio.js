// Creator Studio: hanya untuk role creator (route guard + cek ke server)
const form = document.getElementById('media-form');
const listEl = document.getElementById('media-list');
const loadingEl = document.getElementById('loading');
const emptyEl = document.getElementById('empty');
const messageEl = document.getElementById('page-message');
const pageInfo = document.getElementById('page-info');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const fileInput = document.getElementById('thumbnail');
const preview = document.getElementById('preview');

let currentPage = 1;
let lastPage = 1;
let editingId = null;      // null = mode tambah, angka = mode ubah
let items = [];

function denyAccess(message) {
  setFlash(message, 'error');
  window.location.href = 'login.html';
}

async function guard() {
  if (!Session.isLoggedIn()) {
    denyAccess('Silakan login terlebih dahulu untuk membuka Creator Studio.');
    return false;
  }
  if (!Session.isCreator()) {
    denyAccess('Creator Studio hanya untuk akun dengan role creator.');
    return false;
  }
  try {
    const result = await apiFetch('/auth/me');
    localStorage.setItem('userRole', result.user.role);
    if (result.user.role !== 'creator') {
      denyAccess('Creator Studio hanya untuk akun dengan role creator.');
      return false;
    }
  } catch (error) {
    if (error.status !== 401) { // 401 sudah dialihkan oleh apiFetch
      showMessage(messageEl, describeError(error));
    }
    return false;
  }
  return true;
}

function renderItem(media) {
  const card = el('article', 'media-card');
  card.appendChild(createThumbnail(media));
  const body = el('div', 'body');
  body.appendChild(el('h3', '', media.title));
  body.appendChild(el('span', 'badge', media.type));
  if (media.genre) body.appendChild(el('span', 'badge', media.genre));
  card.appendChild(body);

  const actions = el('div', 'actions');
  const editBtn = el('button', 'secondary', 'Ubah');
  editBtn.type = 'button';
  editBtn.addEventListener('click', () => startEdit(media));
  const delBtn = el('button', 'danger', 'Hapus');
  delBtn.type = 'button';
  delBtn.addEventListener('click', () => deleteMedia(media, delBtn));
  actions.append(editBtn, delBtn);
  card.appendChild(actions);
  return card;
}

async function loadMedia() {
  loadingEl.hidden = false;
  emptyEl.hidden = true;
  listEl.replaceChildren();
  prevBtn.disabled = nextBtn.disabled = true;
  try {
    const result = await apiFetch(`/studio/media?page=${currentPage}`);
    items = result.data;
    // Halaman terakhir bisa kosong setelah hapus: mundur satu halaman
    if (items.length === 0 && currentPage > 1) { currentPage -= 1; return loadMedia(); }
    items.forEach((media) => listEl.appendChild(renderItem(media)));
    emptyEl.hidden = items.length > 0;
    currentPage = result.meta.current_page;
    lastPage = result.meta.last_page;
    pageInfo.textContent = `Halaman ${currentPage} dari ${lastPage}`;
  } catch (error) {
    showMessage(messageEl, `Gagal memuat konten: ${describeError(error)}`);
  } finally {
    loadingEl.hidden = true;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= lastPage;
  }
}

function resetForm() {
  form.reset();
  clearFieldErrors(form);
  editingId = null;
  formTitle.textContent = 'Tambah konten';
  submitBtn.textContent = 'Simpan';
  cancelBtn.hidden = true;
  preview.hidden = true;
  preview.removeAttribute('src');
}

function startEdit(media) {
  resetForm();
  editingId = media.id;
  formTitle.textContent = `Ubah: ${media.title}`;
  submitBtn.textContent = 'Simpan perubahan';
  cancelBtn.hidden = false;
  ['title', 'type', 'genre', 'score', 'episodes', 'vibe'].forEach((name) => {
    form.elements[name].value = media[name] ?? '';
  });
  if (media.thumbnail_url) { preview.src = media.thumbnail_url; preview.hidden = false; }
  showMessage(messageEl, 'Mode ubah: kosongkan cover jika tidak ingin menggantinya.', 'info');
  form.scrollIntoView({ behavior: 'smooth' });
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (file) { preview.src = URL.createObjectURL(file); preview.hidden = false; }
});
cancelBtn.addEventListener('click', () => { resetForm(); showMessage(messageEl, ''); });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  showMessage(messageEl, '');
  setLoading(submitBtn, true, 'Menyimpan...');

  const formData = new FormData(form);
  if (!fileInput.files.length) formData.delete('thumbnail'); // tidak memilih file = jangan kirim field kosong

  let endpoint = '/studio/media';
  if (editingId) {
    endpoint = `/studio/media/${editingId}`;
    formData.append('_method', 'PATCH'); // method spoofing: PHP tidak membaca multipart pada PATCH asli
  }

  try {
    await apiFetch(endpoint, { method: 'POST', body: formData });
    showMessage(messageEl, editingId ? 'Konten berhasil diubah.' : 'Konten berhasil ditambahkan.', 'success');
    resetForm();
    currentPage = 1;
    await loadMedia();
  } catch (error) {
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(form, error.body.errors);
    }
    showMessage(messageEl, describeError(error));
  } finally {
    setLoading(submitBtn, false);
  }
});

async function deleteMedia(media, button) {
  if (!confirm(`Yakin ingin menghapus "${media.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;

  setLoading(button, true, 'Menghapus...');
  try {
    await apiFetch(`/studio/media/${media.id}`, { method: 'DELETE' });
    showMessage(messageEl, `"${media.title}" berhasil dihapus.`, 'success');
    if (editingId === media.id) resetForm();
    await loadMedia();
  } catch (error) {
    showMessage(messageEl, `Gagal menghapus: ${describeError(error)}`);
    if (error.status === 404) loadMedia();
    setLoading(button, false);
  }
}

prevBtn.addEventListener('click', () => { currentPage -= 1; loadMedia(); });
nextBtn.addEventListener('click', () => { currentPage += 1; loadMedia(); });

(async function init() {
  renderNavigation();
  if (await guard()) loadMedia();
})();
