/* =========================================================================
   Hugo.audio — sound for every tap.
   MVP uses synthesized Web Audio tones as placeholders. Real recorded sounds
   can be dropped into assets/sounds/ later and registered in SOUND_FILES with
   ZERO other code changes (see assets/sounds/README.md).
   ========================================================================= */
window.Hugo = window.Hugo || {};

Hugo.audio = (function () {
  'use strict';

  var ctx = null;          // shared AudioContext (created on first unlock)
  var unlocked = false;
  var buffers = {};        // soundKey -> decoded AudioBuffer (for real files)

  /* -----------------------------------------------------------------------
     REAL-FILE DROP-IN MAP.
     To use real audio: place a file in assets/sounds/ and add it here, e.g.
        cow: 'assets/sounds/cow.mp3'
     Any key present here is loaded and played instead of the synth version.
     Leave empty to use synthesized placeholders for everything.
     ----------------------------------------------------------------------- */
  var SOUND_FILES = {
    // cow: 'assets/sounds/cow.mp3',
    // lion: 'assets/sounds/lion.mp3',
  };

  /**
   * Synth "voice" profiles. Each soundKey maps to a little oscillator recipe.
   * Categories share a base style so farm/jungle/sea feel distinct, and a few
   * effect keys (pop, sparkle, reveal) are reused by multiple games.
   */
  var SYNTH = {
    // --- effects ---
    pop:     { type: 'sine',     freq: 660, slideTo: 180, dur: 0.18, gain: 0.5 },
    sparkle: { type: 'triangle', freq: 880, slideTo: 1760, dur: 0.22, gain: 0.35 },
    reveal:  { type: 'sine',     freq: 392, slideTo: 784, dur: 0.35, gain: 0.4 },
    // --- farm (warm, mid tones) ---
    cow:     { type: 'sawtooth', freq: 160, slideTo: 110, dur: 0.5, gain: 0.4 },
    pig:     { type: 'square',   freq: 240, slideTo: 200, dur: 0.3, gain: 0.35 },
    chicken: { type: 'triangle', freq: 700, slideTo: 900, dur: 0.25, gain: 0.3 },
    sheep:   { type: 'sawtooth', freq: 300, slideTo: 260, dur: 0.45, gain: 0.35 },
    horse:   { type: 'square',   freq: 180, slideTo: 320, dur: 0.4, gain: 0.35 },
    // --- jungle (bold, low-to-high) ---
    lion:    { type: 'sawtooth', freq: 120, slideTo: 90, dur: 0.6, gain: 0.45 },
    tiger:   { type: 'sawtooth', freq: 140, slideTo: 100, dur: 0.5, gain: 0.45 },
    monkey:  { type: 'square',   freq: 600, slideTo: 1000, dur: 0.25, gain: 0.3 },
    elephant:{ type: 'sawtooth', freq: 90, slideTo: 300, dur: 0.6, gain: 0.45 },
    giraffe: { type: 'triangle', freq: 330, slideTo: 280, dur: 0.4, gain: 0.3 },
    // --- sea (smooth, watery) ---
    octopus: { type: 'sine',     freq: 500, slideTo: 200, dur: 0.4, gain: 0.35 },
    fish:    { type: 'sine',     freq: 800, slideTo: 400, dur: 0.25, gain: 0.3 },
    whale:   { type: 'sine',     freq: 110, slideTo: 70, dur: 0.9, gain: 0.45 },
    crab:    { type: 'square',   freq: 450, slideTo: 600, dur: 0.2, gain: 0.3 },
    dolphin: { type: 'sine',     freq: 900, slideTo: 1600, dur: 0.3, gain: 0.35 }
  };

  /** Lazily create the AudioContext (must follow a user gesture on mobile). */
  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    return ctx;
  }

  /**
   * Unlock audio on the first user tap. Resumes a suspended context and
   * kicks off loading of any registered real-sound files.
   */
  function unlock() {
    if (unlocked) return;
    var c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    // Play a silent blip to fully unlock on iOS.
    var osc = c.createOscillator();
    var g = c.createGain();
    g.gain.value = 0;
    osc.connect(g).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.01);
    unlocked = true;
    loadFiles();
  }

  /** Fetch + decode any registered real-sound files (optional). */
  function loadFiles() {
    var c = ensureCtx();
    if (!c) return;
    Object.keys(SOUND_FILES).forEach(function (key) {
      if (buffers[key]) return;
      fetch(SOUND_FILES[key])
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (data) { return c.decodeAudioData(data); })
        .then(function (buf) { buffers[key] = buf; })
        .catch(function () { /* fall back to synth silently */ });
    });
  }

  /** Play a decoded real-file buffer. */
  function playBuffer(buf) {
    var c = ensureCtx();
    var src = c.createBufferSource();
    var g = c.createGain();
    g.gain.value = 0.9;
    src.buffer = buf;
    src.connect(g).connect(c.destination);
    src.start();
  }

  /** Synthesize a placeholder sound from a SYNTH recipe. */
  function playSynth(recipe) {
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime;
    var osc = c.createOscillator();
    var g = c.createGain();

    osc.type = recipe.type;
    osc.frequency.setValueAtTime(recipe.freq, now);
    // Pitch glide gives each animal a little character.
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(recipe.slideTo, 1), now + recipe.dur
    );

    // Quick attack, smooth decay envelope so it sounds soft, not clicky.
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(recipe.gain, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + recipe.dur);

    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + recipe.dur + 0.05);
  }

  /**
   * Public: play a sound by key.
   * Prefers a registered real file; otherwise synthesizes a placeholder.
   */
  function play(soundKey) {
    if (!unlocked) unlock();
    if (buffers[soundKey]) { playBuffer(buffers[soundKey]); return; }
    var recipe = SYNTH[soundKey];
    if (recipe) playSynth(recipe);
  }

  return { unlock: unlock, play: play };
})();
