# Cat Breaks Stuff

You are a cat in a house full of breakable things: living room, kitchen, bathroom, garage and a playground outside. No goals, just mess.

![The game](docs/screenshot.png)

- **Look around:** drag a wall or the floor. The room goes all the way round. Two fingers (or the mouse wheel) zoom.
- **Pick up and throw:** drag anything, flick to throw it.
- **Smack:** tap. Keep tapping and anything breaks: cups, the sofa, the desks, the door, even the wall.
- **Shake:** grab something and shake it. Every kind of thing does something different.
- **Spill:** coffee, tea and the fishbowl run, pool, drip and smear. Step in it and leave paw prints.
- **Walk around the house:** tap a door to open it, then tap the opening to walk through. The door button shows a map. Each room keeps its own mess while the game is open.
- **Night:** the switch on the wall, the sun in the playground or the moon button. Lamps go out when they break.
- **Chain reactions and toys:** dominoes, a bowling ball run, sinks and a tub that overflow, a wind-up mouse and a robot vacuum that eats the pieces.
- **Photo:** the camera button saves or shares a picture of the mess.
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
| `js/living.js`, `js/kitchen.js`, `js/bath.js`, `js/garage.js`, `js/park.js` | The five places |
| `js/house.js` | Which door leads where |
| `js/things.js` | Things for the kitchen and the playground |
| `js/wares.js` | Lamps, things for the bathroom and the garage, chain reactions, living toys |
| `js/night.js` | Night, and which lamps really shine |
| `js/photo.js` | The photo button |
| `js/meow.js` | When the cat meows |
| `js/film.js`, `js/filmview.js` | Liquid on surfaces, and how it is drawn |
| `js/fx.js` | Drops, chips, claw marks, stains and paw paint |
| `js/shakes.js` | What each item does when shaken |
| `js/soundbank.js`, `js/music.js`, `js/sound.js` | All other sounds and the 45-second tune, made in code |
| `js/news.js` | What the "What's new?" window lists, and when it opens |
| `js/paw.js`, `js/rules.js`, `js/text.js` | The paw, the score, the texts |

Tests: `node --test tests/*.test.mjs` (Node 22 or newer). `node tools/check_quality.mjs` checks in a hidden Edge or Chrome that slow devices get a lighter picture. `node tools/check_play.mjs` plays the game there: every door, every kind of thing, night, photo and map (about a minute). After changing how a room looks, `node tools/door_pictures.mjs` retakes the pictures seen through the doors and on the map.

## Release
1. Add what players will notice to the top of `site/js/news.js`, in both languages, with today's date. A second release on the same day also gets `part: 'b'`.
2. Commit and push to `main`. GitHub Actions runs the tests, writes the version (`yyyy.MM.dd-HHmm`) and the offline file list, and publishes `site/` to GitHub Pages.

`site/vendor/three.js` is bundled from `tools/three-entry.js` with `esbuild --bundle --minify --format=esm`.

## Made with
[three.js](https://threejs.org) (MIT), [Rapier](https://rapier.rs) (Apache 2.0) and the [Fredoka](https://github.com/hafontia/Fredoka-One) font (SIL Open Font License). Their licences are next to the files. The meows are real cats, CC0, listed in `site/meow/README.txt`.
