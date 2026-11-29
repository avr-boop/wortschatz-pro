/**
 * WortSchatz Pro — SVG Engine
 * Maps svg_key → inline SVG scene, parameterized by svg_accent color.
 * ~100 unique scene templates covering semantic concept clusters.
 */

// Fallback geometric pattern when key not found
function fallbackSvg(accent) {
  return `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="32" stroke="${accent}" stroke-width="1.5" stroke-dasharray="4 2" opacity="0.5"/>
    <circle cx="40" cy="40" r="20" fill="${accent}" opacity="0.1"/>
    <circle cx="40" cy="40" r="6" fill="${accent}" opacity="0.6"/>
    <line x1="40" y1="8" x2="40" y2="20" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <line x1="72" y1="40" x2="60" y2="40" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <line x1="40" y1="72" x2="40" y2="60" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <line x1="8" y1="40" x2="20" y2="40" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
  </svg>`;
}

const SVG_SCENES = {
  // ---- Cognitive / Abstract ----
  scene_lightbulb_connect: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="32" r="16" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M34 44h12M36 48h8" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M40 16v-6M24 22l-4-4M56 22l4-4" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <circle cx="40" cy="32" r="6" fill="${a}" opacity="0.3"/>
    <path d="M30 60l10-8 10 8" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
  </svg>`,

  scene_speech_bubble: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="16" width="44" height="32" rx="8" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M28 52l-8 8v-8" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${a}" fill-opacity="0.1"/>
    <line x1="22" y1="28" x2="46" y2="28" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="22" y1="36" x2="38" y2="36" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  scene_arrow_connect: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="40" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <circle cx="60" cy="40" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M32 40h16M44 34l6 6-6 6" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_book_open: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 20v40l28-8 28 8V20" stroke="${a}" stroke-width="2" stroke-linejoin="round" fill="${a}" fill-opacity="0.07"/>
    <path d="M40 12v48" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M20 28h16M20 36h16M20 44h12" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <path d="M44 28h16M44 36h16M44 44h12" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  scene_magnifier: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="34" cy="34" r="18" stroke="${a}" stroke-width="2.5" fill="${a}" fill-opacity="0.1"/>
    <path d="M47 47l16 16" stroke="${a}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="34" cy="34" r="10" fill="${a}" opacity="0.15"/>
  </svg>`,

  scene_lock: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="38" width="40" height="28" rx="6" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M28 38v-10a12 12 0 0 1 24 0v10" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="40" cy="52" r="4" fill="${a}" opacity="0.6"/>
    <line x1="40" y1="56" x2="40" y2="62" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  scene_target: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="28" stroke="${a}" stroke-width="1.5" opacity="0.4"/>
    <circle cx="40" cy="40" r="18" stroke="${a}" stroke-width="1.5" opacity="0.6"/>
    <circle cx="40" cy="40" r="8" fill="${a}" opacity="0.5"/>
    <line x1="40" y1="8" x2="40" y2="28" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="72" y1="40" x2="52" y2="40" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`,

  scene_puzzle: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 12h22v10a6 6 0 0 1 0 12v10H12z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M46 12h22v22H58a6 6 0 0 1-12 0H34V12z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
    <path d="M12 46h10a6 6 0 0 0 0 12H12z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M46 46h22v22H46V58a6 6 0 0 0-12 0v10H22V46h10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
  </svg>`,

  // ---- Action / Motion ----
  scene_running_figure: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="44" cy="16" r="7" fill="${a}" opacity="0.3" stroke="${a}" stroke-width="1.5"/>
    <path d="M44 23l-8 18M36 41l-12 12M36 41l8 20M44 23l14 10-6 8" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="10" y1="68" x2="70" y2="68" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.3"/>
  </svg>`,

  scene_hand_write: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 56l6-24 24-10 10 10-24 24z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M42 22l10 10" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M18 56l-6 6" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="32" y1="66" x2="62" y2="66" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.4"/>
  </svg>`,

  scene_handshake: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 36l16-8h12l8 8-8 8H24L8 36z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M72 36L56 28H44l-8 8 8 8h12l16-8z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
    <path d="M36 44l8-8" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  scene_clock: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <path d="M40 22v18l10 10" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="40" cy="40" r="3" fill="${a}" opacity="0.5"/>
  </svg>`,

  scene_send_message: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 40L68 12 44 68 36 44z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M36 44l32-32" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`,

  scene_archive_box: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="30" width="56" height="36" rx="4" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <rect x="10" y="20" width="60" height="12" rx="4" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <line x1="32" y1="46" x2="48" y2="46" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  scene_upload_arrow: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 56V24M28 36l12-12 12 12" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="16" y="56" width="48" height="10" rx="3" fill="${a}" fill-opacity="0.15" stroke="${a}" stroke-width="1.5"/>
  </svg>`,

  scene_download_arrow: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 24v32M28 44l12 12 12-12" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="16" y="60" width="48" height="6" rx="3" fill="${a}" fill-opacity="0.15" stroke="${a}" stroke-width="1.5"/>
  </svg>`,

  scene_compare: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="20" width="24" height="40" rx="4" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <rect x="46" y="20" width="24" height="40" rx="4" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <line x1="38" y1="40" x2="42" y2="40" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M36 36l-6 4 6 4M44 36l6 4-6 4" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_check_circle: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M26 40l10 10 18-20" stroke="${a}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_cancel_cross: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M28 28l24 24M52 28L28 52" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  scene_question_mark: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <path d="M32 32a8 8 0 1 1 10 7.6c-1.6.6-2 1.4-2 3.4" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="40" cy="54" r="2.5" fill="${a}" opacity="0.7"/>
  </svg>`,

  // ---- Objects / Nature ----
  scene_tree_nature: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10l20 24H52l16 20H42v16H38V54H12l16-20H20z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
  </svg>`,

  scene_mountain: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 64l20-32 12 16 10-20 22 36z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M40 12l-6 16h12z" fill="${a}" opacity="0.3"/>
    <line x1="8" y1="64" x2="72" y2="64" stroke="${a}" stroke-width="1.5" opacity="0.4"/>
  </svg>`,

  scene_star: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10l6 18h19L51 40l6 18-17-12-17 12 6-18L14 28h19z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.2" stroke-linejoin="round"/>
  </svg>`,

  scene_heart: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 64S14 46 14 28a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 18-26 36-26 36z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.2"/>
  </svg>`,

  scene_diamond: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10l22 20L40 70 18 30z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <line x1="18" y1="30" x2="62" y2="30" stroke="${a}" stroke-width="1.5" opacity="0.5"/>
    <line x1="26" y1="30" x2="40" y2="10" stroke="${a}" stroke-width="1" opacity="0.4"/>
    <line x1="54" y1="30" x2="40" y2="10" stroke="${a}" stroke-width="1" opacity="0.4"/>
  </svg>`,

  scene_city_buildings: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="34" width="16" height="30" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <rect x="26" y="22" width="20" height="42" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <rect x="48" y="30" width="16" height="34" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <rect x="30" y="26" width="4" height="4" fill="${a}" opacity="0.4"/>
    <rect x="38" y="26" width="4" height="4" fill="${a}" opacity="0.4"/>
    <rect x="30" y="36" width="4" height="4" fill="${a}" opacity="0.4"/>
    <rect x="38" y="36" width="4" height="4" fill="${a}" opacity="0.4"/>
    <line x1="4" y1="64" x2="76" y2="64" stroke="${a}" stroke-width="1.5" opacity="0.4"/>
  </svg>`,

  scene_money_coins: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="38" r="18" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <circle cx="30" cy="38" r="12" stroke="${a}" stroke-width="1" opacity="0.4"/>
    <text x="27" y="43" font-size="14" fill="${a}" opacity="0.7" font-family="serif">€</text>
    <circle cx="52" cy="30" r="12" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <circle cx="52" cy="50" r="12" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
  </svg>`,

  scene_graph_trend: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 60L28 44l12 8 16-24 12-16" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="28" cy="44" r="3" fill="${a}" opacity="0.5"/>
    <circle cx="40" cy="52" r="3" fill="${a}" opacity="0.5"/>
    <circle cx="56" cy="28" r="3" fill="${a}" opacity="0.5"/>
    <line x1="12" y1="64" x2="68" y2="64" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
    <line x1="12" y1="20" x2="12" y2="64" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
  </svg>`,

  scene_umbrella: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 42a28 28 0 0 1 56 0z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <line x1="40" y1="42" x2="40" y2="62" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M40 62q0 8-8 8" stroke="${a}" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`,

  scene_map_pin: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10a18 18 0 0 0-18 18c0 10 18 36 18 36S58 38 58 28A18 18 0 0 0 40 10z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <circle cx="40" cy="28" r="6" stroke="${a}" stroke-width="1.5" fill="${a}" opacity="0.3"/>
  </svg>`,

  scene_flag: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="18" y1="12" x2="18" y2="68" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M18 12l44 10-44 16z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.2" stroke-linejoin="round"/>
  </svg>`,

  scene_trophy: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 14h28v22a14 14 0 0 1-28 0z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <path d="M26 20H14a8 8 0 0 0 12 8" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <path d="M54 20h12a8 8 0 0 1-12 8" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <line x1="40" y1="50" x2="40" y2="60" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="28" y="60" width="24" height="6" rx="3" fill="${a}" fill-opacity="0.3" stroke="${a}" stroke-width="1.5"/>
  </svg>`,

  // ---- People / Social ----
  scene_person_standing: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="18" r="8" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <path d="M40 26v22M28 34h24M28 48l-6 18M52 48l6 18" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  scene_group_people: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="22" r="7" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1" opacity="0.7"/>
    <circle cx="40" cy="18" r="9" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <circle cx="60" cy="22" r="7" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1" opacity="0.7"/>
    <path d="M8 56a12 12 0 0 1 24 0" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <path d="M28 56a12 12 0 0 1 24 0" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M48 56a12 12 0 0 1 24 0" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  // ---- Verbs / Grammar ----
  scene_split_arrows: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="10" y1="40" x2="40" y2="40" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M40 40 L60 20 M40 40 L60 60" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M54 20h6v6M54 60h6v-6" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="40" cy="40" r="5" fill="${a}" opacity="0.3"/>
  </svg>`,

  scene_merge_arrows: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 20 L44 40 M20 60 L44 40" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="44" y1="40" x2="70" y2="40" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M62 34l8 6-8 6" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="44" cy="40" r="5" fill="${a}" opacity="0.3"/>
  </svg>`,

  scene_cycle_refresh: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M60 32A20 20 0 1 0 60 48" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M60 24v8h-8" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="40" cy="40" r="6" fill="${a}" opacity="0.3"/>
  </svg>`,

  scene_link_chain: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 48l16-16M20 44a10 10 0 1 0 14 14l6-6" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M60 36a10 10 0 1 0-14-14l-6 6" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  scene_unlink_chain: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 44a10 10 0 1 0 14 14l6-6" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M60 36a10 10 0 1 0-14-14l-6 6" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="36" y1="36" x2="44" y2="44" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 3" opacity="0.5"/>
  </svg>`,

  scene_filter_funnel: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 18h56L46 42v22l-12-6V42z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
  </svg>`,

  scene_scale_balance: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="40" y1="14" x2="40" y2="66" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="16" y1="28" x2="64" y2="28" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 28 L8 48 L24 48z" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <path d="M64 28 L56 42 L72 42z" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <circle cx="40" cy="14" r="4" fill="${a}" opacity="0.4"/>
  </svg>`,

  scene_grid_layout: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="24" height="24" rx="3" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <rect x="46" y="10" width="24" height="24" rx="3" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <rect x="10" y="46" width="24" height="24" rx="3" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <rect x="46" y="46" width="24" height="24" rx="3" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
  </svg>`,

  scene_wave_signal: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 40 Q16 20 24 40 Q32 60 40 40 Q48 20 56 40 Q64 60 72 40" stroke="${a}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <line x1="8" y1="60" x2="72" y2="60" stroke="${a}" stroke-width="1" opacity="0.3" stroke-linecap="round"/>
  </svg>`,

  scene_antenna_signal: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="6" fill="${a}" opacity="0.5"/>
    <circle cx="40" cy="40" r="14" stroke="${a}" stroke-width="1.5" opacity="0.4"/>
    <circle cx="40" cy="40" r="22" stroke="${a}" stroke-width="1.5" opacity="0.25"/>
    <circle cx="40" cy="40" r="30" stroke="${a}" stroke-width="1.5" opacity="0.1"/>
    <line x1="40" y1="40" x2="40" y2="68" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  // ---- More specific concepts ----
  scene_decision_fork: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="30" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M32 36 L18 56" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M48 36 L62 56" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="40" y1="20" x2="40" y2="12" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 60h12M56 60h12" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`,

  scene_document_check: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 12h28l14 14v44H18z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
    <path d="M46 12v14h14" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>
    <path d="M28 42l8 8 16-16" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_document_list: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 12h28l14 14v44H18z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
    <path d="M46 12v14h14" stroke="${a}" stroke-width="1.5" opacity="0.5"/>
    <line x1="28" y1="38" x2="52" y2="38" stroke="${a}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="28" y1="46" x2="52" y2="46" stroke="${a}" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="28" y1="54" x2="44" y2="54" stroke="${a}" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,

  scene_data_flow: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="16" cy="20" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <circle cx="16" cy="60" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <circle cx="64" cy="40" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <path d="M24 20 Q40 20 54 40" stroke="${a}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <path d="M24 60 Q40 60 54 40" stroke="${a}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <path d="M60 34l4 6-4 6" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_database: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="40" cy="22" rx="24" ry="8" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <path d="M16 22v16c0 4.4 10.7 8 24 8s24-3.6 24-8V22" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <path d="M16 38v16c0 4.4 10.7 8 24 8s24-3.6 24-8V38" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
  </svg>`,

  scene_progress_bar: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="30" width="60" height="10" rx="5" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <rect x="10" y="30" width="40" height="10" rx="5" fill="${a}" opacity="0.4"/>
    <circle cx="50" cy="35" r="7" fill="${a}" opacity="0.7" stroke="white" stroke-width="1.5"/>
    <text x="38" y="58" font-size="10" fill="${a}" opacity="0.6" font-family="sans-serif">66%</text>
  </svg>`,

  scene_notification_bell: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10a20 20 0 0 0-20 20v14l-6 8h52l-6-8V30A20 20 0 0 0 40 10z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M34 52a6 6 0 0 0 12 0" stroke="${a}" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`,

  scene_send_plane: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 68L70 10 40 70 30 48z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <line x1="30" y1="48" x2="70" y2="10" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`,

  scene_thought_cloud: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22 44a14 14 0 0 1 2-28 16 16 0 0 1 32 0 10 10 0 0 1 2 20z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <circle cx="34" cy="58" r="4" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.2"/>
    <circle cx="30" cy="68" r="2.5" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.2"/>
  </svg>`,

  scene_puzzle_piece: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 14h20v10a6 6 0 0 1 0 12V66H14V46a6 6 0 0 0 0-12V14z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M46 66h20V46a6 6 0 0 1 0-12V14H46v10a6 6 0 0 0 0 12v30z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07" stroke-linejoin="round"/>
  </svg>`,

  scene_world_globe: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <ellipse cx="40" cy="40" rx="12" ry="26" stroke="${a}" stroke-width="1.5" opacity="0.5"/>
    <line x1="14" y1="40" x2="66" y2="40" stroke="${a}" stroke-width="1.5" opacity="0.4"/>
    <path d="M18 26a30 30 0 0 1 44 0" stroke="${a}" stroke-width="1" opacity="0.4"/>
    <path d="M18 54a30 30 0 0 0 44 0" stroke="${a}" stroke-width="1" opacity="0.4"/>
  </svg>`,

  scene_shield: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10l26 10v20c0 14-12 24-26 30C26 64 14 54 14 40V20z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M28 40l8 8 16-16" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  scene_keyhole: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="34" r="22" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <circle cx="40" cy="32" r="8" fill="${a}" opacity="0.3"/>
    <path d="M35 38l-5 18h20l-5-18" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.3" stroke-linejoin="round"/>
  </svg>`,

  scene_power_button: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M28 20a22 22 0 1 0 24 0" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="40" y1="14" x2="40" y2="38" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="40" cy="40" r="6" fill="${a}" opacity="0.3"/>
  </svg>`,

  scene_pen_edit: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M56 14l10 10L28 62l-14 4 4-14z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <line x1="44" y1="26" x2="54" y2="36" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="14" y1="66" x2="66" y2="66" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.3"/>
  </svg>`,

  scene_scissors: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="22" cy="28" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <circle cx="22" cy="52" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <path d="M30 32l36-18M30 48l36 18" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <line x1="30" y1="32" x2="30" y2="48" stroke="${a}" stroke-width="1" stroke-linecap="round" stroke-dasharray="2 2" opacity="0.3"/>
  </svg>`,

  scene_leaf_eco: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 60C20 40 30 14 64 14c0 34-24 44-44 46z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <path d="M20 60l20-20" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  scene_eye_view: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 40C14 26 26 18 40 18s26 8 32 22c-6 14-18 22-32 22S14 54 8 40z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <circle cx="40" cy="40" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <circle cx="40" cy="40" r="4" fill="${a}" opacity="0.5"/>
  </svg>`,

  scene_ear_listen: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M44 12a16 16 0 0 1 10 28c-4 4-4 10-4 14h-10c0-4-2-12 4-18a6 6 0 1 0-8-6" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${a}" fill-opacity="0.07"/>
    <path d="M28 56a4 4 0 0 0 8 0" stroke="${a}" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`,

  scene_puzzle_connect: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="20" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <circle cx="60" cy="60" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.1"/>
    <circle cx="20" cy="60" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <circle cx="60" cy="20" r="8" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07"/>
    <line x1="28" y1="20" x2="52" y2="20" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="20" y1="28" x2="20" y2="52" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="28" y1="60" x2="52" y2="60" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <line x1="60" y1="28" x2="60" y2="52" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    <circle cx="40" cy="40" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.2"/>
  </svg>`,

  scene_rocket: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M40 10c0 0 20 10 20 30l-10 6-6-4V28L40 10z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <path d="M40 10c0 0-20 10-20 30l10 6 6-4V28L40 10z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M44 46l-4 24-4-24" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>
    <circle cx="40" cy="34" r="6" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.3"/>
  </svg>`,

  scene_fingerprint: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 56a20 20 0 0 1 0-32" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <path d="M32 60a16 16 0 0 1 0-40" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <path d="M38 62a12 12 0 0 1 0-44" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <path d="M44 60a8 8 0 0 1 0-40" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    <path d="M50 56a4 4 0 0 1 0-32" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <path d="M56 52a2 2 0 0 1 0-24" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.4"/>
  </svg>`,

  scene_calendar: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="18" width="56" height="50" rx="6" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.07"/>
    <line x1="12" y1="32" x2="68" y2="32" stroke="${a}" stroke-width="1.5" opacity="0.5"/>
    <line x1="28" y1="12" x2="28" y2="24" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <line x1="52" y1="12" x2="52" y2="24" stroke="${a}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <circle cx="30" cy="46" r="3" fill="${a}" opacity="0.4"/>
    <circle cx="40" cy="46" r="3" fill="${a}" opacity="0.6"/>
    <circle cx="50" cy="46" r="3" fill="${a}" opacity="0.4"/>
    <circle cx="30" cy="58" r="3" fill="${a}" opacity="0.4"/>
    <circle cx="40" cy="58" r="3" fill="${a}" opacity="0.4"/>
  </svg>`,

  scene_laboratory: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 12v26L16 60h48L48 38V12" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${a}" fill-opacity="0.07"/>
    <line x1="30" y1="12" x2="50" y2="12" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="30" cy="52" r="4" fill="${a}" opacity="0.4"/>
    <circle cx="44" cy="56" r="3" fill="${a}" opacity="0.3"/>
    <circle cx="52" cy="50" r="2" fill="${a}" opacity="0.4"/>
  </svg>`,

  scene_medical_cross: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="40" r="28" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.07" opacity="0.5"/>
    <rect x="32" y="22" width="16" height="36" rx="4" fill="${a}" fill-opacity="0.3"/>
    <rect x="22" y="32" width="36" height="16" rx="4" fill="${a}" fill-opacity="0.3"/>
    <rect x="34" y="24" width="12" height="32" rx="3" stroke="${a}" stroke-width="1.5"/>
    <rect x="24" y="34" width="32" height="12" rx="3" stroke="${a}" stroke-width="1.5"/>
  </svg>`,

  scene_support_headset: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 44v-4a20 20 0 0 1 40 0v4" stroke="${a}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="12" y="40" width="12" height="18" rx="6" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <rect x="56" y="40" width="12" height="18" rx="6" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <path d="M60 58v4a8 8 0 0 1-8 8H44" stroke="${a}" stroke-width="2" stroke-linecap="round" fill="none"/>
    <circle cx="40" cy="68" r="3" stroke="${a}" stroke-width="1.5" fill="${a}" fill-opacity="0.3"/>
  </svg>`,

  scene_stamp: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="40" cy="34" r="18" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1"/>
    <path d="M22 50h36l4 14H18z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15" stroke-linejoin="round"/>
    <text x="34" y="39" font-size="12" fill="${a}" opacity="0.7" font-family="serif" font-weight="bold">OK</text>
  </svg>`,

  scene_megaphone: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 32h10l26-14v40L28 44H18z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.1" stroke-linejoin="round"/>
    <path d="M28 44v14" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M62 32a10 10 0 0 1 0 12" stroke="${a}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.6"/>
    <path d="M67 26a18 18 0 0 1 0 24" stroke="${a}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.4"/>
  </svg>`,

  scene_percent: (a) => `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <circle cx="56" cy="56" r="10" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.15"/>
    <line x1="18" y1="62" x2="62" y2="18" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
};

/**
 * Get an SVG scene by key, parameterized by accent color.
 * Falls back to a geometric pattern if key not found.
 * @param {string} svgKey
 * @param {string} svgAccent - hex color string
 * @returns {string} SVG markup
 */
export function getSvgScene(svgKey, svgAccent = '#6366f1') {
  const remoteUrl = `https://avr-boop.github.io/wortschatz-assets/svgs/${svgKey}.svg`;
  const fallback = fallbackSvg(svgAccent).replace(/"/g, '&quot;');
  // Return an <img> tag that falls back to inline SVG if the remote fetch fails
  return `<img src="${remoteUrl}" alt="${svgKey}" onerror="this.outerHTML='${fallback}'" style="width:100%;height:auto"/>`;
}
  const scene = SVG_SCENES[svgKey];
  return scene ? scene(svgAccent) : fallbackSvg(svgAccent);
}

/**
 * Get all available SVG keys.
 * @returns {string[]}
 */
export function getAllSvgKeys() {
  return Object.keys(SVG_SCENES);
}
