// Trasporto reale su WebSocket (browser, o Node 22+)
import { NetTransport } from './NetTransport.js';
import { encode, decodeSafe } from './protocol.js';

export class WsTransport extends NetTransport {
  constructor(url, Socket = globalThis.WebSocket) {
    super();
    this.socket = new Socket(url);
    this.socket.addEventListener('open', () => { this.open = true; this.emit('open'); });
    this.socket.addEventListener('message', (e) => {
      const message = decodeSafe(e.data);
      if (message) this.emit('message', message);
    });
    this.socket.addEventListener('close', (e) => { this.open = false; this.emit('close', { code: e.code }); });
    this.socket.addEventListener('error', () => {});
  }

  send(message) {
    if (this.socket.readyState === 1) this.socket.send(encode(message));
  }

  close() {
    this.socket.close(1000);
  }
}
