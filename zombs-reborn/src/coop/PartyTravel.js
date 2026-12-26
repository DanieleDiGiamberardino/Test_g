// Il party segue il Leader nella zona nuova: stessi punti d'arrivo, niente ordini in corso
import { freshCombatState } from '../game/HeroSystem.js';
import { refreshHeroStats } from '../game/HeroStats.js';
import { clearBuffs } from '../game/BuffSystem.js';

export function moveParty(party, at, { sameZone = false } = {}) {
  const { game } = party;
  let i = 0;
  for (const ctx of party.members.values()) {
    if (ctx.id === party.activeId) continue;
    i += 1;
    party.runAs(ctx.id, () => {
      Object.assign(game.hero, { ...freshCombatState(), mount: game.hero.mount, x: at.x + i * 34, y: at.y, order: null, moveTarget: null, attackTarget: null });
      clearBuffs(game);
      refreshHeroStats(game);
      // Cambiando zona il loot a terra resta dov'era
      if (!sameZone) game.drops = [];
    });
  }
  party.lag.drop();
  if (!sameZone) party.zoneChanged = (party.zoneChanged || 0) + 1;
}
