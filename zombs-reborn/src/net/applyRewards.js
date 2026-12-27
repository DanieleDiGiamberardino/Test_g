// I premi del server diventano progresso vero sul profilo locale, poi si salva il solo slot attivo
import { gainXp } from '../game/HeroSystem.js';
import { registerKill } from '../game/BestiarySystem.js';
import { emitCombatEvent } from '../game/CombatEvents.js';
import { addItem, grantRecycle } from '../game/InventorySystem.js';
import { pushItem, pushCurrency } from '../game/LootFeedSystem.js';
import { claimDragon } from '../game/DragonRewards.js';
import { payZoneEvent } from '../game/ZoneEventRewards.js';
import { updateAccount } from '../game/AccountStore.js';
import { saveGame } from '../game/SaveSystem.js';
import { unlockPortal } from '../game/PortalSystem.js';
import { sanitizeSurvival } from '../game/SurvivalSystem.js';

const amount = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

// In spedizione le uccisioni non muovono la Minaccia della campagna
function inContext(profile, dungeon, fn) {
  const previous = profile.dungeon;
  if (dungeon) profile.dungeon = previous || { metrics: {} };
  fn();
  profile.dungeon = previous;
}

const EVENTS = {
  kill(profile, e) {
    profile.kills += 1;
    registerKill(profile, e.id);
    if (e.boss && !e.dungeon) profile.bossKills += 1;
    const def = { id: e.id, isBoss: e.boss, elite: e.elite, hunter: e.hunter, guardian: e.guardian };
    inContext(profile, e.dungeon, () => emitCombatEvent(profile, 'kill', { mob: { def } }));
  },
  clear(profile, e) {
    profile.dungeonClears[e.id] = (profile.dungeonClears[e.id] || 0) + 1;
    emitCombatEvent(profile, 'expedition');
  },
  // In una stanza ricreata il Drago può esserci già: i Sigilli seguono l'attesa del proprio account
  dragon(profile, e) {
    const sigils = amount(e.sigils);
    const paid = claimDragon(profile, e.id, sigils);
    profile.pushToast('Drago abbattuto', paid ? `+${sigils} Sigilli` : 'Sigilli già riscossi: torna più tardi');
  },
  parry: (profile, e) => emitCombatEvent(profile, 'parry', { manual: e.manual }),
  obelisk: (profile) => emitCombatEvent(profile, 'obelisk'),
  perfectDodge: (profile) => emitCombatEvent(profile, 'perfectDodge'),
  treasure: (profile) => emitCombatEvent(profile, 'treasure'),
  // L'oggetto nasce qui e solo a premio incassato; da `takeItems` passano Guardaroba, zaino pieno e riciclo
  zoneEvent: (profile, e) => payZoneEvent(profile, e, (_, item, salvaged) => takeItems(profile, [{ item, salvaged }])),
  interrupt: (profile) => emitCombatEvent(profile, 'interrupt'),
  portal: (profile, e) => unlockPortal(profile, e.id),
};

// Gli oggetti prendono un numero del profilo: ritorna la corrispondenza con quelli del server
function takeItems(profile, items) {
  const uids = new Map();
  for (const { item, salvaged } of items) {
    const own = { ...item, uid: profile.nextUid++ };
    uids.set(item.uid, own.uid);
    pushItem(profile, own, { salvaged });
    // Il riciclato è già nell'oro e nei frammenti del server
    if (!salvaged && !addItem(profile, own)) {
      const value = grantRecycle(profile, own);
      pushCurrency(profile, 'gold', value.gold);
      pushCurrency(profile, 'fragments', value.fragments);
    }
  }
  return uids;
}

function takeSummary(profile, summary, uids) {
  profile.summarySeq += 1;
  const drops = (summary.drops || []).map((d) => ({ ...d, item: { ...d.item, uid: uids.get(d.item.uid) ?? -1 } }));
  profile.dungeonSummary = { ...summary, drops, seq: profile.summarySeq };
}

export function applyRewards(profile, data) {
  const uids = takeItems(profile, data.items || []);
  if (data.survival !== undefined) profile.survival = sanitizeSurvival(data.survival);
  for (const kind of ['gold', 'fragments']) {
    const value = amount(data[kind]);
    profile[kind] += value;
    pushCurrency(profile, kind, value);
  }
  for (const event of data.events || []) if (Object.hasOwn(EVENTS, event.type)) EVENTS[event.type](profile, event);
  if (amount(data.xp)) gainXp(profile, amount(data.xp));
  if (amount(data.sigils)) {
    const account = updateAccount((a) => { a.sigils += amount(data.sigils); });
    if (account) profile.camp = account;
  }
  // Il salvataggio viene prima del Riepilogo
  saveGame(profile);
  if (data.summary) takeSummary(profile, data.summary, uids);
}
