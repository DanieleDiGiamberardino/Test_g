// Voci `data-action` della lobby co-op e, in partita, le sole azioni permesse sulla vista
import { $ } from '../dom.js';
import { normalizeCode } from '../../net/protocol.js';
import { toggleMap } from '../../game/MapModel.js';
import { closeSummary } from '../../game/DungeonSystem.js';
import { getSettings, setSetting } from '../../core/Settings.js';
import { selectDungeonMode, selectExpedition, selectSetPiece } from '../DungeonPanel.js';
import { selectDrop } from '../DungeonSummaryModal.js';
import { selectQuestTab } from '../QuestHud.js';
import { toggleQuestTracker } from '../QuestTracker.js';
import { applyGraphics } from '../settings/settingsActions.js';
import { editProfile } from './coopProfile.js';
import { selectStashTab } from '../StashPanel.js';

// Azioni del Solo che in partita lavorano sul profilo: scheda Personaggio, Baule, Campo Base e riscossioni
const PROFILE_ACTIONS = [
  'role', 'tab', 'select', 'autoequip', 'bstart', 'bcancel', 'bprotect', 'ballstart', 'brecycle', 'lock', 'psave', 'papply',
  'equip', 'unequip', 'recycle', 'autosalvage', 'enhance', 'relicup', 'star', 'starreset', 'reforge', 'rkeep', 'rdiscard',
  'stash', 'stsel', 'stput', 'sttake', 'campopen', 'campup', 'forge', 'forgetab', 'transmute', 'bless', 'claimm', 'claimb',
  'chest', 'tbranch', 'lslot', 'lequip', 'skillbook', 'learn', 'refund', 'respec', 'mountbuy', 'mountpick', 'cbsel', 'cbadd', 'cbclear', 'combobook', 'dslot', 'lclear', 'cbput', 'cbdrop',
  'wopen', 'wclose', 'wslot', 'wpick', 'wreset', 'whelm',
];
// In Spedizione talenti, barra e preset non si toccano; lo zaino resta come nel Solo
const DUNGEON_LOCKED = ['learn', 'refund', 'respec', 'psave', 'papply', 'lequip', 'cbadd', 'cbclear', 'dslot', 'lclear', 'cbput', 'cbdrop', 'wpick', 'wreset', 'whelm'];

// Riscontro della copia nella lobby, letto anche dagli screen reader (in partita è un avviso)
let copiedTimer = 0;
function noteCopied() {
  const note = $('coop-copied');
  note.textContent = 'Link copiato';
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => { note.textContent = ''; }, 2200);
}

// `?room=XXXXXX`, più `?ws=` se il server è personalizzato: chi apre il link finisce sullo stesso
async function copyLink(coop) {
  const link = new URL(window.location.href);
  link.search = '';
  link.searchParams.set('room', coop.session.room.code);
  if (coop.ui.custom) link.searchParams.set('ws', coop.ui.server);
  try {
    await navigator.clipboard.writeText(link.toString());
    if (coop.playing()) coop.session.view.pushToast('Link copiato', 'Mandalo a chi vuoi in squadra');
    else noteCopied();
  } catch {
    // Senza permesso per gli appunti il link si copia a mano
    window.prompt('Copia il link della stanza', link.toString());
  }
}

export function lobbyCoopActions(coop) {
  const send = (message) => coop.session?.send(message);
  const root = $('coop-lobby');
  root.addEventListener('input', (e) => {
    if (e.target.id === 'coop-code') coop.ui.code = normalizeCode(e.target.value);
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'coop-code') coop.preview();
  });
  return {
    coopopen: () => { coop.open(); coop.render(); },
    cclose: () => coop.close(),
    cexit: () => { if (coop.team.waiting()) return; coop.leave(); coop.render(); },
    cslot: (slot) => { coop.ui.slot = Number(slot); coop.render(); },
    ccreate: () => coop.create(),
    cpreview: () => coop.preview(),
    cjoin: () => coop.join(),
    cretry: () => coop.wake(),
    cserver: () => coop.setServer($('coop-server').value),
    cserverreset: () => coop.setServer(''),
    ccopy: () => copyLink(coop),
    cregen: () => send({ t: 'REGEN_CODE' }),
    cready: () => {
      const me = coop.session.room.players.find((p) => p.id === coop.session.you);
      send({ t: 'READY', ready: !me?.ready });
    },
    cactivity: (activity) => send({ t: 'SETUP', activity }),
    cexp: (expedition) => send({ t: 'SETUP', expedition }),
    cdiff: (difficulty) => send({ t: 'SETUP', difficulty }),
    czone: (zone) => send({ t: 'SETUP', zone }),
  };
}

export function playCoopActions(coop, actions) {
  const view = () => coop.session.view;
  const refresh = () => view().emitHud();
  const exit = () => { if (!coop.team.waiting()) coop.close(); };
  const order = (type, payload) => coop.session.command(type, payload);
  const edit = (name) => (arg) => {
    if (view().dungeon && DUNGEON_LOCKED.includes(name)) return;
    editProfile(coop.profile, view(), () => actions[name](arg));
    coop.pushHero();
  };
  return {
    ...Object.fromEntries(PROFILE_ACTIONS.map((name) => [name, edit(name)])),
    cast: (skillId) => order('CAST_SKILL', { skillId }),
    acast: (slot) => order('AUTOCAST', { slot: Number(slot) }),
    bounties: () => { selectQuestTab('bounties'); if (view().panel !== 'quest') view().setPanel('quest'); else refresh(); },
    battle: () => { view().panel = null; refresh(); },
    quest: () => view().setPanel('quest'),
    dungeon: () => view().setPanel('dungeon'),
    map: () => toggleMap(view(), 'zone'),
    mtab: (tab) => { view().mapTab = tab; refresh(); },
    travel: (portal) => { order('TRAVEL', { portal }); view().panel = null; refresh(); },
    dtab: (id) => { selectDungeonMode(id); refresh(); },
    dsel: (id) => { selectExpedition(id); refresh(); },
    dpiece: (slot) => { selectSetPiece(slot); refresh(); },
    denter: (id) => { coop.session.send({ t: 'ENTER', id }); view().panel = null; refresh(); },
    dquit: () => coop.session.send({ t: 'ABANDON' }),
    sumsel: (uid) => { selectDrop(Number(uid)); refresh(); },
    sumclose: () => closeSummary(view()),
    qtab: (id) => { selectQuestTab(id); refresh(); },
    qtoggle: () => { toggleQuestTracker(); refresh(); },
    auto: () => order('TOGGLE_AFK'),
    mount: () => order('TOGGLE_MOUNT'),
    combo: (i) => order('CAST_COMBO', { index: Number(i) }),
    closeoverlay: () => view().setOverlay(null),
    stats: () => view().setOverlay({ type: 'stats', stat: null }),
    stat: (stat) => view().setOverlay({ type: 'stats', stat }),
    mute: () => { view().sound.toggleMute(); refresh(); },
    settings: () => { view().settingsOpen = true; refresh(); },
    setclose: () => { view().settingsOpen = false; refresh(); },
    settoggle: (key) => { setSetting(key, !getSettings()[key]); applyGraphics(); refresh(); },
    setchoice: (arg) => { setSetting(...arg.split(':')); refresh(); },
    dummymode: (mode) => order('DUMMY', { action: 'mode', mode }),
    dummypractice: () => order('DUMMY', { action: 'practice' }),
    dummyreset: () => order('DUMMY', { action: 'reset' }),
    cfocus: (id) => { view().focusId = view().focusId === id ? null : id; order('FOCUS', { target: view().focusId }); refresh(); },
    crespawn: () => order('RESPAWN'),
    ctp: (target) => order('TP', { target }),
    clobby: () => coop.session.send({ t: 'LOBBY' }),
    ccopy: () => copyLink(coop),
    sttab: (tab) => { selectStashTab(tab); refresh(); },
    tput: (uid) => coop.team.put(Number(uid)),
    ttake: (eid) => coop.team.take(eid),
    csend: (arg) => {
      const [uid, to] = arg.split(':');
      coop.team.send(Number(uid), to);
    },
    cexit: exit,
    menu: exit,
  };
}
