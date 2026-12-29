// Gli alleati sulla mappa: stesso disegno dell'eroe, nome, HP e stato di chi è a terra
import { drawHero } from '../HeroRenderer.js';
import { drawFallenHero } from '../HeroSprite.js';
import { groundShadow } from '../scene/shadows.js';
import { drawParry } from '../ParryRenderer.js';
import { drawCharge } from '../vfx/windup.js';
import { allyAlpha } from '../allyAlpha.js';
import { getClass } from '../../../data/config.js';
import { MOUNT } from '../../../data/mounts.js';

// Barra e nome sopra la testa, cimieri compresi
const LABEL = 69;

const proxies = new WeakMap();

// Il renderer dell'eroe legge `game.hero` ed equip: per un alleato si sostituiscono solo quelli
function sceneFor(game, ally) {
  let scene = proxies.get(ally);
  if (!scene || Object.getPrototypeOf(scene) !== game) {
    scene = Object.create(game);
    proxies.set(ally, scene);
  }
  // L'aspetto arriva già risolto dalla card di stanza; l'aura segue «Effetti Alleati»
  return Object.assign(scene, { hero: ally.hero, equipped: {}, buffs: {}, look: ally.look, auraAlpha: allyAlpha({ ally: true }) });
}

// Il corpo steso; finché gli sprite si caricano, un'ombra nel colore di classe
function drawFallen(ctx, scene, color, now) {
  const { hero } = scene;
  groundShadow(ctx, hero.x, hero.y + 12, 25, 7);
  if (drawFallenHero(ctx, scene, now)) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(hero.x, hero.y + 6, hero.radius, hero.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDownedSigns(ctx, hero, down, name, now) {
  ctx.save();
  ctx.translate(hero.x, hero.y);
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, hero.radius + 10 + Math.sin(now * 6) * 2, 0, Math.PI * 2);
  ctx.stroke();
  if (down.progress > 0) {
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, hero.radius + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * down.progress);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.font = '800 12px Rubik, sans-serif';
  ctx.fillStyle = '#fecaca';
  ctx.fillText(down.out ? `${name} • fuori combattimento` : `${name} • [E] rianima`, 0, -hero.radius - 20);
  ctx.restore();
}

function drawLabel(ctx, ally, color, outlined) {
  const { hero } = ally;
  const w = 46;
  const x = hero.x - w / 2;
  const y = hero.y - LABEL - (hero.mount ? MOUNT.ride : 0);
  ctx.textAlign = 'center';
  ctx.font = '700 11px Rubik, sans-serif';
  if (outlined) {
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#e8ecff';
    ctx.strokeText(ally.name, hero.x, y - 4);
  }
  ctx.fillStyle = color;
  ctx.fillText(ally.name, hero.x, y - 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, hero.hp / hero.stats.maxHp)), 5);
}

// `only`: 'bodies' o 'signs' per disegnare i corpi sotto il buio e nomi, barre e chi è a terra sopra
export function drawAllies(ctx, game, now, only = null) {
  for (const ally of game.allies.values()) {
    const { color } = getClass(ally.classId);
    if (ally.down) {
      if (only !== 'signs') drawFallen(ctx, sceneFor(game, ally), color, now);
      if (only !== 'bodies') drawDownedSigns(ctx, ally.hero, ally.down, ally.name, now);
      continue;
    }
    if (ally.hero.dead || !ally.hero.stats) continue;
    ctx.save();
    if (!ally.connected) ctx.globalAlpha = 0.4;
    if (only !== 'signs') {
      drawHero(ctx, sceneFor(game, ally), now);
      drawParry(ctx, ally.hero, allyAlpha({ ally: true }));
      drawCharge(ctx, ally.hero, allyAlpha({ ally: true }));
    }
    if (only !== 'bodies') drawLabel(ctx, ally, color, only === 'signs');
    ctx.restore();
  }
  if (!game.down) return;
  if (only !== 'signs') drawFallen(ctx, game, getClass(game.hero.classId).color, now);
  if (only !== 'bodies') drawDownedSigns(ctx, game.hero, game.down, game.heroName, now);
}
