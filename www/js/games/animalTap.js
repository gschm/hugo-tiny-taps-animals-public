/* =========================================================================
   Game 1 — Animal Tap  (the flagship, fully built)

   One big animal wanders slowly around the screen, bouncing off the edges.
   Tapping it: squash-bounce, plays its sound, sparkles at the touch point,
   then swaps in a new random animal and recolours the sky to match its
   habitat (farm / jungle / sea).
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.animalTap = (function () {
  'use strict';

  var stopLoop = null;   // rAF stop handle
  var screenEl = null;
  var bgEl = null;
  var critterEl = null;

  var DASH_SPEED = 900;  // px/sec burst when the animal speeds away on tap
  var DECEL = 1100;      // px/sec² — how quickly the dash eases back to a wander

  // Movement state (position in px, velocity in px/sec; `base` = calm speed).
  var state = { x: 0, y: 0, vx: 0, vy: 0, base: 60, animal: null, margin: 120 };

  /** Paint the sky gradient for an animal's category. */
  function setSky(animal) {
    var pair = Hugo.data.skies[animal.category] || ['#aee1ff', '#d9f7c4'];
    bgEl.style.background =
      'linear-gradient(160deg, ' + pair[0] + ' 0%, ' + pair[1] + ' 100%)';
  }

  /** Choose a fresh random animal and update emoji + sky. */
  function nextAnimal() {
    state.animal = Hugo.data.randomAnimal();
    critterEl.textContent = state.animal.emoji;
    setSky(state.animal);
  }

  /** Give the wandering animal a new gentle, slow velocity. */
  function reroll() {
    state.base = Hugo.utils.rand(45, 85); // px/sec — calm, toddler-friendly
    var angle = Hugo.utils.rand(0, Math.PI * 2);
    state.vx = Math.cos(angle) * state.base;
    state.vy = Math.sin(angle) * state.base;
  }

  /** Send the animal speeding off in the OPPOSITE direction to its travel. */
  function dashAway() {
    var sp = Math.hypot(state.vx, state.vy);
    var dirx, diry;
    if (sp < 1) { // was basically still — pick any direction
      var a = Hugo.utils.rand(0, Math.PI * 2);
      dirx = Math.cos(a); diry = Math.sin(a);
    } else {
      dirx = state.vx / sp; diry = state.vy / sp;
    }
    // Reverse direction, big burst of speed (the loop eases it back to `base`).
    state.vx = -dirx * DASH_SPEED;
    state.vy = -diry * DASH_SPEED;
  }

  /** Handle a tap on the animal. */
  function onTap(e) {
    e.preventDefault();
    e.stopPropagation();

    // Sound + sparkle feedback at the finger.
    Hugo.audio.play(state.animal.soundKey);
    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    // Restart the squash-bounce animation.
    critterEl.classList.remove('is-bouncing');
    void critterEl.offsetWidth; // force reflow so the animation replays
    critterEl.classList.add('is-bouncing');

    // After a beat, swap to a new animal that speeds away the opposite way.
    setTimeout(function () {
      nextAnimal();
      dashAway();
    }, 250);
  }

  function start(container) {
    screenEl = container;

    // Background layer.
    bgEl = document.createElement('div');
    bgEl.className = 'game__bg';
    screenEl.appendChild(bgEl);

    // The wandering animal.
    critterEl = document.createElement('div');
    critterEl.className = 'critter';
    screenEl.appendChild(critterEl);
    critterEl.addEventListener('pointerdown', onTap);

    // Initial placement in the centre.
    var vp = Hugo.utils.viewport();
    state.x = vp.w / 2;
    state.y = vp.h / 2;
    nextAnimal();
    reroll();

    // Animation loop: move + bounce off walls.
    stopLoop = Hugo.utils.loop(function (dt) {
      var v = Hugo.utils.viewport();
      var m = state.margin;

      // Ease an after-tap dash back down to the calm wandering speed.
      var sp = Math.hypot(state.vx, state.vy);
      if (sp > state.base) {
        var ns = Math.max(state.base, sp - DECEL * dt);
        var k = ns / sp;
        state.vx *= k; state.vy *= k;
      }

      state.x += state.vx * dt;
      state.y += state.vy * dt;

      // Bounce within a margin so the big emoji never clips off-screen.
      if (state.x < m) { state.x = m; state.vx = Math.abs(state.vx); }
      if (state.x > v.w - m) { state.x = v.w - m; state.vx = -Math.abs(state.vx); }
      if (state.y < m) { state.y = m; state.vy = Math.abs(state.vy); }
      if (state.y > v.h - m) { state.y = v.h - m; state.vy = -Math.abs(state.vy); }

      critterEl.style.left = state.x + 'px';
      critterEl.style.top = state.y + 'px';
    });
  }

  function stop() {
    if (stopLoop) { stopLoop(); stopLoop = null; }
    screenEl = bgEl = critterEl = null;
  }

  return { start: start, stop: stop };
})();
