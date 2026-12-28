// Scheda «Mondo»: le regioni di Aldemara, i sentieri e il teletrasporto verso i Portali scoperti
import { ZONES, ENEMY_TYPES, WORLD_NAME } from '../data/config.js';
import { areaLevels, zoneLevels, riskOf } from '../game/DifficultySystem.js';
import { canTravel } from '../game/ZoneSystem.js';
import { PORTALS } from '../game/Portals.js';
import { scopeTag } from './dom.js';

const RISK_NAMES = { easy: 'Facile', ideal: 'Ideale', danger: 'Pericoloso' };
const range = ([lo, hi]) => (lo === hi ? `${lo}` : `${lo}–${hi}`);
const STATUS = { locked: 'Bloccata', walk: 'Raggiungibile a piedi' };

// In squadra teletrasporta solo il Leader
const follower = (game) => Boolean(game.squad) && game.squad.leader !== game.youId;

const portalsOf = (zone) => PORTALS.filter((p) => p.zone === zone.id);
const found = (game, zone) => portalsOf(zone).filter((p) => game.discoveredPortals.includes(p.id)).length;

export function regionState(game, zone) {
  if (found(game, zone)) return 'portal';
  return canTravel(game, zone.id) ? 'walk' : 'locked';
}

// Più Portali nella stessa regione: si dice quanti ne mancano
export function statusText(game, zone) {
  const state = regionState(game, zone);
  if (state !== 'portal') return STATUS[state];
  const all = portalsOf(zone).length;
  return all === 1 ? 'Portale scoperto' : `Portali ${found(game, zone)}/${all}`;
}

export const worldSignature = (game) => [
  game.discoveredPortals, Object.values(ZONES).map((z) => regionState(game, z)), follower(game),
  Object.keys(game.bestiary).join(),
].join('|');

const links = () => {
  const seen = new Set();
  return Object.values(ZONES).flatMap((from) => from.exits.map((e) => [from, ZONES[e.to]]))
    .filter(([a, b]) => {
      const key = [a.id, b.id].sort().join();
      return seen.has(key) ? false : seen.add(key);
    })
    .map(([a, b]) => `<line x1="${a.map.x}" y1="${a.map.y}" x2="${b.map.x}" y2="${b.map.y}"/>`).join('');
};

function bossLine(game, zone) {
  const spawn = zone.spawns.find((s) => ENEMY_TYPES[s.type].isBoss);
  if (!spawn) return '';
  const def = ENEMY_TYPES[spawn.type];
  const done = game.bestiary[spawn.type] > 0 ? ' ✓' : '';
  return `<span class="world-boss ${def.dragon ? 'dragon' : ''}">${def.name} Lv. ${range(areaLevels(game, spawn))}${done}</span>`;
}

function portalButton(game, p) {
  if (!game.discoveredPortals.includes(p.id)) return `<span class="world-unknown" title="${p.name}">${p.short} · da scoprire</span>`;
  const off = game.dungeon || game.hero.dead || follower(game) ? 'disabled' : '';
  return `<button class="game-btn btn-green" data-action="travel" data-arg="${p.id}" title="Teletrasporto: ${p.name}" ${off}>${p.short}</button>`;
}

function regionCard(game, zone) {
  const state = regionState(game, zone);
  const levels = zoneLevels(game, zone);
  const risk = riskOf(game.hero.level, levels);
  const here = zone.id === game.currentZone;
  return `
    <div class="world-node ${state} ${here ? 'here' : ''}" style="left:${zone.map.x}%;top:${zone.map.y}%">
      <strong>${zone.name}</strong>
      <span class="world-state">${here ? 'SEI QUI · ' : ''}${statusText(game, zone)}</span>
      <b class="risk risk-${risk}">Lv. ${range(levels)} · ${RISK_NAMES[risk]}</b>
      ${bossLine(game, zone)}
      ${state === 'locked' ? `<small>${zone.unlock.hint}</small>`
    : `<div class="world-portals">${portalsOf(zone).map((p) => portalButton(game, p)).join('')}</div>`}
    </div>`;
}

export function worldView(game) {
  const note = follower(game) ? 'Il teletrasporto è nelle mani del Leader.' : 'Scopri i Portali passandoci accanto, poi teletrasportati.';
  return `
    <div class="world-map">
      <svg class="world-links" viewBox="0 0 100 100" preserveAspectRatio="none">${links()}</svg>
      ${Object.values(ZONES).map((z) => regionCard(game, z)).join('')}
    </div>
    <p class="hint">${WORLD_NAME} · ${note} ${scopeTag('hero')}</p>`;
}
