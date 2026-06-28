/* =========================================================================
   Game 4 — Peekaboo

   A grid of objects (bushes 🌳 and clouds ☁️) each hide an animal. Tapping
   an object shrinks it away and pops the animal up with its sound. After a
   short delay the animal hides again behind a freshly-randomised object.
   ========================================================================= */
window.Hugo = window.Hugo || {};
Hugo.games = Hugo.games || {};

Hugo.games.peekaboo = (function () {
  'use strict';

  var screenEl = null;
  var timers = [];   // pending re-hide timeouts (cleared on stop)
  var COVERS = ['🌳', '☁️', '🌿', '⛰️', '🌷'];

  /** Build a single peekaboo cell with its own hide/reveal state. */
  function makeCell(grid) {
    var cell = {
      animal: Hugo.data.randomAnimal(),
      cover: Hugo.utils.pick(COVERS),
      open: false,
      el: null,
      coverEl: null,
      animalEl: null
    };

    var wrap = document.createElement('button');
    wrap.style.border = 'none';
    wrap.style.background = 'rgba(255,255,255,0.35)';
    wrap.style.borderRadius = '24px';
    wrap.style.position = 'relative';
    wrap.style.cursor = 'pointer';
    wrap.style.display = 'flex';
    wrap.style.alignItems = 'center';
    wrap.style.justifyContent = 'center';
    wrap.style.overflow = 'hidden';
    wrap.style.fontSize = 'clamp(44px, 16vmin, 120px)';

    // The hidden animal sits underneath the cover.
    var animalEl = document.createElement('span');
    animalEl.style.position = 'absolute';
    animalEl.style.transform = 'translate(-50%, -50%) scale(0.2)';
    animalEl.style.left = '50%';
    animalEl.style.top = '50%';
    animalEl.style.opacity = '0';
    animalEl.textContent = cell.animal.emoji;

    // The cover object on top.
    var coverEl = document.createElement('span');
    coverEl.style.position = 'relative';
    coverEl.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
    coverEl.textContent = cell.cover;

    wrap.appendChild(animalEl);
    wrap.appendChild(coverEl);

    cell.el = wrap;
    cell.coverEl = coverEl;
    cell.animalEl = animalEl;

    wrap.addEventListener('pointerdown', function (e) { reveal(e, cell); });
    grid.appendChild(wrap);
    return cell;
  }

  /** Reveal the animal in a cell, then re-hide after a pause. */
  function reveal(e, cell) {
    e.preventDefault();
    if (cell.open) return;
    cell.open = true;

    // Feedback.
    Hugo.audio.play('reveal');
    Hugo.audio.play(cell.animal.soundKey);
    var p = Hugo.utils.pointFrom(e, screenEl);
    Hugo.utils.sparkle(p.x, p.y, screenEl);

    // Cover shrinks away; animal pops up.
    cell.coverEl.style.transform = 'scale(0)';
    cell.coverEl.style.opacity = '0';
    cell.animalEl.style.opacity = '1';
    cell.animalEl.classList.add('is-revealing');

    // Re-hide after a couple of seconds with a new animal + cover.
    var t = setTimeout(function () {
      cell.animal = Hugo.data.randomAnimal();
      cell.cover = Hugo.utils.pick(COVERS);
      cell.animalEl.textContent = cell.animal.emoji;
      cell.animalEl.classList.remove('is-revealing');
      cell.animalEl.style.opacity = '0';
      cell.animalEl.style.transform = 'translate(-50%, -50%) scale(0.2)';
      cell.coverEl.textContent = cell.cover;
      cell.coverEl.style.transform = 'scale(1)';
      cell.coverEl.style.opacity = '1';
      cell.open = false;
    }, 1800);
    timers.push(t);
  }

  function start(container) {
    screenEl = container;

    var bg = document.createElement('div');
    bg.className = 'game__bg';
    bg.style.background = 'linear-gradient(160deg, #aee1ff 0%, #8ad97f 100%)';
    screenEl.appendChild(bg);

    // 2x3 grid of peekaboo cells.
    var grid = document.createElement('div');
    grid.style.position = 'absolute';
    grid.style.inset = '0';
    grid.style.zIndex = '10';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = '1fr 1fr';
    grid.style.gridTemplateRows = 'repeat(3, 1fr)';
    grid.style.gap = '12px';
    grid.style.padding = '88px 16px 24px';
    screenEl.appendChild(grid);

    for (var i = 0; i < 6; i++) makeCell(grid);
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    screenEl = null;
  }

  return { start: start, stop: stop };
})();
