/* =========================================================================
   Game 6 — Just a Button

   The simplest toy of them all: one big button in the middle of the screen.
   Tap it and it reacts — a pop sound, a squash-bounce, a sparkle burst, and
   a fresh happy colour every press. No movement, no goals, no loop; pure
   cause-and-effect for the very youngest tappers.
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.justButton = (function () {
  'use strict';

  var screenEl = null;
  var btnEl = null;
  var colorIndex = 0;

  // A little rotation of bright, chunky button colours.
  var COLORS = ['#ff6b6b', '#4ecdc4', '#5567ff', '#2bb673', '#c44dff', '#ff9f1c'];

  /** Paint the button with the next colour in the palette. */
  function nextColor() {
    colorIndex = (colorIndex + 1) % COLORS.length;
    btnEl.style.background = COLORS[colorIndex];
  }

  /** Tap: pop sound + sparkle + squash-bounce + a fresh colour. */
  function onTap(e) {
    e.preventDefault();
    e.stopPropagation();

    Hugo.audio.play('pop');
    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    // Replay the squash-bounce each tap.
    btnEl.classList.remove('is-bouncing');
    void btnEl.offsetWidth; // force reflow so the animation restarts
    btnEl.classList.add('is-bouncing');

    nextColor();
  }

  function start(container) {
    screenEl = container;

    var bg = document.createElement('div');
    bg.className = 'game__bg';
    bg.style.background = 'linear-gradient(160deg, #fff3b0 0%, #ffd6e0 100%)';
    screenEl.appendChild(bg);

    btnEl = document.createElement('button');
    btnEl.className = 'big-button';
    btnEl.setAttribute('aria-label', 'Tap the button');
    btnEl.style.background = COLORS[colorIndex];
    btnEl.addEventListener('pointerdown', onTap);

    screenEl.appendChild(btnEl);
  }

  function stop() {
    screenEl = btnEl = null;
    colorIndex = 0;
  }

  return { start: start, stop: stop };
})();
