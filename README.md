# Hugo's First Taps 🦁

A tiny, full-screen, **touch-first toy for toddlers** (~1–2 years). Six simple
tap-and-react mini-games with bright colours, big targets, and instant visual +
audio feedback — and **no reading, accounts, ads, network, or purchases**.

Built as a free personal project for a one-year-old, after realising there
weren't enough good, genuinely simple free apps for a first-time baby user.

## The games

1. **Animal Tap** — a big animal wanders the screen; tap it for a sound, a
   squash-bounce, and sparkles, then a new one appears.
2. **Animal Sounds** — one animal pops up at spaced-out spots; pure
   cause-and-effect.
3. **Bubble Pop** — bubbles drift up and pop on tap; some hide an animal.
   Reaching 1000 points throws a little confetti celebration.
4. **Peekaboo** — a grid of covers hiding animals; tap to reveal, then they
   re-hide.
5. **Balloon Chase** — balloons rise and pop on tap, with a wordless star score.
6. **Just a Button** — one big button that pops, bounces, sparkles, and changes
   colour. The simplest toy of all.

A small "i" on the home screen opens a short About note for grown-ups.

## Tech

- Vanilla JavaScript + CSS — no frameworks, no build step.
- [Capacitor](https://capacitorjs.com/) wraps the web app as a native iOS app.
- Sound is synthesized on-device with the Web Audio API (no audio files).
- `www/` is the single source of truth for the web app.

## Run it in a browser

```bash
npm install
npm run serve     # serves www/ at http://localhost:8080
```

(Or just open `www/index.html` directly.)

## Build the iOS app

```bash
npm install
npx cap sync ios          # copies www/ into the iOS project + resolves deps
open ios/App/App.xcodeproj # then set your own Signing Team and build
```

The Capacitor-generated web assets under `ios/App/App/public/` are not committed
— `cap sync` regenerates them. You'll also need to select your own development
team in Xcode's Signing & Capabilities.

## Privacy

The app collects **no data** of any kind — see [PRIVACY.md](PRIVACY.md).

## License

ISC — see [LICENSE](LICENSE).
