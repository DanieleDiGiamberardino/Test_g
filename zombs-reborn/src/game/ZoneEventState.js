// Stato degli Eventi di Zona, mai salvato: `game.zoneEvent` (uno per volta) e `game.eventClock`
export const createZoneEvents = () => ({ zoneEvent: null, eventClock: { idle: 0, rolls: 0, last: null, waits: {} } });

// Unica uscita di scena: esito, viaggio, spedizione, cambio di difficoltà e ritorno al menu. Va chiamata
// prima di mettere da parte la zona, così nessun nemico dell'evento ci resta dentro
export function dropZoneEvent(game) {
  game.eventClock.idle = 0;
  if (!game.zoneEvent) return;
  game.zoneEvent = null;
  // `dead` libera chi li aveva come bersaglio
  for (const m of game.mobs) if (m.def.event) m.dead = true;
  game.mobs = game.mobs.filter((m) => !m.def.event);
}
