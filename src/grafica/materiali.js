/* Materiali comuni a più oggetti. */

import { caso } from '../nucleo/matematica.js';
import { dipingi } from './texture.js';
import { THREE } from './three.js';

const usati = {};
export const colore = (c) => new THREE.Color(c).convertSRGBToLinear();

/** Materiale opaco per colore, condiviso: chi vuole modificarlo deve crearne uno suo. */
export function materiale(c, ruvidita = 0.8, altro) {
  const chiave = c + '|' + ruvidita + (altro ? JSON.stringify(altro) : '');
  return (usati[chiave] ||= new THREE.MeshStandardMaterial({ color: colore(c), roughness: ruvidita, ...altro }));
}

export const conTexture = (t, r = 0.8) => new THREE.MeshStandardMaterial({ map: t, roughness: r });

export const luminoso = (c) => new THREE.MeshBasicMaterial({ color: colore(c) });

export function cambiaTexture(oggetto, texture, ruvidita = 0.8) {
  oggetto.material = conTexture(texture, ruvidita);
}

const textureLegno = (a, b, n) =>
  dipingi(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        g.strokeStyle = b;
        g.globalAlpha = 0.08 + caso() * 0.2;
        g.lineWidth = 1 + caso() * 2;
        const x = caso() * w;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + caso() * 16 - 8, 80, x + caso() * 16 - 8, 170, x, h);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    true,
  );

export const NOCE_T = textureLegno('#5b3622', '#1f0f07', 70);
export const LEGNO_T = textureLegno('#74462a', '#2b1408', 80);

export const NOCE = conTexture(NOCE_T, 0.55);
export const LEGNO = conTexture(LEGNO_T, 0.5);
export const OTTONE = materiale(0xc79a48, 0.3, { metalness: 0.65 });
export const NERO = materiale(0x0d0c0c, 0.9);
