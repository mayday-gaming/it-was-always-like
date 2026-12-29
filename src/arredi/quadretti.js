/* Cornici e disposizione degli otto quadretti. */

import { aggiungi, cilindro, cordone, gruppo, sfera } from '../grafica/forme.js';
import { conTexture, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { condiviso } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { PI } from '../nucleo/matematica.js';
import { textureQuadretti } from './quadretti-dipinti.js';

function quadretti(stanza, pareti) {
  /* parete, x, y, larghezza, altezza, cella, storto, ovale */
  const el = [
    [pareti.Rw, 1.28, 1.98, 0.3, 0.38, 0, 0.02, 0],
    [pareti.Rw, 1.7, 2.12, 0.17, 0.225, 1, -0.03, 1],
    [pareti.Rw, 1.7, 1.76, 0.17, 0.225, 2, 0.05, 1],
    [pareti.Rw, 2.42, 1.86, 0.25, 0.33, 5, -0.035, 0],
    [pareti.Rw, 2.84, 1.95, 0.21, 0.28, 4, 0.02, 0],
    [pareti.Rw, -1.02, 1.72, 0.24, 0.32, 6, 0.045, 0],
    [pareti.Lw, 2.12, 1.8, 0.25, 0.33, 3, -0.02, 0],
    [pareti.B, 2.28, 1.86, 0.21, 0.28, 7, 0.03, 0],
  ];
  return el.map(([W0, x, y, l, h, c, t, ov], i) => {
    l *= 1.12;
    h *= 1.12;
    const g = gruppo(W0, x, y, 0.014);
    g.rotation.z = t;
    daPrefabbricato(g, 'cornice' + i, (q) => {
      const m = i % 3 === 1 || ov ? materiale(0x14100d, 0.4) : i % 3 ? NOCE : OTTONE;
      if (ov) {
        const p0 = [],
          p1 = [];
        for (let k = 0; k < 36; k++) {
          const a = (k * PI) / 18;
          p0.push([Math.cos(a) * l * 0.54, Math.sin(a) * h * 0.54, 0.004]);
          p1.push([Math.cos(a) * l * 0.49, Math.sin(a) * h * 0.49, 0.01]);
        }
        cordone(q, p0, 0.011, m);
        cordone(q, p1, 0.004, OTTONE);
        const o = aggiungi(q, new THREE.CircleGeometry(0.5, 36), materiale(0x6a5a40, 1), 0, 0, -0.004);
        o.scale.set(l, h, 1);
        o.rotation.y = PI;
      } else {
        /* angoli a foglia e bordo a perle, solo su alcune */
        for (const s of [-1, 1])
          for (const e of [-1, 1])
            if (i % 3 !== 1) {
              const f = gruppo(q, s * (l / 2 + 0.012), e * (h / 2 + 0.012), 0.012);
              for (let k = 0; k < 5; k++) {
                const o = sfera(
                  f,
                  0.0085,
                  -s * (k === 0 ? 0 : k < 3 ? 0.013 * k : 0),
                  -e * (k === 0 ? 0 : k < 3 ? 0 : 0.013 * (k - 2)),
                  0.004,
                  m,
                );
                o.scale.set(
                  k === 0 ? 1.25 : 0.9 - 0.12 * ((k - 1) % 2),
                  k === 0 ? 1.25 : 0.9 - 0.12 * ((k - 1) % 2),
                  0.6,
                );
              }
            }
        if (i % 3 === 0)
          for (const s of [-1, 1]) {
            for (let k = 1; k < h / 0.0125 - 1; k++)
              aggiungi(
                q,
                new THREE.SphereGeometry(0.0033, 6, 5),
                m,
                s * (l / 2 - 0.001),
                -h / 2 + k * 0.0125,
                0.016,
                false,
              );
            for (let k = 1; k < l / 0.0125 - 1; k++)
              aggiungi(
                q,
                new THREE.SphereGeometry(0.0033, 6, 5),
                m,
                -l / 2 + k * 0.0125,
                s * (h / 2 - 0.001),
                0.016,
                false,
              );
          }
        for (const [z, o, k] of [
          [0.004, 0.018, 0.0125],
          [0.012, 0.007, 0.0065],
          [0.006, 0.031, 0.0055],
        ]) {
          const a = l / 2 + o,
            b = h / 2 + o;
          for (const s of [-1, 1]) {
            cilindro(q, k, k, 2 * b, s * a, 0, z, m, 8);
            const c0 = cilindro(q, k, k, 2 * a, 0, s * b, z, m, 8);
            c0.rotation.z = PI / 2;
            for (const e of [-1, 1]) sfera(q, k * 1.15, s * a, e * b, z, m);
          }
        }
        const bk = aggiungi(q, new THREE.PlaneGeometry(l, h), materiale(0x6a5a40, 1), 0, 0, -0.004);
        bk.rotation.y = PI;
      }
      sfera(q, 0.005, 0, h / 2 + 0.075, 0.004, OTTONE);
      for (const s of [-1, 1]) {
        const f = cilindro(
          q,
          0.0011,
          0.0011,
          Math.hypot(l * 0.36, 0.062),
          s * l * 0.18,
          h / 2 + 0.044,
          0.002,
          materiale(0x857550, 1),
          4,
        );
        f.rotation.z = s * Math.atan2(l * 0.36, 0.062);
      }
      fondi(q);
    });
    const G = ov ? new THREE.CircleGeometry(0.5, 36) : new THREE.PlaneGeometry(1, 1),
      u = G.attributes.uv;
    for (let k = 0; k < u.count; k++) u.setXY(k, ((c % 4) + u.getX(k)) / 4, 1 - ((c >> 2) + 1 - u.getY(k)) / 2);
    const pic = aggiungi(
      g,
      G,
      condiviso('quadri', () => conTexture(textureQuadretti(), 0.2)),
      0,
      0,
      0.003,
      false,
    );
    pic.scale.set(l * 1.055, h * 1.045, 1);
    g.pic = pic;
    return g;
  });
}

export function montaQuadretti(stanza) {
  stanza.quadretti = quadretti(stanza, {
    F: stanza.pareteFondo,
    B: stanza.pareteIngresso,
    Lw: stanza.pareteSinistra,
    Rw: stanza.pareteDestra,
  });
}
