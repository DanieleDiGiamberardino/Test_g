// WebSocket sopra lo stesso server HTTP: limite di grandezza, battito ogni 25 s e chiusura pulita
import { WebSocketServer } from 'ws';
import { NET } from '../src/data/config.js';
import { encode, decode } from '../src/net/protocol.js';

export function attachSockets(http, rooms) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: NET.maxPayload, perMessageDeflate: false });

  http.on('upgrade', (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws));
  });

  wss.on('connection', (ws) => {
    const peer = rooms.connect({
      send: (message) => { if (ws.readyState === ws.OPEN) ws.send(encode(message)); },
      close: (code) => ws.close(code),
    });
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', (data) => peer.message(decode(data.toString()), data.length));
    ws.on('close', () => peer.close());
    // Frame non validi o troppo grandi: `ws` chiude da sé
    ws.on('error', () => {});
  });

  const beat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) { ws.terminate(); continue; }
      ws.alive = false;
      ws.ping();
    }
  }, NET.heartbeat * 1000);

  return function close() {
    clearInterval(beat);
    for (const ws of wss.clients) {
      if (ws.readyState === ws.OPEN) ws.send(encode({ t: 'SERVER_CLOSING' }));
      ws.close(1001);
    }
    // Chi non risponde alla chiusura non deve tenere vivo il processo
    setTimeout(() => wss.clients.forEach((ws) => ws.terminate()), 1000).unref();
    wss.close();
  };
}
