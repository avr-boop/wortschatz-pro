/**
 * WortSchatz Pro — Audio Player
 * Uses Web Speech API (SpeechSynthesis) with de-DE voice.
 * Provides Play, Stop, and Speed control (0.75×, 1×, 1.25×).
 */

/** @type {SpeechSynthesisUtterance|null} */
let currentUtterance = null;

/** @type {number} */
let currentSpeed = 1.0;

/** @type {HTMLElement|null} */
let activeButton = null;

const SPEEDS = [0.75, 1.0, 1.25];

/**
 * Find the best available de-DE voice.
 * Falls back to any 'de' voice if de-DE not found.
 * @returns {SpeechSynthesisVoice|null}
 */
function getGermanVoice() {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(v => v.lang === 'de-DE') ||
    voices.find(v => v.lang.startsWith('de')) ||
    null
  );
}

/**
 * Stop any currently playing speech.
 */
export function stopAudio() {
  window.speechSynthesis.cancel();
  if (activeButton) {
    activeButton.classList.remove('playing');
    updateButtonLabel(activeButton, false);
    activeButton = null;
  }
  currentUtterance = null;
}

/**
 * Update button visual state.
 * @param {HTMLElement} btn
 * @param {boolean} playing
 */
function updateButtonLabel(btn, playing) {
  const textNode = btn.querySelector('.audio-btn-text');
  if (textNode) {
    textNode.textContent = playing ? 'Stopp' : 'Anhören';
  }
}

/**
 * Speak a German text string using the Web Speech API.
 * If currently playing the same button, toggles stop.
 * @param {string} text - German text to speak
 * @param {HTMLElement} triggerBtn - The button that triggered playback
 */
export function speakGerman(text, triggerBtn) {
  // If clicking same button, toggle stop
  if (activeButton === triggerBtn && window.speechSynthesis.speaking) {
    stopAudio();
    return;
  }

  // Stop any other playing audio
  stopAudio();

  if (!('speechSynthesis' in window)) {
    showAudioError(triggerBtn);
    return;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'de-DE';
  utter.rate = currentSpeed;
  utter.pitch = 1.0;
  utter.volume = 1.0;

  // Assign voice if available
  const voice = getGermanVoice();
  if (voice) utter.voice = voice;

  utter.onstart = () => {
    triggerBtn.classList.add('playing');
    updateButtonLabel(triggerBtn, true);
    activeButton = triggerBtn;
  };

  utter.onend = () => {
    triggerBtn.classList.remove('playing');
    updateButtonLabel(triggerBtn, false);
    activeButton = null;
    currentUtterance = null;
  };

  utter.onerror = (e) => {
    console.warn('SpeechSynthesis error:', e.error);
    triggerBtn.classList.remove('playing');
    updateButtonLabel(triggerBtn, false);
    activeButton = null;
    currentUtterance = null;
  };

  currentUtterance = utter;

  // Chrome bug workaround: cancel before speak
  window.speechSynthesis.cancel();
  setTimeout(() => {
    window.speechSynthesis.speak(utter);
  }, 50);
}

/**
 * Show audio unavailable state on button.
 * @param {HTMLElement} btn
 */
function showAudioError(btn) {
  const textNode = btn.querySelector('.audio-btn-text');
  if (textNode) {
    textNode.textContent = 'Nicht verfügbar';
  }
  btn.disabled = true;
  setTimeout(() => {
    if (textNode) textNode.textContent = 'Anhören';
    btn.disabled = false;
  }, 2000);
}

/**
 * Cycle to next speed setting and update all speed buttons.
 * @returns {number} new speed
 */
export function cycleSpeed() {
  const idx = SPEEDS.indexOf(currentSpeed);
  currentSpeed = SPEEDS[(idx + 1) % SPEEDS.length];

  // If currently speaking, restart with new rate
  if (currentUtterance && window.speechSynthesis.speaking && activeButton) {
    const text = currentUtterance.text;
    const btn = activeButton;
    stopAudio();
    setTimeout(() => speakGerman(text, btn), 100);
  }

  return currentSpeed;
}

/**
 * Get current playback speed.
 * @returns {number}
 */
export function getCurrentSpeed() {
  return currentSpeed;
}

/**
 * Create an audio control cluster HTML string for a word entry.
 * Returns the outer HTML for the audio play button and speed button.
 * @param {string} text - example_de text to speak
 * @param {string} wordId - unique word ID for button IDs
 * @returns {string} HTML string
 */
export function createAudioControls(text, wordId) {
  return `
    <button
      class="audio-btn"
      id="audio-btn-${wordId}"
      data-text="${text.replace(/"/g, '&quot;')}"
      data-word-id="${wordId}"
      aria-label="Beispielsatz auf Deutsch anhören"
      title="Deutschen Beispielsatz vorlesen lassen"
    >
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <polygon points="5,3 19,10 5,17" fill="currentColor" stroke="none"/>
      </svg>
      <span class="audio-waveform" aria-hidden="true">
        <span class="audio-bar"></span>
        <span class="audio-bar"></span>
        <span class="audio-bar"></span>
        <span class="audio-bar"></span>
      </span>
      <span class="audio-btn-text">Anhören</span>
    </button>
    <button
      class="speed-btn"
      id="speed-btn-${wordId}"
      data-word-id="${wordId}"
      aria-label="Wiedergabegeschwindigkeit ändern"
      title="Geschwindigkeit: 0.75× / 1× / 1.25×"
    >1×</button>
  `;
}

/**
 * Initialize audio event delegation on a container.
 * Handles clicks on .audio-btn and .speed-btn elements.
 * @param {HTMLElement} container
 */
export function initAudioDelegation(container) {
  container.addEventListener('click', (e) => {
    // Handle audio play button
    const audioBtn = e.target.closest('.audio-btn');
    if (audioBtn) {
      e.stopPropagation(); // Don't flip card
      const text = audioBtn.dataset.text;
      if (text) speakGerman(text, audioBtn);
      return;
    }

    // Handle speed button
    const speedBtn = e.target.closest('.speed-btn');
    if (speedBtn) {
      e.stopPropagation();
      const newSpeed = cycleSpeed();
      // Update all visible speed buttons
      document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.textContent = newSpeed === 1.0 ? '1×' : newSpeed === 0.75 ? '¾×' : '¼×';
        btn.textContent = formatSpeed(newSpeed);
      });
    }
  });
}

/**
 * Format speed for display.
 * @param {number} speed
 * @returns {string}
 */
function formatSpeed(speed) {
  if (speed === 0.75) return '¾×';
  if (speed === 1.25) return '1¼×';
  return '1×';
}

// Preload voices when they become available
if ('speechSynthesis' in window) {
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => {
      // Voices loaded, nothing to do — getGermanVoice() will find them
    };
  }
  // Initial load attempt
  window.speechSynthesis.getVoices();
}
