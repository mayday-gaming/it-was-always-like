/* La finestra */

import { textureMattoni } from '../arredi/cavedio.js';
import { sussultaQuando } from '../gioco/spavento.js';
import { lastra, scatola } from '../grafica/forme.js';
import { luceFinestra } from '../grafica/luci.js';
import { materiale } from '../grafica/materiali.js';
import { camera } from '../grafica/renderer.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { inVista } from '../personaggi/in-vista.js';
import { preparaScatto } from '../personaggi/scatto.js';
import { signora } from '../personaggi/signora.js';
import { quandoDistogli } from '../personaggi/veglia.js';
import { daiVita } from '../personaggi/vita.js';

export const ANOMALIE_FINESTRA = [
  {
    numero: 14,
    id: 'finestra-murata',
    nome: 'La finestra era murata',
    applica(stanza) {
      stanza.cavedio.children.forEach((m) => (m.visible = false));
      lastra(
        stanza.finestra,
        1.27,
        1.38,
        0,
        1.68,
        -0.03,
        new THREE.MeshStandardMaterial({ map: condiviso('brick', textureMattoni), roughness: 1 }),
      );
      luceFinestra.intensity = 0;
    },
  },
  {
    numero: 15,
    id: 'qualcuno-alla-finestra',
    nome: 'C’era qualcuno fuori dalla finestra',
    applica(stanza) {
      const g = signora(stanza.finestra, 0.2, -0.42, 0);
      g.position.y = 0.13;
      const l = new THREE.PointLight(0xb9c4d8, 0.55, 1.6, 1.4);
      l.position.set(-0.2, 1.5, 0.02);
      stanza.finestra.add(l);
      daiVita(stanza, g, { inPiedi: true });
      sussultaQuando(stanza, () => inVista(g), 0.6);
      const armaScatto = preparaScatto(stanza, g);
      let sguardi = 0;
      quandoDistogli(stanza, g, (volte) => {
        sguardi = volte;
        if (volte === 1) {
          g.position.z = -0.33;
          g.position.x = 0.1;
        } else armaScatto();
      });
      stanza.animazioni.push(() => {
        g.gira(camera.position, sguardi > 1 ? 0.35 : 0.08);
        g.guarda(camera.position);
      });
    },
  },
  {
    numero: 16,
    id: 'lei-alla-finestra-di-fronte',
    nome: 'Lei ti guardava dalla finestra di fronte',
    applica(stanza) {
      lastra(
        stanza.finestra,
        0.95,
        1.22,
        0.02,
        1.63,
        -2.03,
        new THREE.MeshBasicMaterial({
          map: condiviso('fronte', () =>
            dipingi(256, 328, (g, w, h) => {
              const G = g.createLinearGradient(0, 0, 0, h);
              G.addColorStop(0, '#a87b38');
              G.addColorStop(1, '#5a3a16');
              g.fillStyle = G;
              g.fillRect(0, 0, w, h);
              g.fillStyle = 'rgba(40,20,8,.5)';
              for (let i = 0; i < 5; i++) {
                g.fillRect(i * 13, 0, 7, h);
                g.fillRect(w - 7 - i * 13, 0, 7, h);
              }
            }),
          ),
        }),
      );
      const g = signora(stanza.finestra, 0.2, -1.98, 0);
      g.position.y = 0.16;
      g.scale.z = 0.12;
      const cl = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.05)];
      g.traverse((o) => {
        if (o.material) {
          o.material = o.material.clone();
          o.material.clippingPlanes = cl;
          o.castShadow = false;
        }
      });
      const l = new THREE.PointLight(0xffc57a, 0.8, 1.3, 1.2);
      l.position.set(0.3, 1.9, -1.5);
      stanza.finestra.add(l);
      const T0 = materiale(0x3a3226, 0.9);
      scatola(stanza.finestra, 0.05, 1.22, 0.04, 0.02, 1.63, -1.93, T0, false);
      for (const s of [-1, 1]) scatola(stanza.finestra, 0.05, 1.26, 0.05, 0.02 + s * 0.49, 1.63, -1.95, T0, false);
      for (const s of [-1, 1]) scatola(stanza.finestra, 1.03, 0.05, 0.05, 0.02, 1.63 + s * 0.62, -1.95, T0, false);
      daiVita(stanza, g, { inPiedi: true });
      sussultaQuando(stanza, () => inVista(g), 0.45);
      stanza.animazioni.push(() => g.guarda(camera.position));
    },
  },
  {
    numero: 17,
    id: 'impronte-sul-vetro',
    nome: 'Impronte di mani sul vetro',
    applica(stanza) {
      const m = new THREE.MeshBasicMaterial({
        map: condiviso('hand', () =>
          dipingi(128, 160, (g) => {
            g.fillStyle = 'rgba(225,220,205,.8)';
            g.beginPath();
            g.ellipse(64, 105, 26, 30, 0, 0, 7);
            g.fill();
            [
              [-44, 75, -0.9],
              [-22, 42, -0.25],
              [-5, 34, -0.05],
              [13, 38, 0.12],
              [30, 52, 0.3],
            ].forEach(([x, y, a]) => {
              g.save();
              g.translate(64 + x, y + 10);
              g.rotate(a);
              g.beginPath();
              g.ellipse(0, 0, 7, 25, 0, 0, 7);
              g.fill();
              g.restore();
            });
          }),
        ),
        transparent: true,
        depthWrite: false,
      });
      [
        [-0.38, 1.4, 0.2],
        [-0.14, 1.75, -0.1],
        [0.24, 1.45, 0.15],
        [0.45, 1.72, -0.25],
        [-0.42, 1.78, 0.4],
        [0.2, 2.15, 0],
      ].forEach(([x, y, a]) => {
        lastra(stanza.finestra, 0.2, 0.25, x, y, 0.006, m).rotation.z = a;
      });
    },
  },
];
