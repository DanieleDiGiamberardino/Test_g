import { $, setHtml, show } from './dom.js';
import { STAT_INFO, CRIT_MULT, DAMAGE_ROLL, getClass } from '../data/config.js';
import { defenseReduction } from '../game/DamageSystem.js';
import { percent } from './role/shared.js';
import { formatNumber } from '../core/format.js';

function values(s, level, classId) {
  const attack = (mult) => formatNumber(s.attack * mult);
  const reduction = defenseReduction(s.defense, level);
  return {
    hp: formatNumber(s.maxHp),
    mana: formatNumber(s.maxMana),
    attack: `${attack(DAMAGE_ROLL.min)}–${attack(DAMAGE_ROLL.min + DAMAGE_ROLL.spread)}`,
    defense: `${formatNumber(s.defense)} (−${percent(reduction)})`,
    speed: s.speed,
    cp: formatNumber(s.cp),
    crit: percent(s.crit),
    critDamage: percent(CRIT_MULT + s.critDamage),
    // Compare solo quando un talento la converte davvero
    overcapDamage: s.overcapDamage > 0 ? `+${percent(s.overcapDamage)}` : null,
    atkSpeed: `+${percent(getClass(classId).attack.cooldown / s.attackCooldown - 1)}`,
    cdr: percent(1 - s.cooldownMult),
    lifesteal: percent(s.lifesteal),
    thorns: percent(s.thorns),
    bossDamage: `+${percent(s.bossDamage)}`,
    dungeonDamage: `+${percent(s.dungeonDamage)}`,
    dropRate: `+${percent(s.dropRate)}`,
    goldPct: `+${percent(s.goldPct)}`,
    afkGoldPct: `+${percent(s.afkGoldPct)}`,
    xpPct: `+${percent(s.xpPct)}`,
    fragmentPct: `+${percent(s.fragmentPct)}`,
    manaRegen: `${s.manaRegen.toFixed(1)}/s`,
  };
}

function section(title, defs, shown, active) {
  const rows = Object.entries(defs).filter(([key]) => shown[key] !== null).map(([key, def]) => `
    <li><button class="stat-row ${key === active ? 'on' : ''}" data-action="stat" data-arg="${key}">
      <span>${def.label}</span><b>${shown[key]}</b>
    </button></li>`).join('');
  return `<section><h3>${title}</h3><ul>${rows}</ul></section>`;
}

export function renderStatsPopup(game) {
  const open = game.panel === 'role' && !game.inMenu && !game.paused && game.overlay?.type === 'stats';
  show($('stats-overlay'), open);
  if (!open) return;
  const shown = values(game.hero.stats, game.hero.level, game.hero.classId);
  const active = game.overlay.stat;

  setHtml($('stats-modal'), JSON.stringify([shown, active]), () => {
    const def = STAT_INFO.base[active] || STAT_INFO.advanced[active];
    const box = def
      ? `<p class="stat-help leaf"><b>${def.label}:</b> ${def.desc} <span>Fonte: ${def.source}</span>${def.cap ? ` <span>Cap: ${def.cap}</span>` : ''}</p>`
      : '<p class="stat-help leaf hint">Clicca una statistica per la spiegazione.</p>';
    return `
      <button class="close-btn modal-close" data-action="closeoverlay" title="Chiudi [Esc]">✕</button>
      <h2>STATISTICHE</h2>
      <div class="stats-columns">
        ${section('BASE', STAT_INFO.base, shown, active)}
        ${section('AVANZATE', STAT_INFO.advanced, shown, active)}
      </div>
      ${box}`;
  });
}
