// Foglio `?page=gear`: fasce, Set, aure, lati, sella e schivata col renderer vero. `&reduced=1` = effetti ridotti
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { setSetting } from '../src/core/Settings.js';
import { SET_LOOKS } from '../src/data/gearLooks.js';
import { CLASS_IDS, CLASSES, HERO, ITEM_SETS } from '../src/data/config.js';
import { MOUNTS } from '../src/data/mounts.js';

const NOW = 1.2;
const SLOTS = ['weapon', 'helm', 'armor'];
const gear = (rarity, level, setId) => Object.fromEntries(SLOTS.map((slot) => [slot,
  { slot, rarity, level, ...(setId && slot !== 'weapon' ? { setId } : {}) }]));
const plus = (n) => ({ weapon: n, armor: n });

function cell(classId, x, y, extra = {}, heroExtra = {}, scale = 1.5) {
  const hero = { classId, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hd: true, ...heroExtra };
  return { x, y, scale, game: { hero, equipped: {}, ...extra } };
}

const rows = CLASS_IDS.flatMap((classId, row) => {
  const y = 98 + row * 92;
  const top = gear('legendary', 70, SET_LOOKS[(row + 4) % SET_LOOKS.length]);
  return [
    cell(classId, 130, y),
    cell(classId, 220, y, { equipped: gear('rare', 30) }),
    cell(classId, 310, y, { equipped: top, enhance: plus(10) }),
    cell(classId, 400, y, { equipped: top, enhance: plus(10) }, { angle: Math.PI - 0.15 }),
    cell(classId, 490, y, { equipped: top, transmog: { hideHelm: true } }),
    ...[0, 5, 8, 10].map((n, i) => cell(classId, 640 + i * 95, y, { equipped: gear('epic', 45), enhance: plus(n) })),
    cell(classId, 1050, y, { equipped: top, enhance: plus(10) }, { mount: MOUNTS[row % MOUNTS.length].id }, 0.85),
    cell(classId, 1150, y, { equipped: top, enhance: plus(10) }, { parry: { time: 0.3, window: 0.3 } }),
    cell(classId, 1230, y, { equipped: top, enhance: plus(10) }, { swingTimer: 0.095 }),
  ];
});

const sets = SET_LOOKS.flatMap((setId, i) => CLASS_IDS.map((classId, row) =>
  cell(classId, 110 + i * 178 + (row % 2) * 70, 515 + Math.floor(row / 2) * 90, { equipped: gear('legendary', 60, setId) }, {}, 1.3)));

export function showGear(ctx) {
  setSetting('reducedFx', new URLSearchParams(location.search).has('reduced'));
  const label = (text, x, y) => ctx.fillText(text, x, y);
  return () => {
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ['Lv.1', 'Raro Lv.30', 'Set +10', 'Sinistra', 'Senza elmo'].forEach((t, i) => label(t, 130 + i * 90, 20));
    ['+0', '+5', '+8', '+10'].forEach((t, i) => label(t, 640 + i * 95, 20));
    ['In sella', 'Parata', 'Colpo'].forEach((t, i) => label(t, [1050, 1150, 1230][i], 20));
    CLASS_IDS.forEach((id, row) => label(CLASSES[id].name, 45, 102 + row * 92));
    SET_LOOKS.forEach((id, i) => label(ITEM_SETS[id].name, 145 + i * 178, 448));
    for (const { x, y, scale, game } of [...rows, ...sets]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      drawHero(ctx, game, NOW);
      ctx.restore();
    }
  };
}

