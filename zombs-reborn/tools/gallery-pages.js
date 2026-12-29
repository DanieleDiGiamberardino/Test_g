// Fogli di controllo di nemici, Boss e mondo, coi renderer veri. Solo sviluppo
import { showGear } from './gallery-gear.js';
import { showCatalog, showClasses, showIcons } from './gallery-catalog.js';
import { showHeroes } from './gallery-heroes.js';
import { showFoes } from './gallery-foes.js';
import { drawMob } from '../src/game/render/MobRenderer.js';
import { drawEliteTag } from '../src/game/render/EliteSigns.js';
import { drawNode } from '../src/game/render/TerrainRenderer.js';
import { getRaster, rasterStats } from '../src/game/render/sprites/SpriteCache.js';
import { drawSprite } from '../src/game/render/sprites/drawSprite.js';
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { ENEMY_TYPES, MINION_ARCHETYPES, EXPEDITIONS, DUNGEON_BOSSES, HERO } from '../src/data/config.js';
import { VETERANS, TACTICAL, VOID, HUNTER, OBELISK } from '../src/data/variants.js';
import { DUMMY } from '../src/data/dummy.js';
import { getChapter } from '../src/data/chapters.js';
import { LANDSCAPES } from '../src/data/landscape.js';

const NOW = 1.2;

const mob = (def, x, y, radius = def.radius) => ({
  def: { level: 10, ...def }, radius, x, y, angle: 0.2, state: 'idle', homeX: 0, attackAnim: 0, hitFlash: 0, hp: 1, maxHp: 1,
});

function caption(ctx, text, x, y) {
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, x, y);
}

function row(ctx, list, y, step, scene, x0 = 80) {
  list.forEach(([name, m], i) => {
    m.x = x0 + i * step;
    m.y = y;
    drawMob(ctx, m, NOW, null, scene);
    if (m.def.elite) drawEliteTag(ctx, m);
    caption(ctx, name, m.x, y + m.radius + 26);
  });
}

function mobsPage(ctx) {
  const base = Object.values(ENEMY_TYPES).map((d) => [d.name, mob(d, 0, 0)]);
  const arche = Object.entries(MINION_ARCHETYPES).map(([id, a]) => [a.name, mob({ ...ENEMY_TYPES[a.base], archetype: id, name: a.name, accent: a.accent }, 0, 0, a.radius)]);
  const vets = Object.entries(VETERANS).map(([id, v]) => ({ ...ENEMY_TYPES[id], sprite: v.key, variant: v.key, name: v.name }));
  const voids = [...Object.values(VETERANS).map((v) => v.key), ...Object.values(TACTICAL).map((t) => t.key)];
  const bosses = [
    ['Re del Vuoto', mob({ ...ENEMY_TYPES.ratkin_king, sprite: 'void_ratkin_king', void: true }, 0, 0)],
    ['Cacciatore', mob(HUNTER, 0, 0)],
    ['Obelisco', mob(OBELISK.def, 0, 0)],
    ['Élite', mob({ ...ENEMY_TYPES.wolf, elite: ['swift'] }, 0, 0, 22)],
    ['Manichino', mob({ id: 'training_dummy', dummy: true, name: 'Manichino', color: '#c', accent: '#c' }, 0, 0, DUMMY.modes.normal.radius)],
    ['Manichino Boss', mob({ id: 'training_dummy', dummy: true, isBoss: true, name: 'Manichino Boss' }, 0, 0, DUMMY.modes.boss.radius)],
  ];
  return () => {
    row(ctx, base.slice(0, 2).concat(base.slice(3, 6)), 90, 90, {});
    row(ctx, arche, 90, 100, {}, 600);
    ['heroic', 'nightmare', 'torment'].forEach((difficulty, i) => {
      const list = vets.map((d) => [difficulty, mob(difficulty === 'torment' ? { ...d, sprite: `void_${d.sprite}`, void: true, color: VOID.color } : d, 0, 0)]);
      row(ctx, list, 205 + i * 90, 78, { difficulty }, 60);
    });
    row(ctx, voids.slice(5).map((k) => ['Vuoto', mob({ ...ENEMY_TYPES.ratkin, sprite: `void_${k}`, void: true, radius: 20 }, 0, 0)]), 205, 100, {}, 520);
    row(ctx, bosses, 340, 105, {}, 480);
    row(ctx, [base[2], base[6]], 545, 140, {}, 1070);
    EXPEDITIONS.forEach((e, i) => {
      const b = DUNGEON_BOSSES[e.id];
      row(ctx, [[b.name, mob(b, 0, 0, 40)]], 545 + Math.floor(i / 6) * 135, 0, { dungeonId: e.id }, 90 + (i % 6) * 160);
    });
    drawHero(ctx, { hero: { classId: 'warrior', x: 1100, y: 675, radius: HERO.radius, angle: 3, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0 }, equipped: {} }, NOW);
  };
}

function place(ctx, key, opts, x, y, name) {
  const sprite = getRaster(key, opts);
  if (sprite) drawSprite(ctx, sprite, x, y);
  if (name) caption(ctx, name, x, y + 24);
}

function worldPage(ctx) {
  const themes = [getChapter(1).theme, getChapter(5).theme];
  return () => {
    ['fire', 'forge', 'board', 'altar', 'stash', 'portal'].forEach((id, col) => {
      [1, 3, 5].forEach((lv, r) => {
        const x = 90 + col * 130;
        const y = 100 + r * 120;
        place(ctx, `camp/${id}`, { lv, glow: '#f0abfc' }, x, y, `${id} ${lv}`);
        if (id === 'altar') place(ctx, 'camp/crystal', { lv }, x, y - 48);
      });
    });
    ['elder', 'guard', 'scout'].forEach((id, i) => place(ctx, `npc/${id}`, {}, 900 + i * 80, 100, id));
    place(ctx, 'world/house', { sw: 130, sh: 100, roof: '#b45309' }, 860, 160);
    place(ctx, 'world/house', { sw: 120, sh: 96, roof: '#1d4ed8' }, 1020, 160);
    place(ctx, 'world/tent', { sw: 100, sh: 80, roof: '#365314' }, 1160, 180);
    themes.forEach((theme, r) => ['tree', 'stone', 'column', 'rubble'].forEach((type, i) => drawNode(ctx, { type, x: 900 + i * 95, y: 340 + r * 100, radius: 34, seed: 1 }, theme)));
    ['banner', 'barricade', 'pillar'].forEach((id, i) => place(ctx, `prop/${id}`, {}, 900 + i * 110, 560, id));
  };
}

// Landmark di regione, sui colori di fondo del loro bioma
function landmarksPage(ctx) {
  const grounds = [1, 5, 2, 3, 4].map((id) => getChapter(id).theme.ground);
  return () => {
    Object.values(LANDSCAPES).forEach(({ landmarks }, row) => {
      ctx.fillStyle = grounds[row];
      ctx.fillRect(0, row * 144, 1280, 144);
      landmarks.forEach((m, col) => place(ctx, `landmark/${m.kind}`, {}, 170 + col * 300, 106 + row * 144, m.name));
    });
  };
}

export function showPage(page, ctx) {
  const draw = ({ world: worldPage, gear: showGear, heroes: showHeroes, foes: showFoes, catalog: showCatalog, classes: showClasses, icons: showIcons, landmarks: landmarksPage }[page] || mobsPage)(ctx);
  const frame = () => {
    ctx.fillStyle = page === 'world' ? '#4e8a4c' : '#46564a';
    ctx.fillRect(0, 0, 1280, 720);
    draw();
    if (page !== 'icons') window.galleryStats = rasterStats();
    requestAnimationFrame(frame);
  };
  frame();
}
