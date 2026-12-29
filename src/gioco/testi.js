/* Tutto quello che dice la voce.

   La storia, che il gioco non racconta mai per intero: il 2 novembre 1974, alle otto e diciassette, lui dice
   «torno subito» ed esce senza cappotto. Non torna. Lei apparecchia per due ogni sera e tiene la stanza com'era.
   Chi gioca è lui, e nello specchio ha ancora l'età di quella sera: non è la stanza a cambiare, è lui che la ricorda
   male. Uscire vuol dire andarsene di nuovo, sedersi vuol dire tornare. */

/** Al primo arrivo in ogni realtà. */
export const ARRIVI = [
  '',
  'Hai visto? È tutto come l’avevi lasciato.',
  'Ti abbiamo tenuto il posto a tavola.',
  'Avevi detto che tornavi subito.',
  'Prima non guardavi così a lungo.',
  'Lei dice che cammini come qualcun altro.',
  'Ha apparecchiato anche stasera. Come tutte le sere.',
  'Fuori c’è la stessa stanza. Te lo eri dimenticato.',
  'Bravo. Adesso torna a sederti.',
];

export const DOPO_UN_ERRORE = [
  'Vedi? Avevamo ragione noi.',
  'Hai già sbagliato così. Non te lo ricordi?',
  'Con calma. Abbiamo tutta la notte.',
  'Eri sicuro. Anche stavolta eri sicuro.',
  'Non sei mai uscito da qui.',
  'Una casa si dimentica un oggetto alla volta.',
  'Lei se ne sarebbe accorta.',
  'Ricominciamo. Sono le otto e diciassette.',
  'Non è cambiata la stanza.',
  'Ci hai vissuto per anni. Quanti?',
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
  'Qui l’altra volta hai sbagliato.',
  'Stai guardando dalla parte sbagliata.',
  'Quello non c’era.',
  'Quello c’è sempre stato.',
  'L’hai spostato tu. Non te ne sei accorto.',
  'Dietro di te. No, niente.',
  'Hai chiuso la porta, vero?',
  'Il cappotto. Era così lungo?',
  'I fiori li ha cambiati stamattina.',
  'Se fosse diverso te lo diremmo.',
  'Non ascoltarla. Ascolta noi.',
  'Conta di nuovo. Piano.',
  'La porta giusta è quella che ti fa paura.',
  'Hai già deciso. Stai solo prendendo tempo.',
  'Respira più piano. Ti sente.',
  'È la stessa stanza. Sei tu che non sei lo stesso.',
];

/** Un ricordo per oggetto: vedi BERSAGLI in sguardo.js. Le chiavi finiscono nei salvataggi, non vanno cambiate. */
export const RICORDI = {
  orologio: 'Sei uscito alle otto e diciassette. Per lei non è mai diventato più tardi.',
  calendario: 'Era il due novembre. Da allora non ha più voltato pagina.',
  cappotto: 'Sei uscito senza cappotto. Per questo ti ha creduto.',
  valigia: 'La valigia era pronta da giorni. Lei l’aveva vista.',
  telefono: 'Ha squillato una volta sola. Ha risposto lei. Tu non hai detto niente.',
  sposi: 'Dalla foto ti ha strappato via. Il pezzo l’ha conservato.',
  quadro: 'Nel ritratto non guarda il pittore. Guarda la porta.',
  finestra: 'La sera stava qui. Riconosceva i passi di tutti, tranne i tuoi.',
  tavolo: 'L’ha inciso dove appoggiavi il piatto. «Resta.»',
  televisore: 'Lo lasciava acceso per sentire una voce d’uomo.',
  armadio: 'Le tue camicie sono ancora lì. Le stira ogni domenica.',
  specchio: 'Lei è invecchiata ad aspettarti. Tu hai ancora la faccia di quella sera.',
  avviso: 'Le regole le ha scritte lei. Perché sapessi come tornare.',
};
/** Prende il posto dell'ultimo ricordo trovato, qualunque sia. */
export const ULTIMO_RICORDO = 'Non è mai cambiata la stanza. Sei tu che l’hai dimenticata.';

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
  { testo: 'Che mese segnava il calendario?', risposte: ['Ottobre', 'Novembre', 'Dicembre'], giusta: 1 },
  { testo: 'Cosa c’era sopra l’armadio?', risposte: ['Una valigia', 'Dei libri', 'Niente'], giusta: 0 },
  { testo: 'Cosa c’era inciso sul tavolo?', risposte: ['Un nome', 'Una parola', 'Non era inciso'], giusta: 1 },
  { testo: 'Di che colore era il telefono?', risposte: ['Nero', 'Avorio', 'Rosso'], giusta: 2 },
  { testo: 'Di chi è il cappotto?', risposte: ['Mio', 'Di un altro', 'Non lo so'], giusta: 0 },
  { testo: 'Chi mancava nella foto degli sposi?', risposte: ['Lei', 'Lui', 'Nessuno'], giusta: 1 },
];

/** Prima dell'ultima realtà: non ha una risposta giusta. */
export const ULTIMA_DOMANDA = {
  testo: 'Da quale porta sei uscito, la prima volta?',
  risposte: ['Da quella dietro', 'Da quella in fondo', 'Non sono mai uscito'],
  giusta: null,
};

export const SE_RISPONDI_BENE = [
  'Strano. Lei ricorda diversamente.',
  'Ne sei convinto. È questo che ci preoccupa.',
  'L’altra volta avevi risposto un’altra cosa.',
  'Questo lo ricordi. Il resto no.',
];
export const SE_RISPONDI_MALE = [
  'Vedi? Non guardi davvero.',
  'Eppure eri lì.',
  'E ti fidi ancora di te?',
  'Lei avrebbe risposto subito.',
];
export const SENZA_RISPOSTA = 'Nessuno ti ha visto uscire.';

/** A tavola, con il secondo in cui arriva ogni frase. */
export const A_TAVOLA = [
  [3.2, 'Ecco. Così.'],
  [8, 'Avevi detto che tornavi subito.'],
  [13.5, 'Adesso guarda il quadro.'],
  [21, 'Non manca più niente.'],
  [27.5, 'Era già così.'],
];
