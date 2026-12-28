// Una spedizione al buio, dal pavimento ai bordi dei pericoli. L'ordine è il punto: ciò che sta nella scena
// passa sotto la lightmap, ciò che serve a leggere il combattimento (bordi, barre, nomi, targhette) sopra
import { EXPEDITION_BY_ID } from '../../../data/config.js';
import { drawDecals } from '../TerrainRenderer.js';
import { drawBarrier, drawHazards, drawPillar, withDungeonClip } from '../DungeonRenderer.js';
import { drawInteractables, drawInteractableLabels } from '../DungeonProps.js';
import { drawDodgeFx } from '../DodgeFxRenderer.js';
import { drawParry } from '../ParryRenderer.js';
import { drawCharge } from '../vfx/windup.js';
import { drawDashTrails } from '../vfx/dash.js';
import { drawGroundVfx, drawAirVfx } from '../SkillVfxRenderer.js';
import { drawDungeonMarks, drawDungeonTelegraphs, drawHostileShots, drawPools } from '../TelegraphRenderer.js';
import { drawMob, drawEliteTag } from '../MobRenderer.js';
import { drawMobStatus } from '../MobStatus.js';
import { drawHero } from '../HeroRenderer.js';
import { drawAreas, drawProjectiles } from '../ProjectileRenderer.js';
import { drawCombatEffects, drawDrops, drawTelegraphs } from '../EffectsRenderer.js';
import { drawMoveMarker } from '../VillageRenderer.js';
import { drawAllies } from '../coop/AllyRenderer.js';
import { drawDungeonVeil } from '../FogRenderer.js';
import { flame } from '../CampRenderer.js';
import { getRaster } from '../sprites/SpriteCache.js';
import { drawSprite } from '../sprites/drawSprite.js';
import { darkFloor } from './dungeonFloor.js';
import { collectLights, emissiveGlows, litTorches } from './dungeonLights.js';
import { drawGlows } from './glow.js';
import { drawHazardOutlines, hazardList, paintHoles } from './hazards.js';
import { drawDarkness } from './lightmap.js';
import { groundShadow } from './shadows.js';
import { flameY } from './torches.js';

const FLAME = ['#ea580c', '#fde047'];

function drawTorches(ctx, game, [outer, inner] = FLAME, now, reduced, visible) {
  // Richiesti subito tutti e due: pronti prima della sala che li usa
  const art = { torch: getRaster('dprop/torch'), brazier: getRaster('dprop/brazier') };
  for (const t of litTorches(game)) {
    if (!visible(t, 60)) continue;
    if (t.kind === 'brazier') groundShadow(ctx, t.x + 2, t.y + 2, 20, 8);
    if (art[t.kind]) drawSprite(ctx, art[t.kind], t.x, t.y);
    const at = reduced ? 0 : now;
    const [y, size] = [flameY(t), t.kind === 'torch' ? 13 : 18];
    flame(ctx, t.x, y + 4, size, at, t.x, outer);
    flame(ctx, t.x, y + 4, size * 0.62, at, t.x + 1, inner);
  }
}

// `env`: { now, reduced, visible, scene, camX, camY, w, h }. `ctx` è nelle coordinate del mondo
export function drawDarkDungeon(ctx, game, look, env) {
  const { now, reduced, visible } = env;
  const { dungeon: d } = game;
  const theme = { ...EXPEDITION_BY_ID[d.id].theme, ...look.floor };
  const { canvas, box } = darkFloor(d.layout, theme, look);
  ctx.drawImage(canvas, box.x, box.y);
  if (!d.open) drawBarrier(ctx, d.layout, theme, now);
  drawDungeonVeil(ctx, game);

  drawDecals(ctx, game.decals.filter((o) => visible(o, o.radius + 8)));
  drawAreas(ctx, game, now);
  drawGroundVfx(ctx, game, now, reduced);
  withDungeonClip(ctx, d, () => {
    drawTelegraphs(ctx, game.mobs, game.blasts);
    drawPools(ctx, game.pools);
    drawHazards(ctx, d.hazards);
    drawDungeonTelegraphs(ctx, game);
  });

  drawTorches(ctx, game, look.dark.torch.flame, now, reduced, visible);
  drawInteractables(ctx, d, now);
  drawMoveMarker(ctx, game.hero, now);
  drawDrops(ctx, game.drops, now);
  const mobs = game.mobs.filter((m) => !m.dead && visible(m, m.radius + 110)).sort((a, b) => a.y - b.y);
  for (const m of mobs) drawMob(ctx, m, now, game.hero, { ...env.scene, deferStatus: true });
  drawDashTrails(ctx, game, now, reduced);
  if (!game.hero.dead) {
    drawDodgeFx(ctx, game, now);
    drawHero(ctx, game, now);
    drawParry(ctx, game.hero);
    drawCharge(ctx, game.hero);
  }
  if (game.allies) drawAllies(ctx, game, now, 'bodies');
  for (const n of game.nodes) if (n.type === 'dpillar' && visible(n, n.radius + 90)) drawPillar(ctx, n, theme);

  // Buio, con i fori sui pericoli ritagliati come i loro riempimenti
  const hazards = hazardList(game);
  const holes = (m) => withDungeonClip(m, d, () => paintHoles(m, hazards));
  drawDarkness(ctx, look.dark, collectLights(game, look.dark, now, reduced, visible), holes, env);
  drawGlows(ctx, emissiveGlows(game, now, reduced, visible, look.dark.torch.halo));

  drawProjectiles(ctx, game, now);
  drawHostileShots(ctx, d.shots || game.shots);
  drawCombatEffects(ctx, game);
  drawAirVfx(ctx, game, now, reduced);

  // Fascia di leggibilità: nessuna luce e nessun effetto passa più qui sopra
  withDungeonClip(ctx, d, () => drawHazardOutlines(ctx, hazards, look.outline));
  for (const m of mobs) drawMobStatus(ctx, m, now);
  for (const m of mobs) if (m.def.elite) drawEliteTag(ctx, m);
  if (game.allies) drawAllies(ctx, game, now, 'signs');
  drawDungeonMarks(ctx, game, now);
  drawInteractableLabels(ctx, d);
}
