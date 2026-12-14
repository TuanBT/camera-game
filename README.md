<p align="center"><img src="web/icon.svg" width="110" alt="Frog pilot icon"></p>

<h1 align="center">Camera Game</h1>

<p align="center">Jump, reach, copy moves and draw in front of your laptop camera. No controller needed.</p>

<p align="center"><a href="https://cameragame.buitientuan.com/"><b>Play now</b></a></p>

<p align="center"><img src="web/shots/race.jpg" width="820" alt="A frog flying a plane on a rainbow trail with three animal friends"></p>

## Games

Every game lets you choose how long a round lasts, for example 10 to 100 stars, 10 to 100 jumps, 1 to 5 minutes of flying, or 2 to 4 places to explore. Instructions are read aloud and acted out by a frog, so a child who cannot read yet can play.

With 2 players, each one gets half of the camera picture, shown as a dashed outline to stand in. A round starts only when both stand in their own half, far enough apart and not too close to the camera. During play, someone who steps in front of the other player is called back, and their moves do not count until they return.

You can change games without reloading the page: the camera stays on and full screen is kept. Press **Change game** at any time, or raise both hands on the result screen, then jump when the game you want lights up. Stages and round choices start over each time the page is opened; only settings, the day's jump count and the explorer book are kept in the browser.

**[Little Astronauts](https://cameragame.buitientuan.com/phi-hanh-gia/)** (Vietnamese and English)

- Solo: 8 stages from the airport into space and back to Earth, each with its own way of jumping (free jumping, hopping from cloud to cloud and from little planet to little planet, red light and green light, outrunning a ticklish octopus, dodging asteroids)
- Every jump fills an energy bar; when it is full, a few seconds of turbo start: no obstacles, just jump as fast as you can. Three animal friends wait along the way and come along for the ride
- Race: 2 players side by side in front of one camera, each with their own face in the cockpit. The race ends as soon as one player arrives
- Three camera view sizes, or a separate camera window for a second screen

**[Little Pilots](https://cameragame.buitientuan.com/phi-cong-nhi/)** (Vietnamese and English)

- Explore: baby stars are lost, and you fly out to find them. Every trip is put together at random: from the airport through a sky (a balloon festival or the northern lights), then by rocket past the Moon, Mars, Saturn or a rainbow nebula. Step to one side to choose the way at each fork, follow the frog's moves when something surprising happens, and take photos of 18 planes and space things for the explorer book, which is kept in this browser
- Steering follows your position: where you stand at the start is the middle, and the plane is as far to the side as you are. The camera picture shows the middle and both edges. Walking up to the camera slows the plane down until you step back
- Straight routes: steer around birds, storm clouds and asteroids; jump to hop over one
- 1 player for Explore; 1 or 2 players on the straight routes, each in their own lane with the same obstacles. A bump slows you down, a star speeds you up

**[Copy the Astronaut](https://cameragame.buitientuan.com/lam-theo/)** (Vietnamese and English)

- A frog astronaut shows a move and everyone copies it: hands up, airplane arms, clap, flap your wings, touch your nose, show your muscles, make a roof over your head and more (17 moves, 3 levels). Only arm and head moves, because that is what a laptop camera sees
- Solo, or 2 players: the first to copy gets 2 points, the other gets 1. Each player's astronaut mirrors their real movements

**[Star Catcher](https://cameragame.buitientuan.com/hai-sao/)** (Vietnamese and English)

- Stars pop up all over the camera picture, far left, far right, high and low, and you step, stretch and reach to catch them: all of them, by colour, or by number. A star nobody can reach slowly drifts closer
- Players have to stand far enough away that they cannot reach everything from one spot: the round starts only at that distance, and the stars fade when someone walks up to the camera
- Solo, or 2 players: each catches the stars in their own half

**[Little Artist](https://cameragame.buitientuan.com/ve-tranh/)** (Vietnamese and English)

- Your hand is the brush, and the camera zooms in on you so the whole paper is within reach
- Join the stars: touch the numbered stars in order, then go back to number 1 to close the shape, and it turns into a kite, a house, a cat, a rocket and more (12 pictures, easy ones first)
- Free drawing: close your hand (or point a finger) to draw, open it to lift the brush. Touch one of 9 colours (one is a rainbow), 3 brush sizes, the eraser or undo, and the green tick when the picture is finished. If your hands cannot be recognised, hold still to put the brush down and again to lift it. Your pictures hang on a line at the end; they are never saved or sent anywhere
- Solo, or 2 players: each joins their own picture, or gets their own paper and colours

**[Frog on the Lotus Pond](https://cameragame.buitientuan.com/ech-con/)** (Vietnamese and English)

- The frog floats along on a lotus leaf: wait for the green patch of duckweed, then jump once to leap over a sleeping crocodile, a bathing buffalo or a turtle onto the next leaf. Jumping non-stop tires the frog out, so the game rewards waiting
- Some obstacles come in pairs and need two jumps in a row. After four good leaps a dragonfly carries the frog over the pond, and now non-stop jumping is right: every jump catches a firefly
- Solo with 3 levels, or a race for 2 players

## Privacy

Pose and hand tracking run in the browser with MediaPipe. Camera video is never sent or saved: each game page has a content security policy that blocks requests to other sites.

## Requirements

Chrome on a computer with a camera. Other browsers are untested. Stand about 2 metres away, or 2.5 metres for a group: people who look too small in the picture are not detected.

## Build

```sh
node build.mjs   # writes docs/ (website) and offline/ (one self-contained HTML file per game)
node voice.mjs   # only after changing spoken lines in src/lang.js; needs edge-tts and a network connection
```

| Folder | Contents |
|---|---|
| `src/` | All six games share one engine: `game.js` (camera, players, voice, scenes, and the rules of Little Astronauts), `worker.js` pose and hand tracking, `spot.js` where players have to stand, `lang.js` texts, `art.js` and `pond.js` drawings. Each other game has its own rules file: `dodge.js` Little Pilots with its Explore mode in `trip.js` (rules) and `lands.js` (places and photos), `copy.js` Copy the Astronaut, `catch.js` Star Catcher, `draw.js` (join the stars) and `paint.js` (brush, paper, free drawing) Little Artist, `run.js` Frog on the Lotus Pond. `menu.js` is the screen for changing games |
| `web/` | Landing page |
| `vendor/` | MediaPipe, pose and hand models, font and voice clips |
| `docs/` | Built website, served by GitHub Pages |

## Third-party parts

- [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) and the Pose Landmarker and Hand Landmarker models, Apache 2.0 (`vendor/LICENSE-mediapipe`)
- [Baloo 2](https://github.com/EkType/Baloo2) font, SIL Open Font License 1.1 (`vendor/LICENSE-baloo2.txt`)
- Voice clips made with [edge-tts](https://github.com/rany2/edge-tts), Microsoft voices Hoài My and Ana
- Music: "Twinkle, Twinkle, Little Star" and "Frère Jacques", both traditional
