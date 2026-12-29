/* Porta una mano in un punto: dato dove devono arrivare le dita, calcola spalla, gomito e polso. */

import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { ossoLaterale } from './scheletro.js';

const FINO_ALLE_DITA = 0.158;

const v = () => new THREE.Vector3();
const spalla = v();
const polso = v();
const gomito = v();
const asse = v();
const verso = v();
const omero = v();
const avambraccio = v();
const [qSpalla, qGomito, qMano, inverso] = [0, 1, 2, 3].map(() => new THREE.Quaternion());
const [base, x, y, z] = [new THREE.Matrix4(), v(), v(), v()];

/** Orientamento con le dita verso `dita` e il palmo verso `palmo`. */
function orientamento(dita, palmo, fuori) {
  y.copy(dita).normalize().negate();
  z.copy(palmo).addScaledVector(y, -palmo.dot(y)).normalize();
  x.crossVectors(y, z);
  return fuori.setFromRotationMatrix(base.makeBasis(x, y, z));
}

/** Com'è girata la mano quando il braccio pende: vedi manoUomo in figura.js. */
const riposoMano = [-1, 1].map((s) =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, (-s * PI) / 2 + s * 0.35, 0)).invert(),
);

/**
 * Tutto è nello spazio del petto. `gomitoVerso` dice da che parte sta il gomito; `quanto` va da 0 (braccio com'era)
 * a 1 (mano a destinazione).
 */
export function portaLaMano(ossa, s, { punta, dita, palmo, gomitoVerso }, quanto) {
  const oSpalla = ossa[ossoLaterale('spalla', s)];
  const oGomito = ossa[ossoLaterale('gomito', s)];
  const oPolso = ossa[ossoLaterale('polso', s)];
  const a = oGomito.userData.riposo.length();
  const b = oPolso.userData.riposo.length();

  spalla.copy(oSpalla.position);
  verso.copy(dita).normalize();
  polso.copy(punta).addScaledVector(verso, -FINO_ALLE_DITA);
  asse.subVectors(polso, spalla);
  const distanza = limita(asse.length(), Math.abs(a - b) + 0.02, a + b - 0.004);
  asse.normalize();
  polso.copy(spalla).addScaledVector(asse, distanza);
  const lungo = (a * a - b * b + distanza * distanza) / (2 * distanza);
  gomito.copy(gomitoVerso).addScaledVector(asse, -gomitoVerso.dot(asse)).normalize();
  gomito
    .multiplyScalar(Math.sqrt(Math.max(0, a * a - lungo * lungo)))
    .add(spalla)
    .addScaledVector(asse, lungo);

  omero.copy(oGomito.userData.riposo).normalize();
  qSpalla.setFromUnitVectors(omero, verso.subVectors(gomito, spalla).normalize());
  avambraccio.copy(oPolso.userData.riposo).normalize().applyQuaternion(qSpalla);
  qGomito.setFromUnitVectors(avambraccio, verso.subVectors(polso, gomito).normalize()).multiply(qSpalla);
  orientamento(dita, palmo, qMano).multiply(riposoMano[s < 0 ? 0 : 1]);

  oPolso.quaternion.slerp(inverso.copy(qGomito).invert().multiply(qMano), quanto);
  oGomito.quaternion.slerp(inverso.copy(qSpalla).invert().multiply(qGomito), quanto);
  oSpalla.quaternion.slerp(qSpalla, quanto);
}
