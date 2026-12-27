// Peso dei colpi a schermo (`render/juice.js`): solo grafica del giocatore, mai simulazione né rete
export const HITSTOP = {
  // Millisecondi di fermo immagine per peso dell'impatto; Parata e Schivata Perfetta a parte
  byWeight: [0, 30, 50, 70],
  perfect: 45,
  // Al massimo uno ogni tanto, e mai mentre un preavviso nemico sta per scadere
  gap: 0.4,
  warning: 0.25,
  // Un impatto più vecchio di così non ferma più nulla
  fresh: 0.1,
};
// Spinta e lampo dei nemici dentro un impatto, per peso
export const PUNCH = { time: 0.16, push: [0, 4, 9, 15], boss: 0.4, flash: [0, 0.52, 0.4, 0.25] };
// Numeri a schermo: scatto e arco dei critici, somma dei danni a zona, voce bassa degli alleati
export const NUMBERS = { snap: 0.09, dip: 0.14, arc: 16, lift: 9, ally: 0.8, groupX: 30, groupY: 64, groupTime: 0.7 };
export const SUMMED_KINDS = ['zone', 'dot'];
// Frammenti di un nemico abbattuto: quanto tempo prima l'impatto può averlo colpito
export const SHARDS = { window: 0.2, gravity: 90, reach: 62 };
