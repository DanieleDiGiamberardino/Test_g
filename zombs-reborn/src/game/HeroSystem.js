import {
  BUILDINGS,
  SHOP_ITEMS,
  POTION_CONFIG,
  HERO_ABILITIES,
  getXpForLevel,
} from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { MetaSave } from '../core/Save.js';
import { MAX_ENTITY_PAD, swapPop } from './gameUtils.js';

export function getPlayerMaxHp(game) {
  const aLv = game.gear.armor;
  const armorHp = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].bonusHp : 0;
  const base = 65 + armorHp + ((game.heroLevel || 1) - 1) * 4 + game.prog.getBonusHp();
  return Math.max(20, Math.round(base * (game.prog.getMods().hpMult || 1)));
}

export function getPlayerDamageReduction(game) {
  const aLv = game.gear.armor;
  const armorDr = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].dmgReduce : 0;
  return Math.min(0.45, armorDr);
}

export function getHeroDamageMult(game) {
  return (1 + (game.heroLevel - 1) * 0.03) * game.prog.getHeroDmgMult();
}

export function refreshHeroStats(game) {
  const oldMax = game.player.maxHp;
  game.player.maxHp = getPlayerMaxHp(game);
  if (game.player.maxHp > oldMax) {
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + (game.player.maxHp - oldMax));
  } else if (game.player.hp > game.player.maxHp) {
    game.player.hp = game.player.maxHp;
  }
  game.player.speed = Math.round((235 + (game.heroLevel - 1) * 2) * game.prog.getMoveSpeedMult());
}

export function rollHeroDamage(game, baseDmg) {
  const dmg = Math.max(1, Math.round(baseDmg * getHeroDamageMult(game)));
  return { dmg, isCrit: false };
}

export function toggleShop(game, forceState = null) {
  if (game.gameOver || game.inMenu || game.paused || game.relicDraft) return;
  const opening = forceState !== null ? forceState : !game.shopOpen;
  if (opening && game.isNightLocked()) {
    game.addFloatingText(game.player.x, game.player.y - 34, 'Armeria aperta solo di giorno!', '#f87171');
    return;
  }
  game.shopOpen = opening;
  if (game.shopOpen) {
    game.mouse.down = false;
    game.selectedBuild = null;
  }
  game.emitHud();
}

export function openRelicDraft(game, pool = 'boss') {
  if (!game.relicRng) game.relicRng = new RNG(game.worldSeed).fork('relics');
  const choices = game.prog.rollRelicDraft(3, { rng: game.relicRng, pool });
  if (choices.length === 0) return;
  game.relicDraft = choices;
  game.relicDraftPool = pool;
  game.shopOpen = false;
  game.mouse.down = false;
  game.keys = {};
  game.emitHud();
}

export function rerollRelicDraft(game) {
  if (!game.relicDraft || !game.prog.consumeReroll()) return;
  if (!game.relicRng) game.relicRng = new RNG(game.worldSeed).fork('relics');
  const choices = game.prog.rollRelicDraft(3, { rng: game.relicRng, pool: game.relicDraftPool });
  if (choices.length > 0) game.relicDraft = choices;
  game.sound.playBuy();
  game.saveGame();
  game.emitHud();
}

export function pickRelic(game, relicId) {
  if (!game.relicDraft || !game.prog.addRelic(relicId)) return;
  game.relicDraft = null;
  game.relicDraftPool = null;
  MetaSave.discoverRelic(relicId);
  refreshHeroStats(game);
  game.sound.playLevelUp();
  game.spawnParticles(game.player.x, game.player.y, '#f59e0b', 22);

  if (game.prog.lastUnlockedTransformations.length > 0) {
    const tr = game.prog.lastUnlockedTransformations[0];
    game.pushBanner('chapter', 'TRASFORMAZIONE ATTIVA', tr.name.toUpperCase(), tr.desc, '#f59e0b', 4200);
  }

  game.saveGame();
  game.emitHud();
}

export function equipWeapon(game, weaponId) {
  if (weaponId !== 'pickaxe' && game.gear[weaponId] <= 0) return;
  game.activeWeapon = weaponId;
  game.selectedBuild = null;
  game.sound.playPlace();
  game.emitHud();
}

export function cycleWeapon(game, dir = 1) {
  const unlocked = ['pickaxe'];
  if (game.gear.sword > 0) unlocked.push('sword');
  if (game.gear.bow > 0) unlocked.push('bow');
  if (unlocked.length <= 1) return;
  const idx = unlocked.indexOf(game.activeWeapon);
  equipWeapon(game, unlocked[(idx + dir + unlocked.length) % unlocked.length]);
}

export function buyOrUpgradeGear(game, itemId) {
  const item = SHOP_ITEMS[itemId];
  if (!item) return;
  const curLv = game.gear[itemId] || 0;
  if (curLv >= item.levels.length) return;

  const nextDef = item.levels[curLv];
  if (game.resources.gold < nextDef.costGold) return;

  game.resources.gold -= nextDef.costGold;
  game.gear[itemId] = curLv + 1;

  if (itemId === 'armor') {
    refreshHeroStats(game);
  } else if (curLv === 0 && item.category === 'weapon') {
    game.activeWeapon = itemId;
  }

  game.sound.playBuy();
  game.spawnParticles(game.player.x, game.player.y, nextDef.color, 14);
  game.addFloatingText(game.player.x, game.player.y - 30, `${item.name} ${nextDef.tier}!`, nextDef.color);
  game.saveGame();
  game.emitHud();
}

export function buyPotion(game) {
  if (game.potions >= POTION_CONFIG.maxStack || game.resources.gold < POTION_CONFIG.costGold) return;
  game.resources.gold -= POTION_CONFIG.costGold;
  game.potions += 1;
  game.sound.playBuy();
  game.saveGame();
  game.emitHud();
}

export function usePotion(game) {
  if (game.gameOver || game.potions <= 0 || game.player.hp >= game.player.maxHp) return;
  game.potions -= 1;
  const heal = Math.round(game.player.maxHp * POTION_CONFIG.healPct);
  game.player.hp = Math.min(game.player.maxHp, game.player.hp + heal);
  game.sound.playPotion();
  game.spawnParticles(game.player.x, game.player.y, '#4ade80', 14);
  game.addFloatingText(game.player.x, game.player.y - 26, `+${heal} HP`, '#4ade80');
  game.saveGame();
  game.emitHud();
}

export function initHeroProgress(game, level = 1, xp = 0) {
  game.heroLevel = Math.max(1, level || 1);
  game.heroXp = Math.max(0, xp || 0);
  game.dashCd = 0;
  game.dashTimer = 0;
  game.dashDir = { x: 1, y: 0 };
  game.shockwaveCd = 0;
  game.shockwaves = [];
}

export function gainXp(game, amount) {
  game.heroXp += amount;
  let needed = getXpForLevel(game.heroLevel);
  let leveled = false;

  while (game.heroXp >= needed) {
    game.heroXp -= needed;
    game.heroLevel += 1;
    leveled = true;
    needed = getXpForLevel(game.heroLevel);
    refreshHeroStats(game);
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 25);
  }

  if (leveled) {
    game.sound.playLevelUp();
    game.spawnParticles(game.player.x, game.player.y, '#38bdf8', 24);
    const unlockMsg =
      game.heroLevel === HERO_ABILITIES.shockwave.unlockLevel
        ? ' — ONDA D’URTO [SPAZIO] SBLOCCATA!'
        : '';
    game.addFloatingText(game.player.x, game.player.y - 38, `LEVEL UP! LV.${game.heroLevel}${unlockMsg}`, '#38bdf8');
    game.saveGame();
    game.emitHud();
  }
}

export function triggerDash(game) {
  if (game.isUiBlocking() || game.dashCd > 0) return;

  let dx = 0;
  let dy = 0;
  if (game.keys['w'] || game.keys['arrowup']) dy -= 1;
  if (game.keys['s'] || game.keys['arrowdown']) dy += 1;
  if (game.keys['a'] || game.keys['arrowleft']) dx -= 1;
  if (game.keys['d'] || game.keys['arrowright']) dx += 1;

  if (dx === 0 && dy === 0) {
    dx = Math.cos(game.player.angle);
    dy = Math.sin(game.player.angle);
  } else {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  }

  game.dashDir = { x: dx, y: dy };
  game.dashTimer = HERO_ABILITIES.dash.duration;
  game.dashCd = HERO_ABILITIES.dash.cooldown * game.prog.getCooldownMult();
  game.sound.playDash();
  game.spawnParticles(game.player.x, game.player.y, '#bae6fd', 10);
  game.emitHud();
}

export function triggerShockwave(game) {
  const cfg = HERO_ABILITIES.shockwave;
  if (game.isUiBlocking() || game.heroLevel < cfg.unlockLevel || game.shockwaveCd > 0) return;

  game.shockwaveCd = cfg.cooldown * game.prog.getCooldownMult();
  game.sound.playShockwave();
  game.addShake(10);
  game.shockwaves.push({
    x: game.player.x,
    y: game.player.y,
    radius: cfg.radius,
    life: 0.32,
    maxLife: 0.32,
  });

  const dmg = Math.round((cfg.baseDamage + game.heroLevel * cfg.damagePerLevel) * getHeroDamageMult(game));
  game.zombieGrid.forEachNear(game.player.x, game.player.y, cfg.radius + MAX_ENTITY_PAD, (z) => {
    if (z.dead) return;
    const dx = z.x - game.player.x;
    const dy = z.y - game.player.y;
    const maxD = cfg.radius + z.radius;
    const dSq = dx * dx + dy * dy;
    if (dSq <= maxD * maxD) {
      const push = z.def.isBoss ? cfg.knockback * 0.2 : cfg.knockback;
      const ang = dSq > 0.0001 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      z.x += Math.cos(ang) * push;
      z.y += Math.sin(ang) * push;
      z.slowTimer = Math.max(z.slowTimer, 1.2);
      z.slowFactor = Math.max(z.slowFactor, 0.45);
      game.damageZombie(z, dmg);
    }
  });
  game.spawnParticles(game.player.x, game.player.y, '#38bdf8', 20);
  game.emitHud();
}

export function updateHeroAbilities(game, dt) {
  if (game.dashCd > 0) game.dashCd = Math.max(0, game.dashCd - dt);
  if (game.shockwaveCd > 0) game.shockwaveCd = Math.max(0, game.shockwaveCd - dt);

  if (game.dashTimer > 0) {
    game.dashTimer = Math.max(0, game.dashTimer - dt);
    const spd = game.player.speed * HERO_ABILITIES.dash.speedMult;
    game.player.x += game.dashDir.x * spd * dt;
    game.player.y += game.dashDir.y * spd * dt;
    game.resolvePlayerCollisions();
    if (Math.random() < dt * 45) game.spawnParticles(game.player.x, game.player.y, '#7dd3fc', 1);
  }

  for (let i = game.shockwaves.length - 1; i >= 0; i--) {
    game.shockwaves[i].life -= dt;
    if (game.shockwaves[i].life <= 0) swapPop(game.shockwaves, i);
  }
}

export function bindInputs(game) {
  window.addEventListener('keydown', (e) => {
    game.sound.unlock();
    if (game.gameOver || game.inMenu) return;

    const k = e.key.toLowerCase();
    if (k === 'p') {
      game.togglePause();
      return;
    }
    if (k === 'escape') {
      if (game.relicDraft) return;
      if (game.shopOpen) { game.toggleShop(false); return; }
      if (game.selectedBuild || game.selectedEntity) {
        game.selectBuild(null);
        game.selectEntity(null);
        return;
      }
      game.togglePause();
      return;
    }

    if (game.paused || game.relicDraft) return;
    if (k === 'b') { game.toggleShop(); return; }
    if (k === 'tab') {
      e.preventDefault();
      if (!game.shopOpen) game.cycleWeapon(1);
      return;
    }

    if (game.shopOpen) return;
    if (k === 'shift') { game.triggerDash(); return; }
    if (e.code === 'Space') { e.preventDefault(); game.triggerShockwave(); return; }

    game.keys[k] = true;

    if (k === 'q') game.usePotion();
    else if (k === 'r') game.repairAllBuildings();
    else if (k === 'm') { game.sound.toggleMute(); game.emitHud(); }
    else if (k === 'e' && game.selectedEntity) game.upgradeBuilding(game.selectedEntity);
    else if (k === 'x' && game.selectedEntity) game.sellBuilding(game.selectedEntity);
    else {
      const match = Object.values(BUILDINGS).find((b) => b.key === k);
      if (match) game.selectBuild(game.selectedBuild === match.id ? null : match.id);
    }
  });

  window.addEventListener('keyup', (e) => {
    game.keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener('wheel', (e) => {
    if (game.isUiBlocking() || game.selectedBuild) return;
    game.cycleWeapon(e.deltaY > 0 ? 1 : -1);
  });

  game.canvas.addEventListener('mousemove', (e) => {
    game.mouse.x = e.clientX;
    game.mouse.y = e.clientY;
  });

  game.canvas.addEventListener('mousedown', (e) => {
    game.sound.unlock();
    if (game.isUiBlocking()) return;
    if (e.button === 2) {
      game.selectBuild(null);
      game.selectEntity(null);
      return;
    }
    if (e.button === 0) {
      game.mouse.down = true;
      if (game.selectedBuild) {
        game.tryPlaceBuilding();
        return;
      }
      const wm = game.getWorldMouse();
      const clicked = game.findBuildingAt(wm.x, wm.y);
      if (clicked) {
        game.selectEntity(game.selectedEntity === clicked ? null : clicked);
        game.mouse.down = false;
      } else if (game.selectedEntity) {
        game.selectEntity(null);
      }
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) game.mouse.down = false;
  });

  game.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('beforeunload', () => game.saveGame());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { game.lastTime = performance.now(); return; }
    if (game.inMenu || game.gameOver) return;
    game.saveGame();
    if (!game.paused) game.togglePause(true);
  });
}