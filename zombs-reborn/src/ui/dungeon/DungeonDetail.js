import {
  DUNGEON_BOSSES, TELEGRAPHS, DUNGEON_MODIFIERS, DUNGEON_REWARDS, PARTY, ITEM_SETS, ITEM_SLOTS, ITEM_LORE, AFFIXES,
  RARITIES, CP_BANDS, MASTERY, SLOT_STATS, ITEM_LEVEL_SCALING, BASE_ROLL, endgameScale, getXpForLevel, EXPEDITION_BY_ID, getClass } from '../../data/config.js';
import { canRaster } from '../../game/render/sprites/SpriteCache.js';
import { mobReady } from '../../game/render/MobSprite.js';
import { drawMob } from '../../game/render/MobRenderer.js';
import { itemIcon, crestIcon } from '../icons.js';
import { STAT_LABELS, formatStat, percent } from '../role/shared.js';
import { formatNumber } from '../../core/format.js';

const slotName = (id) => ITEM_SLOTS.find((s) => s.id === id).name;

// Forbice delle stat base di un pezzo di quel livello (stessa formula di createItem)
function statRange(slot, level) {
  return Object.entries(SLOT_STATS[slot]).map(([key, base]) => {
    const mult = RARITIES.legendary.mult;
    if (BASE_ROLL.fixedStats.includes(key)) return `${STAT_LABELS[key]} ${formatStat(key, key === 'speed' ? Math.round(base * mult) : base * mult)}`;
    const full = base * mult * (1 + ITEM_LEVEL_SCALING * (level - 1)) * (key === 'hp' || key === 'attack' ? endgameScale(level) : 1);
    return `${STAT_LABELS[key]} ${formatNumber(full * BASE_ROLL.min)}–${formatNumber(full * (BASE_ROLL.min + BASE_ROLL.spread))}`;
  }).join(' • ');
}

function bestOwned(game, setId, slot) {
  const levels = [...game.inventory, ...Object.values(game.equipped)]
    .filter((i) => i?.setId === setId && i.slot === slot).map((i) => i.level);
  return levels.length ? Math.max(...levels) : null;
}

function lootHtml(game, e, piece) {
  const set = ITEM_SETS[e.setId];
  const pieces = Object.entries(set.pieces).map(([slot, name]) => {
    const owned = bestOwned(game, set.id, slot);
    const have = owned === null ? 'Mancante' : `Posseduto Lv.${owned}`;
    return `
      <button class="set-piece ${piece === slot ? 'on' : ''} ${owned >= e.level ? 'owned' : ''}" data-action="dpiece" data-arg="${slot}"
        title="${name} — ${slotName(slot)} Lv.${e.level}&#10;${statRange(slot, e.level)}&#10;${have}">
        ${itemIcon({ slot, setId: set.id, rarity: set.rarity }, game.hero.classId)}<small>${slotName(slot)}</small>
      </button>`;
  }).join('');
  const preview = piece
    ? `<div class="piece-preview">
         <strong>${set.pieces[piece]}</strong>
         <span>Leggendario • ${slotName(piece)} • Lv.${e.level} • ${RARITIES.legendary.affixes} affissi (almeno 1 esclusivo)</span>
         <span>${statRange(piece, e.level)}</span>
         ${ITEM_LORE[set.pieces[piece]] ? `<em>${ITEM_LORE[set.pieces[piece]]}</em>` : ''}
       </div>`
    : '';
  const bonuses = set.bonuses.map((b) => `<li>(${b.count} pezzi) ${b.desc}</li>`).join('');
  const affixes = Object.values(AFFIXES).filter((a) => a.dungeonOnly)
    .map((a) => `<span>+${percent(a.min)}–${percent(a.max)} ${a.name}</span>`).join('');
  return `
    <section class="loot-box">
      <h3>BOTTINO ESCLUSIVO — ${set.name}</h3>
      <div class="set-preview">${pieces}</div>
      ${preview}
      <ul>${bonuses}</ul>
      <div class="affix-chips">${affixes}</div>
      <p class="hint">${DUNGEON_REWARDS.items} oggetti Rari o migliori, ognuno pezzo del Set al ${Math.round(e.setChance * 100)}% • ${formatNumber(e.gold)} Oro • ${formatNumber(e.fragments)} ◆ • ${formatNumber(getXpForLevel(e.level) * e.xpShare)} XP</p>
    </section>`;
}

// Tre fasce di Potenza: quelle già raggiunte sono accese
function cpHtml(game, e) {
  const { cp } = game.hero.stats;
  const rows = CP_BANDS.map((b) => {
    const need = Math.round(e.recommendedCp * b.ratio);
    return `<li class="${cp >= need ? 'reached' : ''}"><b>${b.name}</b><span>CP ${formatNumber(need)} (${Math.round(b.ratio * 100)}%)</span><small>${b.desc}</small></li>`;
  }).join('');
  return `
    <section class="cp-bands">
      <h3>POTENZA CONSIGLIATA ${formatNumber(e.recommendedCp)} • la tua ${formatNumber(cp)}</h3>
      <ul>${rows}</ul>
      <p class="hint">Maestria Attiva (+${MASTERY.bonus * 100}% Oro e ◆, un oggetto in più): ${Math.round(MASTERY.ratio * 100)}% giocato a mano, ${MASTERY.perfectDodges} schivate perfette, ${MASTERY.interrupts} interruzione.</p>
    </section>`;
}

function partyHtml(game) {
  const empty = Array.from({ length: PARTY.maxSize - 1 }, () => `
    <div class="party-slot"><span>Slot libero</span><span title="Co-op online in arrivo"><button class="game-btn" disabled>Invita</button></span></div>`).join('');
  return `
    <section class="party-bar">
      <div class="party-slot you"><span>${getClass(game.hero.classId).name}</span><b>Lv.${game.hero.level}</b></div>${empty}
    </section>
    <p class="hint">Puoi affrontare la spedizione anche da solo.</p>`;
}

export function detailHtml(game, e, { piece, state }) {
  const boss = DUNGEON_BOSSES[e.id];
  const attacks = [...new Set(boss.moves)].map((k) => `${TELEGRAPHS[k].name}${TELEGRAPHS[k].interruptible ? ' (interrompibile)' : ''}`).join(' • ');
  const mods = e.modifiers.map((id) => `<li><b>${DUNGEON_MODIFIERS[id].name}</b><span>${DUNGEON_MODIFIERS[id].desc}</span></li>`).join('');
  const danger = game.hero.level < e.level ? `<b class="danger-badge">PERICOLO — Lv. consigliato ${e.level}</b>` : '';
  const enter = game.dungeon
    ? '<button class="game-btn btn-red" data-action="dquit">ABBANDONA</button>'
    : `<button class="game-btn btn-green" data-action="denter" data-arg="${e.id}" ${state.key === 'locked' ? 'disabled' : ''}>${state.key === 'locked' ? `BLOCCATO: completa la precedente o raggiungi il Lv. ${e.level}` : 'ENTRA NEL DUNGEON'}</button>`;
  return `
    <div class="ddetail-body">
      <div class="dhero" style="--theme:${e.theme.ring};background:${e.theme.floor}">
        <span class="dhero-crest">${crestIcon(e.id)}</span>
        <div><h3>${e.name}</h3><span>Lv. ${e.level} • ${e.duration} secondi • ${state.label}</span></div>
        ${danger}
      </div>
      <div class="boss-row">
        <canvas class="boss-preview" width="120" height="110"></canvas>
        <div><strong>${boss.name}</strong><span>${attacks}</span><ul class="modifier-list">${mods}</ul></div>
      </div>
      ${cpHtml(game, e)}
      ${e.mode === 'team' ? partyHtml(game) : ''}
      ${lootHtml(game, e, piece)}
    </div>
    <div class="ddetail-foot">
      <button class="game-btn repeat-btn ${game.dungeonRepeat ? 'btn-gold' : ''}" data-action="drepeat" title="Dopo la vittoria rientra da solo in AFK">${game.dungeonRepeat ? '☑' : '☐'} Ripeti</button>
      ${enter}
    </div>`;
}

export function drawBossPreview(canvas, id, tries = 0) {
  if (!canvas || (canvas.dataset.boss === id && !tries)) return;
  canvas.dataset.boss = id;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const def = { ...DUNGEON_BOSSES[id], art: id, isBoss: false, level: EXPEDITION_BY_ID[id].level };
  drawMob(ctx, {
    def, radius: 24, x: canvas.width / 2, y: canvas.height - 23, angle: Math.PI / 2,
    state: 'idle', homeX: 0, attackAnim: 0, hitFlash: 0, hp: 1, maxHp: 1,
  }, 0, null);
  // I pezzi arrivano in modo asincrono: si ridisegna finché non ci sono tutti
  if (canRaster() && !mobReady(def) && tries < 20 && canvas.dataset.boss === id) setTimeout(() => drawBossPreview(canvas, id, tries + 1), 60);
}
