// "Combo (Maestro d'Armi)" nella scheda Skill: due catene da 2 o 3 abilità
import { CLASS_SKILLS, SKILL_BY_ID, getClass } from '../../data/config.js';
import { CHAIN } from '../../data/comboChains.js';
import { comboPreview } from '../../game/ComboRules.js';
import { isSkillUnlocked } from '../../game/LoadoutRules.js';
import { skillIcon } from '../icons.js';
import { buildUi } from '../buildState.js';

function comboCard(game, i) {
  const ids = game.skillCombos[i];
  const { steps, mana, refund, synergies } = comboPreview(game, ids);
  const sequence = steps.map(({ skill, cost, cooldown }, at) => `
    <span class="chain-step" data-tip="skill:${skill.id}" ${game.dungeon ? '' : `data-drag="step:${i}:${at}" data-drop="step:${i}:${at}"`}>${skillIcon(skill.id)}<small>${cost} Mana • ${cooldown.toFixed(1)}s</small></span>`)
    .join('<i class="chain-arrow">→</i>') || '<span class="hint">Scegli le abilità qui sotto.</span>';
  const note = ids.length < CHAIN.min ? `<p class="hint">Servono almeno ${CHAIN.min} abilità.</p>`
    : `<p class="chain-note">Mana ${mana} (−${refund} a catena completa) • ultimo colpo +${Math.round(CHAIN.boost * 100)}%</p>`;
  const links = synergies.map((s) => `<p class="chain-synergy">${SKILL_BY_ID[s.from].name} (${s.state}) → ${SKILL_BY_ID[s.to].name}: <b>${s.name}</b></p>`).join('');
  return `
    <div class="chain ${buildUi.combo === i ? 'selected' : ''}" data-drop="combo:${i}">
      <header>
        <button class="chain-pick" data-action="cbsel" data-arg="${i}" aria-pressed="${buildUi.combo === i}">Combo ${i + 1} <span class="keycap">${CHAIN.keys[i]}</span></button>
        <button class="chain-clear" data-action="cbclear" data-arg="${i}" ${ids.length && !game.dungeon ? '' : 'disabled'}>Svuota</button>
      </header>
      <div class="chain-seq">${sequence}</div>
      ${note}${links}
    </div>`;
}

export function comboSectionHtml(game) {
  const cls = getClass(game.hero.classId);
  const ids = game.skillCombos[buildUi.combo];
  const pool = CLASS_SKILLS[cls.id].filter((s) => isSkillUnlocked(game.talents, cls.id, s.id) && game.hero.level >= (s.unlockLevel || 1));
  const chips = pool.map((s) => {
    const at = ids.indexOf(s.id);
    const open = !game.dungeon && (at >= 0 || ids.length < CHAIN.max);
    return `<button class="skill-chip ${at >= 0 ? 'mounted' : ''}" data-action="cbadd" data-arg="${s.id}" data-tip="skill:${s.id}" ${open ? '' : 'aria-disabled="true"'} ${game.dungeon ? '' : `data-drag="skill:${s.id}"`}>
      <span class="chip-ico">${skillIcon(s.id)}</span><b>${s.name}</b><small>${at >= 0 ? `Passo ${at + 1}` : ' '}</small></button>`;
  }).join('');
  return `
    <section class="skill-group combo-section" style="--branch:var(--gold)">
      <h3>Combo (Maestro d’Armi)</h3>
      <div class="chains">${CHAIN.keys.map((_, i) => comboCard(game, i)).join('')}</div>
      <div class="skill-chips">${chips}</div>
    </section>`;
}
