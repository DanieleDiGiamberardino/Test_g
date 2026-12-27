// Suoni prodotti dal server, con autore e posizione: ognuno sente i propri, quelli di tutti e i compagni vicini
import { NET } from '../src/data/config.js';

export function createRecorder() {
  const sounds = new Map();
  const target = {
    muted: false,
    // La partita di cui si registra: senza, i suoni sono di nessuno
    game: null,
    drain() {
      const list = [...sounds.values()];
      sounds.clear();
      return list;
    },
  };
  const record = (name) => {
    const party = target.game?.party;
    const by = party && !party.hostile ? party.activeId ?? 0 : 0;
    const { x, y } = by ? target.game.hero : { x: 0, y: 0 };
    sounds.set(`${name}|${by}`, { name, by, x, y });
  };
  return new Proxy(target, {
    get: (t, key) => (key in t ? t[key] : () => { if (typeof key === 'string' && key.startsWith('play')) record(key); }),
  });
}

// `[nome, 1 se di un compagno]`. Lo stesso suono non si ripete: il proprio vince su quello altrui
export function soundsFor(list, ctx) {
  const out = new Map();
  for (const { name, by, x, y } of list) {
    if (!by || by === ctx.id) out.set(name, 0);
    else if (!out.has(name) && Math.hypot(x - ctx.hero.x, y - ctx.hero.y) <= NET.hearRadius) out.set(name, 1);
  }
  return [...out];
}
