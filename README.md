# Little Station

Eight small games about cars, trains and planes for children aged 3 to 7. Designed for iPad touch, and playable straight from the browser.

**Play: https://madcodelife.github.io/kids-games/**

The games themselves are in Chinese, but no reading is needed to play.

| Game | What you do |
|---|---|
| Fix the Railway (修铁路) | Lay the missing track so the little train can get through |
| Car Wash (洗车店) | Hose off the mud, scrub, rinse and dry |
| City Driver (小司机) | Drive eight kinds of vehicles around town on small missions |
| High-Speed Train (开高铁) | Pull into stations and match passengers to carriages by ticket color |
| Little Plane (小飞机) | Fly airliners, fighter jets, a cargo plane, a radar plane, a helicopter and more through the clouds |
| Car Factory (造汽车) | Put cars together from parts, or invent your own |
| Parking Puzzle (挪车车) | Slide cars out of the way to free the one that is stuck |
| Draw a Road (画马路) | Draw a road and watch the car follow it |

## Tips

- On iPad, open the page in Safari and choose Share → Add to Home Screen to launch it like an app.
- To leave a game, press and hold the house button in the top-left corner. A quick tap does nothing, so small hands don't quit by accident.
- No ads, no purchases, no data collection. Progress is stored only in the browser.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. There is no build step: `index.html` and `home.js` are the home screen, `kit.js` holds shared helpers, `sound.js` plays the instruments and speech, `songs.js` holds the music, and each game is a single HTML file in `games/`.

3D scenes use [three.js](https://threejs.org) (MIT license). Instruments are recorded samples from VSCO 2 Community Edition (CC0); the voice is synthetic. See [audio/CREDITS.md](audio/CREDITS.md).
