// La sessione di un giocatore: collegamento, lobby, ordini col loro tick, predizione, premi e rientro.
// Il tempo lo scandisce chi la usa (`tick` a 60 Hz, `frame` a ogni disegno): nessun timer interno
import { applyDelta } from './Snapshot.js';
import { PROTOCOL, normalizeCode } from './protocol.js';
import { Prediction } from './Prediction.js';
import { Interpolation } from './Interpolation.js';
import { applyState, updateTimers } from './ViewState.js';
import { updateViewFrame, playFx } from './viewFrame.js';

const KEEPALIVE = 60; // tick
const RETRY = 1.5;
// Il ping parte ogni secondo: tanto silenzio vuol dire collegamento morto
const SILENCE = 8;

export class ClientSession {
  // `open()` ritorna un trasporto; `hello()` il salvataggio dello slot; `createView()` la vista;
  // `meta()` ciò che la scheda deve ricordare per rientrare con lo stesso eroe
  constructor({ open, hello, createView, onChange = () => {}, onRewards = () => {}, store = null, meta = () => ({}) }) {
    Object.assign(this, { open, hello, createView, onChange, onRewards, store, meta });
    this.status = 'idle'; // idle | connecting | preview | joined | reconnecting | closed
    this.room = null;
    this.error = null;
    this.you = null;
    this.token = null;
    this.view = null;
    this.clock = 0;
    this.rtt = 0;
    this.jitter = 0;
    this.lastReward = 0;
    this.refused = new Set();
    this.stash = [];
    this.state = {};
    this.interp = new Interpolation();
    this.queue = [];
  }

  connect(intent) {
    this.intent = intent;
    this.status = this.token ? 'reconnecting' : 'connecting';
    this.error = null;
    const transport = this.open();
    this.transport = transport;
    this.seenAt = this.clock;
    transport.on('open', () => this.transport === transport && this.greet());
    transport.on('message', (m) => this.transport === transport && this.receive(m));
    transport.on('close', () => this.transport === transport && this.closed());
    if (transport.open) this.greet();
    this.onChange();
  }

  send(message) { this.transport?.send(message); }

  greet() {
    const { action, code } = this.intent;
    if (this.token) this.send({ t: 'RECONNECT', code: this.room?.code || code, token: this.token });
    else if (action === 'preview') this.send({ t: 'PREVIEW', code: normalizeCode(code) });
    else this.send({ t: 'HELLO_HERO', v: PROTOCOL, action, code: code && normalizeCode(code), ...this.hello() });
  }

  join(code) {
    this.intent = { action: 'join', code };
    this.send({ t: 'HELLO_HERO', v: PROTOCOL, action: 'join', code: normalizeCode(code), ...this.hello() });
  }

  closed() {
    this.transport = null;
    if (this.token && this.status !== 'closed') {
      this.status = 'reconnecting';
      this.retryAt = this.clock + RETRY;
    } else if (this.status !== 'closed') this.status = 'idle';
    this.onChange();
  }

  leave() {
    this.send({ t: 'LEAVE' });
    this.status = 'closed';
    this.token = null;
    this.store?.removeItem('coop.session');
    this.transport?.close();
    this.transport = null;
    this.view = null;
    this.onChange();
  }

  receive(m) {
    this.seenAt = this.clock;
    const handler = this[`on${m.t}`];
    if (handler) handler.call(this, m);
  }

  onPREVIEW({ room }) {
    this.status = 'preview';
    this.room = room;
    this.onChange();
  }

  onWELCOME({ you, token, room }) {
    Object.assign(this, { status: 'joined', you, token, room, error: null });
    this.dropView();
    this.remember();
    this.onChange();
  }

  onROOM({ room }) {
    this.room = room;
    this.dropView();
    if (this.token) this.remember();
    this.onChange();
  }

  remember() {
    this.store?.setItem('coop.session', JSON.stringify({ code: this.room.code, token: this.token, ...this.meta() }));
  }

  // La stanza è tornata in lobby: vista e predizione della partita si buttano
  dropView() {
    if (this.room.state === 'running' || !this.view) return;
    this.view = null;
    this.prediction = null;
    this.state = {};
    this.queue = [];
  }

  onERROR({ code, message }) {
    this.error = { code, message };
    // La stanza non c'è più: inutile insistere
    if (['expired', 'not_found'].includes(code) && this.token) {
      this.token = null;
      this.status = 'closed';
      this.view = null;
      this.store?.removeItem('coop.session');
    }
    this.onChange();
  }

  onSERVER_CLOSING() {
    this.error = { code: 'offline', message: 'Il server si sta riavviando.' };
    this.onChange();
  }

  // Il server ha ricalcolato l'eroe dopo un `UPDATE_HERO`
  onHERO_UPDATED({ cp }) {
    this.cp = cp;
  }

  onPONG({ id }) {
    const sample = (this.clock - id) * 1000;
    this.jitter += (Math.abs(sample - (this.rtt || sample)) - this.jitter) * 0.2;
    this.rtt = this.rtt ? this.rtt + (sample - this.rtt) * 0.2 : sample;
    this.send({ t: 'NET', rtt: Math.round(this.rtt), jitter: Math.round(this.jitter) });
  }

  // La conferma parte dopo aver salvato; `refused` = l'oggetto non ci sta e torna indietro
  onREWARD({ rseq, data }) {
    if (rseq > this.lastReward) {
      this.lastReward = rseq;
      if (this.onRewards(data) === false) this.refused.add(rseq);
    }
    this.send({ t: 'ACK', rseq, ...(this.refused.has(rseq) ? { refused: true } : {}) });
  }

  onSTASH({ items }) {
    this.stash = items;
  }

  onSNAP(snap) {
    if (snap.full) this.start(snap);
    if (!this.view) return;
    applyDelta(this.state, snap.d);
    this.interp.push(snap.k, this.state);
    const cards = new Map(this.room.players.map((p) => [p.id, p]));
    applyState(this.view, this.state, { seed: this.seed, cards, tick: snap.k });
    this.reconcile(snap.ack[1]);
    playFx(this.view, snap);
  }

  start(snap) {
    if (!this.view) this.view = this.createView();
    this.view.youId = this.you;
    this.seed = snap.seed;
    this.state = {};
    this.interp.reset();
    this.prediction = null;
    this.sentMove = null;
    this.onChange();
  }

  reconcile(ackCt) {
    const me = this.state.h[this.you];
    if (!this.prediction) this.prediction = new Prediction(this.view, this.view.hero.classId);
    this.prediction.reconcile({
      x: me.x, y: me.y, dn: me.dn, dd: me.dd, speed: this.state.me.st.speed, charges: this.state.me.dc,
      dodge: Array.isArray(me.dg) ? me.dg : null, mount: me.mt || null,
    }, ackCt);
  }

  // Un passo a 60 Hz: `move` = assi da tastiera
  tick(move = { x: 0, y: 0 }) {
    const prediction = this.prediction;
    if (!prediction || this.status !== 'joined') return;
    const dodge = this.queue.find((c) => c.type === 'DODGE');
    const ct = prediction.tick(move.x, move.y, dodge ? dodge.payload : null);
    const last = this.sentMove;
    if (!last || last.x !== move.x || last.y !== move.y || ct - last.ct >= KEEPALIVE) {
      this.sentMove = { x: move.x, y: move.y, ct };
      this.dispatch(ct, 'MOVE_VEC', move);
    }
    for (const { type, payload } of this.queue) this.dispatch(ct, type, payload);
    this.queue = [];
  }

  dispatch(ct, type, payload) {
    this.seq = (this.seq || 0) + 1;
    this.send({ t: 'CMD', seq: this.seq, ct, type, payload });
  }

  // Ordine del giocatore: parte col prossimo tick
  command(type, payload = {}) { this.queue.push({ type, payload }); }

  // A ogni disegno (o passo di test): orologi, rientro, ping e vista
  frame(dt) {
    this.clock += dt;
    if (this.status === 'reconnecting' && !this.transport && this.clock >= this.retryAt) this.connect(this.intent);
    if (this.transport && this.token && this.clock - this.seenAt > SILENCE) {
      const dead = this.transport;
      this.closed();
      dead.close();
    }
    if (this.transport && this.clock >= (this.pingAt || 0)) {
      this.pingAt = this.clock + 1;
      this.send({ t: 'HB', id: this.clock });
    }
    this.interp.advance(dt);
    if (!this.view || !this.prediction) return;
    updateTimers(this.view, this.interp.clock ?? 0);
    updateViewFrame(this, dt);
  }
}

