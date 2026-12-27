// Guardaroba nella scheda Equip: aspetti sbloccati dell'account, scelta dell'eroe, anteprima dal vivo
import { LOOK_SLOTS, LOOK_SLOT_NAMES, LOOK_CATALOG, SET_LOOKS, BANDS, lookName, parseLook } from '../../data/gearLooks.js';
import { RARITIES, RARITY_ORDER } from '../../data/items.js';
import { canRestyle, ownedLooks } from '../../game/WardrobeSystem.js';
import { lookSvg } from '../../game/render/art/heroManifest.js';
import { buildUi } from '../buildState.js';

const thumbs = new Map();

function optionsOf(slot, id) {
  const look = parseLook(id) || {};
  if (slot === 'weapon') return { weapon: look.rarity, wband: look.band };
  if (slot === 'helm') return { helm: look.rarity, hband: look.band, hset: look.setId };
  return { armor: look.rarity, aband: look.band, aset: look.setId };
}

// Immagine e non SVG in linea: gli id dei gradienti si ripeterebbero tra una miniatura e l'altra
function thumb(slot, classId, id) {
  const key = `${classId}|${slot}|${id}`;
  if (!thumbs.has(key)) thumbs.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(lookSvg(slot, classId, optionsOf(slot, id)))}`);
  return `<img src="${thumbs.get(key)}" alt="" draggable="false">`;
}

function choice(game, slot, id, owned, locked) {
  const { classId } = game.hero;
  const on = game.transmog[slot] === id;
  const has = owned.includes(id);
  const name = lookName(slot, id, classId);
  const title = has ? name : `${name} — non ancora ottenuto`;
  return `<button class="look ${on ? 'on' : ''} ${has ? '' : 'locked'}" data-action="wpick" data-arg="${slot}:${id}" title="${title}" aria-pressed="${on}" ${has && !locked ? '' : 'disabled'}>${thumb(slot, classId, id)}</button>`;
}

function grids(game, slot, locked) {
  const owned = ownedLooks(game, slot);
  const list = (ids) => ids.map((id) => choice(game, slot, id, owned, locked)).join('');
  // Una riga per rarità, una colonna per fascia
  const bands = BANDS.map((b) => `<span class="look-band" title="dal Lv. ${b.min}">${b.name}</span>`).join('');
  const rows = RARITY_ORDER.map((rarity) => `<span class="look-rarity" style="--rar:${RARITIES[rarity].color}">${RARITIES[rarity].name}</span>${list(BANDS.map((_, band) => `${rarity}.${band}`))}`).join('');
  const sets = slot === 'weapon' ? '' : `
    <h4>Set</h4>
    <div class="look-grid sets">${list(SET_LOOKS.map((id) => `set.${id}`))}</div>`;
  return `
    <div class="look-grid tiers"><span></span>${bands}${rows}</div>${sets}`;
}

export function wardrobeHtml(game) {
  const slot = LOOK_SLOTS.includes(buildUi.wardrobeSlot) ? buildUi.wardrobeSlot : 'weapon';
  const locked = !canRestyle(game);
  const off = locked ? 'disabled' : '';
  const t = game.transmog;
  const tabs = LOOK_SLOTS.map((id) => `
    <button class="role-tab ${id === slot ? 'active' : ''}" data-action="wslot" data-arg="${id}">
      ${LOOK_SLOT_NAMES[id]} <small>${ownedLooks(game, id).length}/${LOOK_CATALOG[id].length}</small>
    </button>`).join('');
  return `
    <div class="wardrobe-head">
      <button class="game-btn" data-action="wclose">‹ EQUIP</button>
      <h3>GUARDAROBA <span class="shared-tag">Condiviso tra gli eroi</span></h3>
    </div>
    ${locked ? '<p class="hint">In Spedizione l’aspetto non si cambia.</p>' : '<p class="hint">Cambia solo l’aspetto: statistiche, set e potenziamenti restano quelli dell’equipaggiamento.</p>'}
    <div class="wardrobe" data-slot="${slot}">
      <aside>
        <canvas class="hero-preview" width="200" height="200"></canvas>
        <p class="look-current">${t[slot] ? lookName(slot, t[slot], game.hero.classId) : 'Come l’oggetto indossato'}</p>
        <button class="game-btn ${t.hideHelm ? 'btn-gold' : ''}" data-action="whelm" aria-pressed="${t.hideHelm}" ${off}>${t.hideHelm ? '☑' : '☐'} Nascondi Elmo</button>
        <button class="game-btn" data-action="wreset" data-arg="${slot}" ${!locked && (t[slot] || (slot === 'helm' && t.hideHelm)) ? '' : 'disabled'} title="Torna all’aspetto dell’oggetto indossato">Ripristina ${LOOK_SLOT_NAMES[slot]}</button>
        <button class="game-btn" data-action="wreset" data-arg="all" ${!locked && (t.hideHelm || LOOK_SLOTS.some((s) => t[s])) ? '' : 'disabled'}>Ripristina tutto</button>
      </aside>
      <section>
        <nav class="role-tabs">${tabs}</nav>
        ${grids(game, slot, locked)}
      </section>
    </div>`;
}
