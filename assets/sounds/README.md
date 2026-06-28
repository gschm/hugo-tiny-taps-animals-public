# Real Animal Sounds (drop-in)

The MVP ships with **synthesized placeholder sounds** (Web Audio tones) so it
runs with no external files. To replace them with real recorded sounds:

1. Drop audio files into this folder, e.g. `cow.mp3`, `lion.mp3`, `pop.mp3`.
   - `.mp3`, `.m4a`, `.wav`, and `.ogg` all work in modern browsers; `.mp3`
     is the safest cross-platform choice (and fine for Capacitor iOS/Android).
   - Keep them short (≈0.3–1.0 s) and small for snappy, instant feedback.

2. Register each file in [`js/audio.js`](../../js/audio.js) inside the
   `SOUND_FILES` map. The **key** is the `soundKey`; the **value** is the path:

   ```js
   var SOUND_FILES = {
     cow:  'assets/sounds/cow.mp3',
     lion: 'assets/sounds/lion.mp3',
     pop:  'assets/sounds/pop.mp3',
   };
   ```

That's the only change needed. Any key listed there plays the real file;
anything left out keeps using its synthesized placeholder. No game code changes.

## Available sound keys

**Effects:** `pop`, `sparkle`, `reveal`

**Animals** (see [`js/data.js`](../../js/data.js)):
`cow`, `pig`, `chicken`, `sheep`, `horse`,
`lion`, `tiger`, `monkey`, `elephant`, `giraffe`,
`octopus`, `fish`, `whale`, `crab`, `dolphin`

> Tip: source CC0 / public-domain clips (e.g. freesound.org) and trim them so
> the sound starts immediately — toddlers expect instant feedback on tap.
