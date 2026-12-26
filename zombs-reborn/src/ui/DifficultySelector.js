import { DIFFICULTIES } from '../data/config.js';
import { isDifficultyUnlocked } from '../game/DifficultySystem.js';
import { scopeTag } from './dom.js';
import { UI_SVGS, difficultyIcon } from './icons.js';

// Usato dalla Pre-Home e dalla Mappa. `blocked` = non si può cambiare adesso (dungeon)
export function difficultyHtml(profile, active, action, { blocked = false, sync = null } = {}) {
  const buttons = DIFFICULTIES.map((d) => {
    const open = isDifficultyUnlocked(profile, d.id);
    const tip = `${d.bonus}\n${open ? 'Sbloccata' : `Requisito: ${d.hint}`}`;
    const off = !open || blocked ? 'disabled' : '';
    return `<span title="${tip}"><button class="diff-btn ${d.id === active ? 'on' : ''}" style="--diff:${d.color}" data-action="${action}" data-arg="${d.id}" aria-pressed="${d.id === active}" ${off}><b class="diff-ico">${difficultyIcon(d.id)}</b>${open ? '' : `<i>${UI_SVGS.lock}</i>`}${d.name}</button></span>`;
  }).join('');
  const current = DIFFICULTIES.find((d) => d.id === active);
  const next = DIFFICULTIES.find((d) => !isDifficultyUnlocked(profile, d.id));
  const note = blocked ? 'Non si cambia dentro un Dungeon.' : next ? `${next.name}: ${next.hint}` : '';
  return `
    <div class="difficulty">
      <span class="diff-label">Difficoltà ${scopeTag('account', 'Gli sblocchi valgono per tutti gli eroi, la scelta è di ciascuno')}</span>
      <div class="diff-grid">${buttons}</div>
      <small class="hint">${current.bonus}${note ? ` — ${note}` : ''}</small>
      ${sync ? `<button class="diff-sync ${sync.on ? 'on' : ''}" data-action="syncmax" aria-pressed="${sync.on}" ${blocked ? 'disabled' : ''}>${sync.on ? '☑' : '☐'} Scala Lightshire a Lv. 80</button>` : ''}
    </div>`;
}
