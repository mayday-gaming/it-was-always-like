/* Funzioni pure usate ovunque: niente stato, niente DOM. */

export const PI = Math.PI;
export const caso = () => Math.random();

export const limita = (v, a, b) => Math.max(a, Math.min(b, v));

/** Accelera e rallenta con dolcezza, da 0 a 1. */
export const morbido = (t) => t * t * (3 - 2 * t);

/** Campana centrata in c, larga w: serve a scolpire superfici e deformazioni. */
export const gauss = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));

/** Passaggio morbido da 0 a 1 tra a e b. */
export const gradino = (a, b, v) => morbido(limita((v - a) / (b - a), 0, 1));

/** Rotazione più breve per passare da un angolo a un altro, in radianti. */
export const deltaAngolo = (da, a) => ((((a - da + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
