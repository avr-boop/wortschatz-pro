/**
 * WortSchatz Pro — Card Renderer
 * Renders interactive 3D flip cards and compact list view rows.
 * Handles gender color-coding, trennbare Verben prefix highlighting,
 * SVG illustrations, and audio controls.
 */

import { getSvgScene } from './svg-engine.js';
import { createAudioControls } from './audio-player.js';

/**
 * Render the German word with appropriate markup.
 * - Trennbare Verben: highlights prefix via display_title (e.g. "nach|vollziehen")
 * - Nomen: colors article by gender
 * - Others: plain text
 * @param {Object} entry
 * @returns {string} HTML string
 */
function renderGermanWord(entry) {
  const { german, display_title, category, grammar_meta } = entry;

  if (category === 'trennbare_verben' && display_title && display_title.includes('|')) {
    const [prefix, stem] = display_title.split('|');
    return `<span class="verb-prefix">${escHtml(prefix)}</span>${escHtml(stem)}`;
  }

  if (category === 'nomen' && grammar_meta) {
    // Extract article from grammar_meta or german (e.g. "die Voraussetzung")
    const articleMatch = german.match(/^(der|die|das)\s+/i);
    if (articleMatch) {
      const article = articleMatch[1].toLowerCase();
      const noun = german.slice(articleMatch[0].length);
      return `<span class="article-${article}">${escHtml(articleMatch[1])}</span> ${escHtml(noun)}`;
    }
  }

  return escHtml(german);
}

/**
 * Get CEFR level badge class.
 * @param {string} level
 * @returns {string}
 */
function levelClass(level) {
  return `level-${(level || 'b1').toLowerCase()}`;
}

/**
 * Get short category label.
 * @param {string} category
 * @returns {string}
 */
function categoryLabel(category) {
  const labels = {
    trennbare_verben: 'Trennb. Verb',
    untrennbare_verben: 'Untrennb. Verb',
    nomen: 'Nomen',
    adjektive: 'Adjektiv',
    adverbien: 'Adverb',
    andere_wortarten: 'Andere',
  };
  return labels[category] || category;
}

/**
 * Escape HTML special characters.
 * @param {string} str
 * @returns {string}
 */
function escHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render grammar metadata as a formatted string.
 * @param {Object} entry
 * @returns {string}
 */
function renderGrammarMeta(entry) {
  const { grammar_meta, category } = entry;
  if (grammar_meta) return escHtml(grammar_meta);

  // Build from fields if grammar_meta not set
  const parts = [];
  if (entry.forms) parts.push(escHtml(entry.forms));
  if (entry.case_info) parts.push(`<em>${escHtml(entry.case_info)}</em>`);
  if (entry.plural) parts.push(`Pl: ${escHtml(entry.plural)}`);
  if (entry.genitive) parts.push(`Gen: ${escHtml(entry.genitive)}`);
  if (entry.comparative) parts.push(`Komp: ${escHtml(entry.comparative)}`);
  if (entry.superlative) parts.push(`Sup: ${escHtml(entry.superlative)}`);
  if (entry.antonym) parts.push(`Ant: ${escHtml(entry.antonym)}`);
  if (entry.sub_type) parts.push(escHtml(entry.sub_type));
  return parts.join(' · ') || '—';
}

/**
 * Render an example sentence, optionally highlighting the verb stem
 * and separated prefix for trennbare Verben.
 * @param {Object} entry
 * @returns {string}
 */
function renderExampleDe(entry) {
  const { example_de, category, german, display_title } = entry;
  if (!example_de) return '';

  if (category === 'trennbare_verben' && display_title) {
    // Highlight the conjugated verb form (approximation: bold any form of the verb)
    const stemBase = display_title.includes('|')
      ? display_title.split('|')[1].replace(/en$|n$/, '')
      : '';
    if (stemBase.length > 2) {
      // Simple highlight: wrap occurrences of the stem in a mark
      const regex = new RegExp(`(${escapeRegex(stemBase)}\\w*)`, 'gi');
      return escHtml(example_de).replace(regex, '<mark class="verb-highlight">$1</mark>');
    }
  }

  return escHtml(example_de);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Render a full 3D flip card wrapper element.
 * @param {Object} entry
 * @param {boolean} isLearned
 * @returns {HTMLElement}
 */
export function renderFlipCard(entry, isLearned) {
  const svgMarkup = getSvgScene(entry.svg_key, entry.svg_accent || '#6366f1');
  const audioHtml = createAudioControls(entry.example_de || entry.german, entry.id);
  const learned = isLearned ? ' learned' : '';

  const wrapper = document.createElement('div');
  wrapper.className = 'flip-card-wrapper';
  wrapper.setAttribute('role', 'listitem');
  wrapper.setAttribute('tabindex', '0');
  wrapper.dataset.id = entry.id;
  wrapper.dataset.category = entry.category;
  wrapper.setAttribute('aria-label', `Vokabelkarte: ${entry.german} — ${entry.english}`);
  if (isLearned) wrapper.dataset.learned = 'true';

  wrapper.innerHTML = `
    <div class="flip-card">
      <!-- FRONT -->
      <div class="flip-card-front">
        <div class="card-front-header">
          <span class="card-level-badge ${levelClass(entry.level)}">${escHtml(entry.level)}</span>
          <button
            class="card-learned-btn${learned}"
            data-id="${entry.id}"
            aria-label="${isLearned ? 'Als unbekannt markieren' : 'Als gelernt markieren'}"
            aria-pressed="${isLearned}"
            title="${isLearned ? 'Gelernt — klicken zum Zurücksetzen' : 'Als gelernt markieren'}"
          >
            <svg viewBox="0 0 12 12" fill="${isLearned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M2 6l3 3 5-5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>

        <div class="card-svg-area" aria-hidden="true">
          ${svgMarkup}
        </div>

        <div class="card-word-area">
          <div class="card-german" lang="de">${renderGermanWord(entry)}</div>
          <div class="card-category-label">${categoryLabel(entry.category)}</div>
        </div>
      </div>

      <!-- BACK -->
      <div class="flip-card-back" aria-hidden="true">
        <div class="card-back-inner">
          <div class="card-english">${escHtml(entry.english)}</div>
          <div class="card-grammar" aria-label="Grammatik">${renderGrammarMeta(entry)}</div>
          <div class="card-example-de" lang="de">${renderExampleDe(entry)}</div>
          <div class="card-example-en">${escHtml(entry.example_en)}</div>
          <div class="card-back-actions">
            ${audioHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  return wrapper;
}

/**
 * Render a compact list view row.
 * @param {Object} entry
 * @param {boolean} isLearned
 * @returns {HTMLElement}
 */
export function renderListItem(entry, isLearned) {
  const svgMarkup = getSvgScene(entry.svg_key, entry.svg_accent || '#6366f1');
  const audioHtml = createAudioControls(entry.example_de || entry.german, entry.id);
  const learned = isLearned ? ' learned' : '';

  // Gender dot for Nomen
  let genderDot = '';
  if (entry.category === 'nomen' && entry.article) {
    genderDot = `<span class="gender-dot ${entry.article.toLowerCase()}" aria-label="Genus: ${entry.article}" title="${entry.article}"></span>`;
  }

  const item = document.createElement('div');
  item.className = 'list-item';
  item.setAttribute('role', 'listitem');
  item.dataset.id = entry.id;
  item.dataset.category = entry.category;
  if (isLearned) item.dataset.learned = 'true';

  item.innerHTML = `
    <div class="list-item-svg" aria-hidden="true">${svgMarkup}</div>
    <div class="list-item-text">
      <div class="list-item-german" lang="de">${genderDot} ${renderGermanWord(entry)}</div>
      <div class="list-item-english">${escHtml(entry.english)}</div>
    </div>
    <div class="list-item-meta">
      <span class="card-level-badge ${levelClass(entry.level)}">${escHtml(entry.level)}</span>
      <span class="card-category-label">${categoryLabel(entry.category)}</span>
    </div>
    <div class="list-item-actions">
      ${audioHtml}
      <button
        class="card-learned-btn${learned}"
        data-id="${entry.id}"
        aria-label="${isLearned ? 'Als unbekannt markieren' : 'Als gelernt markieren'}"
        aria-pressed="${isLearned}"
      >
        <svg viewBox="0 0 12 12" fill="${isLearned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M2 6l3 3 5-5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  `;

  return item;
}

/**
 * Render the detail modal body for a word entry.
 * @param {Object} entry
 * @param {boolean} isLearned
 * @returns {string} HTML string for modal body
 */
export function renderModalBody(entry, isLearned) {
  const svgMarkup = getSvgScene(entry.svg_key, entry.svg_accent || '#6366f1');
  const audioHtml = createAudioControls(entry.example_de || entry.german, `modal-${entry.id}`);
  const learned = isLearned ? ' learned' : '';

  // Build detailed grammar fields
  const grammarFields = [];
  if (entry.grammar_meta) grammarFields.push({ label: 'Grammatik', value: entry.grammar_meta });
  if (entry.prefix && entry.stem) grammarFields.push({ label: 'Präfix · Stamm', value: `${entry.prefix} · ${entry.stem}` });
  if (entry.forms) grammarFields.push({ label: 'Formen', value: entry.forms });
  if (entry.case_info) grammarFields.push({ label: 'Rektion', value: entry.case_info });
  if (entry.article) grammarFields.push({ label: 'Artikel', value: entry.article });
  if (entry.plural) grammarFields.push({ label: 'Plural', value: entry.plural });
  if (entry.genitive) grammarFields.push({ label: 'Genitiv', value: entry.genitive });
  if (entry.comparative) grammarFields.push({ label: 'Komparativ', value: entry.comparative });
  if (entry.superlative) grammarFields.push({ label: 'Superlativ', value: entry.superlative });
  if (entry.antonym) grammarFields.push({ label: 'Antonym', value: entry.antonym });
  if (entry.sub_type) grammarFields.push({ label: 'Typ', value: entry.sub_type });

  const grammarHtml = grammarFields
    .map(f => `<dt>${escHtml(f.label)}</dt><dd>${escHtml(f.value)}</dd>`)
    .join('');

  return `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:4px;">
      <div style="width:64px;height:64px;flex-shrink:0;" aria-hidden="true">${svgMarkup}</div>
      <div>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;">
          <span class="card-level-badge ${levelClass(entry.level)}">${escHtml(entry.level)}</span>
          <span class="card-category-label">${categoryLabel(entry.category)}</span>
        </div>
        <h2 id="modal-word-title" class="modal-german" lang="de">${renderGermanWord(entry)}</h2>
      </div>
    </div>

    <div class="modal-english">${escHtml(entry.english)}</div>

    ${grammarFields.length ? `
    <div class="modal-grammar-block">
      <dl style="display:grid;grid-template-columns:max-content 1fr;gap:4px 12px;">
        ${grammarHtml}
      </dl>
    </div>` : ''}

    ${entry.example_de ? `
    <div class="modal-example">
      <p class="modal-example-de" lang="de">${renderExampleDe(entry)}</p>
      ${entry.example_en ? `<p class="modal-example-en">${escHtml(entry.example_en)}</p>` : ''}
    </div>` : ''}

    <div class="modal-actions">
      ${audioHtml}
      <button class="card-learned-btn${learned} btn-ghost"
        data-id="${entry.id}"
        aria-label="${isLearned ? 'Als unbekannt markieren' : 'Als gelernt markieren'}"
        aria-pressed="${isLearned}"
        style="width:auto;border-radius:6px;padding:5px 12px;"
      >
        <svg viewBox="0 0 12 12" fill="${isLearned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="width:12px;height:12px;margin-right:4px;">
          <path d="M2 6l3 3 5-5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        ${isLearned ? 'Gelernt ✓' : 'Als gelernt markieren'}
      </button>
    </div>
  `;
}
