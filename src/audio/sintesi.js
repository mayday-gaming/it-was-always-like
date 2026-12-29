/* Strumenti di base: ogni suono del gioco nasce da qui. */

import { caso } from '../nucleo/matematica.js';
import { contesto, instrada, rumoreBianco } from './motore.js';

export const daMidi = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function tono(f, dur, vol, type = 'sine', f2, at = 0, o) {
  if (!contesto) return;
  const t = contesto.currentTime + at,
    s = contesto.createOscillator(),
    g = contesto.createGain();
  s.type = type;
  s.frequency.setValueAtTime(f, t);
  if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(g);
  instrada(g, o);
  s.start(t);
  s.stop(t + dur + 0.02);
}

export function soffio(f, dur, vol, type = 'lowpass', q = 1, at = 0, o, f2) {
  if (!contesto) return;
  const t = contesto.currentTime + at,
    n = contesto.createBufferSource(),
    l = contesto.createBiquadFilter(),
    g = contesto.createGain();
  n.buffer = rumoreBianco;
  n.loop = true;
  l.type = type;
  l.frequency.setValueAtTime(f, t);
  if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + dur);
  l.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(l).connect(g);
  instrada(g, o);
  n.start(t, caso());
  n.stop(t + dur);
}

/* rigonfiamento lento: sale, resta, muore */
export function rigonfia(fs, up, down, vol, type, o) {
  if (!contesto) return;
  const t = contesto.currentTime,
    g = contesto.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + up);
  g.gain.exponentialRampToValueAtTime(0.0001, t + up + down);
  fs.forEach((f, i) => {
    const s = contesto.createOscillator(),
      l = contesto.createOscillator(),
      lg = contesto.createGain(),
      a = contesto.createGain();
    s.type = type;
    s.frequency.value = f;
    l.frequency.value = 0.7 + caso() * 4;
    lg.gain.value = f * 0.006;
    a.gain.value = 1 / (1 + i * 0.6);
    l.connect(lg).connect(s.frequency);
    s.connect(a).connect(g);
    s.start(t);
    l.start(t);
    s.stop(t + up + down);
    l.stop(t + up + down);
  });
  instrada(g, o);
}

export function pianoforte(f, vol, at = 0) {
  if (!contesto) return;
  const o = { mus: 1, rev: 0.75, pan: (caso() - 0.5) * 0.5 };
  [
    [1, 1, 5],
    [2.004, 0.42, 3.4],
    [3.012, 0.2, 2.2],
    [4.03, 0.1, 1.4],
    [5.06, 0.05, 0.9],
  ].forEach(([k, a, d]) => tono(f * k * (1 + (caso() - 0.5) * 0.004), d, vol * a * 1.8, 'sine', 0, at, o));
  soffio(900, 0.05, vol * 0.35, 'lowpass', 1, at, o);
}

/* legno che cede: tanti piccoli scatti */
export function scricchiolio(vol, dur, f, o) {
  let t = 0;
  while (t < dur) {
    const k = t / dur,
      g = f * (1 + k * 0.5 + (caso() - 0.5) * 0.12);
    tono(g, 0.035, vol * (0.4 + caso() * 0.6), 'sawtooth', g * 0.8, t, o);
    soffio(g * 3.2, 0.025, vol * 0.9, 'bandpass', 9, t, o);
    t += 0.014 + caso() * 0.03 + (1 - k) * 0.022;
  }
}

export function sillaba(at, side) {
  const t = contesto.currentTime + at,
    n = contesto.createBufferSource(),
    g = contesto.createGain(),
    d = 0.09 + caso() * 0.13;
  n.buffer = rumoreBianco;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.42, t + d * 0.35);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  for (const f of [420 + caso() * 500, 1300 + caso() * 1300]) {
    const b = contesto.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = 7;
    n.connect(b).connect(g);
  }
  instrada(g, { pan: side, rev: 0.3 });
  n.start(t, caso());
  n.stop(t + d);
}

export function ventata(f, f2, d, vol, pan) {
  const t = contesto.currentTime,
    n = contesto.createBufferSource(),
    b = contesto.createBiquadFilter(),
    g = contesto.createGain();
  n.buffer = rumoreBianco;
  n.loop = true;
  b.type = 'bandpass';
  b.Q.value = 5;
  b.frequency.setValueAtTime(f, t);
  b.frequency.linearRampToValueAtTime(f2, t + d * 0.55);
  b.frequency.linearRampToValueAtTime(f * 0.8, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + d * 0.5);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  n.connect(b).connect(g);
  instrada(g, { pan, rev: 0.6 });
  n.start(t);
  n.stop(t + d);
}
