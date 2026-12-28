// Quanta luce fanno le skill in una spedizione al buio. Si ricava da ciò che è già a schermo (fendenti, scoppi,
// proiettili, zone): nessun dato nuovo in simulazione o in rete. Una skill nuova = una riga qui
import { ALLY_LIGHT } from '../../../data/vfx.js';
import { allyAlpha } from '../allyAlpha.js';

// Lampi: `grow` e `base` danno il raggio dal colpo, `time` la durata in secondi, `k` la forza al contatto
const FLASHES = {
  slash: { grow: 1.5, base: 70, time: 0.26, k: 0.6 },
  novaFire: { grow: 1.55, base: 90, time: 0.5, k: 0.95, color: '#ffa04a' },
};
// Zone senza un colore proprio
const FIELDS = { rainFire: { color: '#ff9a4a', k: 0.5 }, consecrate: { color: '#ffd98a', k: 0.6 } };
export const LIGHT_CAP = { shots: 8, fields: 6, flashes: 6 };

const own = (table, key) => (Object.hasOwn(table, key) ? table[key] : null);
export const hasFlash = (vfx) => Boolean(own(FLASHES, vfx));

// Le proprie sempre per prime, poi le più forti: il tetto taglia solo i compagni
const pick = (lights, most) => lights.filter((l) => l.k > 0).sort((a, b) => a.ally - b.ally || b.k - a.k).slice(0, most);

function light(o, r, color, k) {
  const fade = allyAlpha(o);
  return { x: o.x, y: o.y, r, color, k: k * fade * (fade < 1 ? ALLY_LIGHT : 1), ally: fade < 1 };
}

export function skillLights(game, reduced = false) {
  const shots = (game.projectiles || []).map((p) => light(p, 95, p.color, 0.45));
  // Una zona grande come il mondo è solo un effetto sull'eroe, non una luce
  const fields = (game.areas || []).filter((a) => !(a.radius >= 2000)).map((a) => {
    const look = own(FIELDS, a.vfx) || own(FIELDS, a.style);
    return light(a, (a.radius || 60) * 1.35 + 30, a.color || look?.color, look?.k || 0.55);
  });
  const flashes = reduced ? [] : [...(game.slashes || []), ...(game.rings || [])].flatMap((o) => {
    const look = own(FLASHES, o.vfx);
    const age = o.maxLife - o.life;
    if (!look || age >= look.time) return [];
    return [light(o, o.radius * look.grow + look.base, look.color || o.color, look.k * (1 - age / look.time))];
  });
  return [...pick(shots, LIGHT_CAP.shots), ...pick(fields, LIGHT_CAP.fields), ...pick(flashes, LIGHT_CAP.flashes)];
}
