// Pezzi comuni ad anteprima e stanza: attività scelta, giocatori, sincronia e ruoli
import { getClass, DIFFICULTY_BY_ID, EXPEDITION_BY_ID, ZONES, LEVEL_SYNC, CLASS_ROLE, ROOM_SIZE } from '../../data/config.js';
import { formatNumber } from '../../core/format.js';
import { grad } from '../icons/base.js';
import { classCrest } from '../icons/classCrests.js';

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

const CROWN = `<svg class="coop-crown" viewBox="0 0 48 34" role="img" aria-label="Leader"><path d="M4 30L2 8L14 17L24 2L34 17L46 8L44 30Z" fill="${grad('gold')}" stroke="#120b05" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 25H42" stroke="#120b05" stroke-width="2"/><circle cx="24" cy="20" r="3.4" fill="#c22f38" stroke="#120b05" stroke-width="1.5"/></svg>`;

function sealHtml(p) {
  if (!p.connected) return '<b class="coop-state">disconnesso</b>';
  return p.ready ? '<b class="coop-state forge-seal">PRONTO</b>' : '<b class="coop-state">in attesa</b>';
}

// Le tre postazioni. Il ritratto lo disegna `animateCoop`, dall'aspetto spedito col giocatore
export function playersHtml(room, you) {
  const cards = room.players.map((p) => {
    const cls = getClass(p.classId);
    return `
    <li class="coop-player ${p.ready ? 'ready' : ''} ${p.connected ? '' : 'lost'}" style="--cls:${cls.color}">
      <canvas class="coop-figure" data-player="${p.id}" width="340" height="425"></canvas>
      ${p.id === room.leader ? CROWN : ''}
      ${syncBadge(p.level, room.settings)}
      <div class="coop-plate forge-iron">
        ${classCrest(cls.id)}
        <strong>${p.name}${p.id === you ? ' (tu)' : ''}</strong>
        <span>${cls.name} • Lv.${p.level} • CP ${formatNumber(p.cp)}</span>
        <span>${CLASS_ROLE[cls.id]}</span>
      </div>
      ${you ? sealHtml(p) : ''}
    </li>`;
  });
  const empty = Array.from({ length: ROOM_SIZE - room.players.length }, () => '<li class="coop-player free"><span>Posto libero</span></li>');
  return `<ul class="coop-players">${[...cards, ...empty].join('')}</ul>`;
}

export function synergyText(players) {
  const roles = new Set(players.map((p) => CLASS_ROLE[getClass(p.classId).id]));
  if (roles.has('Tank') && roles.has('Cure')) return 'Squadra equilibrata: prima linea e cure.';
  if (!roles.has('Cure')) return 'Nessun curatore: schivate con attenzione.';
  return 'Nessun tank: i nemici inseguiranno chi fa più danno.';
}
