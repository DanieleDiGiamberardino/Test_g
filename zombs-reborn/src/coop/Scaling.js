// HP e danno dei nemici seguono la dimensione del gruppo; un cambio conserva la quota di HP
import { partyHp, partyDamage, staggerCapacity, soakTowers, PARTY } from '../data/config.js';

export function scaleMobs(game, size) {
  const spawned = game.dungeon ? game.dungeon.partySize : 1;
  for (const m of game.mobs) {
    if (m.def.dummy || m.def.obelisk) continue;
    // Chi nasce in spedizione è già tarato sul gruppo di quel momento
    const from = m.partyScale ?? spawned;
    m.partyScale = size;
    if (from === size) continue;
    const pct = m.hp / m.maxHp;
    m.maxHp = Math.round((m.maxHp / partyHp(from, PARTY.hpPerMember)) * partyHp(size, PARTY.hpPerMember));
    m.hp = m.maxHp * pct;
    m.def = { ...m.def, damage: (m.def.damage / partyDamage(from, PARTY.dmgPerMember)) * partyDamage(size, PARTY.dmgPerMember) };
    if (m.stagger) m.stagger.value *= staggerCapacity(size, 0) / staggerCapacity(from, 0);
  }
}

// Uscita definitiva di un giocatore: tutto si ritara sui rimasti
export function rescaleParty(game, size) {
  if (!size) return;
  scaleMobs(game, game.dungeon ? game.dungeon.partySize : game.scaledSize);
  const d = game.dungeon;
  if (d) d.partySize = size;
  game.scaledSize = size;
  scaleMobs(game, size);
  for (const t of d?.telegraphs || []) if (t.towers) t.towers.length = Math.min(t.towers.length, soakTowers(size));
}
