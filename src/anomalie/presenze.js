/* Qualcuno */

import { scricchiolio } from '../audio/sintesi.js';
import { nelloSpecchio, SPECCHIO } from '../gioco/davanti-allo-specchio.js';
import { giocatore } from '../gioco/giocatore.js';
import { sussultaQuando } from '../gioco/spavento.js';
import { cilindro, gruppo, lastra, scatola } from '../grafica/forme.js';
import { luceAmbiente, luceFinestra, luceLampada } from '../grafica/luci.js';
import { cambiaTexture, materiale, NERO } from '../grafica/materiali.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { SOLO_SPECCHIO } from '../grafica/specchio.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { figura } from '../personaggi/figura.js';
import { inVista } from '../personaggi/in-vista.js';
import { ritratto } from '../personaggi/ritratto.js';
import { preparaScatto } from '../personaggi/scatto.js';
import { signora } from '../personaggi/signora.js';
import { quandoDistogli, veglia } from '../personaggi/veglia.js';
import { daiVita } from '../personaggi/vita.js';

const POSTO_RIFLESSO = { x: 0.55, z: -3.07 };

export const ANOMALIE_PRESENZE = [
  {
    numero: 53,
    id: 'lui-sul-divano',
    nome: 'Un uomo sedeva sul divano, senza volto',
    intensa: true,
    applica(stanza) {
      const lui = figura(stanza.gruppo, 2.42, 0.5, -PI / 2, 1, { seduto: true, cappello: true, volto: false });
      lui.testa.rotation.x = 0.62;
      daiVita(stanza, lui);
      sussultaQuando(stanza, () => inVista(lui));
      const armaScatto = preparaScatto(stanza, lui, {
        cambia() {
          lui.prontezza = 26;
          lui.gira(camera.position);
        },
      });
      quandoDistogli(stanza, lui, armaScatto);
    },
  },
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
      const g = (stanza.lei = signora(stanza.gruppo, -0.93, 0.72, PI, 'aTavola'));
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
      p.rotation.y = 0.4;
      /* si gira solo quando non la guardi, e ogni volta è più lunga: alla terza ti arriva ai piedi */
      const terra = { visible: true, testa: p };
      sussultaQuando(stanza, () => inVista(terra), 0.35);
      quandoDistogli(stanza, terra, (volte) => {
        p.rotation.y = Math.atan2(giocatore.x - p.position.x, giocatore.z - p.position.z);
        p.scale.z = Math.min(1.75, 1 + volte * 0.25);
        scricchiolio(0.05, 0.5, 120, { rev: 0.6 });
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
      daiVita(stanza, g, { inPiedi: true });
      sussultaQuando(stanza, () => g.visible && luce > 0.3 && inVista(g), 0.75);
      let t = 0,
        n = 0,
        giu = 0,
        luce = 1;
      /* il volto cambia appena la luce la scopre, non al buio */
      const armaScatto = preparaScatto(stanza, g, { attesa: 0.12, siVede: () => luce > 0.45 && inVista(g) });
      stanza.animazioni.push((dt) => {
        t += dt;
        const q = t % 7.5,
          k = q < 4.5 ? 1 : q < 5.5 ? 1 - (q - 4.5) : q < 6.3 ? 0 : q - 6.3,
          e = limita(k, 0, 1);
        luce = e;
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
              armaScatto();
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
      sussultaQuando(stanza, () => inVista(g), 0.6);
      daiVita(stanza, g, { inPiedi: true });
      const armaScatto = preparaScatto(stanza, g);
      quandoDistogli(stanza, g, (volte) => {
        if (volte > 1) armaScatto();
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
    numero: 57,
    id: 'riflesso-senza-volto',
    nome: 'Nello specchio non avevi più la faccia',
    intensa: true,
    applica(stanza) {
      stanza.riflesso.testa.mostraVolto(false);
      const armaScatto = preparaScatto(stanza, stanza.riflesso, {
        attesa: 1.8,
        siVede: () => nelloSpecchio(giocatore),
        cambia() {},
      });
      armaScatto();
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
      /* ferma in mezzo alla stanza vera, che però è vuota: esiste solo nel riflesso */
      g.position.set(POSTO_RIFLESSO.x, 0, POSTO_RIFLESSO.z);
      g.rotation.y = Math.atan2(SPECCHIO.x - g.position.x, SPECCHIO.z - g.position.z);
      const lume = new THREE.PointLight(0xffd9a0, 0.9, 1.6, 1.4);
      lume.position.set(1.15, 1.75, -3.2);
      stanza.gruppo.add(lume);
      daiVita(stanza, g, { inPiedi: true });
      const riflessa = new THREE.Vector3();
      const armaScatto = preparaScatto(stanza, g, {
        attesa: 1.4,
        siVede: () => nelloSpecchio(g.position),
      });
      armaScatto();
      stanza.animazioni.push(() => {
        /* guarda te, cioè la tua immagine oltre il vetro */
        riflessa.set(2 * SPECCHIO.x - giocatore.x, 1.62, giocatore.z);
        g.gira(riflessa, 0.06);
        g.guarda(riflessa);
      });
    },
  },
];
