/* =========================================================================
   Game 3 — Bubble Pop

   Bubbles spawn near the bottom and float gently upward, wobbling side to
   side. Tapping a bubble pops it (scale + fade) with a "pop" sound. Roughly
   1 in 6 bubbles hides an animal that is revealed when popped.
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.bubblePop = (function () {
  'use strict';

  var screenEl = null;
  var stopLoop = null;
  var spawnTimer = null;
  var bubbles = [];   // live bubble objects { el, x, y, r, vy, drift, phase, animal }
  var score = 0;
  var numEl = null;       // the <span> holding the current count
  var counterEl = null;   // the whole counter pill (pulsed during the celebration)

  // Reaching this score triggers a one-off celebration moment (per session).
  var MILESTONE = 1000;
  var celebrated = false;       // has the milestone celebration already fired?
  var celebrateTimers = [];     // pending celebration timeouts, cleared on teardown

  // Confetti emoji + the synth keys used for the ascending fanfare chime.
  var CONFETTI = ['🎉', '🎊', '⭐', '🌟', '✨', '🎈'];

  /** Create one bubble (occasionally containing an animal). */
  function spawnBubble() {
    var vp = Hugo.utils.viewport();
    var r = Hugo.utils.rand(45, 85);
    var hasAnimal = Math.random() < 1 / 6;
    var animal = hasAnimal ? Hugo.data.randomAnimal() : null;

    var el = document.createElement('div');
    el.style.position = 'absolute';
    el.style.zIndex = '10';
    el.style.width = (r * 2) + 'px';
    el.style.height = (r * 2) + 'px';
    el.style.borderRadius = '50%';
    el.style.transform = 'translate(-50%, -50%)';
    el.style.cursor = 'pointer';
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    el.style.fontSize = r + 'px';
    // Glassy bubble look via a radial gradient + soft ring.
    el.style.background =
      'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9) 0%, ' +
      'rgba(255,255,255,0.25) 30%, rgba(120,200,255,0.35) 70%, rgba(80,160,230,0.4) 100%)';
    el.style.boxShadow = 'inset 0 0 18px rgba(255,255,255,0.6), 0 4px 12px rgba(0,0,0,0.12)';
    if (animal) el.textContent = animal.emoji;

    var b = {
      el: el,
      x: Hugo.utils.rand(r, vp.w - r),
      y: vp.h + r,
      r: r,
      vy: Hugo.utils.rand(50, 100),     // upward speed (px/sec)
      drift: Hugo.utils.rand(-25, 25),  // horizontal wobble amplitude source
      phase: Hugo.utils.rand(0, Math.PI * 2),
      animal: animal,
      popped: false
    };

    el.addEventListener('pointerdown', function (e) { pop(e, b); });
    screenEl.appendChild(el);
    bubbles.push(b);
  }

  /** Pop a bubble: feedback, then remove (or briefly reveal its animal). */
  function pop(e, b) {
    if (b.popped) return;
    b.popped = true;
    e.preventDefault();

    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    if (b.animal) {
      // Reveal the hidden animal with its sound, then float it away.
      Hugo.audio.play('reveal');
      Hugo.audio.play(b.animal.soundKey);
      b.el.classList.add('is-revealing');
      b.el.style.background = 'none';
      b.el.style.boxShadow = 'none';
      setTimeout(function () { removeBubble(b); }, 700);
    } else {
      Hugo.audio.play('pop');
      b.el.classList.add('is-popping');
      setTimeout(function () { removeBubble(b); }, 300);
    }

    addPoints(b.animal ? 10 : 1); // bubbles with something inside are worth more
  }

  /** Bump the score by the given amount and animate the counter. */
  function addPoints(points) {
    score += points;
    if (!numEl) return;
    numEl.textContent = score;
    numEl.classList.remove('is-bumping');
    void numEl.offsetWidth; // force reflow so the bump replays each time
    numEl.classList.add('is-bumping');

    // First time we cross the milestone this session: throw a little party.
    if (!celebrated && score >= MILESTONE) {
      celebrated = true;
      celebrate();
    }
  }

  /**
   * One-off milestone celebration: a non-blocking shower of confetti, an
   * ascending fanfare chime, and a big pulse on the counter. The game keeps
   * running underneath (the overlay ignores pointer events), so taps still
   * pop bubbles throughout.
   */
  function celebrate() {
    // --- confetti overlay ---
    var layer = document.createElement('div');
    layer.className = 'celebrate-layer';
    for (var i = 0; i < 24; i++) {
      var piece = document.createElement('span');
      piece.className = 'confetti';
      piece.textContent = CONFETTI[i % CONFETTI.length];
      piece.style.left = Hugo.utils.rand(0, 100) + '%';
      piece.style.setProperty('--drift', Hugo.utils.rand(-60, 60) + 'px');
      piece.style.animationDelay = Hugo.utils.rand(0, 600) + 'ms';
      piece.style.animationDuration = Hugo.utils.rand(2000, 3500) + 'ms';
      layer.appendChild(piece);
    }
    screenEl.appendChild(layer);

    // --- ascending fanfare chime (reuses existing synth voices) ---
    Hugo.audio.play('reveal');
    celebrateTimers.push(setTimeout(function () { Hugo.audio.play('sparkle'); }, 140));
    celebrateTimers.push(setTimeout(function () { Hugo.audio.play('sparkle'); }, 280));

    // --- big counter pulse ---
    if (counterEl) {
      counterEl.classList.remove('is-celebrating');
      void counterEl.offsetWidth; // force reflow so the pulse plays
      counterEl.classList.add('is-celebrating');
    }

    // --- cleanup once the confetti has fallen ---
    celebrateTimers.push(setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (counterEl) counterEl.classList.remove('is-celebrating');
    }, 3500));
  }

  function removeBubble(b) {
    if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
    var i = bubbles.indexOf(b);
    if (i >= 0) bubbles.splice(i, 1);
  }

  function start(container) {
    screenEl = container;

    var bg = document.createElement('div');
    bg.className = 'game__bg';
    bg.style.background = 'linear-gradient(160deg, #56ccf2 0%, #2a73c9 100%)';
    screenEl.appendChild(bg);

    // Score counter pill (🫧 + number), top-right.
    score = 0;
    celebrated = false;
    celebrateTimers = [];
    counterEl = document.createElement('div');
    counterEl.className = 'counter';
    counterEl.innerHTML = '🫧 <span class="counter__num">0</span>';
    screenEl.appendChild(counterEl);
    numEl = counterEl.querySelector('.counter__num');

    // Spawn a new bubble periodically.
    spawnTimer = setInterval(spawnBubble, 700);
    spawnBubble();

    // Drift bubbles upward; recycle any that float off the top.
    stopLoop = Hugo.utils.loop(function (dt) {
      var t = performance.now() / 1000;
      for (var i = bubbles.length - 1; i >= 0; i--) {
        var b = bubbles[i];
        if (b.popped) continue;
        b.y -= b.vy * dt;
        var wobble = Math.sin(t * 2 + b.phase) * b.drift;
        b.el.style.left = (b.x + wobble) + 'px';
        b.el.style.top = b.y + 'px';
        if (b.y < -b.r) removeBubble(b); // gone off the top
      }
    });
  }

  function stop() {
    if (spawnTimer) { clearInterval(spawnTimer); spawnTimer = null; }
    if (stopLoop) { stopLoop(); stopLoop = null; }
    // Cancel any pending celebration timers and drop the overlay if mid-party.
    celebrateTimers.forEach(clearTimeout);
    celebrateTimers = [];
    if (screenEl) {
      var layer = screenEl.querySelector('.celebrate-layer');
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    }
    celebrated = false;
    bubbles = [];
    score = 0;
    screenEl = numEl = counterEl = null;
  }

  return { start: start, stop: stop };
})();
