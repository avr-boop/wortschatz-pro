/**
 * WortSchatz Pro — App.js
 * Main application: state management, routing, lazy loading, 
 * virtual scroll, search, progress tracking, PWA install.
 */

import { renderFlipCard, renderListItem, renderModalBody } from './card-renderer.js';
import { stopAudio, initAudioDelegation } from './audio-player.js';

// ---- Constants ----
const BASE_URL = window.location.pathname.replace(/\/[^/]*$/, '/');
const DATA_BASE = `${BASE_URL}data/`;
const CARDS_PER_PAGE = 30;
const SEARCH_DEBOUNCE_MS = 200;

// ---- State ----
const state = {
  currentSection: null,
  viewMode: 'card', // 'card' | 'list'
  levelFilter: 'all', // 'all' | 'A2' | 'B1' | 'B2'
  searchQuery: '',
  learned: loadLearnedFromStorage(),
  sectionData: {}, // { sectionId: Entry[] }
  sectionCounts: {
    trennbare_verben: 1800,
    untrennbare_verben: 1500,
    nomen: 3200,
    adjektive: 1600,
    adverbien: 1000,
    andere_wortarten: 900,
  },
  filteredWords: [],
  renderPage: 0,
  isLoading: false,
  deferInstallPrompt: null,
};

// ---- Section metadata ----
const SECTIONS = {
  trennbare_verben:   { title: 'Trennbare Verben', subtitle: 'Separable verbs with prefix · stem · conjugation metadata', icon: '⚡' },
  untrennbare_verben: { title: 'Untrennbare Verben', subtitle: 'Inseparable verbs with prefix groups · forms · case government', icon: '🔗' },
  nomen:              { title: 'Nomen (A2–B2)', subtitle: 'Nouns with article · plural · genitive — gender color-coded', icon: '📚' },
  adjektive:          { title: 'Adjektive', subtitle: 'Adjectives with comparative · superlative · antonym', icon: '🎨' },
  adverbien:          { title: 'Adverbien', subtitle: 'Adverbs classified by type: temporal, kausal, modal, lokal, konzessiv', icon: '🔄' },
  andere_wortarten:   { title: 'Andere Wortarten & Redemittel', subtitle: 'Konnektoren · Präpositionen · Modalpartikeln · Funktionsverbgefüge', icon: '🌐' },
};

// ---- DOM References ----
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => root.querySelectorAll(sel);

const els = {
  container: $('words-container'),
  skeleton: $('loading-skeleton'),
  emptyState: $('empty-state'),
  sentinel: $('scroll-sentinel'),
  sectionTitle: $('section-title'),
  sectionSubtitle: $('section-subtitle'),
  filteredCount: $('filtered-count'),
  learnedCountSection: $('learned-count-section'),
  totalLearned: $('total-learned'),
  totalWords: $('total-words'),
  searchInput: $('global-search'),
  btnCardView: $('btn-card-view'),
  btnListView: $('btn-list-view'),
  btnShuffle: $('btn-shuffle'),
  btnResetSection: $('btn-reset-section'),
  modal: $('card-modal'),
  modalBody: $('modal-body'),
  modalClose: $('modal-close'),
  modalBackdrop: $('modal-backdrop'),
  toastContainer: $('toast-container'),
  installBanner: $('install-banner'),
  btnInstall: $('btn-install'),
  btnInstallDismiss: $('btn-install-dismiss'),
};

// ---- Persistence ----
function loadLearnedFromStorage() {
  try {
    const raw = localStorage.getItem('wsp_learned');
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveLearnedToStorage() {
  try {
    localStorage.setItem('wsp_learned', JSON.stringify([...state.learned]));
  } catch { /* quota exceeded */ }
}

// ---- Section Loading ----
async function loadSection(sectionId) {
  if (state.sectionData[sectionId]) return state.sectionData[sectionId];

  state.isLoading = true;
  showSkeleton(true);

  try {
    const url = `${DATA_BASE}${sectionId}.json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    let data = await resp.json();
    // Normalize entries: ensure required fields exist and clean typos
    data = data.map(entry => {
      return {
        id: entry.id ?? "",
        german: entry.german ?? "",
        english: entry.english ?? "",
        level: entry.level ?? "",
        grammar_meta: entry.grammar_meta ?? "",
        example_de: (entry.example_de ?? "").replace(/to to/g, "to"),
        example_en: (entry.example_en ?? "").replace(/to to/g, "to"),
        svg_key: entry.svg_key ?? "",
        article: entry.article ?? "",
        sub_type: entry.sub_type ?? "",
        display_title: entry.display_title ?? entry.german ?? "",
        category: entry.category || sectionId,
      };
    });
    state.sectionData[sectionId] = data;
    // Update count badge with actual count
    const badge = $(`badge-${sectionId}`);
    if (badge) badge.textContent = data.length.toLocaleString('de-DE');
    state.sectionCounts[sectionId] = data.length;
    return data;
  } catch (err) {
    console.error('Failed to load section:', sectionId, err);
    showToast(`Fehler beim Laden von ${SECTIONS[sectionId]?.title}`, 'error');
    return [];
  } finally {
    state.isLoading = false;
  }
}

// ---- Filtering ----
function applyFilters(words) {
  let result = words;

  // Level filter
  if (state.levelFilter !== 'all') {
    result = result.filter(w => w.level === state.levelFilter);
  }

  // Search filter
  if (state.searchQuery.length >= 2) {
    const q = state.searchQuery.toLowerCase().trim();
    result = result.filter(w =>
      (w.german || '').toLowerCase().includes(q) ||
      (w.english || '').toLowerCase().includes(q) ||
      (w.example_de || '').toLowerCase().includes(q)
    );
  }

  return result;
}

// ---- Rendering ----
function clearContainer() {
  els.container.innerHTML = '';
  state.renderPage = 0;
}

function renderPage() {
  const start = state.renderPage * CARDS_PER_PAGE;
  const end = start + CARDS_PER_PAGE;
  const batch = state.filteredWords.slice(start, end);

  if (batch.length === 0 && start === 0) {
    showEmptyState(true);
    return;
  }

  showEmptyState(false);

  const fragment = document.createDocumentFragment();
  for (const entry of batch) {
    const isLearned = state.learned.has(entry.id);
    const el = state.viewMode === 'card'
      ? renderFlipCard(entry, isLearned)
      : renderListItem(entry, isLearned);
    fragment.appendChild(el);
  }
  els.container.appendChild(fragment);
  state.renderPage++;
}

function showSkeleton(show) {
  els.skeleton.hidden = !show;
  els.container.hidden = show;
}

function showEmptyState(show) {
  els.emptyState.hidden = !show;
  els.container.hidden = show;
}

function updateSectionHeader() {
  const meta = SECTIONS[state.currentSection];
  els.sectionTitle.textContent = meta.title;
  els.sectionSubtitle.textContent = meta.subtitle;

  const count = state.filteredWords.length;
  els.filteredCount.textContent = `${count.toLocaleString('de-DE')} Wörter`;

  const learnedInSection = state.filteredWords.filter(w => state.learned.has(w.id)).length;
  els.learnedCountSection.textContent = `${learnedInSection} gelernt`;

  updateTotalProgress();
  updateTabProgress(state.currentSection);
}

function updateTotalProgress() {
  const totalLearned = state.learned.size;
  const totalWords = Object.values(state.sectionCounts).reduce((a, b) => a + b, 0);
  els.totalLearned.textContent = totalLearned.toLocaleString('de-DE');
  els.totalWords.textContent = totalWords.toLocaleString('de-DE');
}

function updateTabProgress(sectionId) {
  const fill = $(`progress-${sectionId}`);
  if (!fill) return;
  const data = state.sectionData[sectionId];
  if (!data || !data.length) return;
  const learnedInSection = data.filter(w => state.learned.has(w.id)).length;
  const pct = Math.round((learnedInSection / data.length) * 100);
  fill.style.width = `${pct}%`;
}

// ---- Section Switch ----
async function switchSection(sectionId) {
  if (sectionId === state.currentSection && !state.isLoading) return;

  stopAudio();

  // Update tab UI
  $$('.section-tab').forEach(tab => {
    const isActive = tab.dataset.section === sectionId;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive);
  });

  state.currentSection = sectionId;
  clearContainer();
  showSkeleton(true);

  const words = await loadSection(sectionId);
  state.filteredWords = applyFilters(words);

  showSkeleton(false);
  updateSectionHeader();
  renderPage();
}

// ---- Intersection Observer for virtual scroll ----
let observer = null;

function initScrollObserver() {
  if (observer) observer.disconnect();
  observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !state.isLoading) {
      const totalRendered = state.renderPage * CARDS_PER_PAGE;
      if (totalRendered < state.filteredWords.length) {
        renderPage();
      }
    }
  }, { rootMargin: '200px' });
  observer.observe(els.sentinel);
}

// ---- Search ----
let searchTimer = null;
function handleSearch(query) {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    state.searchQuery = query;
    const words = state.sectionData[state.currentSection] || [];
    state.filteredWords = applyFilters(words);
    clearContainer();
    updateSectionHeader();
    renderPage();
  }, SEARCH_DEBOUNCE_MS);
}

// ---- Learned Toggle ----
function toggleLearned(id) {
  if (state.learned.has(id)) {
    state.learned.delete(id);
    showToast('Aus Gelernt entfernt', 'info');
  } else {
    state.learned.add(id);
    showToast('Als gelernt markiert ✓', 'success');
  }
  saveLearnedToStorage();

  // Update all learn buttons for this id
  $$(`[data-id="${id}"] .card-learned-btn, .card-learned-btn[data-id="${id}"]`).forEach(btn => {
    const isNowLearned = state.learned.has(id);
    btn.classList.toggle('learned', isNowLearned);
    btn.setAttribute('aria-pressed', isNowLearned);
    btn.querySelector('svg').setAttribute('fill', isNowLearned ? 'currentColor' : 'none');
  });

  updateSectionHeader();
  updateTabProgress(state.currentSection);
}

// ---- Modal ----
function openModal(entry) {
  const isLearned = state.learned.has(entry.id);
  els.modalBody.innerHTML = renderModalBody(entry, isLearned);
  els.modal.showModal ? els.modal.showModal() : (els.modal.open = true);
  els.modal.removeAttribute('hidden');
  // Focus the close button
  setTimeout(() => els.modalClose.focus(), 50);
}

function closeModal() {
  if (els.modal.close) {
    els.modal.close();
  } else {
    els.modal.open = false;
  }
}

// ---- Toast ----
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(16px)';
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ---- Shuffle ----
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ---- Event Handlers ----
function setupEventListeners() {
  // Section tabs
  $$('.section-tab').forEach(tab => {
    tab.addEventListener('click', () => switchSection(tab.dataset.section));
  });

  // View toggle
  els.btnCardView.addEventListener('click', () => setViewMode('card'));
  els.btnListView.addEventListener('click', () => setViewMode('list'));

  // Level filter
  $$('.level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.level-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      state.levelFilter = btn.dataset.level;
      refilterAndRender();
    });
  });

  // Search
  els.searchInput.addEventListener('input', (e) => handleSearch(e.target.value.trim()));

  // Keyboard shortcut for search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      els.searchInput.focus();
    }
    if (e.key === 'Escape') {
      closeModal();
      stopAudio();
    }
  });

  // Card container: flip, learned toggle, keyboard
  els.container.addEventListener('click', (e) => {
    // Learned button
    const learnedBtn = e.target.closest('.card-learned-btn');
    if (learnedBtn) {
      e.stopPropagation();
      toggleLearned(learnedBtn.dataset.id);
      return;
    }

    // Flip card wrapper click
    const flipWrapper = e.target.closest('.flip-card-wrapper');
    if (flipWrapper && state.viewMode === 'card') {
      flipWrapper.classList.toggle('flipped');
      const isFlipped = flipWrapper.classList.contains('flipped');
      flipWrapper.querySelector('.flip-card-back')?.setAttribute('aria-hidden', !isFlipped);
      flipWrapper.querySelector('.flip-card-front')?.setAttribute('aria-hidden', isFlipped);
      return;
    }

    // List item → open modal
    const listItem = e.target.closest('.list-item');
    if (listItem && state.viewMode === 'list') {
      const id = listItem.dataset.id;
      const entry = findEntry(id);
      if (entry) openModal(entry);
    }
  });

  // Keyboard flip
  els.container.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const flipWrapper = e.target.closest('.flip-card-wrapper');
      if (flipWrapper) {
        e.preventDefault();
        flipWrapper.classList.toggle('flipped');
      }
    }
  });

  // Shuffle
  els.btnShuffle.addEventListener('click', () => {
    shuffleArray(state.filteredWords);
    clearContainer();
    renderPage();
    showToast('Karten gemischt 🎲', 'info');
  });

  // Reset section progress
  els.btnResetSection.addEventListener('click', () => {
    if (!confirm('Fortschritt für diesen Abschnitt zurücksetzen?')) return;
    const data = state.sectionData[state.currentSection] || [];
    data.forEach(w => state.learned.delete(w.id));
    saveLearnedToStorage();
    // Rerender
    clearContainer();
    renderPage();
    updateSectionHeader();
    updateTabProgress(state.currentSection);
    showToast('Abschnitt zurückgesetzt', 'info');
  });

  // Modal close
  els.modalClose.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
  });

  // Modal learned toggle and audio (delegated)
  els.modalBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.card-learned-btn');
    if (btn) {
      e.stopPropagation();
      toggleLearned(btn.dataset.id);
      // Update the button in modal
      const isNowLearned = state.learned.has(btn.dataset.id);
      btn.classList.toggle('learned', isNowLearned);
      btn.setAttribute('aria-pressed', isNowLearned);
      btn.innerHTML = btn.innerHTML.replace(
        isNowLearned ? 'Als gelernt markieren' : 'Gelernt ✓',
        isNowLearned ? 'Gelernt ✓' : 'Als gelernt markieren'
      );
    }
  });

  // Install banner
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferInstallPrompt = e;
    if (!sessionStorage.getItem('install_dismissed')) {
      els.installBanner.removeAttribute('hidden');
    }
  });

  els.btnInstall?.addEventListener('click', async () => {
    if (!state.deferInstallPrompt) return;
    state.deferInstallPrompt.prompt();
    const { outcome } = await state.deferInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      showToast('WortSchatz Pro installiert! 🎉', 'success');
    }
    state.deferInstallPrompt = null;
    els.installBanner.hidden = true;
  });

  els.btnInstallDismiss?.addEventListener('click', () => {
    els.installBanner.hidden = true;
    sessionStorage.setItem('install_dismissed', '1');
  });

  // Audio delegation on main container
  initAudioDelegation(els.container);
  initAudioDelegation(els.modalBody);
}

function setViewMode(mode) {
  state.viewMode = mode;
  els.container.classList.toggle('card-view', mode === 'card');
  els.container.classList.toggle('list-view', mode === 'list');
  els.btnCardView.classList.toggle('active', mode === 'card');
  els.btnListView.classList.toggle('active', mode === 'list');
  els.btnCardView.setAttribute('aria-pressed', mode === 'card');
  els.btnListView.setAttribute('aria-pressed', mode === 'list');
  clearContainer();
  renderPage();
}

function refilterAndRender() {
  const words = state.sectionData[state.currentSection] || [];
  state.filteredWords = applyFilters(words);
  clearContainer();
  updateSectionHeader();
  renderPage();
}

function findEntry(id) {
  const data = state.sectionData[state.currentSection] || [];
  return data.find(e => e.id === id);
}

// ---- Routing (hash-based) ----
function handleHash() {
  const hash = window.location.hash.replace('#', '');
  if (hash && SECTIONS[hash]) {
    switchSection(hash);
  }
}

window.addEventListener('hashchange', handleHash);

// ---- Service Worker Registration ----
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js', { scope: BASE_URL })
    .then(reg => {
      console.log('[SW] Registered:', reg.scope);
      reg.addEventListener('updatefound', () => {
        showToast('Update verfügbar — Seite neu laden', 'info');
      });
    })
    .catch(err => console.warn('[SW] Registration failed:', err));
}

// ---- CSS: verb highlight style ----
function injectDynamicStyles() {
  const style = document.createElement('style');
  style.textContent = `
    mark.verb-highlight {
      background: rgba(167, 139, 250, 0.25);
      color: var(--brand-accent);
      border-radius: 2px;
      font-style: normal;
      padding: 0 1px;
    }
    dl dt { font-size: 0.7rem; color: var(--color-text-muted); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
    dl dd { font-size: 0.85rem; color: var(--color-text-secondary); font-family: 'Courier New', monospace; }
  `;
  document.head.appendChild(style);
}

// ---- Init ----
async function init() {
  injectDynamicStyles();
  setupEventListeners();
  initScrollObserver();
  registerServiceWorker();

  // Initial section from hash or default
  const initSection = window.location.hash.replace('#', '') || 'trennbare_verben';
  await switchSection(SECTIONS[initSection] ? initSection : 'trennbare_verben');

  // Preload all section counts from manifest
  try {
    const manifestResp = await fetch(`${DATA_BASE}manifest.json`);
    if (manifestResp.ok) {
      const manifest = await manifestResp.json();
      manifest.sections?.forEach(s => {
        state.sectionCounts[s.id] = s.count;
        const badge = $(`badge-${s.id}`);
        if (badge) badge.textContent = s.count.toLocaleString('de-DE');
      });
      const total = manifest.sections?.reduce((a, s) => a + s.count, 0) || 10000;
      els.totalWords.textContent = total.toLocaleString('de-DE');
    }
  } catch { /* non-critical */ }
}

document.addEventListener('DOMContentLoaded', init);
