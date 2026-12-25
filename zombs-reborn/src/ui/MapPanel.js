import { $, setHtml, show } from './dom.js';
import { ZONES } from '../data/config.js';
import { getDifficulty, profileOf, areaLevels, zoneLevels, riskOf, canSyncMax } from '../game/DifficultySystem.js';
import { difficultyHtml } from './DifficultySelector.js';
import { canTravel } from '../game/ZoneSystem.js';
import { getTacticalMap } from '../game/MapModel.js';
import { layoutLabels, labelSize, LAYOUT_SIZE } from './mapLayout.js';
import { UI_SVGS } from './icons.js';

const TABS = [{ id: 'zone', label: 'Zona [M]' }, { id: 'travel', label: 'Viaggio [N]' }];
const POI_ICONS = { safe: 'camp', portal: 'dungeon', exit: 'gate', npc: 'role' };
const MARKER = 18;

const RISK_NAMES = { easy: 'Facile', ideal: 'Ideale', danger: 'Pericoloso' };
const range = ([lo, hi]) => (lo === hi ? `${lo}` : `${lo}–${hi}`);

// Fascia esatta colorata secondo il rischio per l'eroe
function band(game, levels) {
  const risk = riskOf(game.hero.level, levels);
  return `<b class="risk risk-${risk}" title="${RISK_NAMES[risk]}">Lv. ${range(levels)} · ${RISK_NAMES[risk]}</b>`;
}

const areaList = (game, zone) => zone.spawns
  .map((s) => `<span class="area-band">${s.name} ${band(game, areaLevels(game, s))}</span>`).join('');

function zoneRow(game, zone) {
  const here = zone.id === game.currentZone;
  const open = canTravel(game, zone.id);
  const label = here ? 'SEI QUI' : open ? 'VIAGGIA' : 'BLOCCATA';
  const off = here || !open || game.dungeon || game.hero.dead ? 'disabled' : '';
  return `
    <li class="quest-row ${here ? 'active' : ''}">
      <div><strong>${zone.name}</strong><span>${band(game, zoneLevels(game, zone))}</span></div>
      <button class="game-btn btn-green" data-action="travel" data-arg="${zone.id}" ${off}>${label}</button>
      ${open ? '' : `<small>${zone.unlock.hint}</small>`}
      <div class="area-bands">${areaList(game, zone)}</div>
    </li>`;
}

// Posizioni delle etichette: prima la quest, poi i nemici, poi i luoghi
export function buildMapLabels(model) {
  const s = LAYOUT_SIZE / model.size;
  const markers = model.pois.map((p) => ({ x: p.x * s, y: p.y * s, w: MARKER, h: MARKER }));
  const rank = (item) => (item.quest === 'primary' ? 0 : item.area ? 1 : item.kind === 'npc' ? 3 : 2);
  const items = [
    ...model.areas.map((a) => ({ ...a, area: true, x: a.x * s, y: a.y * s, ...labelSize(a.label) })),
    ...model.pois.map((p) => ({ ...p, x: p.x * s, y: p.y * s, ...labelSize(p.label) })),
  ].sort((a, b) => rank(a) - rank(b));
  return layoutLabels(items, markers);
}

const percent = (v, size) => `${((v / size) * 100).toFixed(2)}%`;

function zoneView(model) {
  const labels = buildMapLabels(model).map((l) => {
    const classes = ['tmap-label', l.area ? `area risk-${l.risk}` : `poi ${l.kind}`, l.boss && 'boss', l.quest && `quest-${l.quest}`];
    return `<span class="${classes.filter(Boolean).join(' ')}" style="left:${percent(l.x, LAYOUT_SIZE)};top:${percent(l.y, LAYOUT_SIZE)}" title="${l.name || l.label}">${l.label}</span>`;
  }).join('');
  const markers = model.pois.map((p) => `
    <i class="tmap-marker ${p.kind} ${p.quest ? 'quest-primary' : ''}" style="left:${percent(p.x, model.size)};top:${percent(p.y, model.size)}" title="${p.label}">${UI_SVGS[POI_ICONS[p.kind]]}</i>`).join('');
  return `
    <div class="tmap">
      <canvas id="tactical-base" width="640" height="640"></canvas>
      ${markers}${labels}
      <canvas id="tactical-hero" width="640" height="640"></canvas>
    </div>
    <p class="hint tmap-legend"><b class="key-hero">●</b> Tu • <b class="key-quest">◎</b> Obiettivo della Campagna</p>`;
}

export function renderMapPanel(game) {
  const el = $('map-panel');
  const open = game.panel === 'map';
  show(el, open);
  if (!open) return;
  const tab = game.mapTab || 'zone';
  el.classList.toggle('zone-tab', tab === 'zone');
  const zones = Object.values(ZONES);
  const model = tab === 'zone' ? getTacticalMap(game) : null;
  const marks = model && [...model.areas, ...model.pois].map((a) => a.quest);
  const sig = `${tab}|${game.currentZone}|${marks}|${zones.map((z) => canTravel(game, z.id))}|${Boolean(game.dungeon)}|${game.hero.dead}|${game.difficulty}|${game.hero.level}|${Object.keys(game.dungeonClears)}|${game.bestiary.ash_lord > 0}|${game.syncMax}`;
  setHtml(el, sig, () => {
    const tabs = TABS.map((t) => `<button class="role-tab ${t.id === tab ? 'active' : ''}" data-action="mtab" data-arg="${t.id}">${t.label}</button>`).join('');
    const title = tab === 'zone' && model ? model.zoneName.toUpperCase() : 'MAPPA';
    let body = `<ul>${zones.map((z) => zoneRow(game, z)).join('')}</ul><p class="hint">Il viaggio ti porta all’area sicura della zona.</p>`;
    if (tab === 'zone') body = model ? zoneView(model) : '<p class="hint">Nel Dungeon la mappa di zona non è disponibile.</p>';
    return `
      <header><h2>${title}</h2><button class="close-btn" data-action="battle">✕</button></header>
      <nav class="role-tabs">${tabs}</nav>
      ${difficultyHtml(profileOf(game), getDifficulty(game).id, 'diff', {
        blocked: Boolean(game.dungeon) || game.hero.dead, sync: canSyncMax(game) ? { on: game.syncMax } : null,
      })}
      ${body}`;
  });
}
