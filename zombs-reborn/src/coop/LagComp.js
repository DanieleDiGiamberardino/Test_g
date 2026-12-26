// "Favor the Defender" PvE limitato: il colpo di un preavviso resta in sospeso per pochi tick (mai oltre
// 200 ms). Se intanto arriva la difesa partita in tempo sul client, il colpo si annulla o viene parato
import { NET, FIXED_STEP_MS } from '../data/config.js';
import { damageHero } from '../game/HeroSystem.js';
import { isInvulnerable, awardPerfectDodge } from '../game/DodgeSystem.js';

export const rewindTicks = (lag) => (lag
  ? Math.min(NET.rewindMax, Math.ceil((lag.rtt / 2 + lag.jitter + FIXED_STEP_MS) / FIXED_STEP_MS))
  : 0);

export class LagComp {
  constructor() {
    this.pending = [];
  }

  // Vero se `damageHero` non deve procedere adesso
  intercept(game, ctx, raw, source, options) {
    if (!ctx.connected || game.hero.guard > 0) return true;
    if (options.applied || !options.telegraph || options.dodgeable === false) return false;
    const wait = rewindTicks(ctx.lag);
    if (!wait || isInvulnerable(game) || game.hero.parry) return false;
    this.pending.push({ id: ctx.id, due: game.tick + wait, raw, source, options: { ...options, applied: true } });
    return true;
  }

  // `id` = eroe attivo che ha appena schivato o alzato la guardia
  defend(game, id, kind) {
    const mine = this.pending.filter((p) => p.id === id);
    if (!mine.length) return;
    this.pending = this.pending.filter((p) => p.id !== id);
    if (kind === 'dodge') {
      awardPerfectDodge(game);
      return;
    }
    for (const p of mine) damageHero(game, p.raw, p.source, p.options);
  }

  flush(game) {
    const due = this.pending.filter((p) => p.due <= game.tick);
    if (!due.length) return;
    this.pending = this.pending.filter((p) => p.due > game.tick);
    for (const p of due) game.party.runAs(p.id, () => damageHero(game, p.raw, p.source, p.options));
  }

  drop(id) {
    this.pending = id ? this.pending.filter((p) => p.id !== id) : [];
  }
}
