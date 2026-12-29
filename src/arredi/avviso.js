/* Avviso dell’amministrazione, battuto a macchina. */

import { aggiungi, sfera } from '../grafica/forme.js';
import { conTexture, materiale } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso } from '../nucleo/matematica.js';

export function textureAvviso(bad, lines) {
  return dipingi(600, 800, (g, w, h) => {
    const SE = (z) => `${z}px 'Special Elite','Courier New',monospace`,
      HA = (z) => `${z}px 'Homemade Apple',cursive`;
    g.fillStyle = '#ddd1b2';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      g.strokeStyle = `rgba(${caso() < 0.5 ? '90,66,34' : '255,250,230'},${caso() * 0.12})`;
      const x = caso() * w,
        y = caso() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + caso() * 14 - 7, y + caso() * 14 - 7);
      g.stroke();
    }
    g.textAlign = 'center';
    if (!lines) {
      g.fillStyle = '#2a2118';
      g.font = SE(23);
      g.fillText('CONDOMINIO DI VIA DEL RITORNO, 8', w / 2, 74);
      g.fillRect(60, 92, w - 120, 2);
      g.fillRect(60, 97, w - 120, 1);
    }
    /* battitura a macchina: lettere storte e inchiostro irregolare */
    const bat = (t, y, z, x0) => {
      g.font = SE(z);
      const wd = [...t].map((c) => g.measureText(c).width),
        tot = wd.reduce((a, b) => a + b, 0);
      let x = x0 === undefined ? w / 2 - tot / 2 : x0;
      g.textAlign = 'left';
      [...t].forEach((c, i) => {
        g.save();
        g.translate(x, y + caso() * 2.4 - 1.2);
        g.rotate((caso() - 0.5) * 0.03);
        g.fillStyle = `rgba(32,24,20,${0.68 + caso() * 0.32})`;
        g.fillText(c, 0, 0);
        g.restore();
        x += wd[i];
      });
      g.textAlign = 'center';
    };
    if (bad) {
      for (let y = 0; y < 13; y++) bat('NON GIRARTI NON GIRARTI NON GIRARTI'.slice(y % 5), 150 + y * 40, 24, 38);
      g.save();
      g.translate(w / 2, 430);
      g.rotate(-0.1);
      g.fillStyle = '#7a1610';
      g.font = HA(92);
      g.fillText('non girarti', 0, 0);
      g.fillText('non girarti', 2, 3);
      g.restore();
    } else if (lines) {
      g.fillStyle = '#241a22';
      g.textAlign = 'left';
      lines.forEach((t, i) => {
        g.save();
        g.translate(48, 112 + i * 64);
        g.rotate(-0.012 + (caso() - 0.5) * 0.012);
        g.font = HA(i === 0 ? 34 : 29);
        g.fillText(t, 0, 0);
        g.restore();
      });
    } else {
      bat('A V V I S O', 168, 46);
      g.fillRect(190, 182, 220, 3);
      bat('Ai signori condomini.', 246, 27, 62);
      [
        'Qualora si notassero variazioni',
        'nell’appartamento, si prega di',
        'tornare IMMEDIATAMENTE alla porta',
        'da cui si è entrati.',
      ].forEach((t, i) => bat(t, 300 + i * 38, 27, 62));
      ['Se nulla è variato, proseguire.', 'Non discutere con la signora.'].forEach((t, i) =>
        bat(t, 484 + i * 42, 27, 62),
      );
      bat('L’Amministrazione', 620, 25, 300);
      g.strokeStyle = 'rgba(30,34,84,.85)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(330, 664);
      g.bezierCurveTo(350, 610, 372, 700, 392, 654);
      g.bezierCurveTo(410, 620, 420, 700, 446, 652);
      g.bezierCurveTo(470, 640, 470, 690, 530, 640);
      g.stroke();
      g.save();
      g.translate(166, 664);
      g.rotate(-0.24);
      g.strokeStyle = g.fillStyle = 'rgba(120,24,20,.58)';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(0, 0, 66, 0, 7);
      g.stroke();
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, 55, 0, 7);
      g.stroke();
      g.textAlign = 'center';
      g.font = SE(21);
      g.fillText('VISTO', 0, -8);
      g.font = SE(17);
      g.fillText('8 NOV 1974', 0, 17);
      g.restore();
    }
    /* pieghe, umidità, bordi scuri */
    for (const y of [h / 3, (h * 2) / 3]) {
      let G = g.createLinearGradient(0, y - 16, 0, y + 16);
      G.addColorStop(0, 'rgba(60,40,14,0)');
      G.addColorStop(0.48, 'rgba(60,40,14,.32)');
      G.addColorStop(0.52, 'rgba(255,248,220,.42)');
      G.addColorStop(1, 'rgba(255,248,220,0)');
      g.fillStyle = G;
      g.fillRect(0, y - 16, w, 32);
    }
    for (let i = 0; i < 5; i++) {
      const x = caso() < 0.5 ? caso() * 80 : w - caso() * 80,
        y = caso() * h,
        q = 50 + caso() * 90,
        G = g.createRadialGradient(x, y, q * 0.6, x, y, q);
      G.addColorStop(0, 'rgba(120,80,30,.12)');
      G.addColorStop(0.9, 'rgba(100,62,20,.28)');
      G.addColorStop(1, 'rgba(100,62,20,0)');
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    }
    const G = g.createRadialGradient(w / 2, h / 2, 240, w / 2, h / 2, 540);
    G.addColorStop(0, 'rgba(80,50,16,0)');
    G.addColorStop(1, 'rgba(80,50,16,.5)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    grana(g, w, h, 3500, 0.1);
  });
}

export function montaAvviso(stanza) {
  const B = stanza.pareteIngresso;
  {
    const G = new THREE.PlaneGeometry(0.42, 0.56, 16, 24),
      a = G.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i) / 0.21,
        y = a.getY(i) / 0.28,
        e = Math.max(0, -y + x * 0.7 - 0.75),
        f = Math.max(0, y - x - 1.3);
      a.setZ(i, 0.006 + 0.05 * e * e + 0.03 * f * f + 0.005 * Math.abs((((y + 1) * 1.5) % 1) - 0.5));
      a.setX(i, a.getX(i) - 0.02 * e * e);
      a.setY(i, a.getY(i) + 0.025 * e * e);
    }
    G.computeVertexNormals();
    stanza.avviso = aggiungi(
      B,
      G,
      conTexture(
        condiviso('note', () => textureAvviso()),
        0.95,
      ),
      1.5,
      1.62,
      0.004,
    );
    stanza.avviso.rotation.z = -0.022;
    for (const [x, y] of [
      [-0.185, 0.255],
      [0.18, 0.25],
      [-0.18, -0.25],
    ]) {
      const c = sfera(B, 0.0085, 1.5 + x, 1.62 + y, 0.017, materiale(0x8a1f18, 0.35));
      c.scale.z = 0.6;
    }
  }
}
