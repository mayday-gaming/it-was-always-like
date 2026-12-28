# It Was Always Like This

A first-person psychological horror game for the browser. The game itself is in Italian.

The same room repeats. If something has changed, go back through the door you came from. If everything is the same, leave through the door at the far end. Get it right eight times in a row to reach the end; one mistake takes you back to zero.

She talks to you. Sometimes she lies. Sometimes she doesn't.

There are 49 anomalies to find. Nothing chases you.

> Contains disturbing themes: manipulation, being watched, doubting your own memory.

## Controls

| | Phone | Computer |
|---|---|---|
| Walk | Left thumb | WASD or arrow keys |
| Walk faster | | Shift |
| Look | Right thumb | Mouse |
| Open doors | On-screen button | E, Space, Enter or click |
| Answer questions | Tap | 1, 2, 3 |
| Pause | Menu button | Esc or P |
| Full screen | From the menu, where supported | F |

Headphones recommended.

## Run it

Everything is in `index.html`, with no build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000
```

Music and sound effects are synthesised at runtime with the Web Audio API, so there are no audio files. Three.js r128 (cdnjs) and the fonts (Google Fonts) load from the network. Discovered anomalies are saved in the browser's `localStorage`.
