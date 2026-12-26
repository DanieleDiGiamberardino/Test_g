// Cuciture per il co-op. In Solo `game.party` non esiste e ogni funzione esegue subito, sull'unico eroe

// Esegue `fn` con l'eroe `id` come attivo
export const asOwner = (game, id, fn) => (game.party ? game.party.runAs(id, fn) : fn());

// Attacchi ad area: una volta per ogni eroe che può essere colpito
export function eachTarget(game, fn) {
  if (game.party) game.party.eachAlive(fn);
  else fn();
}

// Premi e progressi: una volta per ogni eroe presente
export function eachPresent(game, fn) {
  if (game.party) game.party.each(fn);
  else fn();
}

// Livello con cui l'eroe attivo combatte contro un nemico di `enemyLevel` (Level Sync)
export const combatLevel = (game, enemyLevel) => (game.party ? game.party.combatLevel(enemyLevel) : game.hero.level);

// Livello dei premi: chi è sincronizzato li riceve al proprio livello reale
export const rewardLevel = (game, contentLevel) => (game.party ? game.party.rewardLevel(contentLevel) : contentLevel);

// Chi sta applicando stati e sanguinamenti: in Solo nessuno
let applier = null;
export const setApplier = (id) => { applier = id; };
export const currentApplier = () => applier;
