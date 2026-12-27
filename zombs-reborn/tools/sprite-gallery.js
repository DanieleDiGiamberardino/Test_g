// Foglio di controllo degli sprite: usa il renderer vero con un gioco finto. Solo sviluppo
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { drawDodgeFx } from '../src/game/render/DodgeFxRenderer.js';
import { drawParry } from '../src/game/render/ParryRenderer.js';
import { rasterStats } from '../src/game/render/sprites/SpriteCache.js';
import { CLASS_IDS, CLASSES, HERO } from '../src/data/config.js';
import { itemIcon } from '../src/ui/icons/itemIcon.js';
import { ICON_DEFS } from '../src/ui/icons/defs.js';

document.body.insertAdjacentHTML('afterbegin', ICON_DEFS);
const canvas = document.getElementById('sheet');
const ctx = canvas.getContext('2d');
const NOW = 1.2;

const gear = (rarity) => Object.fromEntries(['weapon', 'armor', 'helm'].map((slot) => [slot, { slot, rarity, level: 30 }]));
const POSES = [
  { name: 'Riposo', hero: {} },
  { name: 'Verso sinistra', hero: { angle: Math.PI - 0.2 } },
  { name: 'Carica', hero: { swingTimer: 0.165 } },
  { name: 'Colpo', hero: { swingTimer: 0.095 } },
  { name: 'Mira in alto', hero: { angle: -1.3 } },
  { name: 'Parata', hero: { parry: { time: 0.3, window: 0.3 } } },
  { name: 'Schivata', hero: {}, dodge: true },
  { name: 'Colpito', hero: { hitFlash: 1 } },
  { name: 'Raro', hero: {}, rarity: 'rare' },
  { name: 'Leggendario', hero: {}, rarity: 'legendary' },
];

// Un eroe per cella: l'oggetto resta lo stesso, così la memoria del disegno è stabile
const cells = CLASS_IDS.flatMap((classId, row) => POSES.map((pose, col) => {
  const x = 150 + col * 116;
  const y = 92 + row * 112;
  const hero = { classId, x, y, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, ...pose.hero };
  if (pose.dodge) {
    hero.dodge = { ux: 1, uy: 0, f: 99, startup: 0, iframes: 0, trail: [0, 1, 2, 3].map((i) => ({ x: x - 44 + i * 11, y })) };
  }
  return { game: { hero, equipped: pose.rarity ? gear(pose.rarity) : {} } };
}));

function icons() {
  const holder = document.createElement('div');
  holder.style.cssText = 'position:absolute;left:20px;top:560px;width:380px;flex-wrap:wrap;display:flex;gap:10px;align-items:center';
  holder.innerHTML = `<b style="width:100%">Icone equip (riferimento)</b>${CLASS_IDS.map((c) => `<div style="width:64px;height:64px">${itemIcon({ slot: 'weapon', rarity: 'epic', originClass: c }, c)}</div>`).join('')}${['helm', 'armor', 'boots'].map((slot) => `<div style="width:64px;height:64px">${itemIcon({ slot, rarity: 'rare' }, 'warrior')}</div>`).join('')}`;
  document.body.append(holder);
}

function frame() {
  ctx.fillStyle = '#4e8a4c';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#1b1a22';
  ctx.fillRect(0, 548, 1280, 172);
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  POSES.forEach((pose, col) => ctx.fillText(pose.name, 150 + col * 116, 22));
  CLASS_IDS.forEach((id, row) => ctx.fillText(CLASSES[id].name, 48, 96 + row * 112));
  for (const { game } of cells) {
    drawDodgeFx(ctx, game, NOW);
    drawHero(ctx, game, NOW);
    drawParry(ctx, game.hero);
  }
  // Ingrandimento 3× per controllare contorni e ombre
  ctx.fillStyle = '#4e8a4c';
  ctx.fillRect(640, 560, 620, 156);
  CLASS_IDS.forEach((classId, i) => {
    ctx.save();
    ctx.translate(715 + i * 150, 668);
    ctx.scale(2.5, 2.5);
    drawHero(ctx, { hero: { classId, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hd: true }, equipped: {} }, NOW);
    ctx.restore();
  });
  const stats = rasterStats();
  window.galleryStats = stats;
  requestAnimationFrame(frame);
}

// `?page=mobs`, `?page=world` e `?page=gear` mostrano gli altri fogli
const page = new URLSearchParams(location.search).get('page');
if (page) import('./gallery-pages.js').then((m) => m.showPage(page, ctx));
else {
  icons();
  requestAnimationFrame(frame);
}
