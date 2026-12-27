// Ciò che ogni giocatore ha guadagnato, in attesa di essere spedito. Il server tiene i totali,
// il client li applica al proprio salvataggio
import { INVENTORY_SIZE } from '../data/config.js';
import { emptyOutbox } from './HeroContext.js';

export function onReward(ctx, kind, value) {
  if (!ctx) return;
  if (kind === 'xp') ctx.out.xp += value;
  else ctx.out.items.push(value);
}

const summaryOf = (mob) => ({
  id: mob.def.id, boss: Boolean(mob.def.isBoss), elite: Boolean(mob.def.elite), hunter: Boolean(mob.def.hunter),
  ...(mob.def.guardian ? { guardian: true } : {}),
});

export function onPartyEvent(party, type, data) {
  const ctx = party.current();
  if (!ctx) return;
  if (type === 'kill') ctx.out.events.push({ type, ...summaryOf(data.mob), dungeon: Boolean(party.game.dungeon) });
  // L'Obelisco abbattuto conta per tutta la squadra
  else if (type === 'obelisk') for (const m of party.members.values()) m.out.events.push({ type });
  else if (type === 'parry') ctx.out.events.push({ type, manual: Boolean(data.manual) });
  else ctx.out.events.push({ type });
}

// Svuota la cassetta di un giocatore; null se non c'è nulla. Lo zaino del server resta leggero
export function collectRewards(ctx) {
  const gold = Math.max(0, Math.round(ctx.gold - ctx.sent.gold));
  const fragments = Math.max(0, Math.round(ctx.fragments - ctx.sent.fragments));
  // La Sopravvivenza viaggia come valore, anche quando cambia senza altri premi (caduta, rianimazione)
  const survival = ctx.survival || 0;
  const moved = survival !== (ctx.sent.survival || 0);
  ctx.sent = { gold: ctx.gold, fragments: ctx.fragments, survival };
  if (ctx.inventory.length > INVENTORY_SIZE / 2) ctx.inventory = ctx.inventory.filter((i) => i.setId).slice(-INVENTORY_SIZE / 2);
  const { items, events, xp, summary, sigils } = ctx.out;
  if (!gold && !fragments && !xp && !items.length && !events.length && !summary && !sigils && !moved) return null;
  ctx.out = emptyOutbox();
  return { gold, fragments, xp, items, events, ...(moved ? { survival } : {}), ...(summary ? { summary } : {}), ...(sigils ? { sigils } : {}) };
}
