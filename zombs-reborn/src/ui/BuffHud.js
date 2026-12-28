import { $, setHtml, setText } from './dom.js';
import { listActiveBuffs } from '../game/BuffSystem.js';
import { buffIcon } from './icons/buffs.js';
import { formatNumber } from '../core/format.js';

const SLOTS = 8;
// Negli ultimi secondi i potenziamenti principali lampeggiano
const EXPIRING = 2;

const LABELS = {
  damagePct: 'Danno', atkSpeed: 'Velocità d’Attacco', critDamage: 'Danno Critico', crit: 'Critico', speedPct: 'Velocità',
  defensePct: 'Difesa', damageReduction: 'Riduzione danni', thorns: 'Spine', lifesteal: 'Rubavita', manaRegen: 'Mana al secondo', cdr: 'Riduzione ricariche',
};

// Durata piena vista per ogni buff: lo sweep è la quota che resta
const longest = new Map();
let active = [];

// Durata mancante o non numerica (dato di rete incompleto): la casella resta vuota, mai `NaN`
const timed = (seconds) => Number.isFinite(seconds) && seconds > 0;
export const secondsLabel = (time) => (timed(time) && time <= 99 ? Math.ceil(time) : '');
export const secondsLeft = (time) => (timed(time) ? `Restano ${time.toFixed(1)}s` : '');
export const sweepShare = (time, full) => (timed(time) && timed(full) ? (time / full).toFixed(3) : 1);

function updateSlot(el, buff) {
  const full = Math.max(buff.duration, buff.time, longest.get(buff.id) || 0);
  longest.set(buff.id, full);
  el.style.setProperty('--pct', sweepShare(buff.time, full));
  el.classList.toggle('expiring', buff.category === 'major' && timed(buff.time) && buff.time < EXPIRING);
  setText(el.querySelector('.buff-time'), secondsLabel(buff.time));
}

export function renderBuffHud(game) {
  active = game.inMenu ? [] : listActiveBuffs(game);
  for (const id of longest.keys()) if (!active.some((b) => b.id === id)) longest.delete(id);
  // Con più di 8 buff l'ultimo posto diventa il contatore di quelli nascosti
  const shown = active.length > SLOTS ? active.slice(0, SLOTS - 1) : active;
  const hidden = active.length - shown.length;
  const bar = $('buff-bar');
  setHtml(bar, `${game.hero.classId}|${hidden}|${shown.map((b) => `${b.id}:${b.stacks}`).join(',')}`, () => shown.map((b) => `
    <span class="buff-slot ${b.category}" tabindex="0" style="--color:${b.color}" data-tip="buff:${b.id}" aria-label="${b.name}">
      ${buffIcon(b)}<i class="buff-sweep"></i><span class="buff-time"></span>${b.maxStacks > 1 ? `<b class="buff-stacks">${b.stacks}</b>` : ''}
    </span>`).join('') + (hidden ? `<span class="buff-slot more" tabindex="0" data-tip="buff:+more">+${hidden}</span>` : ''));
  shown.forEach((b, i) => updateSlot(bar.children[i], b));
}

function bonusLines(buff) {
  const lines = Object.entries(buff.mods).filter(([k, v]) => v && LABELS[k])
    .map(([k, v]) => `<span>${LABELS[k]} ${v > 0 ? '+' : ''}${k === 'manaRegen' ? v.toFixed(1) : `${Math.round(v * 1000) / 10}%`}</span>`);
  if (buff.amount) lines.push(`<span>Assorbe ${formatNumber(buff.amount)} danni</span>`);
  return lines.join('');
}

export function buffTooltip(game, id) {
  if (id === '+more') return `<div class="tip-box">${active.slice(SLOTS - 1).map((b) => `<span>${b.name}</span>`).join('')}</div>`;
  const b = active.find((x) => x.id === id);
  if (!b) return null;
  return `<div class="tip-box" style="--branch:${b.color}">
    <strong>${b.name}${b.maxStacks > 1 ? ` ×${b.stacks}` : ''}</strong>
    <small>${b.desc || ''}</small>
    ${bonusLines(b)}
    <small>${secondsLeft(b.time)}</small>
  </div>`;
}
