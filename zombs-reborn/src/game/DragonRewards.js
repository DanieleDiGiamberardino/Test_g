// Sigilli dei Draghi: a ogni eroe presente. In squadra li accredita il client, sul proprio Campo Base
import { updateAccount } from './AccountStore.js';

export function grantDragonSigils(game, def) {
  if (!def.sigils) return;
  if (game.party) {
    const ctx = game.party.current();
    if (ctx?.connected) ctx.out.sigils = (ctx.out.sigils || 0) + def.sigils;
    return;
  }
  const account = updateAccount((a) => { a.sigils += def.sigils; });
  if (!account) return;
  game.camp = account;
  game.pushToast(`${def.name} abbattuto`, `+${def.sigils} Sigilli`);
}
