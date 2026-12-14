<p align="center"><img src="web/icon.svg" width="110" alt="Frog pilot icon"></p>

<h1 align="center">Camera Game</h1>

<p align="center">Jump and lean in front of your laptop camera to play. No controller needed.</p>

<p align="center"><a href="https://cameragame.buitientuan.com/"><b>Play now</b></a></p>

<p align="center"><img src="web/shots/race.jpg" width="820" alt="Four planes flown by frogs racing through the sky"></p>

## Games

Every game lets you choose how long a round lasts, for example 10 to 100 stars, 10 to 100 jumps, 1 to 5 minutes of flying, or 2 to 4 places to explore. Instructions are read aloud and acted out by a frog, so a child who cannot read yet can play.

You can change games without reloading the page: the camera stays on and full screen is kept. Press **Change game** at any time, or raise both hands on the result screen, then jump when the game you want lights up. Stages and round choices start over each time the page is opened; only settings, the day's jump count and the explorer book are kept in the browser.

**[Little Astronauts](https://cameragame.buitientuan.com/phi-hanh-gia/)** (Vietnamese and English)

- Solo: 8 stages from the airport into space and back to Earth, each with its own way of jumping (free jumping, hopping from cloud to cloud and from little planet to little planet, red light and green light, speed, dodging asteroids)
- Race: 2 players side by side in front of one camera, each with their own face in the cockpit
- Three camera view sizes, or a separate camera window for a second screen

**[Little Pilots](https://cameragame.buitientuan.com/phi-cong-nhi/)** (Vietnamese and English)

- Explore: baby stars are lost, and you fly out to find them. Every trip is put together at random: from the airport through a sky (a balloon festival or the northern lights), then by rocket past the Moon, Mars, Saturn or a rainbow nebula. Lean to choose the way at each fork, follow the frog's moves when something surprising happens, and take photos of 18 planes and space things for the explorer book, which is kept in this browser
- Straight routes: lean or step left and right to steer around birds, storm clouds and asteroids; jump to hop over one
- 1 player for Explore; 1 or 2 players on the straight routes, each in their own lane with the same obstacles. A bump slows you down, a star speeds you up

**[Copy the Astronaut](https://cameragame.buitientuan.com/lam-theo/)** (Vietnamese and English)

- A frog astronaut shows a move and everyone copies it: hands up, airplane arms, crouch, jump, clap, touch your nose, stand on one leg and more (13 moves, 3 levels)
- Solo, or 2 players: the first to copy gets 2 points, the other gets 1. Each player's astronaut mirrors their real movements

**[Star Catcher](https://cameragame.buitientuan.com/hai-sao/)** (Vietnamese and English)

- Five ways to play in one game. In the first three, stars pop up around you in the camera picture and you reach out to catch them: all of them, by colour, or by number
- Join the stars: your hand holds a pencil; touch the numbered stars in order and they turn into a kite, a house, a cat, a rocket and more (12 pictures, easy ones first)
- Free drawing: a virtual drawing board. The camera zooms in on you so everything is within reach: touch one of 9 colours (one is a rainbow), 3 brush sizes, the eraser or undo, then draw. Hold your hand still to lift the brush, touch the green tick when the picture is finished. Your pictures hang on a line at the end; they are never saved or sent anywhere
- Solo, or 2 players: each catches their own stars, joins their own picture, or gets their own paper and colours

**[Frog on the Lotus Pond](https://cameragame.buitientuan.com/ech-con/)** (Vietnamese and English)

- The frog floats along on a lotus leaf: wait for the green patch of duckweed, then jump once to leap over a sleeping crocodile, a bathing buffalo or a turtle onto the next leaf. Jumping non-stop tires the frog out, so the game rewards waiting
- Solo with 3 levels, or a race for 2 players

## Privacy

Pose tracking runs in the browser with MediaPipe. Camera video is never sent or saved: each game page has a content security policy that blocks requests to other sites.

## Requirements

Chrome on a computer with a camera. Other browsers are untested. Stand about 2 metres away, or 2.5 metres for a group: people who look too small in the picture are not detected.

## Build

```sh
node build.mjs   # writes docs/ (website) and offline/ (one self-contained HTML file per game)
node voice.mjs   # only after changing spoken lines in src/lang.js; needs edge-tts and a network connection
```

| Folder | Contents |
|---|---|
| `src/` | All five games share one engine: `game.js` (camera, players, voice, scenes, and the rules of Little Astronauts), `worker.js` pose tracking, `lang.js` texts, `art.js` and `pond.js` drawings. Each other game has its own rules file: `dodge.js` Little Pilots with its Explore mode in `trip.js` (rules) and `lands.js` (places and photos), `copy.js` Copy the Astronaut, `catch.js` Star Catcher with its two drawing modes in `draw.js` and `paint.js`, `run.js` Frog on the Lotus Pond. `menu.js` is the screen for changing games |
| `web/` | Landing page |
| `vendor/` | MediaPipe, pose model, font and voice clips |
| `docs/` | Built website, served by GitHub Pages |

## Third-party parts

- [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) and the Pose Landmarker model, Apache 2.0 (`vendor/LICENSE-mediapipe`)
- [Baloo 2](https://github.com/EkType/Baloo2) font, SIL Open Font License 1.1 (`vendor/LICENSE-baloo2.txt`)
- Voice clips made with [edge-tts](https://github.com/rany2/edge-tts), Microsoft voices Hoài My and Ana
- Music: "Twinkle, Twinkle, Little Star" and "Frère Jacques", both traditional
