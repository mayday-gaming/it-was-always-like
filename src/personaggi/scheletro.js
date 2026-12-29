/* Ossa e pelle: il corpo resta un'unica maglia che si piega alle articolazioni, invece di pezzi rigidi. */

import { fondi } from '../grafica/prefabbricati.js';
import { condiviso } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { gradino } from '../nucleo/matematica.js';

/** Una copia del materiale che segue le ossa: lo stesso non può servire anche a oggetti rigidi. */
function materialeVivo(materialeRigido) {
  return condiviso('vivo-' + materialeRigido.uuid, () => {
    const vivo = materialeRigido.clone();
    vivo.skinning = true;
    return vivo;
  });
}

const maglie = new Map();

/** Le ossa come gerarchia di oggetti, ferme nella posa in cui il corpo è stato scolpito. */
function creaOssa(g, giunti) {
  const ossa = {};
  for (const [nome, { punto, padre }] of Object.entries(giunti)) {
    const osso = new THREE.Bone();
    const origine = padre ? giunti[padre].punto : [0, 0, 0];
    osso.position.set(...punto.map((v, i) => v - origine[i]));
    osso.userData.riposo = osso.position.clone();
    (padre ? ossa[padre] : g).add(osso);
    ossa[nome] = osso;
  }
  return ossa;
}

/**
 * Riveste `g` con il corpo `chiave`. `costruisci(modello)` lo scolpisce una volta sola; ogni pezzo dichiara in
 * `userData.osso` il nome dell'osso che segue, oppure una funzione (punto, t) => [[osso, peso], ...].
 * `sostituisci` permette di dare a questo personaggio un materiale tutto suo.
 */
export function rivesti(g, chiave, giunti, costruisci, sostituisci = () => null) {
  if (!maglie.has(chiave)) {
    const modello = new THREE.Group();
    costruisci(modello);
    fondi(modello, pesatore(Object.keys(giunti)));
    for (const { geometry } of modello.children) geometry.userData.fisso = 1;
    maglie.set(chiave, modello.children.slice());
  }
  const ossa = creaOssa(g, giunti);
  g.updateWorldMatrix(true, true);
  const scheletro = new THREE.Skeleton(Object.values(ossa));
  for (const pezzo of maglie.get(chiave)) {
    const maglia = new THREE.SkinnedMesh(pezzo.geometry, sostituisci(pezzo.material) || materialeVivo(pezzo.material));
    maglia.castShadow = pezzo.castShadow;
    maglia.receiveShadow = true;
    g.add(maglia);
    maglia.updateMatrixWorld(true);
    maglia.bind(scheletro, maglia.matrixWorld);
  }
  return (g.ossa = ossa);
}

function ossoDi(pezzo) {
  for (let o = pezzo; o; o = o.parent) if (o.userData.osso) return o.userData.osso;
  throw new Error('Pezzo di corpo senza osso');
}

/** Traduce i nomi delle ossa in indici, con al massimo quattro influenze normalizzate per vertice. */
function pesatore(nomi) {
  return (pezzo, punto, v) => {
    const osso = ossoDi(pezzo);
    const lungo = pezzo.geometry.userData.lunghezza || 1;
    const influenze = typeof osso === 'string' ? [[osso, 1]] : osso(punto, v / lungo);
    const migliori = influenze
      .filter(([, peso]) => peso > 0.001)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    const somma = migliori.reduce((totale, [, peso]) => totale + peso, 0);
    return migliori.map(([nome, peso]) => [nomi.indexOf(nome), peso / somma]);
  };
}

/** Assegna un osso a un pezzo e a tutto ciò che contiene. */
export function segue(pezzo, osso) {
  pezzo.userData.osso = osso;
  return pezzo;
}

const lato = (s) => (s < 0 ? 'Dx' : 'Sx');
export const ossoLaterale = (nome, s) => nome + lato(s);

/** Busto: il bacino sfuma nella vita, la vita nel petto; l'orlo segue un po' le cosce, l'attaccatura le spalle. */
export const pesiBusto =
  (base, conGambe, inizioVita = 0.95) =>
  (punto) => {
    const y = punto.y - base;
    const vita = gradino(inizioVita, inizioVita + 0.15, y);
    const petto = gradino(1.1, 1.3, y);
    const orlo = conGambe ? 0.42 * gradino(0.92, 0.77, y) : 0;
    const manca = gradino(-0.07, 0.07, punto.x);
    const spalla = 0.4 * gradino(0.13, 0.2, Math.abs(punto.x)) * gradino(1.2, 1.32, y);
    return [
      ['bacino', (1 - vita) * (1 - orlo)],
      ['busto', vita * (1 - petto)],
      ['petto', petto * (1 - spalla)],
      ['spalla' + lato(punto.x), petto * spalla],
      ...(orlo
        ? [
            ['cosciaSx', orlo * manca],
            ['cosciaDx', orlo * (1 - manca)],
          ]
        : []),
    ];
  };

export const pesiManica = (s) => (_punto, t) => {
  const attacco = gradino(0.08, 0.3, t);
  const gomito = gradino(0.48, 0.72, t);
  return [
    ['petto', 1 - attacco],
    ['spalla' + lato(s), attacco * (1 - gomito)],
    ['gomito' + lato(s), gomito],
  ];
};

/** `piega` è il punto della gamba, da 0 a 1, in cui sta il ginocchio. */
export const pesiGamba = (s, piega) => (_punto, t) => {
  const anca = gradino(0, 0.22, t);
  const ginocchio = gradino(piega - 0.1, piega + 0.1, t);
  return [
    ['bacino', 1 - anca],
    ['coscia' + lato(s), anca * (1 - ginocchio)],
    ['ginocchio' + lato(s), ginocchio],
  ];
};

/** Di quanto il busto è già girato: la testa parte da lì. */
export const torsione = ({ ossa }) => ossa.busto.rotation.y + ossa.petto.rotation.y;
