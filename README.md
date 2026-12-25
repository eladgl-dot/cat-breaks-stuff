# Cat Breaks Stuff

You are a cat in a living room, a kitchen and a playground full of breakable things. No goals, just mess.

![The game](docs/screenshot.png)

- **Look around:** drag a wall or the floor. The room goes all the way round. Two fingers (or the mouse wheel) zoom.
- **Pick up and throw:** drag anything, flick to throw it.
- **Smack:** tap. Keep tapping and anything breaks: cups, the sofa, the desks, the door, even the wall.
- **Shake:** grab something and shake it. Every kind of thing does something different.
- **Spill:** coffee, tea and the fishbowl run, pool, drip and smear. Step in it and leave paw prints.
- **Travel:** the door button opens a small menu with the three places. Each one keeps its own mess and its own things while the game is open.
- **Paint:** pick a colour and draw on anything.

English and Hebrew. Phone, tablet and PC. Works offline after the first visit, and installs as an app from Settings.

## Run it on your computer
Needs Python 3. Double-click `Play.bat` on Windows, or run `python -I tools/serve.py`. It also prints an address for a phone or tablet on the same Wi-Fi. Add `?debug` to the address to see the frame rate.

## How it is built
Plain HTML and JavaScript in `site/`, no build step and nothing loaded from other sites.

| File | What it does |
|---|---|
| `js/main.js` | Touch and mouse, holding, breaking, the main loop |
| `js/room.js` | What all places share: bodies, breaking, walls, the common items |
| `js/living.js`, `js/kitchen.js`, `js/park.js` | The three places |
| `js/things.js` | Things for the kitchen and the playground |
| `js/meow.js` | When the cat meows |
| `js/film.js`, `js/filmview.js` | Liquid on surfaces, and how it is drawn |
| `js/fx.js` | Drops, chips, claw marks, stains and paw paint |
| `js/shakes.js` | What each item does when shaken |
| `js/soundbank.js`, `js/music.js`, `js/sound.js` | All other sounds and the 45-second tune, made in code |
| `js/news.js` | What the "What's new?" window lists, and when it opens |
| `js/paw.js`, `js/rules.js`, `js/text.js` | The paw, the score, the texts |

Tests: `node --test tests/*.test.mjs` (Node 22 or newer). `node tools/check_quality.mjs` checks in a hidden Edge or Chrome that slow devices get a lighter picture.

## Release
1. Add what players will notice to the top of `site/js/news.js`, in both languages, with today's date.
2. Commit and push to `main`. GitHub Actions runs the tests, writes the version (`yyyy.MM.dd-HHmm`) and the offline file list, and publishes `site/` to GitHub Pages.

`site/vendor/three.js` is bundled from `tools/three-entry.js` with `esbuild --bundle --minify --format=esm`.

## Made with
[three.js](https://threejs.org) (MIT), [Rapier](https://rapier.rs) (Apache 2.0) and the [Fredoka](https://github.com/hafontia/Fredoka-One) font (SIL Open Font License). Their licences are next to the files. The meows are real cats, CC0, listed in `site/meow/README.txt`.
