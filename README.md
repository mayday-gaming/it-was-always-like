# It Was Always Like This

A first-person psychological horror game for the browser. The game itself is in Italian.

The same room repeats. If something has changed, go back through the door you came from. If everything is the same, leave through the door at the far end. Get it right eight times in a row to reach the end; one mistake takes you back to zero.

She talks to you. Sometimes she lies. Sometimes she doesn't.

There are 57 anomalies to find. Nothing chases you.

> Contains disturbing themes: manipulation, being watched, doubting your own memory.

## Controls

| | Phone | Computer |
|---|---|---|
| Walk | Left thumb | WASD or arrow keys |
| Walk faster | | Shift |
| Look | Right thumb | Mouse |
| Open doors | On-screen button | E, Space, Enter or click |
| Answer questions | Tap | 1, 2, 3 |
| Pause | Menu button | P |
| Full screen | From the menu, where supported | F |

Headphones recommended.

## Run it

There is no build step, but the game uses native ES modules, so it has to be served: opening `index.html` directly from disk will not work.

```sh
npm start   # http://localhost:8000
npm test
```

Three.js r128 (cdnjs) and the fonts (Google Fonts) load from the network. Everything else is generated at runtime: geometry and textures are drawn by code, music and sound effects are synthesised with the Web Audio API. Progress is saved in the browser's `localStorage`.

## How the code is organised

Code and comments are in Italian, like the game.

| Folder in `src/` | What it holds |
|---|---|
| `nucleo/` | Building blocks with no knowledge of the game: state machine, event bus, storage, maths |
| `gioco/` | Rules, player, voice, main loop; one file per phase in `gioco/fasi/` |
| `stanza/` | The `Stanza` class (objects, collisions, cleanup) and how a room is assembled |
| `arredi/` | One module per piece of furniture, each with its own textures |
| `anomalie/` | The catalogue of anomalies, grouped by theme, and the draw that picks the next one |
| `personaggi/` | Her, him, the portrait: bodies, skeletons, idle motion, walk cycle, gestures |
| `grafica/` | Renderer, lights, materials, shapes, mirror, live cameras |
| `audio/` | Audio graph, instruments, effects, adaptive soundtrack |
| `ui/` | Input, HUD, menus, log |

- **State machine.** The phases are `titolo`, `esplora`, `uscita`, `tavola`, `pausa` and `fine`. Each is an object with optional `entra`, `esci` and `aggiorna`.
- **Events.** The game announces what happens (`fase`, `stanza:aperta`, `voce:sussurro`); menus and audio react to it.
- **Anomalies are strategies.** Each is `{ numero, id, nome, applica(stanza) }` and only touches the room it is given.
- **Shared prefabs.** Furniture is built once, merged by material and then cloned.

### Adding an anomaly

Add an entry to the right file in `src/anomalie/` with a new `numero`. Numbers end up in players' saves, so never change or reuse one (30 is retired). The log, the totals and the draw pick it up on their own. To try it, run `interno8.vai(4, <numero>)` in the console.

After adding, removing or moving a module, run `npm run precarica` to refresh the preload list in `index.html`.
