// Catalogo del gear. `?page=catalog&class=mage` = 5 rarità × 5 fasce e 7 Set indossati; `?page=icons&class=mage` = le stesse
// combinazioni come icone, più i Poteri. Renderer e icone veri, tempo fermo
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { rasterStats } from '../src/game/render/sprites/SpriteCache.js';
import * as icons from '../src/ui/icons.js';
import { BANDS, SET_LOOKS } from '../src/data/gearLooks.js';
import { CLASSES, HERO, ITEM_SETS, RARITIES } from '../src/data/config.js';
import { RARITY_ORDER } from '../src/data/items.js';
import { powersFor } from '../src/data/legendaryPowers.js';

const params = new URLSearchParams(location.search);
const classId = CLASSES[params.get('class')] ? params.get('class') : 'warrior';
const wear = (rarity, level, setId) => Object.fromEntries(['weapon', 'helm', 'armor'].map((slot) => [slot, { slot, rarity, level, ...(setId && slot !== 'weapon' ? { setId } : {}) }]));

const cells = [
  ...RARITY_ORDER.flatMap((rarity, row) => BANDS.map((b, col) => ({ row, col, equipped: wear(rarity, b.min) }))),
  ...SET_LOOKS.map((id, i) => ({ row: i % 4, col: 5.35 + Math.floor(i / 4), equipped: wear('legendary', 60, id), name: ITEM_SETS[id].name })),
  ...[5, 8, 10].map((n, i) => ({ row: 4, col: 5.1 + i * 0.95, equipped: wear('epic', 45), enhance: { weapon: n, armor: n }, name: `+${n}` })),
].map((c) => ({ ...c, hero: { classId, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hd: true } }));

export function showCatalog(ctx) {
  return () => {
    ctx.fillStyle = '#4b5a50';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(CLASSES[classId].name, 45, 14);
    BANDS.forEach((b, i) => ctx.fillText(b.name, 175 + i * 150, 14));
    RARITY_ORDER.forEach((r, i) => ctx.fillText(RARITIES[r].name, 45, 90 + i * 140));
    for (const c of cells) {
      ctx.save();
      ctx.translate(165 + c.col * 150, 112 + c.row * 140);
      if (c.name) ctx.fillText(c.name, 0, 44);
      ctx.scale(1.55, 1.55);
      drawHero(ctx, c, 1.2);
      ctx.restore();
    }
    window.galleryStats = rasterStats();
  };
}

const ALL = ['warrior', 'mage', 'archer', 'cleric'];
const actor = (id) => ({ classId: id, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hd: true });

// `?page=classes&rarity=epic,legendary` = le 4 classi fianco a fianco, una riga per fascia; `&rarity=set` = i 7 Set, una riga per classe
export function showClasses(ctx) {
  const kinds = (params.get('rarity') || 'epic,legendary').split(',');
  const sets = kinds[0] === 'set';
  const board = sets
    ? ALL.flatMap((id, row) => SET_LOOKS.map((set, col) => ({ hero: actor(id), equipped: wear('legendary', 60, set), x: 165 + col * 170, y: 136 + row * 174 })))
    : kinds.flatMap((rarity, g) => ALL.flatMap((id, i) => BANDS.map((b, row) => ({ hero: actor(id), equipped: wear(rarity, b.min), x: 118 + (g * 4 + i) * 150 + g * 10, y: 112 + row * 140 }))));
  // Più fitta delle altre: si guarda a 1920×1080
  Object.assign(ctx.canvas, { width: 1920, height: 1080 });
  ctx.scale(1.5, 1.5);
  const text = (label, x, y) => ctx.fillText(label, x, y);
  return () => {
    ctx.fillStyle = '#4b5a50';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    if (sets) {
      SET_LOOKS.forEach((id, i) => text(ITEM_SETS[id].name, 165 + i * 170, 12));
      ALL.forEach((id, i) => text(CLASSES[id].name, 38, 100 + i * 174));
    } else {
      kinds.forEach((r, g) => ALL.forEach((id, i) => text(`${CLASSES[id].name} · ${RARITIES[r].name}`, 118 + (g * 4 + i) * 150 + g * 10, 14)));
      BANDS.forEach((b, i) => text(b.name, 32, 80 + i * 140));
    }
    for (const c of board) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(sets ? 1.85 : 1.55, sets ? 1.85 : 1.55);
      drawHero(ctx, c, 1.2);
      ctx.restore();
    }
    window.galleryStats = rasterStats();
  };
}

export function showIcons() {
  const cell = (item, size = 50) => `<div style="width:${size}px;height:${size}px">${icons.itemIcon(item, classId)}</div>`;
  const row = (label, items) => `<div style="display:flex;gap:4px;align-items:center;margin-bottom:4px"><b style="width:84px;font:700 11px sans-serif">${label}</b>${items.join('')}</div>`;
  const slots = ['weapon', 'helm', 'armor', 'pants', 'boots', 'ring'];
  const table = (slot) => `<div style="margin:0 14px 8px 0">${RARITY_ORDER.map((rarity) => row(RARITIES[rarity].name, BANDS.map((b) => cell({ slot, rarity, level: b.min }, 46)))).join('')}</div>`;
  const holder = document.createElement('div');
  holder.style.cssText = 'position:absolute;inset:0;padding:10px;background:#15151d;color:#fff;display:flex;flex-wrap:wrap;align-content:flex-start;overflow:hidden';
  holder.innerHTML = `${slots.map(table).join('')}
    <div style="width:100%;display:flex;gap:26px">
      <div>${slots.map((slot) => row(slot, SET_LOOKS.map((setId) => cell({ slot, setId, rarity: 'legendary', level: 60 }, 28)))).join('')}</div>
      <div>${powersFor(classId).map((p) => row(p.name, [`<div style="width:42px;height:42px">${icons.powerIcon?.(p.id) || ''}</div>`, ...['weapon', 'ring'].map((slot) => cell({ slot, rarity: 'legendary', level: 60, power: p.id, classId }, 42))])).join('')}</div>
      <div>${[22, 36, 56].map((size) => row(`${size}px`, slots.map((slot) => cell({ slot, rarity: 'epic', level: 45 }, size)))).join('')}</div>
    </div>`;
  document.body.append(holder);
  return () => { window.galleryStats = { keys: Array(21), ready: 21, failed: [] }; };
}
