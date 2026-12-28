// Lo smistamento: connessioni, limiti di frequenza, creazione, ingresso e rientro nelle stanze.
// Non sa nulla di socket: `link` è { send(messaggio), close(codice) }
import { NET, ROOM_SIZE } from '../src/data/config.js';
import { importHero } from '../src/coop/HeroImport.js';
import { sanitizeAccount } from '../src/game/AccountStore.js';
import { ERRORS, PROTOCOL, normalizeCode } from '../src/net/protocol.js';
import { Room } from './Room.js';
import { newCode } from './roomCodes.js';
import { createRecorder } from './soundRecorder.js';

const MAX_DROPPED = 200;

export class Rooms {
  constructor({ seed, log = () => {} } = {}) {
    this.rooms = new Map();
    this.expired = new Set();
    this.seed = seed;
    this.log = log;
    this.ticks = 0;
  }

  connect(link) {
    const conn = { link, room: null, member: null, tokens: NET.rate.capacity, at: this.ticks, dropped: 0 };
    return {
      message: (message, size = 0) => this.receive(conn, message, size),
      close: () => this.disconnect(conn),
    };
  }

  allow(conn) {
    const elapsed = (this.ticks - conn.at) / NET.tickRate;
    conn.at = this.ticks;
    conn.tokens = Math.min(NET.rate.capacity, conn.tokens + elapsed * NET.rate.perSecond);
    if (conn.tokens < 1) {
      conn.dropped += 1;
      if (conn.dropped > MAX_DROPPED) conn.link.close(1008);
      return false;
    }
    conn.tokens -= 1;
    return true;
  }

  error(conn, code) {
    conn.link.send({ t: 'ERROR', code, message: ERRORS[code] });
  }

  receive(conn, message, size) {
    if (size > NET.maxPayload) { conn.link.close(1009); return; }
    if (!message || !this.allow(conn)) return;
    try {
      if (message.t === 'HB') conn.link.send({ t: 'PONG', id: message.id });
      else if (message.t === 'LEAVE') this.leave(conn);
      else if (message.t === 'REGEN_CODE') {
        if (conn.member && !conn.room.sim && conn.member.id === conn.room.leader) this.regenerate(conn.room);
      } else if (conn.member) conn.room.handle(conn.member, message);
      else if (message.t === 'PREVIEW') this.preview(conn, message);
      else if (message.t === 'HELLO_HERO') this.hello(conn, message);
      else if (message.t === 'RECONNECT') this.reconnect(conn, message);
    } catch (error) {
      this.log(`errore su ${message.t}: ${error.stack}`);
    }
  }

  // La stanza del codice, o null dopo aver spiegato perché non c'è
  find(conn, code) {
    const key = normalizeCode(code);
    const room = this.rooms.get(key);
    if (!room) this.error(conn, this.expired.has(key) ? 'expired' : 'not_found');
    return room || null;
  }

  preview(conn, { code }) {
    const room = this.find(conn, code);
    if (room) conn.link.send({ t: 'PREVIEW', room: room.view() });
  }

  hello(conn, message) {
    if (message.v !== PROTOCOL) { this.error(conn, 'version'); return; }
    const creating = message.action === 'create';
    if (creating && this.rooms.size >= NET.maxRooms) { this.error(conn, 'busy'); return; }
    let room = creating ? null : this.find(conn, message.code);
    if (!creating && !room) return;
    // A Campagna in corso si entra; a Spedizione in corso no
    if (room?.sim?.game.dungeon) { this.error(conn, 'running'); return; }
    if (room && room.members.size >= ROOM_SIZE) { this.error(conn, 'full'); return; }
    let fields;
    try {
      fields = importHero(message, createRecorder());
    } catch (error) {
      this.log(`eroe rifiutato: ${error.message}`);
      this.error(conn, 'bad_hero');
      return;
    }
    if (!room) {
      room = new Room(newCode(this.rooms), { seed: this.seed });
      this.rooms.set(room.code, room);
    }
    const { classId, level } = fields.hero;
    const profile = {
      classId, level, bestiary: fields.bestiary, dungeonClears: fields.dungeonClears, discoveredPortals: fields.discoveredPortals, account: sanitizeAccount(message.camp),
      bag: message.save.inventory?.length || 0,
    };
    conn.room = room;
    conn.member = room.add(conn.link, fields, profile);
    room.sim?.join(conn.member);
    room.welcome(conn.member);
  }

  reconnect(conn, { code, token }) {
    const room = this.find(conn, code);
    if (!room) return;
    const member = [...room.members.values()].find((m) => m.token === token);
    if (!member) { this.error(conn, 'expired'); return; }
    const old = member.connected ? member.link : null;
    conn.room = room;
    conn.member = member;
    room.restore(member, conn.link);
    old?.close(4000);
  }

  regenerate(room) {
    this.rooms.delete(room.code);
    this.expired.add(room.code);
    room.code = newCode(this.rooms);
    this.rooms.set(room.code, room);
    room.publish();
  }

  leave(conn) {
    const { room, member } = conn;
    conn.room = null;
    conn.member = null;
    if (member) room.remove(member.id);
  }

  disconnect(conn) {
    const { room, member } = conn;
    // Un collegamento già sostituito dal rientro non conta più
    if (member && member.link === conn.link && room.members.has(member.id)) room.lose(member);
  }

  tick() {
    this.ticks += 1;
    for (const [code, room] of this.rooms) {
      try {
        room.step();
      } catch (error) {
        this.log(`stanza ${code} chiusa: ${error.stack}`);
        room.send({ t: 'ERROR', code: 'expired', message: ERRORS.expired });
        room.members.clear();
        room.emptyAt = -Infinity;
      }
      if (room.expired) {
        this.rooms.delete(code);
        this.expired.add(code);
      }
    }
  }
}
