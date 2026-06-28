/* =========================================================================
   Game 2 — Animal Sounds

   One big animal pops up at a random spot. Tapping it plays that animal's
   sound with a squash-bounce + sparkle, then the next animal pops up
   somewhere else on the screen. Calm, focused, and endlessly repeatable —
   great for the youngest tappers learning cause and effect.
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.animalSounds = (function () {
  'use strict';

  var screenEl = null;
  var animalEl = null;      // outer: positioning + one-shot bounce/reveal
  var faceEl = null;        // inner: holds the emoji + continuous idle wiggle
  var current = null;       // the currently-shown animal
  var respawnTimer = null;  // pending "show next animal" timeout
  var lastX = null;         // previous position, so each jump lands far away
  var lastY = null;

  /**
   * Place the animal FAR from its previous spot — roughly the opposite side
   * (bottom-left → top-right, etc.) but with jitter so it isn't predictable.
   * Falls back to a random spot for the very first placement.
   */
  function placeFar() {
    var vp = Hugo.utils.viewport();
    var m = 130; // margin so the large emoji never clips off-screen

    // First placement: just pick a random safe spot.
    if (lastX === null) {
      lastX = Hugo.utils.rand(m, vp.w - m);
      lastY = Hugo.utils.rand(m, vp.h - m);
      apply(lastX, lastY);
      return;
    }

    var minDist = 0.45 * Math.hypot(vp.w, vp.h); // demand a big visible leap

    // Aim at the OPPOSITE extreme corner from the current quadrant (so it's
    // always far, even when starting near the centre), then jitter for variety.
    var targetX = lastX < vp.w / 2 ? vp.w - m : m;
    var targetY = lastY < vp.h / 2 ? vp.h - m : m;

    var best = null, bestD = -1;
    for (var i = 0; i < 16; i++) {
      var tx = targetX + Hugo.utils.rand(-vp.w * 0.28, vp.w * 0.28);
      var ty = targetY + Hugo.utils.rand(-vp.h * 0.22, vp.h * 0.22);
      var x = Math.min(Math.max(tx, m), vp.w - m);
      var y = Math.min(Math.max(ty, m), vp.h - m);
      if (x < 150 && y < 150) continue; // skip Home-button corner
      var d = Math.hypot(x - lastX, y - lastY);
      if (d >= minDist) { best = { x: x, y: y }; break; }
      if (d > bestD) { bestD = d; best = { x: x, y: y }; }
    }
    if (!best) best = { x: targetX, y: targetY };

    lastX = best.x; lastY = best.y;
    apply(lastX, lastY);
  }

  /** Position the animal element at (x, y). */
  function apply(x, y) {
    animalEl.style.left = x + 'px';
    animalEl.style.top = y + 'px';
  }

  /** Show a fresh random animal at a new spot with a pop-in animation. */
  function showAnimal() {
    current = Hugo.data.randomAnimal();
    faceEl.textContent = current.emoji;
    placeFar();
    // Replay the reveal "pop in" each time.
    animalEl.classList.remove('is-bouncing', 'is-revealing');
    void animalEl.offsetWidth;
    animalEl.classList.add('is-revealing');
  }

  /** Tap: play sound + feedback, then relocate with a new animal. */
  function onTap(e) {
    e.preventDefault();
    e.stopPropagation();

    Hugo.audio.play(current.soundKey);
    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    // Squash-bounce feedback.
    animalEl.classList.remove('is-revealing', 'is-bouncing');
    void animalEl.offsetWidth;
    animalEl.classList.add('is-bouncing');

    // After a short beat, the next animal pops up elsewhere.
    if (respawnTimer) clearTimeout(respawnTimer);
    respawnTimer = setTimeout(showAnimal, 350);
  }

  function start(container) {
    screenEl = container;

    var bg = document.createElement('div');
    bg.className = 'game__bg';
    bg.style.background = 'linear-gradient(160deg, #ffe0f0 0%, #b8f0ff 100%)';
    screenEl.appendChild(bg);

    animalEl = document.createElement('div');
    animalEl.className = 'critter';
    animalEl.addEventListener('pointerdown', onTap);

    // Inner face carries the emoji and the always-on idle wiggle/bob.
    faceEl = document.createElement('span');
    faceEl.className = 'is-idle';
    animalEl.appendChild(faceEl);

    screenEl.appendChild(animalEl);

    showAnimal();
  }

  function stop() {
    if (respawnTimer) { clearTimeout(respawnTimer); respawnTimer = null; }
    lastX = lastY = null;
    screenEl = animalEl = faceEl = current = null;
  }

  return { start: start, stop: stop };
})();
