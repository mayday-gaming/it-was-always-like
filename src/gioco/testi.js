/* Tutto quello che dice la voce. */

/** Al primo arrivo in ogni realtà. */
export const ARRIVI = [
  '',
  'Hai visto? È tutto come l’avevi lasciato.',
  'Ti abbiamo tenuto il posto a tavola.',
  'La sedia c’è sempre stata. Sei tu che conti male.',
  'Prima non guardavi così a lungo.',
  'Lei dice che cammini come qualcun altro.',
  'Di cosa hai paura, che sia cambiato o che sia uguale?',
  'Fuori c’è la stessa stanza. Te lo eri dimenticato.',
  'Bravo. Adesso torna a sederti.',
];

export const DOPO_UN_ERRORE = [
  'Vedi? Avevamo ragione noi.',
  'Hai già sbagliato così. Non te lo ricordi?',
  'Con calma. Abbiamo tutta la notte.',
  'Eri sicuro. Anche stavolta eri sicuro.',
  'Non sei mai uscito da qui.',
];

/** Mentre osservi: non hanno alcun legame con la verità. */
export const BUGIE = [
  'Questa è normale. Vai avanti.',
  'Manca qualcosa. Lo sai anche tu.',
  'Non è cambiato niente. Sei stanco.',
  'Il quadro. Riguarda il quadro.',
  'L’hai già controllato. Due volte.',
  'Torna indietro, finché puoi.',
  'Lei preferisce quando non ti volti.',
  'Erano due, le sedie?',
  'Fidati della prima impressione.',
  'Non fidarti della prima impressione.',
];

export const DOMANDE = [
  { testo: 'Quante sedie c’erano?', risposte: ['Una', 'Due', 'Tre'], giusta: 1 },
  {
    testo: 'Che ora segnava l’orologio?',
    risposte: ['Le otto passate', 'Quasi le nove', 'Non l’ho guardato'],
    giusta: 0,
  },
  { testo: 'La donna del quadro portava una spilla?', risposte: ['Sì', 'No', 'Non ci ho fatto caso'], giusta: 0 },
  { testo: 'Quanti fiori c’erano nel vaso?', risposte: ['Cinque', 'Sette', 'Nove'], giusta: 1 },
  { testo: 'Di che colore erano le tende?', risposte: ['Rosse', 'Verdi', 'Non lo so'], giusta: 0 },
];

/** Prima dell'ultima realtà: non ha una risposta giusta. */
export const ULTIMA_DOMANDA = {
  testo: 'Da quale porta sei entrato, la prima volta?',
  risposte: ['Da quella dietro', 'Da quella in fondo', 'Non sono mai entrato'],
  giusta: null,
};

export const SE_RISPONDI_BENE = [
  'Strano. Lei ricorda diversamente.',
  'Ne sei convinto. È questo che ci preoccupa.',
  'L’altra volta avevi risposto un’altra cosa.',
];
export const SE_RISPONDI_MALE = ['Vedi? Non guardi davvero.', 'Eppure eri lì.', 'E ti fidi ancora di te?'];
export const SENZA_RISPOSTA = 'Nessuno ti ha visto entrare.';

/** A tavola, con il secondo in cui arriva ogni frase. */
export const A_TAVOLA = [
  [3.2, 'Ecco. Così.'],
  [8, 'Ti abbiamo tenuto il posto.'],
  [13.5, 'Adesso guarda il quadro.'],
  [21, 'Non manca più niente.'],
  [27.5, 'Era già così.'],
];
