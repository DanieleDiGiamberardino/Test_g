// Rete finta e deterministica: latenza, jitter e stalli, con l'ordine di consegna di TCP.
// Il tempo avanza solo con `advance(ms)`
import { NetTransport } from './NetTransport.js';
import { encode, decode } from './protocol.js';
import { RNG } from '../core/RNG.js';

export class MemoryNetwork {
  constructor(hub, { latency = 50, jitter = 20, seed = 1 } = {}) {
    this.hub = hub;
    this.latency = latency;
    this.jitter = jitter;
    this.rng = new RNG(seed);
    this.now = 0;
    this.queue = [];
    this.order = 0;
  }

  connect() {
    const client = new MemoryTransport(this);
    client.peer = this.hub.connect({
      send: (message) => this.post(client, 'down', encode(message)),
      close: (code) => this.post(client, 'close', code),
    });
    this.post(client, 'open');
    return client;
  }

  // `latency` è di sola andata
  post(client, kind, data) {
    const delay = this.latency + (this.rng.next() * 2 - 1) * this.jitter;
    const channel = kind === 'up' ? 'upAt' : 'downAt';
    client[channel] = Math.max(client[channel], this.now + Math.max(0, delay), client.stalledUntil);
    this.queue.push({ at: client[channel], order: ++this.order, client, kind, data });
  }

  stall(client, ms) {
    client.stalledUntil = this.now + ms;
  }

  advance(ms) {
    const end = this.now + ms;
    for (;;) {
      let best = -1;
      for (let i = 0; i < this.queue.length; i++) {
        const item = this.queue[i];
        const lead = this.queue[best];
        if (item.at <= end && (best < 0 || item.at < lead.at || (item.at === lead.at && item.order < lead.order))) best = i;
      }
      if (best < 0) break;
      const [item] = this.queue.splice(best, 1);
      this.now = item.at;
      this.deliver(item);
    }
    this.now = end;
  }

  flush(client) {
    const sent = this.queue.filter((i) => i.client === client && i.kind === 'up');
    this.queue = this.queue.filter((i) => !sent.includes(i));
    for (const item of sent.sort((a, b) => a.order - b.order)) this.deliver(item);
  }

  deliver({ client, kind, data }) {
    if (client.dead) return;
    if (kind === 'up') {
      client.peer.message(decode(data), data.length);
    } else if (kind === 'down') client.emit('message', decode(data));
    else if (kind === 'open') { client.open = true; client.emit('open'); }
    else { client.dead = true; client.open = false; client.emit('close', { code: data }); }
  }
}

export class MemoryTransport extends NetTransport {
  constructor(network) {
    super();
    this.network = network;
    this.upAt = 0;
    this.downAt = 0;
    this.stalledUntil = 0;
    this.dead = false;
  }

  send(message) {
    if (!this.dead) this.network.post(this, 'up', encode(message));
  }

  close() {
    if (this.dead) return;
    // Come un WebSocket: quel che era già stato spedito arriva prima della chiusura
    this.network.flush(this);
    this.dead = true;
    this.open = false;
    this.peer.close();
    this.emit('close', { code: 1000 });
  }
}
