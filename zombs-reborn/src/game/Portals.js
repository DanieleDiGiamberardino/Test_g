// Elenco dei Portali di Aldemara (dati puri, senza dipendenze dalla simulazione)
import { ZONES } from '../data/config.js';

export const HOME_PORTAL = 'lightshire';

export const PORTALS = Object.values(ZONES).flatMap((z) => z.waypoints.map((w) => ({ ...w, zone: z.id })));
export const PORTAL_BY_ID = Object.fromEntries(PORTALS.map((p) => [p.id, p]));

// Solo Portali esistenti, senza doppioni; quello di casa c'è sempre. Vale anche come unione di più elenchi
export function sanitizePortals(...lists) {
  const known = lists.flatMap((l) => (Array.isArray(l) ? l : [])).filter((id) => Object.hasOwn(PORTAL_BY_ID, id));
  return [...new Set([HOME_PORTAL, ...known])];
}
