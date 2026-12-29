import { $, setHtml, show } from './dom.js';
import { getDifficulty, profileOf, canSyncMax } from '../game/DifficultySystem.js';
import { difficultyHtml } from './DifficultySelector.js';
import { worldView, worldSignature } from './WorldMap.js';
import { getTacticalMap } from '../game/MapModel.js';
import { layoutLabels, labelSize, LAYOUT_SIZE } from './mapLayout.js';
import { UI_SVGS } from './icons.js';

const TABS = [{ id: 'zone', label: 'Zona [M]' }, { id: 'travel', label: 'Mondo [N]' }];
const POI_ICONS = { safe: 'camp', portal: 'dungeon', exit: 'gate', npc: 'role', waypoint: 'gate', entrance: 'dungeon' };
const MARKER = 18;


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
  const known = (list) => list.filter((o) => !o.hidden);
  const labels = buildMapLabels({ ...model, areas: known(model.areas), pois: known(model.pois) }).map((l) => {
    const classes = ['tmap-label', l.area ? `area risk-${l.risk}` : `poi ${l.kind}`, l.boss && 'boss', l.quest && `quest-${l.quest}`];
    return `<span class="${classes.filter(Boolean).join(' ')}" style="left:${percent(l.x, LAYOUT_SIZE)};top:${percent(l.y, LAYOUT_SIZE)}" title="${l.name || l.label}">${l.label}</span>`;
  }).join('');
  const markers = model.pois.filter((p) => !p.hidden || p.quest === 'primary').map((p) => `
    <i class="tmap-marker ${p.kind} ${p.quest ? 'quest-primary' : ''}" style="left:${percent(p.x, model.size)};top:${percent(p.y, model.size)}" title="${p.hidden ? 'Meta della Campagna' : p.label}">${UI_SVGS[POI_ICONS[p.kind]]}</i>`).join('');
  return `
    <div class="tmap">
      <canvas id="tactical-base" width="640" height="640"></canvas>
      ${markers}${labels}
      <canvas id="tactical-hero" width="640" height="640"></canvas>
    </div>
    <p class="hint tmap-legend"><span><b class="key-hero">●</b> Tu</span><span><b class="key-quest">◎</b> Campagna</span><span><b class="key-train">◌</b> Allenamento</span><span><b class="key-bounty">◇</b> Taglia</span><span><b class="key-event">!</b> Evento</span></p>`;
}

export function renderMapPanel(game) {
  const el = $('map-panel');
  const open = game.panel === 'map';
  show(el, open);
  if (!open) return;
  const tab = game.mapTab || 'zone';
  el.classList.toggle('zone-tab', tab === 'zone');
  el.classList.toggle('world-tab', tab === 'travel');
  const model = tab === 'zone' ? getTacticalMap(game) : null;
  const marks = model && [...model.areas, ...model.pois].map((a) => `${a.quest || ''}${a.hidden ? '?' : ''}`);
  const sig = `${tab}|${game.currentZone}|${marks}|${tab === 'travel' ? worldSignature(game) : ''}|${Boolean(game.dungeon)}|${game.hero.dead}|${game.difficulty}|${game.hero.level}|${Object.keys(game.dungeonClears)}|${game.bestiary.ash_lord > 0}|${game.syncMax}`;
  setHtml(el, sig, () => {
    const tabs = TABS.map((t) => `<button class="role-tab ${t.id === tab ? 'active' : ''}" data-action="mtab" data-arg="${t.id}">${t.label}</button>`).join('');
    const title = tab === 'zone' && model ? model.zoneName.toUpperCase() : 'MAPPA';
    let body = tab === 'travel' ? worldView(game) : null;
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
