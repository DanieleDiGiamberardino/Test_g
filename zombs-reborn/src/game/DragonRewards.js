// Draghi: Sigilli a ogni eroe presente e ritorno misurato in tempo reale sull'account, così cambiare eroe,
// ricaricare la pagina o ricreare la stanza non li fa rinascere. In squadra accredita il client
import { ZONES, ENEMY_TYPES } from '../data/config.js';
import { readAccount, updateAccount } from './AccountStore.js';

// Sostituibile nei test
export const dragonClock = { now: () => Date.now() };
// Il server e il browser non battono lo stesso secondo
export const TOLERANCE = 5;

const respawnOf = (id) => Object.values(ZONES).flatMap((z) => z.spawns).find((s) => s.type === id && ENEMY_TYPES[id].dragon)?.respawn || 0;

// Secondi che mancano al ritorno: mai più dell'attesa normale, anche se l'orologio è stato spostato
export function dragonWait(id, account = readAccount()) {
  const left = ((account?.dragons[id] || 0) - dragonClock.now()) / 1000;
  return Math.max(0, Math.min(respawnOf(id), left));
}

// Incassa i Sigilli e fa ripartire l'attesa. false = già riscossi da poco (altra scheda o altra stanza)
export function claimDragon(game, id, sigils) {
  const respawn = respawnOf(id);
  if (!respawn) return false;
  const account = updateAccount((a) => {
    if (dragonWait(id, a) > TOLERANCE) return false;
    a.sigils += sigils;
    a.dragons[id] = dragonClock.now() + respawn * 1000;
    return true;
  });
  if (account) game.camp = account;
  return Boolean(account);
}

export function grantDragonSigils(game, def) {
  if (!def.sigils) return;
  if (game.party) {
    const ctx = game.party.current();
    if (ctx?.connected) ctx.out.events.push({ type: 'dragon', id: def.id, sigils: def.sigils });
    return;
  }
  if (claimDragon(game, def.id, def.sigils)) game.pushToast(`${def.name} abbattuto`, `+${def.sigils} Sigilli`);
}
