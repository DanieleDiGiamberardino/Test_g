// Gli ordini di un giocatore si applicano sul tick del suo client, con un piccolo margine contro il jitter:
// così lo stato dopo il tick N del server coincide con quello predetto dal client al suo tick `N - offset`
const MARGIN = 2;
const LIMIT = 120;
const LEAD = 30;

export class InputBuffer {
  constructor() {
    this.reset();
  }

  reset() {
    this.queue = [];
    this.offset = null;
    this.seq = 0;
  }

  push({ seq, ct, type, payload }, tick) {
    if (!Number.isInteger(seq) || !Number.isInteger(ct) || seq <= this.seq) return;
    if (this.offset === null) this.offset = tick + MARGIN - ct;
    // Arrivato tardi: il margine si allarga una volta sola
    else if (ct + this.offset < tick) this.offset = tick - ct;
    // Orologi che si allontanano: la coda non deve accumulare ritardo
    else if (ct + this.offset > tick + LEAD) this.offset = tick + MARGIN - ct;
    this.queue.push({ seq, ct, type, payload });
    if (this.queue.length > LIMIT) this.queue.shift();
  }

  // Ordini validi per il tick `tick`
  take(tick) {
    const due = [];
    while (this.queue.length && this.queue[0].ct + this.offset <= tick) {
      const command = this.queue.shift();
      this.seq = command.seq;
      due.push(command);
    }
    return due;
  }

  // Ciò che il client deve sapere per riapplicare il resto
  ack(tick) {
    return this.offset === null ? [0, 0] : [this.seq, tick - this.offset];
  }
}
