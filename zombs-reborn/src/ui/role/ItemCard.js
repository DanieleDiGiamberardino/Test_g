import { RARITIES, ITEM_SETS, ITEM_LORE, ITEM_SLOTS, INVENTORY_SIZE, AFFIXES, RELIC_GRADES, getClass } from '../../data/config.js';
import { getSellValue, getItemPower, getSalvageValue } from '../../game/InventorySystem.js';
import { meetsLevel, requiredLevel } from '../../game/StashSystem.js';
import { isReforgeable, getReforgeCost, canReforge } from '../../game/ReforgeSystem.js';
import { scaledStats, getSetCounts } from '../../game/BonusSystem.js';
import { getAffixQuality, getAffixTier, getItemQuality, getQualityTier } from '../../game/AffixSystem.js';
import { getRelicUpgradeCost, canUpgradeRelic, relicDescription } from '../../game/RelicSystem.js';
import { UI_SVGS, itemIcon } from '../icons.js';
import { formatNumber } from '../../core/format.js';
import { STAT_LABELS, formatStat, formatAffix, affixText, affixName, itemColor, setFrame, percent } from './shared.js';

function delta(diff, shown) {
  if (Math.abs(diff) <= 0.0001) return '';
  return `<em class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲ +' : '▼ −'}${shown}</em>`;
}

// `other` = oggetto di confronto; null = nessuna differenza da mostrare
function statRows(game, item, other) {
  const level = game.enhance[item.slot];
  const mine = scaledStats(item, level);
  const theirs = other ? scaledStats(other, level) : {};
  return [...new Set([...Object.keys(mine), ...Object.keys(theirs)])].map((k) => {
    const value = mine[k] || 0;
    const diff = other ? value - (theirs[k] || 0) : 0;
    return `<li><span>${STAT_LABELS[k]}</span><b>${formatStat(k, value)}</b>${delta(diff, formatStat(k, Math.abs(diff)))}</li>`;
  }).join('');
}

function qualityBar(item) {
  const quality = getItemQuality(item);
  if (quality === null) return '';
  const pct = Math.round(quality * 100);
  return `
    <div class="quality" style="--tier:${getQualityTier(quality).color}">
      <span>Qualità ${pct}%</span><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
    </div>`;
}

function reforgeButton(game, item, index) {
  if (item.reforge && item.reforge.index !== index) return '<small class="hint">bloccato</small>';
  const cost = getReforgeCost(item);
  const off = canReforge(game, item, index) ? '' : 'disabled';
  return `<button class="hammer" data-action="reforge" data-arg="${item.uid}:${index}" title="Riforgia" ${off}>${UI_SVGS.hammer}${cost.gold}G ${cost.fragments}◆</button>`;
}

function affixSection(game, item, other, forge) {
  const theirs = Object.fromEntries((other?.affixes || []).map((a) => [a.key, a.value]));
  const canForge = forge && isReforgeable(item);
  const rows = item.affixes.map((a, i) => {
    const tier = getAffixTier(a);
    const diff = other ? a.value - (theirs[a.key] || 0) : 0;
    return `
      <li class="${AFFIXES[a.key].dungeonOnly ? 'dungeon-affix' : ''}" style="--tier:${tier.color}">
        <i class="diamond"></i>
        <span title="${tier.name}">${affixText(a, game.hero.classId)} <small>${Math.round(getAffixQuality(a) * 100)}%</small>${AFFIXES[a.key].dungeonOnly ? ' <b class="dungeon-tag">Dungeon</b>' : ''}</span>
        ${delta(diff, formatAffix(a.key, Math.abs(diff)))}
        ${canForge ? reforgeButton(game, item, i) : ''}
      </li>`;
  }).join('');
  // Affissi che si perderebbero cambiando oggetto
  const lost = Object.keys(theirs).filter((k) => !item.affixes.some((a) => a.key === k)).map((k) => `
    <li class="lost"><i class="diamond"></i><span>${affixName(k, game.hero.classId)}</span>${delta(-theirs[k], formatAffix(k, theirs[k]))}</li>`).join('');
  if (!rows && !lost) return '';
  const pending = canForge && item.reforge?.pending;
  const choice = pending
    ? `<div class="reforge-choice">
         <span>Nuovo affisso: <b style="color:${getAffixTier(pending).color}">${affixText(pending, game.hero.classId)}</b></span>
         <button class="game-btn btn-green" data-action="rkeep" data-arg="${item.uid}">TIENI NUOVO</button>
         <button class="game-btn" data-action="rdiscard" data-arg="${item.uid}">TIENI VECCHIO</button>
       </div>`
    : '';
  const hint = canForge ? `<small class="hint">${item.reforge ? 'Solo un affisso resta riforgiabile.' : 'La prima riforgia blocca gli altri affissi.'}</small>` : '';
  return `<div class="affix-box"><strong>AFFISSI</strong>${hint}<ul>${rows}${lost}</ul>${choice}</div>`;
}

// Fuori dal Guerriero i Set parlano delle abilità nello stesso slot
function bonusText(bonus, classId) {
  if (!bonus.classDesc || classId === 'warrior') return bonus.desc;
  const { skills } = getClass(classId);
  return bonus.classDesc.replace(/\{(r?)(\d)\}/g, (_, rune, n) => (rune ? skills[n - 1].variants[0].name : skills[n - 1].name));
}

function setBlock(game, item, equipped) {
  const set = ITEM_SETS[item.setId];
  if (!set) return '';
  const total = Object.keys(set.pieces).length;
  const count = getSetCounts(game.equipped)[set.id] || 0;
  const after = equipped ? count : getSetCounts({ ...game.equipped, [item.slot]: item })[set.id] || 0;
  const preview = after !== count ? ` → ${after}/${total} se equipaggiato` : '';
  const pieces = Object.entries(set.pieces)
    .map(([slot, name]) => `<li class="${game.equipped[slot]?.setId === set.id ? 'on' : ''}">${name}</li>`).join('');
  const bonuses = set.bonuses.map((b) => `<li class="${count >= b.count ? 'on' : ''}">(${b.count} pezzi) ${bonusText(b, game.hero.classId)}</li>`).join('');
  return `<div class="set-box"><strong>${set.name} — ${count}/${total}${preview}</strong><ul class="set-pieces">${pieces}</ul><ul>${bonuses}</ul></div>`;
}

// Pezzi passati tra eroi: origine degli affissi +Skill e livello richiesto
function notes(game, item) {
  const { classId } = game.hero;
  const origin = item.originClass && item.originClass !== classId ? getClass(item.originClass).name : null;
  const skills = origin ? item.affixes.filter((a) => AFFIXES[a.key].skill)
    .map((a) => `<p class="item-note">Skill ${origin} → qui: ${affixName(a.key, classId)}</p>`).join('') : '';
  return meetsLevel(game, item) ? skills : `${skills}<p class="item-note warn">Richiede Lv. ${requiredLevel(item)}</p>`;
}

function actions(game, item, equipped) {
  if (equipped) {
    const full = game.inventory.length >= INVENTORY_SIZE;
    return `<button class="game-btn" data-action="unequip" data-arg="${item.slot}" ${full ? 'disabled title="Zaino pieno"' : ''}>RIMUOVI</button>`;
  }
  const off = item.locked ? 'disabled title="Oggetto bloccato"' : '';
  const low = meetsLevel(game, item) ? '' : `disabled title="Richiede Lv. ${requiredLevel(item)}"`;
  return `
    <button class="game-btn btn-green" data-action="equip" data-arg="${item.uid}" ${low}>EQUIPAGGIA</button>
    <button class="game-btn btn-gold" data-action="sell" data-arg="${item.uid}" ${off}>VENDI ${getSellValue(item)}G</button>
    <button class="game-btn" data-action="salvage" data-arg="${item.uid}" ${off}>SMONTA ${getSalvageValue(game, item)}◆</button>`;
}

function relicBlock(game, item, other, interactive) {
  const cost = getRelicUpgradeCost(item);
  const next = cost === null ? '' : `<p class="hint">Grado ${RELIC_GRADES.roman[item.grade]}: ${relicDescription({ ...item, grade: item.grade + 1 })}</p>`;
  const button = !interactive || cost === null ? ''
    : `<button class="game-btn btn-gold" data-action="relicup" data-arg="${item.uid}" ${canUpgradeRelic(game, item) ? '' : 'disabled'}>GRADO ${RELIC_GRADES.roman[item.grade]} — ${cost}◆</button>`;
  const current = other?.slot === 'relic' ? `<p class="hint">Ora indossi: ${other.name} — ${relicDescription(other)}</p>` : '';
  return `<div class="affix-box"><strong>EFFETTO</strong><p>${relicDescription(item)}</p>${next}${current}${button}</div>`;
}

// `interactive` = card con lucchetto, riforgia e azioni; `other` = pezzo con cui confrontare
export function itemCardHtml(game, item, { equipped = false, other = null, interactive = true } = {}) {
  const slot = ITEM_SLOTS.find((s) => s.id === item.slot);
  const relic = item.slot === 'relic';
  const detail = relic ? `Grado ${RELIC_GRADES.roman[item.grade - 1]}` : `Lv.${item.level} • Potenza ${formatNumber(getItemPower(item))}`;
  const plus = game.enhance[item.slot] ? ` • Slot +${game.enhance[item.slot]}` : '';
  const lock = interactive
    ? `<button class="icon-btn lock-btn ${item.locked ? 'on' : ''}" data-action="lock" data-arg="${item.uid}" title="${item.locked ? 'Sblocca' : 'Blocca'}">${item.locked ? UI_SVGS.lock : UI_SVGS.unlock}</button>`
    : '';
  const lore = ITEM_LORE[item.name] ? `<p class="lore">${ITEM_LORE[item.name]}</p>` : '';
  return `
    <article class="item-card rar-${item.rarity} ${item.setId ? 'set' : ''}" style="--rar:${itemColor(item)}${setFrame(item)}">
      <header>
        <span class="card-ico">${itemIcon(item, game.hero.classId)}</span>
        <div>
          <strong>${item.name}</strong>
          <span class="hint">${RARITIES[item.rarity].name} • ${slot.name} • ${detail}${plus}</span>
        </div>
        ${lock}
      </header>
      ${equipped ? '<b class="badge">Equipaggiato</b>' : ''}
      ${qualityBar(item)}
      ${notes(game, item)}
      ${relic ? relicBlock(game, item, other, interactive)
        : `<ul class="stat-list">${statRows(game, item, other)}</ul>${affixSection(game, item, other, interactive)}`}
      ${setBlock(game, item, equipped)}
      ${lore}
      ${interactive ? `<div class="detail-actions">${actions(game, item, equipped)}</div>` : ''}
    </article>`;
}
