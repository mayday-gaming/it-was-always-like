/* Qualcuno */

import { giocatore } from '../gioco/giocatore.js';
import { cilindro, gruppo, lastra, scatola } from '../grafica/forme.js';
import { luceAmbiente, luceFinestra, luceLampada } from '../grafica/luci.js';
import { cambiaTexture, materiale, NERO } from '../grafica/materiali.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { SOLO_SPECCHIO } from '../grafica/specchio.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { ritratto } from '../personaggi/ritratto.js';
import { signora } from '../personaggi/signora.js';
import { quandoDistogli, veglia } from '../personaggi/veglia.js';

export const ANOMALIE_PRESENZE = [
  {
    numero: 31,
    id: 'lei-nell-angolo',
    nome: 'Lei era in piedi nell’angolo e ti fissava',
    applica(stanza) {
      const g = signora(stanza.gruppo, 1.6, -3.95, 0.2);
      g.scale.setScalar(1.06);
      stanza.solidi.lei = [1.3, 1.9, -4.3, -3.65];
      g.updateMatrixWorld(true);
      g.gira(new THREE.Vector3(0, 1.62, 3.75), 0.1);
      veglia(stanza, g, { gira: 1 });
    },
  },
  {
    numero: 33,
    id: 'lei-a-tavola',
    nome: 'La donna del ritratto era seduta a tavola',
    intensa: true,
    applica(stanza) {
      cambiaTexture(
        stanza.ritratto,
        condiviso('p4', () => ritratto('empty')),
        0.6,
      );
      const g = (stanza.lei = signora(stanza.gruppo, -0.93, 0.72, PI, true));
      veglia(stanza, g, { calma: stanza.livello >= 8 });
    },
  },
  {
    numero: 36,
    id: 'ombra-che-indica',
    nome: 'Un’ombra senza nessuno ti indicava',
    intensa: true,
    applica(stanza) {
      const t = condiviso('ombra', () =>
        dipingi(128, 320, (g) => {
          g.fillStyle = '#000';
          g.beginPath();
          g.ellipse(64, 40, 19, 27, 0, 0, 7);
          g.fill();
          g.beginPath();
          g.moveTo(52, 60);
          g.quadraticCurveTo(22, 78, 24, 190);
          g.lineTo(38, 192);
          g.lineTo(44, 318);
          g.lineTo(84, 318);
          g.lineTo(90, 192);
          g.lineTo(104, 190);
          g.quadraticCurveTo(106, 78, 76, 60);
          g.fill();
        }),
      );
      const p = gruppo(stanza.gruppo, 0.75, 0.016, -0.2),
        m = lastra(
          p,
          0.85,
          2.1,
          0,
          0,
          1.05,
          new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.72, depthWrite: false }),
        );
      m.rotation.set(-PI / 2, 0, PI);
      let a = 0;
      p.rotation.y = 0.4;
      stanza.animazioni.push((dt) => {
        a = Math.atan2(giocatore.x - p.position.x, giocatore.z - p.position.z);
        let d = ((((a - p.rotation.y + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
        p.rotation.y += d * Math.min(1, dt * 1.1);
      });
    },
  },
  {
    numero: 42,
    id: 'lei-dopo-il-buio',
    nome: 'Quando tornava la luce lei era contro il muro',
    intensa: true,
    applica(stanza) {
      const g = signora(stanza.gruppo, 1.6, -4.12, PI);
      g.visible = false;
      let t = 0,
        n = 0,
        giu = 0;
      stanza.animazioni.push((dt) => {
        t += dt;
        const q = t % 7.5,
          k = q < 4.5 ? 1 : q < 5.5 ? 1 - (q - 4.5) : q < 6.3 ? 0 : q - 6.3,
          e = limita(k, 0, 1);
        luceLampada.intensity = 1.25 * e;
        luceAmbiente.intensity = 0.36 * e;
        luceFinestra.intensity = 0.35 * e;
        stanza.lampadina.visible = e > 0.15;
        stanza.paralume.material.emissiveIntensity = 0.75 * e;
        if (e === 0 && !giu) {
          giu = 1;
          if (g.visible || Math.hypot(giocatore.x - 1.6, giocatore.z + 4.1) > 1.2) {
            n++;
            g.visible = true;
            stanza.solidi.lei = [1.3, 1.9, -4.45, -3.8];
            g.updateMatrixWorld(true);
            if (n === 2) g.gira(camera.position, 0.1);
            if (n >= 3) {
              g.volto('urlo');
              g.rotation.y = Math.atan2(giocatore.x - 1.6, giocatore.z + 4.12);
              g.updateMatrixWorld(true);
              g.gira(camera.position, 0.4);
            }
            aggiornaOmbre();
          }
        }
        if (e === 1) giu = 0;
        if (n > 1) g.guarda(camera.position);
      });
    },
  },
  {
    numero: 46,
    id: 'lei-contro-il-muro',
    nome: 'Qualcuno sedeva con la faccia al muro',
    intensa: true,
    applica(stanza) {
      delete stanza.solidi.sediaLibera;
      stanza.solidi.leiSeduta = [2.05, 2.75, 1.45, 2.05];
      stanza.sediaLibera.position.set(2.32, 0, 1.75);
      stanza.sediaLibera.rotation.y = PI / 2;
      const g = signora(stanza.gruppo, 2.3, 1.75, PI / 2, true);
      let t = 0;
      stanza.animazioni.push((dt) => {
        t += dt;
        g.position.x = 2.3 + Math.sin(t * 1.7) * 0.012;
      });
      veglia(stanza, g);
    },
  },
  {
    numero: 18,
    id: 'lei-nell-armadio',
    nome: 'Qualcuno guardava dall’armadio',
    applica(stanza) {
      stanza.ante[0].rotation.y = -0.95;
      const g = signora(stanza.armadio, -0.36, -0.06, 0);
      g.position.y = 0.12;
      g.scale.setScalar(0.97);
      quandoDistogli(stanza, g, (volte) => {
        if (volte > 1) g.volto('urlo');
      });
      stanza.animazioni.push(() => {
        g.gira(camera.position, 0.12);
        g.guarda(camera.position);
      });
    },
  },
  {
    numero: 22,
    id: 'cappotto-con-le-gambe',
    nome: 'Il cappotto aveva le gambe',
    applica(stanza) {
      for (const a of [-1, 1]) {
        cilindro(stanza.cappotto, 0.055, 0.045, 0.62, a * 0.09, 0.36, 0.06, materiale(0x1c1a1c, 1), 12);
        scatola(stanza.cappotto, 0.1, 0.08, 0.27, a * 0.09, 0.04, 0.11, NERO);
      }
    },
  },
  {
    numero: 52,
    id: 'lei-nello-specchio',
    nome: 'Lei era nello specchio, ma non nella stanza',
    intensa: true,
    applica(stanza) {
      const g = signora(stanza.gruppo, 0, 0, 0);
      g.scale.setScalar(1.04);
      g.traverse((o) => {
        o.layers.set(SOLO_SPECCHIO);
        o.castShadow = false;
      });
      const zs = -2.735,
        q = new THREE.Vector3();
      stanza.animazioni.push(() => {
        const d = Math.max(0.5, Math.hypot(giocatore.x - 2.42, giocatore.z - zs)),
          k = 1 + 0.75 / d;
        g.position.set(
          limita(2.42 - (2.42 - giocatore.x) * k, -2.6, 2.3),
          0,
          limita(zs + (zs - giocatore.z) * k, -4.1, 4.1),
        );
        g.rotation.y = Math.atan2(2.42 - g.position.x, zs - g.position.z);
        g.updateMatrixWorld(true);
        q.set(2.42, 1.55, zs);
        g.gira(q, 0.06);
        g.guarda(q);
      });
    },
  },
];
