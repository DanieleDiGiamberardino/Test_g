// Chi fa luce in una spedizione al buio. Legge lo stato e basta; ogni voce è { x, y, r, color, k }
import { EXPEDITION_BY_ID } from '../../../data/config.js';
import { SHRINES } from '../../../data/dungeonInteractables.js';
import { isKnown, isPartSeen } from '../../ExploreSystem.js';
import { allyAlpha } from '../allyAlpha.js';
import { elementColor } from '../juice.js';
import { hasFlash, skillLights } from '../vfx/lights.js';
import { flicker } from './glow.js';
import { flameY, torchesFor } from './torches.js';

const FLASH = { time: 0.22, weight: 2, most: 6 };
const PRECIOUS = { rare: 0.45, epic: 0.55, legendary: 0.75 };

// Solo nelle sale già viste: una luce non deve tradire la nebbia
export const litTorches = (game) => torchesFor(game.dungeon.layout).filter((t) => isPartSeen(game, t.part));

const litShrine = (game) => {
  const { shrine } = game.dungeon;
  return shrine && !shrine.used && isKnown(game, shrine.x, shrine.y);
};
const accent = (d) => EXPEDITION_BY_ID[d.id].theme.accent;

// Colpi pesanti appena arrivati: un lampo nel colore dell'elemento
function flashes(game) {
  const out = [];
  for (const o of game.impacts || []) {
    const age = o.maxLife - o.life;
    // Chi illumina già dal proprio disegno non fa luce due volte
    if (o.weight < FLASH.weight || age >= FLASH.time || hasFlash(o.theme)) continue;
    const k = (1 - age / FLASH.time) * 0.8 * allyAlpha(o);
    out.push({ x: o.x, y: o.y, r: o.radius * 1.5 + 90, color: elementColor(o.theme) || '#fff4e0', k });
  }
  return out.sort((a, b) => b.k - a.k).slice(0, FLASH.most);
}

export function collectLights(game, dark, now, reduced, visible) {
  const { hero, dungeon: d } = game;
  const lights = [];
  const add = (x, y, r, color, k) => { if (k > 0 && visible({ x, y }, r)) lights.push({ x, y, r, color, k }); };
  const { torch } = dark;
  for (const t of litTorches(game)) add(t.x, flameY(t) + 10, torch.radius * (t.kind === 'torch' ? 0.9 : 1), torch.color, torch.power * flicker(t.x, t.y, now, reduced));

  add(hero.x, hero.y - 10, dark.hero.radius, dark.hero.color, dark.hero.power * (hero.dead ? 0.5 : 1));
  for (const a of game.allies?.values() || []) {
    if (a.connected === false || !(a.hero.x || a.hero.y)) continue;
    const k = a.down || a.hero.dead ? 0.6 : 1;
    add(a.hero.x, a.hero.y - 10, dark.ally.radius * k, dark.ally.color, dark.ally.power * k);
  }

  for (const c of d.chests || []) if (!c.open && isKnown(game, c.x, c.y)) add(c.x, c.y, 105, '#ffd166', c.locked ? 0.25 : 0.45);
  if (litShrine(game)) add(d.shrine.x, d.shrine.y - 16, 150, SHRINES[d.shrine.id].color, 0.5);
  for (const o of game.drops) add(o.x, o.y, o.item ? 90 : 55, o.color, (PRECIOUS[o.item?.rarity] || 0.25) + (o.item?.setId ? 0.2 : 0));
  if (!d.open) {
    for (const c of d.layout.corridors) if (c.barrier && isPartSeen(game, c)) add(c.shape.x + c.shape.w / 2, c.barrier - 10, 190, accent(d), 0.6);
  }

  for (const m of game.mobs) {
    if (m.dead) continue;
    if (m.cast) add(m.x, m.y, m.radius * 2 + 90, m.cast.color, 0.45);
    else if (m.telegraph) add(m.x, m.y, m.radius * 2 + 70, '#ff6b4a', 0.4);
    else if (m.def.isBoss || m.def.elite) add(m.x, m.y, m.radius * 2 + 80, m.def.elite ? '#facc15' : '#a78bfa', 0.3);
  }
  // Skill in volo, a terra e in pieno colpo: poche, le proprie per prime
  for (const l of skillLights(game, reduced)) add(l.x, l.y, l.r, l.color, l.k);
  if (!reduced) for (const f of flashes(game)) add(f.x, f.y, f.r, f.color, f.k);
  return lights;
}

// Aloni sommati dopo il buio: ciò che brucia o brilla davvero
export function emissiveGlows(game, now, reduced, visible, [near, wide] = ['#ff8a2a', '#ff7a1f']) {
  const { dungeon: d } = game;
  const out = [];
  const add = (x, y, r, color, a) => { if (visible({ x, y }, r)) out.push({ x, y, r, color, a }); };
  for (const t of litTorches(game)) {
    const a = flicker(t.x, t.y, now, reduced);
    add(t.x, flameY(t) - 6, 46, near, 0.42 * a);
    add(t.x, flameY(t) + 6, 170, wide, 0.24 * a);
  }
  if (litShrine(game)) add(d.shrine.x, d.shrine.y - 22, 62, SHRINES[d.shrine.id].color, 0.3);
  for (const c of d.chests || []) if (!c.open && !c.locked && isKnown(game, c.x, c.y)) add(c.x, c.y, 44, '#ffd166', 0.2);
  if (!d.open) {
    for (const c of d.layout.corridors) {
      if (!c.barrier || !isPartSeen(game, c)) continue;
      for (let i = 0; i < 4; i++) add(c.shape.x + 24 + i * ((c.shape.w - 48) / 3), c.barrier - 12, 46, accent(d), 0.34);
    }
  }
  return out;
}
