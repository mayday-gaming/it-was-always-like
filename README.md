<div align="center">

<a href="https://mayday-gaming.github.io/it-was-always-like/"><img src="docs/cover.jpg" alt="The room: green damask wallpaper, a red rug, an orange lamp and a portrait of a woman. Title: It was always like this" width="860"></a>

# It Was Always Like This

**The same room, again and again. Something may have changed. Are you sure?**

[![Play in your browser](https://img.shields.io/badge/▶_play-in_your_browser-8c3427?style=for-the-badge)](https://mayday-gaming.github.io/it-was-always-like/)

![version: 1.0.0](https://img.shields.io/badge/version-1.0.0-3f8f88) ![platform: phone + desktop](https://img.shields.io/badge/platform-phone_+_desktop-555) ![languages: IT | EN](https://img.shields.io/badge/languages-IT_|_EN-555) ![three.js: r128](https://img.shields.io/badge/three.js-r128-555) [![licence: MIT](https://img.shields.io/badge/licence-MIT-34476e)](LICENSE)

</div>

A first-person psychological horror game for phones and computers, in Italian and English.

If something in the room has changed, go back through the door you came from. If everything is the same, leave through the door at the far end. Get it right eight times in a row to reach the end; one mistake takes you back to zero.

She talks to you. Sometimes she lies. Sometimes she doesn't. Nothing chases you, but some things change while you are looking.

| | |
|---|---|
| ![A woman in black standing in the corner of the room, staring](docs/lei.jpg) | ![The same woman outside the barred window](docs/fuori.jpg) |
| ![Her portrait on the wall, above the sofa](docs/ritratto.jpg) | ![The room under a red light](docs/rossa.jpg) |

> [!WARNING]
> Contains disturbing themes: manipulation, being watched, doubting your own memory. It has a few sudden scares with loud sounds.

### At a glance

| | |
|---|---|
| 👁️ **57 anomalies** | From a missing chair to someone in the corner |
| 🕯️ **13 memories** | The story comes back as you look at things |
| 🚪 **2 endings** | Leave, or stay |
| 🎨 **All drawn by code** | Every object, texture, sound and note is made in the browser |
| 📦 **No build, no packages** | Native ES modules, served as they are |

## Contents

- [How it plays](#how-it-plays)
- [Controls](#controls)
- [Language](#language)
- [Run it](#run-it)
- [Architecture](#architecture)
- [Subsystems](#subsystems)
- [Extending the game](#extending-the-game)
- [Tests and debugging](#tests-and-debugging)
- [Twelve-factor, where it applies](#twelve-factor-where-it-applies)
- [License](#license)

## How it plays

### The rules

| The room | Right choice | Wrong choice |
|---|---|---|
| Is the same | Forward, through the far door | Back to Reality 0 |
| Has an anomaly | Back, through the door you came in by | Back to Reality 0 |

A right choice moves you up one Reality, from 0 to 8. Reality 0 is always normal, so you can learn the room there. Reality 8 is the last one: it is morning, and you can only finish.

### Anomalies

There are 57, from a chair that is missing to someone standing in the corner. 24 are marked as intense.

| Theme | How many |
|---|---|
| The portrait and the pictures | 7 |
| The doors | 7 |
| The window | 4 |
| Times, dates and writing | 9 |
| Furniture and objects | 14 |
| The room | 6 |
| Someone | 10 |

The next room is drawn like this:

1. 38% of the time it is normal, but never more than twice in a row.
2. Otherwise it gets an anomaly. Those you have never recognised come out first, and the last eight cannot come back when the bag is refilled.
3. From Reality 2 on, an intense one is preferred 75% of the time.

An anomaly enters the log when you turn back because of it. Unseen ones appear there as blacked-out lines.

### The voice

- It greets you the first time you reach each Reality.
- From Reality 2 it whispers while you look around. Some lines are lies. Others are true and based on how you play: how long you stood still, what you keep staring at, how often you turned around.
- Before Realities 3, 5 and 7 it asks you a question. No answer satisfies it, and none affects the game.

### Memories

Look at one of 13 objects for about two and a half seconds and a memory of what happened there comes back. These lines are always true. They stay in the log between games, and finding all of them changes the last line of both endings.

### Him and her

<img src="docs/mirror.gif" alt="The player's reflection straightening his tie in front of the wardrobe mirror" align="right" width="230">

You play a man you only see in the mirror. He walks when you walk, and when you stand still he fidgets. He flinches at obvious apparitions, never at subtle details, because that would give them away. It is acting only: the rules do not change.

She appears in several anomalies and turns her head while you are not looking. After you have looked away a couple of times, her face may change in front of you.

<br clear="right">

<details>
<summary><b>Spoilers: the story and the endings</b></summary>

On 2 November 1974, at 8:17 in the evening, he said "I'll be right back" and went out without his coat. He never returned. She kept the room as it was and set the table for two every night. The room is not changing: he is remembering it wrong.

In Reality 8 she is sitting at the table, which is laid for two.

- **Leave** through the door, and you walk out on her again.
- **Sit with her**, and you have come back. The scene lasts about thirty seconds. You can look around, and the painting shows what is happening in the room.

</details>

## Controls

| | Phone | Computer |
|---|---|---|
| Walk | Left thumb | WASD or arrow keys |
| Walk faster | | Shift |
| Look | Right thumb | Mouse |
| Open doors, sit | On-screen button | E, Space, Enter or click |
| Answer questions | Tap | 1, 2, 3 |
| Pause | Menu button | P |
| Full screen | From the menu, where supported | F |

The menu also has look sensitivity and separate volumes for music and effects. Headphones recommended. If the system asks for reduced motion, camera sway, shaking and recoil are turned off.

## Language

The game follows the browser: Italian for Italian speakers, English for everyone else. The button on the title screen switches and remembers the choice; `?lang=en` or `?lang=it` in the address forces it.

The notice, the door plate and the carved words are translated too. The calendar, the cushion and the books stay in Italian on purpose: it is an Italian home in 1974.

## Run it

You need Node 20 or later and a browser with WebGL. There is nothing to install and no build step. The game uses native ES modules, so it has to be served: opening `index.html` directly from disk will not work.

```sh
npm start            # http://localhost:8000
PORT=3000 npm start  # another port
npm run verifica     # preload list and tests, same as CI
```

| Script | What it does |
|---|---|
| `npm start` | Serves the folder with a small Node server |
| `npm test` | Runs the unit tests |
| `npm run precarica` | Rewrites the list of preloaded modules in `index.html` |
| `npm run verifica` | Fails if that list is out of date, then runs the tests |

Every push to `main` is published on GitHub Pages and checked by CI.

## Architecture

Code and comments are in Italian. The page loads Three.js r128 from cdnjs, the fonts from Google Fonts and then about a hundred small modules from `src/`. The game has no image, model or audio files (the pictures in `docs/` are only for this page): geometry and textures are drawn by code, and music and effects are synthesised with the Web Audio API.

```mermaid
flowchart TD
  avvio["avvio.js<br/>language, WebGL check"] --> app["app.js<br/>wires everything together"]
  app --> gioco["gioco/<br/>rules, phases, main loop"]
  app --> ui["ui/<br/>input, HUD, menus, log"]
  gioco --> stanza["stanza/<br/>builds and tears down a room"]
  stanza --> arredi["arredi/<br/>furniture"]
  stanza --> anomalie["anomalie/<br/>what is wrong"]
  anomalie --> personaggi["personaggi/<br/>her and him"]
  arredi --> grafica["grafica/<br/>renderer, materials, shapes"]
  personaggi --> grafica
  gioco --> audio["audio/<br/>music and effects"]
  ui --> lingue["lingue/<br/>it, en"]
  gioco --> nucleo["nucleo/<br/>state machine, events, storage, maths"]
```

The diagram shows the main direction of use, not every import.

| Folder in `src/` | What it holds |
|---|---|
| `nucleo/` | Building blocks with no knowledge of the game: state machine, event bus, storage, maths, DOM helpers |
| `gioco/` | Rules, player, voice, memories, main loop; one file per phase in `gioco/fasi/` |
| `stanza/` | The `Stanza` class (objects, collisions, cleanup) and how a room is assembled |
| `arredi/` | One module per piece of furniture, each with its own textures |
| `anomalie/` | The catalogue of anomalies, grouped by theme, and the draw that picks the next one |
| `personaggi/` | Her, him, the portrait: bodies, skeletons, idle motion, walk cycle, gestures, scares |
| `grafica/` | Renderer, lights, materials, shapes, mirror, live cameras, recovery |
| `audio/` | Audio graph, instruments, effects, adaptive soundtrack |
| `lingue/` | The two dictionaries and the choice between them |
| `ui/` | Input, HUD, menus, log |

### Phases

The game is a state machine. Each phase is an object with optional `entra`, `esci` and `aggiorna`.

```mermaid
stateDiagram-v2
  [*] --> titolo
  titolo --> esplora: enter
  esplora --> pausa: P
  pausa --> esplora: resume
  esplora --> uscita: open a door
  uscita --> esplora: next room
  uscita --> fine: leave Reality 8
  esplora --> tavola: sit with her
  tavola --> fine
  fine --> esplora: play again
```

### What happens in a frame

`gioco/ciclo.js` runs once per frame, in this order:

1. The current phase updates: movement, voice, door button.
2. The step rhythm and the fright are updated, then the camera is placed at eye level.
3. The room is animated: clock, music, anomaly, the player's reflection, everyone who breathes.
4. Fades and messages move on.
5. The mirror is drawn if it is in view, then the room.

A frame never counts for more than 50 ms, so a slow phone gets slower motion instead of jumps.

### From one room to the next

`gioco/scelta.js` decides whether the choice was right, updates the game and asks `anomalie/estrattore.js` what comes next. `stanza/corrente.js` then tears down the old room, builds a new one, applies the anomaly and refreshes the shadows. An anomaly only touches the room it is given, so nothing has to be undone.

### Patterns

| Pattern | Where | Why |
|---|---|---|
| State machine | `nucleo/macchina-a-stati.js` | One phase at a time, with clean entry and exit |
| Event bus | `nucleo/eventi.js` | The game announces, menus and audio react |
| Strategy | `anomalie/` | Every anomaly is the same small object with its own `applica` |
| Repository | `nucleo/archivio.js` | The only module that touches `localStorage` |
| Prefab | `grafica/prefabbricati.js` | Furniture is built once, merged by material and then cloned |

Events on the bus: `fase`, `stanza:aperta`, `voce:sussurro`, `audio:pronto`, `lingua`.

## Subsystems

### Graphics

- **Textures** are painted on canvases by `dipingi`, and shared through `condiviso` so that each is made once.
- **Shadows** are redrawn only when something asks for it, with `aggiornaOmbre`.
- **The mirror** is a planar reflection: the room is drawn again from behind the glass. The player's figure is on a layer that only the mirror sees.
- **The portrait and the photos** are pictures taken of the 3D models. The television and the painting can also show the room live.
- **Recovery.** Phones can take the graphics context away when you switch apps. `grafica/recupero.js` repaints what was lost. On touch devices the largest textures are smaller, to save memory.

### Characters

- `scheletro.js` turns a sculpted body into one skinned mesh with bones, so sleeves and trousers bend.
- `vita.js` handles what a body does at rest: breathing, shifting weight, blinking, turning the head on a damped spring.
- `cammino.js` computes the walk and keeps the supporting foot on the ground. `gioco/andatura.js` gives the same step to the camera, the sound and the reflection.
- `braccia.js` works out shoulder, elbow and wrist from where the hand has to go. `gesti.js` uses it for the mirror gestures.
- `scatto.js` is the scare: the change and the sound happen in the same instant, and only while you are looking.

### Audio

The music grows with the Reality, holds its breath near the doors and sometimes stops. Music and effects have separate channels and reverbs. Nothing plays until the first tap or click, as browsers require.

### Saves

Everything is in the browser's `localStorage`, under the prefix `interno8.` (the game's first working title). Nothing is sent anywhere. If storage is blocked, the game still runs.

| Key | Content |
|---|---|
| `found` | Numbers of the anomalies recognised |
| `ricordi` | Memories found |
| `finali`, `won` | Endings seen and times finished |
| `miss` | Times an anomaly was there and you walked on |
| `lingua` | Language chosen by hand |
| `v`, `vm`, `vf` | Save version, music volume, effects volume |

A game in progress is not saved: closing the page starts again from Reality 0.

## Extending the game

### Add an anomaly

1. Add an entry to the right file in `src/anomalie/`:

   ```js
   {
     numero: 58,
     id: 'sedia-rovesciata',
     applica(stanza) {
       stanza.sediaLibera.rotation.z = Math.PI / 2;
     },
   }
   ```

2. Name it in both dictionaries, under `anomalie`, with the same `id`.
3. Try it from the browser console with `interno8.vai(4, 58)`.

Numbers end up in players' saves, so never change or reuse one (30 is retired). Add `intensa: true` if it should be preferred from Reality 2 on. The log, the totals and the draw pick it up on their own.

### Add or change a line

Every line lives in `src/lingue/it.js` and `src/lingue/en.js`. The two files must have the same keys, and the tests check it. Read lines through `testi` when you need them: a copy kept in a constant would not follow a change of language.

### Add a language

Write a dictionary with the same keys and add it to `DIZIONARI` in `src/lingue/lingua.js`. The title button only switches between two languages, so `cambiaLingua` and the choice based on the browser need changing too.

### Add a module

After adding, removing or moving a module, run `npm run precarica`.

### Release a version

1. Write what changed in `CHANGELOG.md`, under `## [Unreleased]`, and commit it.
2. Run `npm version patch`, `minor` or `major`.
3. Push with `git push --follow-tags`.

The second step raises the number everywhere (`package.json`, the game's menus, this page, the changelog), runs the checks, commits and tags. A test fails if the numbers ever disagree.

## Tests and debugging

The tests in `test/` cover the state machine, the event bus, the maths and the dictionaries: same keys, no empty lines, a name for every anomaly. They do not draw anything, so check graphics by eye.

In the console, `interno8` helps:

| Call | Effect |
|---|---|
| `interno8.vai(level, number)` | Opens a Reality with an anomaly; leave the number out for a normal room |
| `interno8.stato()` | Phase, Reality, current anomaly, progress |
| `interno8.P` | The player: position and direction |

## Twelve-factor, where it applies

This is a static site with no server and no secrets, so half of the [twelve factors](https://12factor.net) have nothing to act on. The ones that do:

| Factor | Here |
|---|---|
| Codebase | One repository, one deploy (GitHub Pages from `main`) |
| Dependencies | No npm packages. Three.js is pinned to r128; the dev server is plain Node |
| Config | `PORT` for the dev server, `?lang=` for the language. No environment-specific code |
| Backing services | Saves go through one module, `nucleo/archivio.js`; the game runs without them |
| Build, release, run | No build: what is committed is what runs. CI runs `npm run verifica` on every push |
| Port binding, disposability | The dev server binds its own port and stops cleanly on SIGTERM |
| Dev/prod parity | Same files, same modules, same CDN in both |

## License

By [Luca Maggio](AUTHORS.md). What changed in each version is in the [changelog](CHANGELOG.md).

- **Code:** [MIT](LICENSE). Use it freely, also commercially, keeping the copyright notice.
- **Story, texts, characters and look of the room:** [CC BY-NC 4.0](LICENSE-CONTENT.md). Share and adapt them with credit, not for commercial use.

[Three.js](https://threejs.org) (MIT) and the Google Fonts are loaded from their own servers and keep their own licenses.

---

<div align="center">

<sub>Part of <a href="https://mayday-gaming.github.io/"><b>Mayday Gaming</b></a>, hand-made games that run in the browser · made by <a href="https://github.com/its-me-mayday">Luca Maggio</a></sub>

</div>
