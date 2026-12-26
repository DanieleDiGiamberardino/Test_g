// Il Baule di Squadra di una stanza e le consegne in corso. Un oggetto esce solo con la conferma del client:
// chi lo ha dato lo tiene nel proprio registro finché non arriva `done`
import { INVENTORY_SIZE, TEAM_STASH_SIZE } from '../src/data/config.js';
import { clampItem } from '../src/coop/HeroImport.js';
import { isValidItem, normalizeItem } from '../src/game/ItemData.js';

function clean(raw) {
  const item = clampItem(raw);
  if (!item || !isValidItem(item)) return null;
  const { stashId, escrowId, transferId, fromStash, locked, ...rest } = normalizeItem(item);
  return rest;
}

const validId = (eid) => typeof eid === 'string' && eid.length > 0 && eid.length <= 40;

export class TeamStash {
  constructor(room) {
    this.room = room;
    this.items = [];
    // eid → { from, to, item, kind }
    this.moving = new Map();
  }

  view() {
    return this.items.map(({ eid, owner, item }) => {
      const member = this.room.members.get(owner);
      // Finché il proprietario è scollegato il suo oggetto non si tocca
      return { eid, owner, ownerName: member?.card.name || '', locked: !member?.connected, item };
    });
  }

  publish() {
    this.room.send({ t: 'STASH', items: this.view() });
  }

  notify(id, result) {
    const member = this.room.members.get(id);
    if (member) this.room.reward(member, { escrow: [result] });
  }

  known(eid) {
    return this.moving.has(eid) || this.items.some((i) => i.eid === eid);
  }

  transfer(member, eid, from, item, kind) {
    this.moving.set(eid, { from, to: member.id, item, kind });
    const sender = this.room.members.get(from);
    this.room.reward(member, { transfer: { eid, item, from: sender?.card.name || '' } });
  }

  handle(member, message) {
    const { eid } = message;
    if (!validId(eid)) return;
    if (message.t === 'STASH_PUT') this.put(member, eid, message.item);
    else if (message.t === 'STASH_TAKE') this.take(member, eid);
    else this.sendItem(member, eid, message.item, message.to);
  }

  put(member, eid, raw) {
    if (this.known(eid)) return;
    const item = clean(raw);
    const taken = [...this.moving.values()].filter((m) => m.kind === 'take').length;
    if (!item || this.items.length + taken >= TEAM_STASH_SIZE) {
      this.notify(member.id, { eid, done: false, reason: item ? 'stash_full' : 'invalid' });
      return;
    }
    this.items.push({ eid, owner: member.id, item });
    this.publish();
  }

  // Un solo vincitore: l'oggetto lascia il Baule appena qualcuno lo chiede
  take(member, eid) {
    const entry = this.items.find((i) => i.eid === eid);
    if (!entry || (entry.owner !== member.id && !this.room.members.get(entry.owner)?.connected)) {
      member.link.send({ t: 'STASH', items: this.view() });
      return;
    }
    this.items = this.items.filter((i) => i !== entry);
    this.transfer(member, eid, entry.owner, entry.item, 'take');
    this.publish();
  }

  sendItem(member, eid, raw, to) {
    if (this.known(eid)) return;
    const item = clean(raw);
    const target = this.room.members.get(to);
    if (!item || !target || target === member || target.profile.bag >= INVENTORY_SIZE) {
      this.notify(member.id, { eid, done: false, reason: target?.profile.bag >= INVENTORY_SIZE ? 'bag_full' : 'invalid' });
      return;
    }
    this.transfer(target, eid, member.id, item, 'send');
  }

  // Il destinatario ha salvato (o rifiutato) la consegna
  acked(member, eid, refused) {
    const move = this.moving.get(eid);
    if (!move || move.to !== member.id) return;
    this.moving.delete(eid);
    if (refused) this.giveBack(eid, move, 'bag_full');
    else if (move.from !== member.id) this.notify(move.from, { eid, done: true, by: member.card.name });
  }

  // Consegna non riuscita: nel Baule se ci era, altrimenti al mittente
  giveBack(eid, move, reason) {
    if (!this.room.members.has(move.from)) return;
    if (move.kind === 'take') {
      this.items.push({ eid, owner: move.from, item: move.item });
      this.publish();
    } else this.notify(move.from, { eid, done: false, reason });
  }

  // Uscita definitiva: i suoi oggetti tornano dal suo registro, le consegne verso di lui si annullano
  drop(id) {
    this.items = this.items.filter((i) => i.owner !== id);
    for (const [eid, move] of [...this.moving]) {
      if (move.from !== id && move.to !== id) continue;
      this.moving.delete(eid);
      if (move.to === id) this.giveBack(eid, move, 'gone');
      else {
        const target = this.room.members.get(move.to);
        if (target) target.pending = target.pending.filter((p) => p.data.transfer?.eid !== eid);
      }
    }
    this.publish();
  }
}
