/* Renderer, scena e camera del giocatore. */

import { PI } from '../nucleo/matematica.js';
import { THREE } from './three.js';

export const tela = document.getElementById('c');

export const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
/* le ombre si ricalcolano solo su richiesta: vedi aggiornaOmbre */
renderer.shadowMap.autoUpdate = false;

export const scena = new THREE.Scene();
scena.background = new THREE.Color(0x000000);

export const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 40);
camera.rotation.order = 'YXZ';

export let campoVisivo = 66;

function ridimensiona() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const a = camera.aspect;
  campoVisivo = a < 1 ? 80 : Math.min(66, (2 * Math.atan(Math.tan((52 * PI) / 180) / a) * 180) / PI);
  camera.fov = campoVisivo;
  camera.updateProjectionMatrix();
}

addEventListener('resize', ridimensiona);
ridimensiona();

export const aggiornaOmbre = () => {
  renderer.shadowMap.needsUpdate = true;
};

/** Disegna una scena su un bersaglio senza consumare l'aggiornamento delle ombre della stanza. */
export function disegnaSu(bersaglio, quale, conCamera) {
  const ombre = renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate = false;
  renderer.setRenderTarget(bersaglio);
  renderer.render(quale, conCamera);
  renderer.setRenderTarget(null);
  renderer.shadowMap.needsUpdate = ombre;
}
