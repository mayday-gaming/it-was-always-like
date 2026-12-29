/* Stoffe e centrini usati da più arredi. */

import { caso, PI } from '../nucleo/matematica.js';
import { condiviso, dipingi } from './texture.js';
import { THREE } from './three.js';

export const textureVelluto = (base, luce, ombra) =>
  dipingi(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        const x = caso() * w,
          y = caso() * h,
          R0 = 25 + caso() * 95,
          c = caso() < 0.45 ? luce : ombra;
        for (const dx of [-w, 0, w])
          for (const dy of [-h, 0, h]) {
            const G = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R0);
            G.addColorStop(0, c + '.2)');
            G.addColorStop(1, c + '0)');
            g.fillStyle = G;
            g.fillRect(x + dx - R0, y + dy - R0, 2 * R0, 2 * R0);
          }
      }
      for (let i = 0; i < 26000; i++) {
        g.fillStyle = (caso() < 0.5 ? luce : ombra) + caso() * 0.16 + ')';
        g.fillRect(caso() * w, caso() * h, 1, 1 + caso() * 2.5);
      }
    },
    true,
  );

const textureCentrino = () =>
  dipingi(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = '#d6ccb2';
    g.fillStyle = '#d6ccb2';
    g.lineCap = 'round';
    const c = 256;
    g.beginPath();
    g.arc(c, c, 34, 0, 7);
    g.fill();
    for (const [q, l] of [
      [52, 7],
      [92, 8],
      [150, 9],
      [206, 9],
    ]) {
      g.lineWidth = l;
      g.beginPath();
      g.arc(c, c, q, 0, 7);
      g.stroke();
    }
    g.lineWidth = 5;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * PI;
      for (const [q0, q1] of [
        [34, 92],
        [150, 206],
      ]) {
        g.beginPath();
        g.moveTo(c + Math.cos(a) * q0, c + Math.sin(a) * q0);
        g.lineTo(c + Math.cos(a + 0.13) * q1, c + Math.sin(a + 0.13) * q1);
        g.moveTo(c + Math.cos(a) * q0, c + Math.sin(a) * q0);
        g.lineTo(c + Math.cos(a - 0.13) * q1, c + Math.sin(a - 0.13) * q1);
        g.stroke();
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * PI;
      g.save();
      g.translate(c + Math.cos(a) * 121, c + Math.sin(a) * 121);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, 27, 13, 0, 0, 7);
      g.fill();
      g.restore();
    }
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 2 * PI;
      g.lineWidth = 7;
      g.beginPath();
      g.arc(c + Math.cos(a) * 218, c + Math.sin(a) * 218, 20, 0, 7);
      g.stroke();
    }
  });

export const materialeCentrino = () =>
  condiviso(
    'centrino',
    () =>
      new THREE.MeshStandardMaterial({
        map: textureCentrino(),
        transparent: true,
        alphaTest: 0.35,
        roughness: 1,
        side: 2,
      }),
  );
