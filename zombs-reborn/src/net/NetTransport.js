// Canale tra client e server. Le implementazioni (WebSocket, memoria) chiamano gli ascoltatori
export class NetTransport {
  constructor() {
    this.listeners = { open: [], message: [], close: [] };
    this.open = false;
  }

  on(event, fn) {
    this.listeners[event].push(fn);
    return this;
  }

  emit(event, value) {
    for (const fn of this.listeners[event]) fn(value);
  }

  send() { throw new Error('send non implementato'); }

  close() { throw new Error('close non implementato'); }
}
