// La partita di una stanza: ordini al loro tick, un passo di simulazione, premi e snapshot
import { NET, FIXED_STEP_MS } from '../src/data/config.js';
import { CoopGame } from '../src/coop/CoopGame.js';
import { collectRewards } from '../src/coop/CoopRewards.js';
import { buildState, diffState } from '../src/net/Snapshot.js';
import { drainFx, fxFor } from './fxRecorder.js';
import { createRecorder, soundsFor } from './soundRecorder.js';

export class RoomSim {
  constructor(room, { seed } = {}) {
    this.room = room;
    this.sound = createRecorder();
    const { difficulty, zone, activity, expedition } = room.settings;
    this.game = new CoopGame({ sound: this.sound, seed, difficulty, zone });
    this.sound.game = this.game;
    this.game.survivalOn = true;
    this.game.zoneEventsOn = true;
    for (const member of room.members.values()) this.join(member);
    this.game.party.leaderId = room.leader;
    if (activity === 'dungeon') this.game.startDungeon(expedition);
  }

  // All'avvio e a partita in corso: l'eroe nasce al Campo e riceve uno snapshot pieno
  join(member) {
    const ctx = this.game.addHero(member.id, member.fields);
    ctx.connected = member.connected;
    ctx.lag = member.lag;
    member.input.reset();
    member.sent = null;
  }

  step() {
    const { game, room } = this;
    for (const member of room.members.values()) {
      for (const { type, payload } of member.input.take(game.tick + 1)) game.command(member.id, type, payload);
    }
    game.update(FIXED_STEP_MS / 1000);
    if (game.tick % NET.snapshotEvery === 0) this.broadcast();
  }

  broadcast() {
    const { game, room } = this;
    const fx = drainFx(game);
    const snd = this.sound.drain();
    for (const member of room.members.values()) {
      const ctx = game.party.members.get(member.id);
      if (!ctx) continue;
      // I premi partono prima dello snapshot che chiude la spedizione
      const rewards = collectRewards(ctx);
      if (rewards) room.reward(member, rewards);
      if (!member.connected) continue;
      const state = buildState(game, ctx);
      const full = !member.sent;
      const seen = fxFor(fx, game, ctx);
      const heard = soundsFor(snd, ctx);
      const d = diffState(member.sent, state);
      member.sent = state;
      member.link.send({
        t: 'SNAP', k: game.tick, ack: member.input.ack(game.tick), ...(full ? { full: 1, seed: game.worldSeed } : {}), d,
        ...(seen.length ? { fx: seen } : {}), ...(heard.length ? { snd: heard } : {}),
      });
    }
  }
}
