// Quanta luce fanno le skill in una spedizione al buio. Si ricava da ciò che è già a schermo (fendenti, scoppi,
// proiettili, zone): nessun dato nuovo in simulazione o in rete. Una skill nuova = una riga qui
import { ALLY_LIGHT, BURST_VFX } from '../../../data/vfx.js';
import { allyAlpha } from '../allyAlpha.js';

// Lampi: `grow` e `base` danno il raggio dal colpo, `time` la durata in secondi, `k` la forza al contatto
const FLASHES = {
  slash: { grow: 1.5, base: 70, time: 0.26, k: 0.6 },
  novaFire: { grow: 1.55, base: 90, time: 0.5, k: 0.95, color: '#ffa04a' },
  crack: { grow: 1.3, base: 60, time: 0.24, k: 0.5, color: '#ffc27a' },
  // Il Turbine manda un anello a ogni giro: luce bassa e lunga, non un lampo
  vortex: { grow: 1.1, base: 50, time: 0.5, k: 0.38, color: '#7dd3fc' },
  slam: { grow: 1.3, base: 60, time: 0.24, k: 0.5, color: '#dbe6f5' },
  cone: { grow: 1.1, base: 60, time: 0.4, k: 0.85, color: '#ffa04a' },
  force: { grow: 1.3, base: 70, time: 0.32, k: 0.75, color: '#a78bfa' },
  volt: { grow: 1.4, base: 80, time: 0.28, k: 0.85, color: '#a99bff' },
  novaHoly: { grow: 1.4, base: 80, time: 0.36, k: 0.85, color: '#ffd98a' },
  novaFrost: { grow: 1.4, base: 80, time: 0.34, k: 0.6, color: '#7dd3fc' },
  novaBlood: { grow: 1.3, base: 70, time: 0.36, k: 0.5, color: '#e0567a' },
  // Aiuti: luce lunga e bassa, senza lampo
  novaHeal: { grow: 1.2, base: 70, time: 0.6, k: 0.5, color: '#9be8a8' },
  auraWar: { grow: 0.7, base: 80, time: 0.5, k: 0.45, color: '#ffc05c' },
  auraHoly: { grow: 0.5, base: 80, time: 0.6, k: 0.5, color: '#ffd98a' },
  auraIron: { grow: 0.7, base: 60, time: 0.4, k: 0.35, color: '#c3d0e0' },
  auraArcane: { grow: 0.8, base: 70, time: 0.5, k: 0.45, color: '#a78bfa' },
  auraHaste: { grow: 0.8, base: 60, time: 0.4, k: 0.35, color: '#6ee7a0' },
  auraFire: { grow: 1.3, base: 70, time: 0.5, k: 0.65, color: '#ffa04a' },
  novaShout: { grow: 1, base: 60, time: 0.34, k: 0.5, color: '#ffbe70' },
  brand: { grow: 1.3, base: 60, time: 0.45, k: 0.65, color: '#ff9a4a' },
  mine: { grow: 1.6, base: 90, time: 0.45, k: 0.95, color: '#ffa04a' },
  // Parate riuscite: un rintocco, nella tinta della guardia
  ...Object.fromEntries(Object.entries({
    riposte: '#ff9db0', steelguard: '#c3d0e0', tacticalparry: '#8fc0ff', crystalbarrier: '#7dd3fc',
    shadowstep: '#a78bfa', reactivedodge: '#6ee7a0', avengingshield: '#ffc05c', divineaegis: '#ffd98a',
  }).map(([id, color]) => [id, { grow: 1.6, base: 80, time: 0.24, k: 0.7, color }])),
};
// Saette (`game.lightnings`): un punto di luce su ogni bersaglio raggiunto
const ARC = { r: 125, time: 0.2, k: 0.6, color: '#a5b4fc' };
// Zone: `color` serve a chi non ne ha uno proprio, `tint` vince sempre. La Meteora nasce col rosso dei
// preavvisi nemici, e nessuna luce del giocatore può averlo
const FIELDS = {
  rainFire: { color: '#ff9a4a', k: 0.5 }, consecrate: { color: '#ffd98a', k: 0.6 }, sky: { tint: '#ff8a2e', k: 0.55 }, storm: { k: 0.6 },
  blizzard: { tint: '#7dd3fc', k: 0.42 }, rainMire: { tint: '#5eead4', k: 0.36 }, well: { tint: '#ffd98a', k: 0.55 }, ward: { tint: '#7dd3fc', k: 0.42 },
  banner: { tint: '#e8b45a', k: 0.45 }, mine: { tint: '#ff9a4a', k: 0.3 }, prayer: { tint: '#86d9a0', k: 0.4 },
};
export const LIGHT_CAP = { shots: 8, fields: 6, flashes: 6 };

const own = (table, key) => (Object.hasOwn(table, key) ? table[key] : null);
// Vale anche per i proiettili che scoppiano: l'impatto porta il loro tema, ma la luce la fa già lo scoppio
export const hasFlash = (vfx) => Boolean(own(FLASHES, vfx) || own(FLASHES, own(BURST_VFX, vfx)));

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
    // Senza una riga propria vale lo stile; `banner` senza nome è la cura della Preghiera
    const style = a.style !== 'banner' ? a.style : a.vfx ? null : 'prayer';
    const look = own(FIELDS, a.vfx) || own(FIELDS, style);
    return light(a, (a.radius || 60) * 1.35 + 30, look?.tint || a.color || look?.color, look?.k || 0.55);
  });
  const flashes = reduced ? [] : [...(game.slashes || []), ...(game.rings || [])].flatMap((o) => {
    const look = own(FLASHES, o.vfx);
    const age = o.maxLife - o.life;
    if (!look || age >= look.time) return [];
    return [light(o, o.radius * look.grow + look.base, look.color || o.color, look.k * (1 - age / look.time))];
  });
  for (const l of reduced ? [] : game.lightnings || []) {
    const age = l.maxLife - l.life;
    if (age < ARC.time) flashes.push(light({ ...l, x: l.x2, y: l.y2 }, ARC.r, ARC.color, ARC.k * (1 - age / ARC.time)));
  }
  return [...pick(shots, LIGHT_CAP.shots), ...pick(fields, LIGHT_CAP.fields), ...pick(flashes, LIGHT_CAP.flashes)];
}
