// Finestre aperte solo dal client: nessuna arriva al server
const LOCAL_SPOTS = ['station', 'stash', 'portal', 'npc', 'waypoint', 'entrance'];

// Tasti e clic in partita co-op: diventano ordini per il server (e predizione per passi e schivata)
import { getSkills } from '../../game/SkillSystem.js';
import { dodgeDirection } from '../../game/DodgeSystem.js';
import { toggleMap } from '../../game/MapModel.js';
import { findTarget, arrive, interactNearby, INTERACT_RANGE } from '../../game/InteractionSystem.js';
import { EVENT_RULES } from '../../data/zoneEvents.js';
import { cancelSelection } from '../../game/BatchInventorySystem.js';
import { closeSummary } from '../../game/DungeonSystem.js';
import { REVIVE } from '../../data/config.js';
import { pingKind, downedAt } from './pingKind.js';

const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

export function bindCoopInput(coop, canvas, actions) {
  const view = () => coop.session.view;
  const order = (type, payload) => coop.session.command(type, payload);
  const world = (e) => ({
    x: Math.round(e.clientX + view().camera.x - canvas.width / 2),
    y: Math.round(e.clientY + view().camera.y - canvas.height / 2),
  });
  const pointer = { x: 0, y: 0 };
  let reviving = null;

  const revive = (target) => {
    if (reviving === target) return;
    reviving = target;
    order('REVIVE_HOLD', { target });
  };
  // Uscendo dalla stanza un Revive tenuto premuto non deve restare in memoria
  coop.resetInput = () => { reviving = null; };
  // Il compagno a terra più vicino, entro la portata
  const nearestDowned = () => {
    const { hero, allies } = view();
    return [...allies.values()].filter((a) => a.down && Math.hypot(a.hero.x - hero.x, a.hero.y - hero.y) <= REVIVE.range)
      .sort((a, b) => Math.hypot(a.hero.x - hero.x, a.hero.y - hero.y) - Math.hypot(b.hero.x - hero.x, b.hero.y - hero.y))[0]?.id || null;
  };
  const eventInReach = () => {
    const { hero, zoneEvent: ev } = view();
    return ev?.state === 'offer' && Math.hypot(ev.spot.x - hero.x, ev.spot.y - hero.y) <= EVENT_RULES.startRange;
  };
  const ping = (at) => order('PING', { kind: pingKind(view(), at), ...at });

  function escape() {
    const v = view();
    if (v.settingsOpen) v.settingsOpen = false;
    else if (v.dungeonSummary) closeSummary(v);
    else if (v.overlay) v.overlay = null;
    else if (v.panel === 'role' && v.batch) cancelSelection(v);
    else if (v.panel) v.panel = null;
    v.emitHud();
  }

  function keyDown(e) {
    const k = e.key.toLowerCase();
    if (e.target?.matches?.('input, textarea')) return;
    if (k === 'escape') { escape(); return; }
    const autoSlot = e.altKey ? /^Digit([1-5])$/.exec(e.code)?.[1] : null;
    if (autoSlot) {
      e.preventDefault();
      if (!e.repeat) order('AUTOCAST', { slot: Number(autoSlot) - 1 });
      return;
    }
    if (MOVE_KEYS.includes(k)) { e.preventDefault(); coop.keys[k] = true; coop.pending = null; return; }
    if (k === 'f1' || k === 'f2') {
      e.preventDefault();
      const ally = [...view().allies.values()][k === 'f1' ? 0 : 1];
      if (ally && !e.repeat) { view().focusId = ally.id; order('FOCUS', { target: ally.id }); }
      return;
    }
    if (k === ' ' || k === 'shift') {
      e.preventDefault();
      view().keys = coop.keys;
      if (!e.repeat) order('DODGE', dodgeDirection(view()));
      return;
    }
    if (e.repeat) return;
    if (k === 'e') {
      const downed = nearestDowned();
      if (downed) revive(downed);
      else if (view().down) return;
      else if (view().dungeon) order('INTERACT_DUNGEON');
      else if (eventInReach()) order('INTERACT_EVENT');
      else interactNearby(view());
    } else if (k === 'c') actions.role();
    else if (k === 'h') order('TOGGLE_MOUNT');
    else if (k === 'q' || k === 't') order('CAST_COMBO', { index: k === 'q' ? 0 : 1 });
    else if (k === 'f') order('TOGGLE_AFK');
    else if (k === 'g') ping(world({ clientX: pointer.x, clientY: pointer.y }));
    else if (k === 'r') order('RESPAWN');
    else if (k === 'j') view().setPanel('quest');
    else if (k === 'm') toggleMap(view(), 'zone');
    else if (k === 'n') toggleMap(view(), 'travel');
    else if (k === 'u') { view().sound.toggleMute(); view().emitHud(); }
    else {
      const digit = /^Digit([1-5])$/.exec(e.code || '')?.[1];
      const number = /^[1-5]$/.test(k) ? k : digit;
      const skill = number && getSkills(view())[Number(number) - 1];
      if (skill) order('CAST_SKILL', { skillId: skill.id });
    }
  }

  // Clic destro su una skill: Auto-Cast sul server
  document.getElementById('skill-bar')?.addEventListener('contextmenu', (e) => {
    const slot = e.target.closest('[data-slot]');
    if (!slot || !coop.playing()) return;
    e.preventDefault();
    order('AUTOCAST', { slot: Number(slot.dataset.slot) });
  });
  window.addEventListener('keydown', (e) => {
    if (!coop.playing()) return;
    coop.session.view.sound.unlock();
    keyDown(e);
  });
  // Nella stanza, prima di partire: C apre la scheda, Esc la chiude
  window.addEventListener('keydown', (e) => {
    const { profile, session, ui } = coop;
    if (coop.playing() || !ui.open || session?.status !== 'joined' || e.target?.matches?.('input, textarea') || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'c') profile.setPanel('role');
    else if (k !== 'escape') return;
    else if (profile.overlay) profile.setOverlay(null);
    else if (profile.panel) profile.setPanel(profile.panel);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    coop.keys[k] = false;
    if (k === 'e' && coop.playing()) revive(null);
  });
  window.addEventListener('blur', () => { for (const k of Object.keys(coop.keys)) coop.keys[k] = false; });
  window.addEventListener('pointermove', (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY }));
  window.addEventListener('pointerup', () => { if (coop.playing()) revive(null); });
  canvas.addEventListener('pointerdown', (e) => {
    if (!coop.playing()) return;
    const at = world(e);
    if (e.button === 1 || (e.button === 0 && e.ctrlKey)) { e.preventDefault(); ping(at); return; }
    if (e.button !== 0) return;
    const downed = downedAt(view(), at);
    if (downed) { revive(downed); return; }
    const v = view();
    coop.pending = null;
    const spot = !v.dungeon && !v.down && !v.hero.dead ? findTarget(v, at.x, at.y) : null;
    if (spot && LOCAL_SPOTS.includes(spot.kind)) {
      if (Math.hypot(spot.target.x - v.hero.x, spot.target.y - v.hero.y) <= INTERACT_RANGE) { arrive(v, spot); return; }
      // Lontano: il server ci porta là, la finestra si apre all'arrivo
      coop.pending = spot;
    }
    order('BASIC_TARGET', at);
  });
  // Scheda nascosta: si smette di camminare; al ritorno si ricontrolla subito il collegamento
  document.addEventListener('visibilitychange', () => {
    const { session } = coop;
    if (!session) return;
    if (document.hidden) {
      coop.keys = {};
      if (coop.playing()) session.send({ t: 'CMD', seq: (session.seq = (session.seq || 0) + 1), ct: session.prediction.ct, type: 'MOVE_VEC', payload: { x: 0, y: 0 } });
    } else session.pingAt = 0;
  });
}
