/* Grafo audio: contesto, canali musica ed effetti, riverbero, ronzio di fondo. Solo questo modulo riassegna i nodi. */

import { eventi } from '../nucleo/eventi.js';
import { caso } from '../nucleo/matematica.js';

export let contesto = null,
  volumeGenerale = null,
  canaleMusica = null,
  canaleEffetti = null,
  riverberoMusica = null,
  riverberoEffetti = null,
  riverbero = null,
  ronzio = null,
  muto = false,
  rumoreBianco = null,
  volumeMusica = 0.8,
  volumeEffetti = 0.9;

export function avviaAudio() {
  if (contesto) {
    contesto.resume();
    return;
  }
  try {
    contesto = new (window.AudioContext || window.webkitAudioContext)();
    const comp = contesto.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;
    comp.connect(contesto.destination);
    volumeGenerale = contesto.createGain();
    volumeGenerale.gain.value = muto ? 0 : 0.9;
    volumeGenerale.connect(comp);
    canaleMusica = contesto.createGain();
    canaleMusica.gain.value = volumeMusica;
    canaleMusica.connect(volumeGenerale);
    canaleEffetti = contesto.createGain();
    canaleEffetti.gain.value = volumeEffetti;
    canaleEffetti.connect(volumeGenerale);
    rumoreBianco = contesto.createBuffer(1, contesto.sampleRate * 2, contesto.sampleRate);
    const d = rumoreBianco.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = caso() * 2 - 1;
    /* riverbero: una casa vuota, scura */
    const n = (contesto.sampleRate * 3.6) | 0,
      ir = contesto.createBuffer(2, n, contesto.sampleRate);
    for (let c = 0; c < 2; c++) {
      const q = ir.getChannelData(c);
      let l = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n,
          k = 0.5 - 0.42 * t;
        l += (caso() * 2 - 1 - l) * k;
        q[i] = l * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1);
      }
    }
    riverbero = contesto.createConvolver();
    riverbero.buffer = ir;
    const rg = contesto.createGain();
    rg.gain.value = 1.1;
    riverbero.connect(rg).connect(volumeGenerale);
    riverberoMusica = contesto.createGain();
    riverberoMusica.gain.value = volumeMusica;
    riverberoMusica.connect(riverbero);
    riverberoEffetti = contesto.createGain();
    riverberoEffetti.gain.value = volumeEffetti;
    riverberoEffetti.connect(riverbero);
    /* ronzio della corrente e aria ferma */
    ronzio = contesto.createGain();
    ronzio.connect(canaleEffetti);
    for (const [f, v] of [
      [50, 0.02],
      [100.4, 0.014],
      [37, 0.015],
    ]) {
      const o = contesto.createOscillator(),
        g = contesto.createGain();
      o.frequency.value = f;
      g.gain.value = v;
      o.connect(g).connect(ronzio);
      o.start();
    }
    const w = contesto.createBufferSource(),
      l = contesto.createBiquadFilter(),
      g = contesto.createGain();
    w.buffer = rumoreBianco;
    w.loop = true;
    l.type = 'lowpass';
    l.frequency.value = 240;
    g.gain.value = 0.05;
    w.connect(l).connect(g).connect(ronzio);
    w.start();
    eventi.emetti('audio:pronto');
  } catch {
    /* si gioca in silenzio */ contesto = null;
  }
}

/* uscita comune: panorama e mandata al riverbero */
export function instrada(node, o = {}) {
  let n = node;
  if (o.pan && contesto.createStereoPanner) {
    const p = contesto.createStereoPanner();
    p.pan.value = o.pan;
    n.connect(p);
    n = p;
  }
  n.connect(o.mus ? canaleMusica : canaleEffetti);
  const w = contesto.createGain();
  w.gain.value = o.rev === undefined ? 0.18 : o.rev;
  n.connect(w).connect(o.mus ? riverberoMusica : riverberoEffetti);
}

export function impostaMuto(v) {
  muto = v;
  if (volumeGenerale) volumeGenerale.gain.value = muto ? 0 : 0.9;
}

export function impostaVolumeMusica(v) {
  volumeMusica = v;
  if (canaleMusica) canaleMusica.gain.value = riverberoMusica.gain.value = v;
}

export function impostaVolumeEffetti(v) {
  volumeEffetti = v;
  if (canaleEffetti) canaleEffetti.gain.value = riverberoEffetti.gain.value = v;
}

export const sospendiAudio = () => contesto?.suspend();
export const riprendiAudio = () => contesto?.resume();
