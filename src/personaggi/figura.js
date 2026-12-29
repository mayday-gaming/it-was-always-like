/* Uomini in giacca, senza lineamenti: il padre, gli zii nelle foto, la controfigura del giocatore. */

const STOFFA = 0x17161a;

/** Segmento di manica o di gamba tra due punti. */
function arto(padre, da, a, raggio, raggioFine, stoffa) {
  const inizio = new THREE.Vector3(...da);
  const verso = new THREE.Vector3(...a).sub(inizio);
  const lunghezza = verso.length();
  const pezzo = aggiungi(padre, new THREE.CylinderGeometry(raggioFine, raggio, lunghezza, 14), stoffa);
  pezzo.position.copy(inizio).addScaledVector(verso, 0.5);
  pezzo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), verso.normalize());
  sfera(padre, raggioFine * 1.02, ...a, stoffa);
}

function giacca(g, base, stoffa) {
  const profilo = [
    [0.192, 0.8],
    [0.198, 0.86],
    [0.186, 1.02],
    [0.2, 1.2],
    [0.215, 1.34],
    [0.205, 1.42],
    [0.15, 1.475],
    [0.07, 1.51],
  ];
  aggiungi(g, tornito(profilo, 34), stoffa, 0, base, 0).scale.z = 0.6;

  const triangolo = (punti) => {
    const forma = new THREE.Shape();
    punti.forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y)));
    return new THREE.ShapeGeometry(forma);
  };
  const camicia = triangolo([[-0.062, 0.15], [0.062, 0.15], [0, -0.13]]);
  aggiungi(g, camicia, materiale(0xb9b09c, 0.9, { side: 2 }), 0, 1.345 + base, 0.127, false).rotation.x = -0.12;
  const cravatta = triangolo([[-0.014, 0.12], [0.014, 0.12], [0.02, -0.06], [0, -0.125], [-0.02, -0.06]]);
  aggiungi(g, cravatta, materiale(0x2a1512, 0.7, { side: 2 }), 0, 1.35 + base, 0.1315, false).rotation.x = -0.12;
  for (const lato of [-1, 1]) {
    const bavero = triangolo([[0, -0.15], [lato * 0.06, 0.14], [lato * 0.1, 0.1], [lato * 0.082, 0.055], [lato * 0.105, 0.04]]);
    aggiungi(g, bavero, materiale(0x201f24, 0.85, { side: 2 }), lato * 0.002, 1.345 + base, 0.1325, false).rotation.x = -0.12;
    sfera(g, 0.062, lato * 0.178, 1.408 + base, 0, stoffa).scale.z = 0.88;
  }
  for (const y of [1.17, 1.06]) sfera(g, 0.008, 0.012, y + base, 0.122, NERO).scale.z = 0.5;
}

function gambe(g, seduto, stoffa) {
  for (const lato of [-1, 1]) {
    const x = lato * 0.088;
    if (seduto) {
      arto(g, [x, 0.53, 0], [lato * 0.105, 0.53, 0.43], 0.086, 0.066, stoffa);
      arto(g, [lato * 0.105, 0.53, 0.43], [lato * 0.105, 0.1, 0.45], 0.064, 0.05, stoffa);
    } else arto(g, [x, 0.88, 0], [x, 0.09, 0], 0.088, 0.056, stoffa);
    aggiungi(g, morbida(0.088, 0.07, 0.26, 0.032), materiale(0x0e0b0a, 0.35), lato * (seduto ? 0.105 : 0.088), 0.037, seduto ? 0.5 : 0.055);
  }
}

function braccia(g, base, seduto, stoffa) {
  for (const lato of [-1, 1]) {
    const spalla = [lato * 0.19, 1.4 + base, 0];
    const gomito = seduto ? [lato * 0.255, 1.13 + base, 0.07] : [lato * 0.238, 1.12, -0.012];
    const polso = seduto ? [lato * 0.13, 0.65, 0.35] : [lato * 0.234, 0.86, 0.035];
    arto(g, spalla, gomito, 0.058, 0.047, stoffa);
    arto(g, gomito, polso, 0.047, 0.036, stoffa);
    const palmo = mano(g, ...polso, seduto ? -1.25 : -0.08, 0, 1.4);
    palmo.scale.x *= lato;
  }
}

function capo(g, base, cappello) {
  const collo = gruppo(g, 0, 1.52 + base, 0.004);
  const pelle = materialePelle('noface');
  cilindro(collo, 0.05, 0.056, 0.12, 0, 0, 0, pelle, 20);
  const testa = gruppo(collo, 0, 0.145, 0.014);
  aggiungi(testa, condiviso('volto-uomo', () => geometriaVolto(0)).clone(), pelle).scale.set(1.13, 1.06, 1.06);
  for (const lato of [-1, 1]) sfera(testa, 0.02, lato * 0.086, 0.0, -0.004, pelle).scale.set(0.4, 1.25, 0.8);
  /* capelli corti, pettinati all'indietro */
  const chioma = new THREE.SphereGeometry(1, 40, 24, 0, 2 * PI, 0, PI * 0.56);
  const capelli = condiviso('capelli-uomo', () => new THREE.MeshStandardMaterial({ map: textureCapelli(), color: 0x6a5f55, roughness: 0.7, side: 2 }));
  const pettinatura = aggiungi(testa, chioma, capelli, 0, 0.022, -0.014);
  pettinatura.scale.set(0.094, 0.118, 0.108);
  pettinatura.rotation.x = -0.42;
  if (cappello) {
    const feltro = materiale(0x24211e, 1, { side: 2 });
    const tesa = tornito([[0.001, 0.12], [0.055, 0.126], [0.088, 0.108], [0.099, 0.05], [0.104, 0], [0.14, -0.008], [0.172, 0.002]], 36);
    const falda = aggiungi(testa, tesa, feltro, 0, 0.062, -0.006);
    falda.scale.z = 1.13;
    falda.rotation.x = 0.1;
    cilindro(falda, 0.1015, 0.1055, 0.028, 0, 0.018, 0, NERO, 32);
  }
  return testa;
}

/** `seduto` lo piega su una sedia o un divano; `cappello` gli copre la fronte. */
export function figura(padre, x, z, ry = 0, scala = 1, { seduto = false, cappello = false } = {}) {
  const g = gruppo(padre, x, 0, z, ry);
  const stoffa = condiviso('stoffa-uomo', () => new THREE.MeshStandardMaterial({ color: colore(STOFFA), roughness: 0.94, side: 2 }));
  const base = seduto ? -0.3 : 0;
  gambe(g, seduto, stoffa);
  giacca(g, base, stoffa);
  braccia(g, base, seduto, stoffa);
  g.testa = capo(g, base, cappello);

  const verso = new THREE.Vector3();
  g.gira = (punto) => {
    verso.copy(punto);
    g.testa.parent.worldToLocal(verso);
    const alzata = -Math.atan2(verso.y - 0.14, Math.hypot(verso.x, verso.z));
    g.testa.rotation.set(limita(alzata, -0.5, 0.5), limita(Math.atan2(verso.x, verso.z), -1.35, 1.35), 0, 'YXZ');
  };
  g.scale.setScalar(scala);
  return g;
}
