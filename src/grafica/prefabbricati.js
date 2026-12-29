/* Mobili costruiti una volta sola e poi copiati, con i pezzi fusi per materiale. */

import { THREE } from './three.js';

/* Unisce i pezzi per materiale: decine di mesh diventano poche.
   `pesa(pezzo, punto, v)` serve ai corpi con lo scheletro: dà [[osso, peso], ...] per ogni vertice. */
export function fondi(g, pesa = null) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(),
    mp = new Map(),
    mm = new THREE.Matrix4();
  g.traverse((o) => {
    if (!o.isMesh) return;
    const k = o.material.uuid + o.castShadow;
    if (!mp.has(k)) mp.set(k, { m: o.material, c: o.castShadow, l: [] });
    mp.get(k).l.push(o);
  });
  const out = [];
  mp.forEach(({ m, c, l }) => {
    let nv = 0,
      ni = 0;
    l.forEach((o) => {
      nv += o.geometry.attributes.position.count;
      ni += o.geometry.index.count;
    });
    const P0 = new Float32Array(nv * 3),
      N0 = new Float32Array(nv * 3),
      U0 = new Float32Array(nv * 2),
      I0 = new Uint32Array(ni),
      ossa = pesa && new Uint16Array(nv * 4),
      pesi = pesa && new Float32Array(nv * 4),
      punto = new THREE.Vector3();
    let v = 0,
      q = 0;
    l.forEach((o) => {
      const G = o.geometry;
      mm.multiplyMatrices(inv, o.matrixWorld);
      G.applyMatrix4(mm);
      P0.set(G.attributes.position.array, v * 3);
      N0.set(G.attributes.normal.array, v * 3);
      U0.set(G.attributes.uv.array, v * 2);
      if (pesa)
        for (let i = 0; i < G.attributes.position.count; i++) {
          punto.fromBufferAttribute(G.attributes.position, i);
          pesa(o, punto, G.attributes.uv.getY(i)).forEach(([osso, peso], j) => {
            ossa[(v + i) * 4 + j] = osso;
            pesi[(v + i) * 4 + j] = peso;
          });
        }
      const x = G.index.array;
      /* un pezzo specchiato ha i triangoli al rovescio */
      const specchiato = mm.determinant() < 0;
      for (let i = 0; i < x.length; i += 3) {
        I0[q++] = x[i] + v;
        I0[q++] = x[i + (specchiato ? 2 : 1)] + v;
        I0[q++] = x[i + (specchiato ? 1 : 2)] + v;
      }
      v += G.attributes.position.count;
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.BufferAttribute(P0, 3));
    G.setAttribute('normal', new THREE.BufferAttribute(N0, 3));
    G.setAttribute('uv', new THREE.BufferAttribute(U0, 2));
    if (pesa) {
      G.setAttribute('skinIndex', new THREE.BufferAttribute(ossa, 4));
      G.setAttribute('skinWeight', new THREE.BufferAttribute(pesi, 4));
    }
    G.setIndex(new THREE.BufferAttribute(I0, 1));
    const e = new THREE.Mesh(G, m);
    e.castShadow = c;
    e.receiveShadow = true;
    out.push(e);
  });
  while (g.children.length) g.remove(g.children[0]);
  out.forEach((e) => g.add(e));
  return g;
}

const pronti = new Map();
/** Aggiunge a `padre` una copia del mobile `chiave`; `costruisci` gira solo la prima volta. */
export function daPrefabbricato(padre, chiave, costruisci) {
  if (!pronti.has(chiave)) {
    const modello = new THREE.Group(),
      pezzi = [];
    costruisci(modello);
    modello.traverse((o) => {
      if (o.isMesh) {
        o.geometry.userData.fisso = 1;
        pezzi.push(o);
      }
    });
    pronti.set(chiave, pezzi);
  }
  for (const m of pronti.get(chiave)) padre.add(m.clone());
  return padre;
}
