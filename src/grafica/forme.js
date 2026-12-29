/* Vocabolario di forme: tutto l’arredo è costruito con questi pezzi. */

import { limita } from '../nucleo/matematica.js';
import { THREE } from './three.js';

export const aggiungi = (p, geo, mat, x = 0, y = 0, z = 0, sh = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = sh;
  m.receiveShadow = true;
  p.add(m);
  return m;
};

export const scatola = (p, w, h, d, x, y, z, mat, sh) => aggiungi(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, sh);

export const cilindro = (p, a, b, h, x, y, z, mat, s = 18) =>
  aggiungi(p, new THREE.CylinderGeometry(a, b, h, s), mat, x, y, z);

export const sfera = (p, r, x, y, z, mat) => aggiungi(p, new THREE.SphereGeometry(r, 18, 14), mat, x, y, z);

export const lastra = (p, w, h, x, y, z, mat) => aggiungi(p, new THREE.PlaneGeometry(w, h), mat, x, y, z, false);

export const gruppo = (p, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  p.add(g);
  return g;
};

export const tornito = (a, n = 20) =>
  new THREE.LatheGeometry(
    a.map((q) => new THREE.Vector2(...q)),
    n,
  );

/* scatola con spigoli tondi; f(x,y,z) deforma ogni punto */
export function morbida(w, h, d, q, f, n = [22, 8, 18]) {
  const G = new THREE.BoxGeometry(w, h, d, ...n),
    a = G.attributes.position,
    v = new THREE.Vector3(),
    c = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i);
    c.set(limita(v.x, -w / 2 + q, w / 2 - q), limita(v.y, -h / 2 + q, h / 2 - q), limita(v.z, -d / 2 + q, d / 2 - q));
    v.sub(c);
    if (v.lengthSq() > 0) v.normalize().multiplyScalar(q);
    v.add(c);
    if (f) f(v);
    a.setXYZ(i, v.x, v.y, v.z);
  }
  /* normali fuse anche sugli spigoli */
  G.computeVertexNormals();
  const m = new Map(),
    N = G.attributes.normal,
    k = (i) => [a.getX(i), a.getY(i), a.getZ(i)].map((t) => Math.round(t * 2e3)).join();
  for (let i = 0; i < a.count; i++) {
    const K = k(i),
      o = m.get(K) || new THREE.Vector3();
    o.x += N.getX(i);
    o.y += N.getY(i);
    o.z += N.getZ(i);
    m.set(K, o);
  }
  for (let i = 0; i < a.count; i++) {
    const o = m.get(k(i)),
      l = o.length() || 1;
    N.setXYZ(i, o.x / l, o.y / l, o.z / l);
  }
  return G;
}

export const cordone = (p, pts, q, m, ch = true) =>
  aggiungi(
    p,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        pts.map((a) => new THREE.Vector3(...a)),
        ch,
      ),
      pts.length * 5,
      q,
      6,
      ch,
    ),
    m,
  );
