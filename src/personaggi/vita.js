/* Quello che un corpo fa anche da fermo: respira, sposta il peso, sbatte le palpebre, gira la testa con inerzia. */

import { caso, deltaAngolo, limita, morbido } from '../nucleo/matematica.js';
import { ossoLaterale } from './scheletro.js';

const RESPIRO = 1.45;
const PRONTEZZA = 4.5;
const CHIUSURA_PALPEBRE = 0.68;

/** Molla smorzata al punto giusto: parte piano, arriva piano, non oltrepassa e non dipende dai fotogrammi. */
export class Molla {
  constructor(valore = 0) {
    this.valore = valore;
    this.velocita = 0;
  }
  verso(obiettivo, prontezza, dt) {
    const scarto = this.valore - obiettivo;
    const spinta = this.velocita + prontezza * scarto;
    const calo = Math.exp(-prontezza * dt);
    this.valore = obiettivo + (scarto + spinta * dt) * calo;
    this.velocita = (this.velocita - prontezza * spinta * dt) * calo;
    return this.valore;
  }
}

/** Oscillazione che non si ripete a orecchio: tre onde con periodi che non combaciano. */
const deriva = (t, seme) =>
  Math.sin(t * 0.53 + seme) * 0.5 + Math.sin(t * 0.91 + seme * 2.3) * 0.3 + Math.sin(t * 1.63 + seme * 4.1) * 0.2;

/**
 * Anima `p` finché la stanza esiste. Da qui in poi `gira` e `guarda` non spostano più la testa e gli occhi:
 * dicono dove andare, e il corpo ci arriva da solo. `p.prontezza` decide quanto in fretta.
 */
export function daiVita(stanza, p, { inPiedi = false, poi = null } = {}) {
  if (p.viva) return;
  const { ossa, testa, occhi } = p;
  const seme = p.id * 1.7;
  const yaw = new Molla(testa.rotation.y);
  const pitch = new Molla(testa.rotation.x);
  const inclinazione = new Molla(testa.rotation.z);
  const saccade = { x: 0, y: 0, attesa: 1 };
  let tempo = seme;
  let palpebre = 1.5 + (seme % 3);
  p.viva = true;
  p.prontezza = PRONTEZZA;
  p.mira = { yaw: testa.rotation.y, pitch: testa.rotation.x, inclinazione: testa.rotation.z };

  stanza.vivi.push((dt) => {
    if (!p.visible) return;
    tempo += dt;
    for (const osso of Object.values(ossa)) {
      osso.position.copy(osso.userData.riposo);
      osso.rotation.set(0, 0, 0);
    }
    respira(ossa, tempo);
    if (inPiedi) spostaIlPeso(ossa, tempo, seme);
    volgiLaTesta(dt);
    muoviGliOcchi(dt);
    poi?.(dt);
  });

  function volgiLaTesta(dt) {
    const { mira, prontezza } = p;
    const y = yaw.verso(yaw.valore + deltaAngolo(yaw.valore, mira.yaw), prontezza, dt);
    /* il busto accompagna per un tratto, il collo fa il resto */
    const busto = limita(y * 0.24, -0.3, 0.3);
    ossa.busto.rotation.y += busto * 0.4;
    ossa.petto.rotation.y += busto * 0.6;
    testa.rotation.set(
      pitch.verso(mira.pitch, prontezza, dt) + deriva(tempo, seme) * 0.014,
      y - busto + deriva(tempo * 0.8, seme + 2) * 0.02,
      inclinazione.verso(mira.inclinazione, prontezza * 0.7, dt) + deriva(tempo * 0.7, seme + 5) * 0.012,
      'YXZ',
    );
  }

  function muoviGliOcchi(dt) {
    saccade.attesa -= dt;
    if (saccade.attesa < 0) {
      saccade.attesa = 0.5 + caso() * 2.2;
      saccade.x = (caso() - 0.5) * 0.05;
      saccade.y = (caso() - 0.5) * 0.08;
    }
    palpebre -= dt;
    if (palpebre < -0.17) palpebre = caso() < 0.15 ? 0.12 : 2 + caso() * 4.5;
    /* giù in fretta, su un po' più piano */
    const k = -palpebre / 0.17;
    const chiuse = k <= 0 || p.sbarrati ? 0 : k < 0.38 ? k / 0.38 : (1 - k) / 0.62;
    const quanto = 1 - Math.exp(-20 * dt);
    for (const o of occhi) {
      const { x, y } = o.mira || { x: 0, y: 0 };
      o.b.rotation.x += (x + saccade.x - o.b.rotation.x) * quanto;
      o.b.rotation.y += (y + saccade.y - o.b.rotation.y) * quanto;
      o.up.rotation.x = o.aperta + CHIUSURA_PALPEBRE * morbido(limita(chiuse, 0, 1));
    }
  }
}

function respira(ossa, tempo) {
  const fiato = Math.sin(tempo * RESPIRO) + 0.18 * Math.sin(tempo * RESPIRO * 2);
  ossa.busto.rotation.x += -0.006 * fiato;
  ossa.petto.rotation.x += -0.012 * fiato;
  for (const s of [-1, 1]) {
    const spalla = ossa[ossoLaterale('spalla', s)];
    spalla.position.y += 0.0035 * fiato;
    spalla.rotation.z += s * 0.012 * (1 + fiato * 0.5);
    spalla.rotation.x += 0.02 * deriva(tempo * 0.6, s * 3);
    ossa[ossoLaterale('gomito', s)].rotation.x += -0.018 * (1 + deriva(tempo * 0.7, s * 5));
    ossa[ossoLaterale('polso', s)].rotation.x += 0.05 * deriva(tempo * 0.8, s * 7);
  }
}

/** Il peso passa da un piede all'altro: il bacino si muove, i piedi no. */
function spostaIlPeso(ossa, tempo, seme) {
  const { bacino, gonna } = ossa;
  const x = 0.011 * deriva(tempo * 0.55, seme);
  const z = 0.007 * deriva(tempo * 0.7, seme + 9);
  bacino.position.x += x;
  bacino.position.z += z;
  ossa.busto.rotation.z += x * 1.1;
  const altezza = bacino.userData.riposo.y;
  for (const gamba of gonna ? [gonna] : [ossa.cosciaSx, ossa.cosciaDx]) {
    gamba.rotation.z += -x / altezza;
    gamba.rotation.x += z / altezza;
  }
}
