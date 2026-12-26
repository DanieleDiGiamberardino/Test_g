// Libro Abilità: la barra a 5 posti in alto, sotto il catalogo di Base e Specializzazioni
import { CLASS_SKILLS, getClass } from '../../data/config.js';
import { loadoutBar, skillDetail, catalogGroup } from './skillCards.js';
import { comboSectionHtml } from './ComboSection.js';

export function skillTabHtml(game) {
  const cls = getClass(game.hero.classId);
  const all = CLASS_SKILLS[cls.id];
  const note = game.dungeon ? '<p class="hint load-hint">La barra non si cambia durante una Spedizione.</p>' : '';
  return `
    ${loadoutBar(game)}${note}
    ${skillDetail(game)}
    ${comboSectionHtml(game)}
    ${catalogGroup(game, 'Base', 'var(--gold)', all.filter((s) => !s.spec))}
    ${cls.talents.branches.map((b) => catalogGroup(game, b.name, b.color, all.filter((s) => s.spec === b.id))).join('')}`;
}
