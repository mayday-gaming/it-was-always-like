/* Le tre luci della stanza e i loro valori di partenza. */

import { renderer, scena } from './renderer.js';
import { THREE } from './three.js';

export const luceAmbiente = new THREE.HemisphereLight(0xbfcfc4, 0x4a3524, 0.36);

scena.add(luceAmbiente);

export const luceLampada = new THREE.PointLight(0xffd9a0, 1.25, 15, 1.3);

luceLampada.castShadow = true;
luceLampada.shadow.mapSize.set(1024, 1024);
luceLampada.shadow.bias = -0.004;
luceLampada.shadow.radius = 3;
scena.add(luceLampada);

export const luceFinestra = new THREE.PointLight(0x7fa3d8, 0.35, 5, 1.5);

scena.add(luceFinestra);

/** Riporta le luci alla normalità; ogni realtà è un po' più buia della precedente. */
export function luciNormali(livello) {
  luceLampada.color.set(0xf0cf86);
  luceLampada.intensity = 1.25;
  luceAmbiente.intensity = 0.36;
  renderer.toneMappingExposure = 0.98 - 0.035 * Math.min(livello, 7);
  luceFinestra.color.set(0x7fa3d8);
  luceFinestra.intensity = 0.35;
  luceFinestra.position.set(-2.4, 1.7, -0.6);
}

const punto = new THREE.Vector3();
/** La luce segue la lampadina: serve quando il lampadario oscilla o il soffitto scende. */
export function seguiLampadario(stanza) {
  stanza.lampadario.updateWorldMatrix(true, false);
  punto.set(0, -0.48, 0);
  stanza.lampadario.localToWorld(punto);
  luceLampada.position.copy(punto);
}
