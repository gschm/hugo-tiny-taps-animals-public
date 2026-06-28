/* =========================================================================
   Hugo.data — the animal cast.
   Each animal: { emoji, name, soundKey, category }.
   soundKey maps into Hugo.audio's SYNTH / SOUND_FILES tables.
   `name` is exposed for future speech/labels but NOT shown to pre-readers.
   ========================================================================= */
window.Hugo = window.Hugo || {};

Hugo.data = (function () {
  'use strict';

  var animals = [
    // --- farm ---
    { emoji: '🐄', name: 'Cow',      soundKey: 'cow',      category: 'farm' },
    { emoji: '🐷', name: 'Pig',      soundKey: 'pig',      category: 'farm' },
    { emoji: '🐔', name: 'Chicken',  soundKey: 'chicken',  category: 'farm' },
    { emoji: '🐑', name: 'Sheep',    soundKey: 'sheep',    category: 'farm' },
    { emoji: '🐴', name: 'Horse',    soundKey: 'horse',    category: 'farm' },
    // --- jungle ---
    { emoji: '🦁', name: 'Lion',     soundKey: 'lion',     category: 'jungle' },
    { emoji: '🐯', name: 'Tiger',    soundKey: 'tiger',    category: 'jungle' },
    { emoji: '🐵', name: 'Monkey',   soundKey: 'monkey',   category: 'jungle' },
    { emoji: '🐘', name: 'Elephant', soundKey: 'elephant', category: 'jungle' },
    { emoji: '🦒', name: 'Giraffe',  soundKey: 'giraffe',  category: 'jungle' },
    // --- sea ---
    { emoji: '🐙', name: 'Octopus',  soundKey: 'octopus',  category: 'sea' },
    { emoji: '🐠', name: 'Fish',     soundKey: 'fish',     category: 'sea' },
    { emoji: '🐳', name: 'Whale',    soundKey: 'whale',    category: 'sea' },
    { emoji: '🦀', name: 'Crab',     soundKey: 'crab',     category: 'sea' },
    { emoji: '🐬', name: 'Dolphin',  soundKey: 'dolphin',  category: 'sea' }
  ];

  /** Sky gradient pairs, indexed by category, for game backgrounds. */
  var skies = {
    farm:   ['#aee1ff', '#d9f7c4'], // blue sky over green
    jungle: ['#bff0d4', '#5fa86b'], // leafy greens
    sea:    ['#9be7ff', '#2a73c9']  // ocean blues
  };

  /** All animals in a single category. */
  function byCategory(cat) {
    return animals.filter(function (a) { return a.category === cat; });
  }

  /** A random animal across all categories. */
  function randomAnimal() {
    return Hugo.utils.pick(animals);
  }

  /** N distinct random animals (for grids). */
  function randomSet(n) {
    return Hugo.utils.shuffle(animals).slice(0, n);
  }

  return {
    animals: animals,
    skies: skies,
    byCategory: byCategory,
    randomAnimal: randomAnimal,
    randomSet: randomSet
  };
})();
