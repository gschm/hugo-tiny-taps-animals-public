/* =========================================================================
   Hugo.screens — the router / screen manager.
   Owns the single #app container, renders the home grid, and swaps games
   in and out. Guarantees the previous game's stop() runs before the next
   game's start(), so animation loops and timers never leak or overlap.
   ========================================================================= */
window.Hugo = window.Hugo || {};

Hugo.screens = (function () {
  'use strict';

  var root = null;        // the #app element
  var current = null;     // currently active game module (or null on home)

  /** The 6 mini-games shown on the home screen. */
  var GAMES = [
    { id: 'animalTap',    icon: '🐘', label: 'Animal Tap',    cls: 'tile--1' },
    { id: 'animalSounds', icon: '🔊', label: 'Animal Sounds', cls: 'tile--2' },
    { id: 'bubblePop',    icon: '🫧', label: 'Bubble Pop',    cls: 'tile--3' },
    { id: 'peekaboo',     icon: '🌳', label: 'Peekaboo',      cls: 'tile--4' },
    { id: 'balloonChase', icon: '🎈', label: 'Balloon Chase', cls: 'tile--5' },
    { id: 'justButton',   icon: '🔘', label: 'Just a Button', cls: 'tile--6' }
  ];

  /** Bootstrap: store the root element and show the home screen. */
  function init(rootEl) {
    root = rootEl;
    show('home');
  }

  /** Stop the active game (if any) and clear the screen. */
  function teardown() {
    if (current && typeof current.stop === 'function') {
      try { current.stop(); } catch (e) { /* ignore */ }
    }
    current = null;
    root.innerHTML = '';
  }

  /**
   * Show a screen by id: 'home' renders the grid; any game id loads that
   * game from Hugo.games. Audio is unlocked on this first user gesture.
   */
  function show(id) {
    Hugo.audio.unlock();
    teardown();

    if (id === 'home') {
      renderHome();
      return;
    }

    var game = Hugo.games[id];
    if (!game) { renderHome(); return; }

    // Build the game's screen wrapper with a shared Home button.
    var screen = document.createElement('div');
    screen.className = 'screen game';

    var homeBtn = document.createElement('button');
    homeBtn.className = 'home-btn';
    homeBtn.setAttribute('aria-label', 'Home');
    homeBtn.textContent = '🏠';
    homeBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      show('home');
    });

    root.appendChild(screen);
    screen.appendChild(homeBtn);

    current = game;
    game.start(screen);
  }

  /** Render the colourful home grid of game tiles. */
  function renderHome() {
    var home = document.createElement('div');
    home.className = 'screen home';

    var title = document.createElement('h1');
    title.className = 'home__title';
    title.textContent = "Hugo's Taps 🦁";

    var grid = document.createElement('div');
    grid.className = 'home__grid';

    GAMES.forEach(function (g) {
      var tile = document.createElement('button');
      tile.className = 'tile ' + g.cls;
      tile.innerHTML =
        '<span class="tile__icon">' + g.icon + '</span>' +
        '<span class="tile__label">' + g.label + '</span>';
      // pointerdown = instant, lag-free response for impatient little fingers.
      tile.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        Hugo.audio.play('sparkle');
        show(g.id);
      });
      grid.appendChild(tile);
    });

    // Small, low-key "i" for grown-ups — a toddler can ignore it.
    var info = document.createElement('button');
    info.className = 'home__info';
    info.setAttribute('aria-label', 'About this app');
    info.textContent = 'i';
    info.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      showInfo();
    });

    home.appendChild(title);
    home.appendChild(grid);
    home.appendChild(info);
    root.appendChild(home);
  }

  /** The parent-facing "About" message, one entry per paragraph. */
  var ABOUT = [
    'Made with love — and completely free.',
    'This is a personal project I built for my one-year-old, Hugo, after ' +
      'realising there weren’t enough good free apps with games simple ' +
      'enough for a first-time baby user.',
    'No ads. No accounts. No purchases. Just taps. 💛'
  ];

  /** Remove the About overlay if it's open. */
  function closeInfo() {
    var overlay = root.querySelector('.info-overlay');
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  /** Show the About card over the home screen. Tap the backdrop or ✕ to close. */
  function showInfo() {
    Hugo.audio.play('reveal'); // soft confirmation, consistent with the tiles

    var overlay = document.createElement('div');
    overlay.className = 'info-overlay';
    // Tapping the dim backdrop closes; the card stops propagation below.
    overlay.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      closeInfo();
    });

    var card = document.createElement('div');
    card.className = 'info-card';
    // Reading the message shouldn't dismiss it — only backdrop / ✕ do.
    card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

    var close = document.createElement('button');
    close.className = 'info-card__close';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '✕';
    close.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeInfo();
    });

    var heading = document.createElement('h2');
    heading.className = 'info-card__title';
    heading.textContent = "Hugo's Taps 🦁";

    card.appendChild(close);
    card.appendChild(heading);
    ABOUT.forEach(function (text) {
      var p = document.createElement('p');
      p.className = 'info-card__text';
      p.textContent = text;
      card.appendChild(p);
    });

    overlay.appendChild(card);
    root.appendChild(overlay);
  }

  return { init: init, show: show };
})();
