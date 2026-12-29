// Fogli degli eroi (`?page=heroes`): 4 classi per combinazione di gear, `&sheet=pose` per le pose. Renderer vero, tempo fermo.
// `&bg=neve|sabbia|prato|cripta` cambia il fondo, `&reduced=1` gli effetti ridotti
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { drawParry } from '../src/game/render/ParryRenderer.js';
import { rasterStats } from '../src/game/render/sprites/SpriteCache.js';
import { setSetting } from '../src/core/Settings.js';
import { CLASS_IDS, CLASSES, HERO } from '../src/data/config.js';
import { COMBOS, dress } from './hero-combos.js';

const params = new URLSearchParams(location.search);
const GROUND = { neve: '#dfe8f0', sabbia: '#d3ab72', prato: '#4d7a45', cripta: '#1a1824' }[params.get('bg')] || '#4b5a50';

const POSES = [
  ['Riposo', {}],
  ['Corsa 1', { walkPhase: 0.4, run: true }],
  ['Corsa 2', { walkPhase: 1.9, run: true }],
  ['Carica', { swingTimer: 0.165 }],
  ['Colpo', { swingTimer: 0.095 }],
  ['Cast', { cast: true }],
  ['Parata', { parry: { id: 'steelguard', time: 0.3, window: 0.3 } }],
  ['Ferito', { hp: 12 }],
  ['Mira in alto', { angle: -1.2, swingTimer: 0.1 }],
  ['Sinistra', { angle: Math.PI - 0.15 }],
  ['In sella', { mount: 'lightshire' }],
];

function heroOf(classId, extra = {}) {
  const { run, cast, ...rest } = extra;
  return { run, cast, hero: { classId, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hp: 100, mana: 100, stats: { maxHp: 100, maxMana: 100 }, hd: true, ...rest } };
}

const pose = params.get('sheet') === 'pose';
const cols = pose ? POSES : COMBOS.map((c) => [c.name, {}]);
const cells = CLASS_IDS.flatMap((classId, row) => cols.map(([, extra], col) => {
  const combo = pose ? COMBOS[[1, 2, 3, 4][row]] : COMBOS[col];
  return { ...heroOf(classId, extra), ...dress(combo, row), skillCd: {}, equippedSkills: ['s'], row, col };
}));

export function showHeroes(ctx) {
  setSetting('reducedFx', params.has('reduced'));
  let frame = 0;
  const [w, h] = [1160 / cols.length, 168];
  const scale = pose ? 1.55 : 2.1;
  return () => {
    frame += 1;
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = params.get('bg') === 'neve' || params.get('bg') === 'sabbia' ? '#222' : '#fff';
    cols.forEach(([name], i) => ctx.fillText(name, 105 + w * (i + 0.5), 16));
    CLASS_IDS.forEach((id, row) => ctx.fillText(CLASSES[id].name, 48, 128 + row * h));
    for (const c of cells) {
      ctx.save();
      ctx.translate(105 + w * (c.col + 0.5), 130 + c.row * h);
      ctx.scale(scale, scale);
      // La memoria del disegno riconosce corsa e lancio da ciò che cambia tra due fotogrammi
      if (c.run) { c.hero.x = frame; ctx.translate(-frame, 0); }
      if (c.cast) c.skillCd = { s: frame > 1 ? 9 : 0 };
      drawHero(ctx, c, c.cast && frame > 2 ? 1.36 : 1.2);
      drawParry(ctx, c.hero);
      ctx.restore();
      if (!pose) {
        // Grandezza vera del gioco, accanto
        ctx.save();
        ctx.translate(105 + w * (c.col + 0.5) + 62, 150 + c.row * h);
        drawHero(ctx, { ...c, hero: Object.assign(c.small ||= {}, c.hero, { hd: false }) }, 1.2);
        ctx.restore();
      }
    }
    window.galleryStats = rasterStats();
  };
}
