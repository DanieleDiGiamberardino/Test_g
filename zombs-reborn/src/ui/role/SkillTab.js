import { getSkillCooldown, getSkillCost, getSkills } from '../../game/SkillSystem.js';
import {
  getAvailableSkillPoints, getSpentSkillPoints, canUpgradeSkillRank, canRefundSkillRank, canResetSkillRanks,
  getEffectiveSkillRank, getGearSkillBonus, getSkillEffectiveness,
} from '../../game/SkillRankSystem.js';
import { SKILL_RANKS, SKILL_MILESTONES, MAX_HERO_LEVEL, getSkillPointsForLevel } from '../../data/config.js';
import { skillIcon } from '../icons.js';
import { buildUi } from '../buildState.js';

function runeHtml(game, skill, v) {
  const on = game.skillVariants[skill.id] === v.id;
  return `
    <button class="choice ${on ? 'on' : ''}" data-action="rune" data-arg="${skill.id}:${v.id}" aria-pressed="${on}">
      <strong>${v.name}</strong><span>${v.desc}</span>
    </button>`;
}

function pipsHtml(base) {
  return Array.from({ length: SKILL_RANKS.softCap }, (_, i) => {
    const rank = i + 1;
    const milestone = rank === SKILL_RANKS.maestry || rank === SKILL_RANKS.apex;
    return `<i class="${rank <= base ? 'on' : ''} ${milestone ? 'milestone' : ''}" title="Rango ${rank}"></i>`;
  }).join('');
}

function gearBadge(game, skill) {
  const raw = game.hero.stats.skillBonus[skill.id];
  if (!raw) return '';
  const rank = getEffectiveSkillRank(game, skill.id);
  const over = raw > SKILL_RANKS.maxGear ? ` <em class="gear-over">(+${raw - SKILL_RANKS.maxGear} oltre il tetto)</em>` : '';
  const ultimate = rank > SKILL_RANKS.softCap;
  return `<em class="rank-badge ${ultimate ? 'ultimate' : ''}">+${getGearSkillBonus(game, skill.id)} gear → Lv. ${rank}${ultimate ? ' ULTIMATE' : ''}</em>${over}`;
}

function milestoneHtml(game, skill) {
  const data = SKILL_MILESTONES[skill.id];
  const rune = skill.variants.find((v) => v.id === game.skillVariants[skill.id]) || skill.variants[0];
  const rank = getEffectiveSkillRank(game, skill.id);
  const row = (need, label, desc) => `<li class="${rank >= need ? 'on' : ''}"><b>R${need}</b> ${label}: ${desc}</li>`;
  return `<ul class="milestones">
    ${row(SKILL_RANKS.maestry, `Maestria ${rune.name}`, data.runes[rune.id].desc)}
    ${row(SKILL_RANKS.apex, 'Apice', data.apex.desc)}
  </ul>`;
}

function skillHtml(game, s, slot) {
  const base = game.skillRanks[slot];
  const locked = game.hero.level < s.unlockLevel ? ` • si sblocca al Lv. ${s.unlockLevel}` : '';
  return `
    <li class="skill-card">
      <header>
        <span class="skill-ico">${skillIcon(s.id)}</span>
        <div>
          <strong>${s.name}</strong>
          <span>${s.desc} Efficacia ${Math.round(getSkillEffectiveness(game, s.id) * 100)}% • ${getSkillCost(game, s.id)} Mana • ${getSkillCooldown(game, s.id).toFixed(1)}s${locked}</span>
        </div>
      </header>
      <div class="rank-row">
        <button class="game-btn rank-btn" data-action="skilldown" data-arg="${slot}" ${canRefundSkillRank(game, slot) ? '' : 'disabled'} aria-label="Togli un punto a ${s.name}">−</button>
        <span class="pips">${pipsHtml(base)}</span>
        <button class="game-btn btn-green rank-btn" data-action="skillup" data-arg="${slot}" ${canUpgradeSkillRank(game, slot) ? '' : 'disabled'} aria-label="Potenzia ${s.name}">+</button>
        <b>Rango ${base}/${SKILL_RANKS.softCap}</b>
        ${gearBadge(game, s)}
      </div>
      ${milestoneHtml(game, s)}
      <div class="choices three">${s.variants.map((v) => runeHtml(game, s, v)).join('')}</div>
    </li>`;
}

export function skillTabHtml(game) {
  return `
    <div class="talent-head">
      <strong class="build-badge">Punti Abilità: ${getAvailableSkillPoints(game)} liberi • ${getSpentSkillPoints(game)}/${getSkillPointsForLevel(MAX_HERO_LEVEL)} spesi</strong>
      <span>Scegli una runa e potenzia: il +Skill del gear va oltre il rango 10.</span>
      <button class="game-btn btn-red" data-action="skillreset" ${canResetSkillRanks(game) ? '' : 'disabled'} title="Gratuito, fuori dalle Spedizioni">${buildUi.confirm === 'skills' ? 'Confermi? Azzera tutto' : 'Azzera Abilità'}</button>
    </div>
    <ul class="skill-list">${getSkills(game).map((s, i) => skillHtml(game, s, i)).join('')}</ul>`;
}
