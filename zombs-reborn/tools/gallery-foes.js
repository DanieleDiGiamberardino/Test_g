// Fogli di nemici, Élite, Boss, NPC, strutture del campo e Destrieri (`?page=foes&sheet=…`), coi renderer veri. Il tempo
// scorre per 40 fotogrammi e poi si ferma: la memoria del disegno riconosce passo e lancio, lo scatto resta uguale.
// `&bg=neve|sabbia|prato|cripta` cambia il fondo, `&reduced=1` gli effetti ridotti
import { drawMob, drawEliteTag } from '../src/game/render/MobRenderer.js';
import { drawHero } from '../src/game/render/HeroRenderer.js';
import { drawNpcs } from '../src/game/render/VillageRenderer.js';
import { getRaster, rasterStats } from '../src/game/render/sprites/SpriteCache.js';
import { drawBossPreview } from '../src/ui/dungeon/DungeonDetail.js';
import { drawSprite } from '../src/game/render/sprites/drawSprite.js';
import { setSetting } from '../src/core/Settings.js';
import { CLASS_IDS, CLASSES, DUNGEON_BOSSES, ELITE, ELITE_AFFIXES, ENEMY_TYPES, EXPEDITION_BY_ID, HERO, MINION_ARCHETYPES, ZONES } from '../src/data/config.js';
import { VETERANS, TACTICAL, HUNTER, OBELISK } from '../src/data/variants.js';
import { MOUNTS } from '../src/data/mounts.js';
import { DUMMY } from '../src/data/dummy.js';
import { COMBOS, dress } from './hero-combos.js';

const params = new URLSearchParams(location.search);
const GROUND = { neve: '#dfe8f0', sabbia: '#d3ab72', prato: '#4d7a45', cripta: '#1a1824' }[params.get('bg')] || '#4b5a50';
const LIGHT_BG = ['neve', 'sabbia'].includes(params.get('bg'));
const reduced = params.has('reduced');
const SETTLED = 40;

const BASE = Object.values(ENEMY_TYPES).filter((d) => !d.isBoss);
const ARCHE = Object.entries(MINION_ARCHETYPES).map(([id, a]) => ({ ...ENEMY_TYPES[a.base], archetype: id, name: a.name, color: a.color, accent: a.accent, radius: a.radius }));
const veteran = (d, isVoid) => ({ ...d, sprite: `${isVoid ? 'void_' : ''}${VETERANS[d.id].key}`, variant: VETERANS[d.id].key, void: isVoid, name: VETERANS[d.id].name });
const field = (t, isVoid) => {
  const a = MINION_ARCHETYPES[t.archetype];
  return { ...ENEMY_TYPES[a.base], sprite: `${isVoid ? 'void_' : ''}${t.key}`, variant: t.key, void: isVoid, name: t.name, radius: a.radius, accent: a.accent };
};
const elite = (d, affixes) => ({ ...d, elite: affixes, radius: Math.round(d.radius * ELITE.radiusMult) });

const cast = { telegraph: { shape: 'circle', x: 0, y: 0, radius: 10, time: 0.25, windup: 1 } };
const POSES = [
  ['Riposo', {}], ['Passo 1', { run: 21 }], ['Passo 2', { run: 34 }], ['Sinistra', { angle: Math.PI - 0.2 }], ['Annuncio', cast],
  ['Colpo', { attackAnim: 0.55 }], ['Colpito', { hitFlash: 0.45 }], ['Stordito', { stun: 1 }],
];
const STATES = [
  ['Riposo', {}], ['Lancio', { cast: { interruptible: true, time: 0.25, windup: 1 } }], ['Stagger', { broken: 3, stun: 3, stagger: { value: 0, breaks: 1 } }],
  ['Sotto il 50%', { hp: 0.45 }], ['Sotto il 30%', { hp: 0.2 }],
];
const mob = (label, def, state = {}, scene = {}) => ({ label, def: { level: 10, ...def }, state, scene });
const dummy = (boss) => ({ id: 'training_dummy', dummy: true, isBoss: boss, name: boss ? 'Manichino Boss' : 'Manichino', radius: DUMMY.modes[boss ? 'boss' : 'normal'].radius });
const boss = (id, state, label) => mob(label || DUNGEON_BOSSES[id].name, { ...DUNGEON_BOSSES[id], level: EXPEDITION_BY_ID[id].level }, state, { dungeonId: id });
const DUNGEON_IDS = Object.keys(DUNGEON_BOSSES);
const WORLD = Object.values(ENEMY_TYPES).filter((d) => d.isBoss);

const poses = (list) => list.flatMap((d) => POSES.map(([name, state]) => mob(`${d.name} — ${name}`, d, state)));
const rider = (mount, classId, run) => ({ label: `${CLASSES[classId].name} — ${run ? 'galoppo' : 'fermo'}`, mount, classId, run });
const station = (id, lv, extra) => ({ label: `${id} ${lv || ''}`, station: id, lv, ...extra });

// cols, cella [larghezza, altezza], scala, celle
const SHEETS = {
  comuni: () => [5, [250, 230], 2.0, [...BASE, ...ARCHE].map((d) => mob(d.name, d))],
  veterani: () => [11, [190, 225], 1.6, ['heroic', 'nightmare', 'torment'].flatMap((difficulty) => BASE.map((d) => mob(`${VETERANS[d.id].name}`, veteran(d, difficulty === 'torment'), {}, { difficulty })))],
  campo: () => [5, [250, 230], 2.0, [...ARCHE.map((d) => mob(d.name, d)), ...[false, true].flatMap((v) => Object.values(TACTICAL).map((t) => mob(`${t.name}${v ? ' del Vuoto' : ''}`, field(t, v), {}, { difficulty: v ? 'torment' : 'nightmare' })))]],
  affissi: () => [8, [215, 325], 1.9, [BASE.find((d) => d.id === 'ruin_raider'), BASE.find((d) => d.id === 'frost_brute'), BASE.find((d) => d.id === 'sun_priest'), BASE.find((d) => d.id === 'wolf')]
    .flatMap((d) => [mob(`${d.name} comune`, d), ...Object.keys(ELITE_AFFIXES).map((id) => mob('', elite(d, [id])))])],
  elite: () => [8, [240, 380], 1.7, BASE.flatMap((d, i) => [mob(d.name, d), mob('', elite(d, [Object.keys(ELITE_AFFIXES)[i % 7], Object.keys(ELITE_AFFIXES)[(i + 3) % 7]]))])
    .concat(mob('', { ...elite(ENEMY_TYPES.wolf, ['armored', 'frenzied']), guardian: true }))],
  'pose-a': () => [8, [190, 172], 1.7, poses(BASE.slice(0, 6))],
  'pose-b': () => [8, [190, 172], 1.7, poses(BASE.slice(6))],
  'pose-c': () => [8, [190, 172], 1.7, poses(ARCHE)],
  'boss-mondo': () => [6, [310, 330], 1.6, [...WORLD, HUNTER, ...WORLD.map((d) => ({ ...d, sprite: `void_${d.id}`, void: true })), OBELISK.def].map((d) => mob(d.name + (d.void ? ' del Vuoto' : ''), d))],
  'boss-spedizioni': () => [5, [340, 360], 1.7, DUNGEON_IDS.map((id) => boss(id))],
  'boss-stati-a': () => [5, [290, 270], 1.3, DUNGEON_IDS.slice(0, 5).flatMap((id) => STATES.map(([name, s]) => boss(id, s, name)))],
  'boss-stati-b': () => [5, [290, 270], 1.3, DUNGEON_IDS.slice(5).flatMap((id) => STATES.map(([name, s]) => boss(id, s, name)))],
  // L'anteprima vera del pannello Spedizioni, nel suo canvas 120×110
  'boss-anteprime': () => [5, [260, 250], 1, DUNGEON_IDS.map((id) => ({ label: DUNGEON_BOSSES[id].name, preview: id }))],
  npc: () => [5, [250, 250], 2.2, [...Object.values(ZONES).flatMap((z) => z.npcs.map((n) => ({ label: '', npc: n, zone: z.id }))), mob('Manichino', dummy(false)), mob('Manichino Boss', dummy(true)),
    mob('Manichino colpito', dummy(false), { hitFlash: 0.45 }), { label: 'Guerriero (riferimento)', classId: 'warrior' }]],
  strutture: () => [7, [210, 200], 1.6, [1, 2, 3, 4, 5].flatMap((lv) => ['fire', 'forge', 'board', 'altar', 'stash', 'portal'].map((id) => station(id, lv)).concat(lv === 1 ? station('stable', 0) : station('portal', lv, { warm: true, label: `varco ${lv}` })))],
  'destrieri-fermi': () => [4, [270, 245], 1.8, MOUNTS.flatMap((m) => CLASS_IDS.map((id) => rider(m.id, id, 0)))],
  'destrieri-galoppo': () => [4, [270, 245], 1.8, MOUNTS.flatMap((m, i) => CLASS_IDS.map((id, j) => rider(m.id, id, 1 + ((i + j) % 4) * 0.9)))],
};

const makeMob = ({ def, state }) => {
  const m = { def, radius: def.radius, x: 0, y: 0, angle: 0.2, state: 'idle', homeX: 0, attackAnim: 0, hitFlash: 0, maxHp: 1, hp: 1, states: {}, ...state };
  if (state.run) m.state = 'chase';
  return m;
};
const makeRider = ({ classId, mount = null }, i) => ({
  ...dress(COMBOS[[4, 3, 2, 1][CLASS_IDS.indexOf(classId)]], i), skillCd: {},
  hero: { classId, x: 0, y: 0, radius: HERO.radius, angle: 0.15, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, hp: 100, mana: 100, stats: { maxHp: 100, maxMana: 100 }, mount },
});

function drawCell(ctx, c, frame, now) {
  const at = Math.min(frame, SETTLED);
  if (c.preview) {
    if (!c.canvas) { c.canvas = Object.assign(document.createElement('canvas'), { width: 120, height: 110 }); drawBossPreview(c.canvas, c.preview); }
    ctx.fillStyle = '#1b1f2a';
    ctx.fillRect(-120, -165, 240, 220);
    ctx.drawImage(c.canvas, -120, -165, 240, 220);
  } else if (c.def) {
    // Passo: il nemico avanza davvero e si ferma sul fotogramma voluto
    const m = (c.mob ||= makeMob(c));
    const t = c.state.run ? 1.2 + Math.min(at, c.state.run) / 60 : now;
    if (c.state.run) { m.x = Math.min(at, c.state.run) * 2.4; ctx.translate(-m.x, 0); }
    drawMob(ctx, m, t, null, { ...c.scene, reduced });
    if (m.def.elite) drawEliteTag(ctx, m, t, reduced);
  } else if (c.npc) {
    ctx.translate(-c.npc.x, -c.npc.y);
    drawNpcs(ctx, { currentZone: c.zone, camp: null, hero: { level: 1 } }, now);
  } else if (c.station) {
    const sprite = getRaster(`camp/${c.station}`, { ...(c.lv ? { lv: c.lv } : {}), ...(c.station === 'portal' ? { glow: c.warm ? '#fcd34d' : '#f0abfc', warm: c.warm || false } : {}) });
    if (sprite) drawSprite(ctx, sprite, 0, 14);
    const gem = c.station === 'altar' && getRaster('camp/crystal', { lv: c.lv });
    if (gem) drawSprite(ctx, gem, 0, -34);
  } else {
    const g = (c.game ||= makeRider(c, 0));
    if (c.run) { g.hero.x = at * 3; g.hero.walkPhase = c.run + (at - SETTLED) * 0.1; ctx.translate(-g.hero.x, 0); }
    drawHero(ctx, g, now);
  }
}

export function showFoes(ctx) {
  setSetting('reducedFx', reduced);
  const [cols, [w, h], scale, cells] = (SHEETS[params.get('sheet')] || SHEETS.comuni)();
  const { canvas } = ctx;
  canvas.width = cols * w;
  canvas.height = Math.ceil(cells.length / cols) * h;
  let frame = 0;
  // Finché i raster arrivano il tempo resta all'inizio
  const ready = () => { const s = rasterStats(); return s.keys.length > 0 && s.ready + s.failed.length === s.keys.length; };
  return () => {
    if (ready()) frame += 1; else frame = Math.min(frame, 1);
    const now = 1.2 + Math.min(frame, SETTLED) / 60;
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    cells.forEach((c, i) => {
      ctx.save();
      ctx.translate((i % cols) * w, Math.floor(i / cols) * h);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = LIGHT_BG ? '#222' : '#fff';
      ctx.fillText(c.label, w / 2, h - 6);
      ctx.translate(w / 2, h * (c.station || c.classId ? 0.72 : 0.7));
      ctx.scale(scale, scale);
      drawCell(ctx, c, frame, now);
      ctx.restore();
    });
    window.galleryDone = frame > SETTLED + 5;
  };
}
export const FOE_SHEETS = Object.keys(SHEETS);
