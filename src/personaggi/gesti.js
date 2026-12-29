/* Quello che si fa davanti a uno specchio quando si crede di essere soli: baffi, guancia, capelli, cravatta. */

import { THREE } from '../grafica/three.js';
import { caso, gradino, limita, morbido, PI } from '../nucleo/matematica.js';
import { portaLaMano } from './braccia.js';
import { Molla } from './vita.js';

const PRIMA_ATTESA = [1.2, 3];
const TRA_UN_GESTO_E_L_ALTRO = [3.5, 9];

const tra = ([minimo, massimo]) => minimo + caso() * (massimo - minimo);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* Coordinate della testa: x verso il lato della mano, y in alto, z davanti. `t` va da 0 a 1 lungo il gesto. */
const GESTI = [
  {
    nome: 'baffi',
    durata: 3.4,
    dita: () => V(-0.62, 0.66, -0.34),
    palmo: () => V(-0.15, -0.35, -1),
    gomito: () => V(0.75, -1, 0.1),
    /* dal centro verso la punta, tre volte */
    punta(t) {
      const passata = (t * 3) % 1;
      const k = gradino(0, 0.7, passata) * (1 - gradino(0.8, 1, passata));
      return V(-0.004 + 0.032 * k, -0.058 - 0.004 * k, 0.111 - 0.006 * k + 0.006 * gradino(0.75, 0.9, passata));
    },
    testa: (t) => ({ pitch: -0.05, inclinazione: 0.05 * Math.sin(t * 6) }),
  },
  {
    nome: 'guancia',
    durata: 2.6,
    dita: () => V(-0.34, 0.86, -0.3),
    palmo: () => V(-1, -0.2, -0.45),
    gomito: () => V(0.6, -1, 0.25),
    /* gratta a scatti brevi, con una pausa in mezzo */
    punta(t) {
      const gratta =
        gradino(0.08, 0.16, t) * (1 - gradino(0.42, 0.5, t)) + gradino(0.56, 0.62, t) * (1 - gradino(0.86, 0.94, t));
      return V(0.074, -0.028 + 0.011 * Math.sin(t * 2.6 * 27) * gratta, 0.056);
    },
    testa: () => ({ pitch: 0.04, inclinazione: -0.11 }),
  },
  {
    nome: 'capelli',
    durata: 3,
    dita: (t) => V(-0.3, 0.42 - 0.95 * t, -1),
    palmo: (t) => V(-0.12, -1, -0.15 + 0.75 * t),
    gomito: () => V(1, 0.05, 0.25),
    /* dalla fronte alla nuca, seguendo la testa */
    punta(t) {
      const k = morbido(limita(t * 1.15, 0, 1));
      const a = 0.95 - 2.05 * k;
      return V(0.03 + 0.014 * k, 0.018 + Math.cos(a) * 0.137, Math.sin(a) * 0.121);
    },
    testa: (t) => ({ pitch: 0.16 * Math.sin(t * PI), inclinazione: 0.05 }),
  },
  {
    nome: 'cravatta',
    durata: 3.6,
    /* il nodo sta sul petto, non sulla testa */
    sulPetto: true,
    dita: () => V(-0.8, 0.42, -0.3),
    palmo: () => V(-0.1, -0.25, -1),
    gomito: () => V(0.9, -1, 0.05),
    /* smuove il nodo a destra e a sinistra, poi lo spinge su */
    punta(t) {
      const smuove = gradino(0.1, 0.2, t) * (1 - gradino(0.5, 0.6, t));
      return V(0.004 + 0.008 * Math.sin(t * 32) * smuove, 0.206 + 0.016 * gradino(0.6, 0.82, t), 0.126);
    },
    /* l'altra mano tiene la cravatta più in basso e la tende */
    altra: {
      dita: () => V(-0.86, 0.12, -0.3),
      palmo: () => V(-0.1, -0.1, -1),
      gomito: () => V(0.9, -1, -0.1),
      punta: (t) => V(-0.002, 0.092 - 0.03 * gradino(0.58, 0.8, t) + 0.012 * gradino(0.88, 1, t), 0.146),
    },
    testa: (t) => ({ pitch: -0.13 * gradino(0, 0.15, t), inclinazione: 0.05 * Math.sin(t * 9) }),
  },
];

const ENTRATA = 0.75;
/** Punta delle dita con il braccio lungo il corpo, nello spazio del petto. */
const FIANCO = { x: 0.236, y: -0.545, z: 0.075 };

/** Restituisce una funzione da chiamare a ogni fotogramma: `puo` dice se è il momento di farsi vedere allo specchio. */
export function gesticola(p) {
  const { ossa, testa } = p;
  const collo = testa.parent;
  const peso = new Molla();
  let gesto = null;
  let ultimo = null;
  let s = 1;
  let tempo = 0;
  let attesa = tra(PRIMA_ATTESA);

  /* i gesti sono scritti per la mano sinistra e specchiati per la destra; quasi tutti seguono la testa */
  const punto = (v, lato, sulPetto) => {
    v.x *= lato;
    return sulPetto ? v : v.applyQuaternion(testa.quaternion).add(testa.position).add(collo.position);
  };
  const direzione = (v, lato, sulPetto) => {
    v.x *= lato;
    return sulPetto ? v : v.applyQuaternion(testa.quaternion);
  };
  /** La mano parte dal fianco, sale passando davanti al corpo e arriva: `k` è a che punto della strada si trova. */
  const muovi = (mano, lato, sulPetto, t, k) => {
    const verso = (vicino, lontano) => vicino.lerp(lontano, k);
    const punta = verso(V(FIANCO.x * lato, FIANCO.y, FIANCO.z), punto(mano.punta(t), lato, sulPetto));
    punta.z += 0.15 * Math.sin(PI * k);
    portaLaMano(
      ossa,
      lato,
      {
        punta,
        dita: verso(V(0, -1, 0.12), direzione(mano.dita(t), lato, sulPetto)),
        palmo: verso(V(-0.9 * lato, 0, 0.35), direzione(mano.palmo(t), lato, sulPetto)),
        gomitoVerso: verso(V(0.35 * lato, -0.2, -1), direzione(mano.gomito(t), lato, sulPetto)),
      },
      gradino(0, 0.12, k),
    );
  };

  return (dt, puo) => {
    if (!gesto) {
      attesa -= puo ? dt : 0;
      if (attesa > 0) return;
      const scelte = GESTI.filter((altro) => altro !== ultimo);
      gesto = scelte[(caso() * scelte.length) | 0];
      s = caso() < 0.7 ? -1 : 1;
      tempo = 0;
    }
    tempo += dt;
    const finito = !puo || tempo > ENTRATA + gesto.durata;
    peso.verso(finito ? 0 : 1, finito ? 5.2 : 6, dt);
    const t = limita((tempo - ENTRATA * 0.8) / gesto.durata, 0, 1);
    const k = limita(peso.valore, 0, 1);
    const { pitch, inclinazione } = gesto.testa(t);
    testa.rotation.x += pitch * k;
    testa.rotation.z += inclinazione * s * k;
    muovi(gesto, s, gesto.sulPetto, t, k);
    if (gesto.altra) muovi(gesto.altra, -s, gesto.sulPetto, t, k);
    if (finito && k < 0.004) {
      ultimo = gesto;
      gesto = null;
      peso.valore = peso.velocita = 0;
      attesa = tra(TRA_UN_GESTO_E_L_ALTRO);
    }
  };
}
