// Halaman utama: katalog publik dari GET /media (tidak butuh login)
const listEl = document.getElementById('media-list');
const loadingEl = document.getElementById('loading');
const emptyEl = document.getElementById('empty');
const messageEl = document.getElementById('page-message');
const pageInfo = document.getElementById('page-info');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

let currentPage = 1;
let lastPage = 1;

function renderMedia(media) {
  const card = el('article', 'media-card');
  card.appendChild(createThumbnail(media));
  const body = el('div', 'body');
  body.appendChild(el('h3', '', media.title));
  const badges = el('div');
  badges.appendChild(el('span', 'badge', media.type));
  if (media.genre) badges.appendChild(el('span', 'badge', media.genre));
  body.appendChild(badges);
  const meta = [];
  if (media.score !== null && media.score !== undefined) meta.push(`Skor ${media.score}`);
  if (media.episodes) meta.push(`${media.episodes} episode`);
  if (media.vibe) meta.push(media.vibe);
  body.appendChild(el('p', 'meta', meta.join(' - ')));
  if (media.creator?.name) body.appendChild(el('p', 'meta', `oleh ${media.creator.name}`));
  card.appendChild(body);
  return card;
}

async function loadMedia() {
  loadingEl.hidden = false;
  emptyEl.hidden = true;
  listEl.replaceChildren();
  showMessage(messageEl, '');
  setLoading(searchBtn, true, 'Mencari...');
  prevBtn.disabled = nextBtn.disabled = true;

  const params = new URLSearchParams({ page: currentPage });
  if (searchInput.value.trim()) params.set('title', searchInput.value.trim());

  try {
    const result = await apiFetch(`/media?${params}`);
    result.data.forEach((media) => listEl.appendChild(renderMedia(media)));
    emptyEl.hidden = result.data.length > 0;
    currentPage = result.meta.current_page;
    lastPage = result.meta.last_page;
    pageInfo.textContent = `Halaman ${currentPage} dari ${lastPage}`;
  } catch (error) {
    showMessage(messageEl, `Gagal memuat katalog: ${describeError(error)}`);
  } finally {
    loadingEl.hidden = true;
    setLoading(searchBtn, false);
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= lastPage;
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  currentPage = 1;
  loadMedia();
});
prevBtn.addEventListener('click', () => { currentPage -= 1; loadMedia(); });
nextBtn.addEventListener('click', () => { currentPage += 1; loadMedia(); });

renderNavigation();
const flash = consumeFlash();
if (flash) showMessage(messageEl, flash.message, flash.type);
loadMedia();
