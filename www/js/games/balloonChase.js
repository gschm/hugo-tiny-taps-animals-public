/* =========================================================================
   Game 5 — Balloon Chase

   Colourful balloons drift slowly up and across the screen. Tapping a
   balloon pops it (pop sound + sparkle) and adds a ⭐ to the score row at
   the top — a wordless, number-free tally that pre-readers can enjoy.
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.balloonChase = (function () {
  'use strict';

  var screenEl = null;
  var scoreEl = null;
  var stopLoop = null;
  var spawnTimer = null;
  var balloons = [];
  var score = 0;

  // Balloon hues (applied to the 🎈 emoji via hue-rotate for variety).
  var HUES = [0, 40, 90, 160, 200, 260, 300];

  function spawnBalloon() {
    var vp = Hugo.utils.viewport();
    var size = Hugo.utils.rand(70, 120);

    var el = document.createElement('div');
    el.className = 'critter';
    el.style.fontSize = size + 'px';
    el.textContent = '🎈';
    el.style.filter = 'hue-rotate(' + Hugo.utils.pick(HUES) + 'deg)';

    var b = {
      el: el,
      x: Hugo.utils.rand(size, vp.w - size),
      y: vp.h + size,
      vy: Hugo.utils.rand(35, 70),      // slow rise
      drift: Hugo.utils.rand(-20, 20),  // sideways wobble amplitude
      phase: Hugo.utils.rand(0, Math.PI * 2),
      popped: false
    };

    el.addEventListener('pointerdown', function (e) { pop(e, b); });
    screenEl.appendChild(el);
    balloons.push(b);
  }

  function pop(e, b) {
    if (b.popped) return;
    b.popped = true;
    e.preventDefault();

    Hugo.audio.play('pop');
    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    b.el.classList.add('is-popping');
    setTimeout(function () { removeBalloon(b); }, 300);

    addStar();
  }

  function removeBalloon(b) {
    if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
    var i = balloons.indexOf(b);
    if (i >= 0) balloons.splice(i, 1);
  }

  /** Add a star to the wordless score row (keeps the last ~12 visible). */
  function addStar() {
    score++;
    var star = document.createElement('span');
    star.className = 'score__star';
    star.textContent = '⭐';
    scoreEl.appendChild(star);
    while (scoreEl.children.length > 12) {
      scoreEl.removeChild(scoreEl.firstChild);
    }
  }

  function start(container) {
    screenEl = container;

    var bg = document.createElement('div');
    bg.className = 'game__bg';
    bg.style.background = 'linear-gradient(160deg, #ffd23f 0%, #ff7eb3 100%)';
    screenEl.appendChild(bg);

    scoreEl = document.createElement('div');
    scoreEl.className = 'score';
    screenEl.appendChild(scoreEl);

    spawnTimer = setInterval(spawnBalloon, 900);
    spawnBalloon();

    stopLoop = Hugo.utils.loop(function (dt) {
      var t = performance.now() / 1000;
      for (var i = balloons.length - 1; i >= 0; i--) {
        var b = balloons[i];
        if (b.popped) continue;
        b.y -= b.vy * dt;
        var wobble = Math.sin(t * 1.5 + b.phase) * b.drift;
        b.el.style.left = (b.x + wobble) + 'px';
        b.el.style.top = b.y + 'px';
        if (b.y < -b.el.offsetHeight) removeBalloon(b);
      }
    });
  }

  function stop() {
    if (spawnTimer) { clearInterval(spawnTimer); spawnTimer = null; }
    if (stopLoop) { stopLoop(); stopLoop = null; }
    balloons = [];
    score = 0;
    screenEl = scoreEl = null;
  }

  return { start: start, stop: stop };
})();
