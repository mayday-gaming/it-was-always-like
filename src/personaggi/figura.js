/* Lui: il giocatore nello specchio e nelle riprese, gli uomini delle foto, quello sul divano. */

import { aggiungi, gruppo, morbida, sfera, tubo } from '../grafica/forme.js';
import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { giacca, maniche, pantaloni } from './abito.js';
import { ossoLaterale, rivesti, segue, torsione } from './scheletro.js';
import { incarnato, testaUomo } from './testa-uomo.js';

/** Mano rilassata. Le dita scendono lungo -y, il palmo guarda +z. */
function manoUomo(padre, posizione, lato, seduto) {
  const g = segue(gruppo(padre, ...posizione), ossoLaterale('polso', lato));
  if (seduto) g.rotation.set(-PI / 2 + 0.12, PI, -lato * 0.18);
  else g.rotation.set(0.1, (-lato * PI) / 2 + lato * 0.35, 0);
  const pelle = incarnato();
  aggiungi(
    g,
    morbida(0.074, 0.094, 0.03, 0.014, (v) => (v.x *= 1 + (-v.y - 0.02) * 1.6)),
    pelle,
    0,
    -0.045,
    0,
  );
  [0.068, 0.078, 0.073, 0.058].forEach((lungo, i) => {
    const x = lato * (0.027 - i * 0.018);
    const dito = [
      [x, -0.08, 0],
      [x * 1.05, -0.088 - lungo * 0.5, 0.006],
      [x * 1.04, -0.086 - lungo * 0.9, 0.021 + i * 0.002],
    ];
    aggiungi(g, tubo(dito, [0.0095, 0.0088, 0.0072]), pelle);
    sfera(g, 0.0073, ...dito[2], pelle);
  });
  const pollice = [
    [lato * 0.028, -0.022, 0.004],
    [lato * 0.047, -0.055, 0.014],
    [lato * 0.047, -0.092, 0.022],
  ];
  aggiungi(g, tubo(pollice, [0.013, 0.0108, 0.0085]), pelle);
  sfera(g, 0.0086, ...pollice[2], pelle);
}

/** Dove si piega: le stesse articolazioni in piedi e seduto, in punti diversi. */
function giunti(seduto) {
  const base = seduto ? -0.3 : 0;
  const elenco = {
    bacino: { punto: [0, 0.92 + base, 0] },
    busto: { punto: [0, 1.08 + base, 0], padre: 'bacino' },
    petto: { punto: [0, 1.25 + base, 0], padre: 'busto' },
  };
  for (const s of [-1, 1]) {
    const osso = (nome) => ossoLaterale(nome, s);
    const metti = (nome, padre, [x, y, z]) => (elenco[osso(nome)] = { punto: [s * x, y, z], padre });
    metti('spalla', 'petto', seduto ? [0.17, 1.07, 0] : [0.17, 1.37, 0]);
    metti('gomito', osso('spalla'), seduto ? [0.24, 0.85, 0.07] : [0.227, 1.13, -0.012]);
    metti('polso', osso('gomito'), seduto ? [0.135, 0.662, 0.32] : [0.237, 0.875, 0.045]);
    metti('coscia', 'bacino', seduto ? [0.09, 0.52, 0] : [0.09, 0.9, 0]);
    metti('ginocchio', osso('coscia'), seduto ? [0.11, 0.5, 0.43] : [0.094, 0.49, 0.01]);
    metti('caviglia', osso('ginocchio'), seduto ? [0.11, 0.08, 0.44] : [0.1, 0.08, 0]);
  }
  return elenco;
}
const GIUNTI = { inPiedi: giunti(false), seduto: giunti(true) };

function corpo(g, seduto) {
  const base = seduto ? -0.3 : 0;
  pantaloni(g, seduto);
  giacca(g, base);
  maniche(g, base, seduto);
  for (const lato of [-1, 1])
    manoUomo(g, seduto ? [lato * 0.128, 0.652, 0.34] : [lato * 0.236, 0.862, 0.05], lato, seduto);
}

/** `seduto` lo piega su una sedia o un divano; `cappello` gli copre la fronte; senza `volto` la faccia è liscia. */
export function figura(padre, x, z, ry = 0, scala = 1, { seduto = false, cappello = false, volto = true } = {}) {
  const g = gruppo(padre, x, 0, z, ry);
  const posa = seduto ? 'seduto' : 'inPiedi';
  const { petto } = rivesti(g, 'uomo-' + posa, GIUNTI[posa], (modello) => corpo(modello, seduto));
  g.testa = testaUomo(petto, 0.27, { cappello, volto });
  g.occhi = g.testa.occhi;

  const verso = new THREE.Vector3();
  g.gira = (punto) => {
    verso.copy(punto);
    g.testa.parent.worldToLocal(verso);
    const pitch = limita(-Math.atan2(verso.y - 0.14, Math.hypot(verso.x, verso.z)), -0.5, 0.5);
    const yaw = limita(Math.atan2(verso.x, verso.z) + torsione(g), -1.35, 1.35);
    if (g.viva) Object.assign(g.mira, { yaw, pitch });
    else g.testa.rotation.set(pitch, yaw, 0, 'YXZ');
  };
  g.scale.setScalar(scala);
  return g;
}
