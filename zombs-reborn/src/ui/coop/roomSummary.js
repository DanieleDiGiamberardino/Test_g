// Pezzi comuni ad anteprima e stanza: attività scelta, giocatori, sincronia e ruoli
import { getClass, DIFFICULTY_BY_ID, EXPEDITION_BY_ID, ZONES, LEVEL_SYNC, CLASS_ROLE, ROOM_SIZE } from '../../data/config.js';
import { formatNumber } from '../../core/format.js';

export const STATES = { lobby: 'In lobby', countdown: 'Si parte…', running: 'Partita in corso' };

export function activityText({ activity, difficulty, expedition, zone }) {
  const where = activity === 'dungeon' ? `Spedizione: ${EXPEDITION_BY_ID[expedition].name} (Lv. ${EXPEDITION_BY_ID[expedition].level})` : `Campagna: ${ZONES[zone].name}`;
  return `${where} • ${DIFFICULTY_BY_ID[difficulty].name}`;
}

function syncBadge(level, settings) {
  if (settings.activity !== 'dungeon') return '<em class="sync">Sync per zona</em>';
  const content = EXPEDITION_BY_ID[settings.expedition].level;
  if (level > content + LEVEL_SYNC.margin) return '<em class="sync mentor">Mentore</em>';
  if (level < content - LEVEL_SYNC.margin) return '<em class="sync sidekick">Sidekick</em>';
  return '<em class="sync">In linea</em>';
}

export function playersHtml(room, you) {
  const cards = room.players.map((p) => `
    <li class="coop-player ${p.ready ? 'ready' : ''} ${p.connected ? '' : 'lost'}" style="--cls:${getClass(p.classId).color}">
      <strong>${p.id === room.leader ? '★ ' : ''}${p.name}${p.id === you ? ' (tu)' : ''}</strong>
      <span>${getClass(p.classId).name} • Lv.${p.level} • CP ${formatNumber(p.cp)}</span>
      <span>${CLASS_ROLE[getClass(p.classId).id]} ${syncBadge(p.level, room.settings)}</span>
      ${you ? `<b>${p.connected ? (p.ready ? 'PRONTO' : 'in attesa') : 'disconnesso'}</b>` : ''}
    </li>`);
  const empty = Array.from({ length: ROOM_SIZE - room.players.length }, () => '<li class="coop-player free">Posto libero</li>');
  return `<ul class="coop-players">${[...cards, ...empty].join('')}</ul>`;
}

export function synergyText(players) {
  const roles = new Set(players.map((p) => CLASS_ROLE[getClass(p.classId).id]));
  if (roles.has('Tank') && roles.has('Cure')) return 'Squadra equilibrata: prima linea e cure.';
  if (!roles.has('Cure')) return 'Nessun curatore: schivate con attenzione.';
  return 'Nessun tank: i nemici inseguiranno chi fa più danno.';
}
