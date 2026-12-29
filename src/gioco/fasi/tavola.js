/* Secondo finale: accettare il posto a tavola. */

import { effetti } from '../../audio/effetti.js';
import { scricchiolio } from '../../audio/sintesi.js';
import { luceAmbiente, luceFinestra, luceLampada } from '../../grafica/luci.js';
import { aggiornaOmbre, camera } from '../../grafica/renderer.js';
import { diretta } from '../../grafica/riprese.js';
import { testi } from '../../lingue/lingua.js';
import { deltaAngolo, limita, morbido, PI } from '../../nucleo/matematica.js';
import { stanza } from '../../stanza/corrente.js';
import { comandi } from '../../ui/comandi.js';
import { dissolvenza, messaggi, voceNelBuio } from '../../ui/hud.js';
import { giocatore } from '../giocatore.js';
import { dimenticaVicino } from '../interazione.js';
import { macchina } from '../macchina.js';
import { parlaNelBuio, sussurraInStanza } from '../voce.js';

const POSTO = { x: -0.93, z: -1.2, altezza: 1.2 };
const TEMPO_PER_ARRIVARE = 1.7;
const INIZIO_DISCESA = 1.25;
const TEMPO_PER_SEDERSI = 1.5;
const PORTA_SI_CHIUDE = 4.5;
const DURATA_CHIUSURA = 3.2;
const LUCE_CALA = 15;
const FINE = 32;

let scena_ = null;

export const tavola = {
  entra() {
    dimenticaVicino();
    comandi.rilascia();
    messaggi.nascondi();
    effetti.sussurro('ecco');
    scricchiolio(0.06, 0.6, 150, { rev: 0.5 });
    scena_ = {
      tempo: 0,
      frase: 0,
      partenza: { ...giocatore },
      centroSguardo: PI,
      luci: { lampada: luceLampada.intensity, ambiente: luceAmbiente.intensity, finestra: luceFinestra.intensity },
    };
    riprendiLaTavola();
  },

  aggiorna(dt) {
    scena_.tempo += dt;
    siediti(dt);
    chiudiLaPorta();
    leiTiGuarda();
    for (const riprendi of stanza.riprese) riprendi(dt);
    abbassaLeLuci();
    parla();
    if (scena_.tempo > FINE) {
      voceNelBuio.taci();
      macchina.vai('fine', { finale: 'resta' });
    }
  },
};

/** Nel quadro non c'è più il ritratto: ci siete voi due, in diretta. */
function riprendiLaTavola() {
  const ripresa = diretta(stanza, stanza.ritratto, 240, 320, 0xc9b48c, { seduto: true });
  ripresa.camera.fov = 47;
  ripresa.camera.updateProjectionMatrix();
  ripresa.camera.position.set(1.7, 1.7, -1.9);
  ripresa.metti = () => {
    ripresa.tu.position.set(-0.93, 0, -1.27);
    ripresa.tu.rotation.y = 0;
  };
  ripresa.inquadra = () => ripresa.camera.lookAt(-0.9, 0.92, -0.3);
}

const avanzamento = (inizio, durata) => morbido(limita((scena_.tempo - inizio) / durata, 0, 1));

function siediti(dt) {
  const { partenza } = scena_;
  const k = avanzamento(0, TEMPO_PER_ARRIVARE);
  const giu = avanzamento(INIZIO_DISCESA, TEMPO_PER_SEDERSI);
  giocatore.x = partenza.x + (POSTO.x - partenza.x) * k;
  giocatore.z = partenza.z + (POSTO.z - partenza.z) * k;
  giocatore.altezza = partenza.altezza + (POSTO.altezza - partenza.altezza) * giu;
  /* sedendosi ci si piega in avanti e poi ci si raddrizza */
  if (giu > 0 && giu < 1) giocatore.pitch -= Math.cos(giu * PI) * dt * 0.28;
  if (k < 1) {
    giocatore.yaw = partenza.yaw + deltaAngolo(partenza.yaw, PI) * k;
    giocatore.pitch *= 1 - dt * 3;
    scena_.centroSguardo = giocatore.yaw;
    return;
  }
  /* seduti si può ancora guardare intorno, ma non voltarsi */
  giocatore.yaw = limita(giocatore.yaw, scena_.centroSguardo - 1.5, scena_.centroSguardo + 1.5);
  giocatore.pitch = limita(giocatore.pitch, -0.9, 0.7);
}

function chiudiLaPorta() {
  if (scena_.tempo <= PORTA_SI_CHIUDE || stanza.tempoFermo) return;
  const angolo = 0.35 * (1 - avanzamento(PORTA_SI_CHIUDE, DURATA_CHIUSURA));
  stanza.portaFondo.anta.rotation.y = angolo;
  aggiornaOmbre();
  if (angolo > 0.001) return;
  effetti.chiudiPorta();
  /* con la porta chiusa si ferma anche la pendola */
  stanza.tempoFermo = true;
}

/** Alza gli occhi, poi la testa, con calma. Verso la fine si sporge appena. */
function leiTiGuarda() {
  const { lei } = stanza;
  lei.prontezza = 1.5;
  lei.guarda(camera.position);
  if (scena_.tempo > 0.8) lei.gira(camera.position, scena_.tempo > 16 ? 0.2 : 0);
  if (scena_.tempo < 20) aggiornaOmbre();
}

function abbassaLeLuci() {
  const { luci } = scena_;
  const luce = 1 - avanzamento(LUCE_CALA, 11);
  const giorno = 1 - avanzamento(PORTA_SI_CHIUDE, DURATA_CHIUSURA) * 0.6;
  luceLampada.intensity = luci.lampada * (0.06 + 0.94 * luce);
  luceAmbiente.intensity = luci.ambiente * (0.12 + 0.88 * Math.min(luce, giorno));
  luceFinestra.intensity = luci.finestra * luce;
  stanza.paralume.material.emissiveIntensity = 0.75 * luce;
  stanza.lampadina.visible = luce > 0.12;
}

function parla() {
  const prossima = testi.voce.aTavola[scena_.frase];
  if (!prossima || scena_.tempo <= prossima[0]) return;
  scena_.frase++;
  if (scena_.frase < testi.voce.aTavola.length) {
    sussurraInStanza(prossima[1], 4.6);
    return;
  }
  dissolvenza.chiudi();
  parlaNelBuio(prossima[1]);
}
