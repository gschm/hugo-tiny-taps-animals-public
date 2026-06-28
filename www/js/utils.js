/* =========================================================================
   Hugo.utils — tiny shared helpers used across every game.
   Exposed on a global `Hugo` namespace so it works with classic <script>
   tags (no ES module imports → runs straight from file://).
   ========================================================================= */
window.Hugo = window.Hugo || {};

Hugo.utils = (function () {
  'use strict';

  /** Random float in [min, max). */
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /** Random integer in [min, max] inclusive. */
  function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
  }

  /** Pick a random element from an array. */
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /** Fisher–Yates shuffle (returns a new array). */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /**
   * requestAnimationFrame loop helper.
   * Calls `fn(dtSeconds)` each frame and returns a stop() function so games
   * can cleanly cancel the loop in their stop() handler (no leaks/overlap).
   */
  function loop(fn) {
    var raf = 0;
    var last = performance.now();
    var running = true;

    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.05); // clamp big gaps (tab switch)
      last = now;
      fn(dt);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return function stop() {
      running = false;
      cancelAnimationFrame(raf);
    };
  }

  /**
   * Spawn a short-lived sparkle star burst at (x, y) within `container`.
   * Pure visual feedback; auto-removes itself after the CSS animation.
   */
  function sparkle(x, y, container) {
    var colors = ['#fff200', '#ff5da2', '#5ad1ff', '#7CFC00', '#ff9f1c'];
    for (var i = 0; i < 6; i++) {
      var s = document.createElement('div');
      s.className = 'sparkle';
      s.textContent = '✦';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.fontSize = randInt(18, 40) + 'px';
      s.style.color = pick(colors);
      // Fan the sparkles out in slightly different directions/timings.
      s.style.animationDelay = (i * 0.02) + 's';
      var angle = (i / 6) * Math.PI * 2;
      s.style.marginLeft = Math.cos(angle) * 30 + 'px';
      s.style.marginTop = Math.sin(angle) * 30 + 'px';
      container.appendChild(s);
      // Remove once the animation finishes.
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 700);
      })(s);
    }
  }

  /** Current size of the play area (the #app element fills the screen). */
  function viewport() {
    var app = document.getElementById('app');
    return { w: app.clientWidth, h: app.clientHeight };
  }

  /**
   * Read pointer coordinates relative to a container element from a
   * pointer/touch event. Used to place sparkles exactly under the finger.
   */
  function pointFrom(event, container) {
    var rect = container.getBoundingClientRect();
    var px = (event.clientX !== undefined) ? event.clientX
           : (event.touches && event.touches[0] ? event.touches[0].clientX : 0);
    var py = (event.clientY !== undefined) ? event.clientY
           : (event.touches && event.touches[0] ? event.touches[0].clientY : 0);
    return { x: px - rect.left, y: py - rect.top };
  }

  return {
    rand: rand,
    randInt: randInt,
    pick: pick,
    shuffle: shuffle,
    loop: loop,
    sparkle: sparkle,
    viewport: viewport,
    pointFrom: pointFrom
  };
})();
