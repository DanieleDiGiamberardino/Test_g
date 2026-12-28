// Scheda Stalla: compra le cavalcature e scegli quale montare
import { MOUNTS } from '../../data/mounts.js';
import { heroMounts, selectedMount, mountReady, canBuyMount } from '../../game/MountSystem.js';
import { formatNumber } from '../../core/format.js';

const speed = (m) => `Velocità +${Math.round((m.offRoad - 1) * 100)}% · +${Math.round((m.road - 1) * 100)}% su strada`;
const priceText = (m) => `${formatNumber(m.gold)} Oro${m.sigils ? ` + ${m.sigils} Sigilli` : ''}`;

function action(game, m, owned, chosen) {
  if (owned) {
    return m.id === chosen ? '<button class="game-btn btn-gold" disabled>IN USO</button>'
      : `<button class="game-btn" data-action="mountpick" data-arg="${m.id}">SCEGLI</button>`;
  }
  const ready = mountReady(game, m);
  return `<button class="game-btn ${ready ? 'btn-green' : ''}" data-action="mountbuy" data-arg="${m.id}" ${canBuyMount(game, m) ? '' : 'disabled'}>
    <strong>${ready ? 'COMPRA' : 'BLOCCATO'}</strong><small>${priceText(m)}</small></button>`;
}

function row(game, m, mounts, chosen) {
  const owned = mounts.includes(m.id);
  const note = owned ? 'Tuo per tutti gli eroi' : mountReady(game, m) ? 'Requisito raggiunto' : `Serve: ${m.hint}`;
  return `<li class="stable-row ${owned || mountReady(game, m) ? '' : 'locked'}"><i style="background:${m.coat[0]};border-color:${m.mane}"></i>
    <span><strong>${m.name}</strong><small>${speed(m)}</small><small>${note}</small></span>${action(game, m, owned, chosen)}</li>`;
}

export function stableHtml(game) {
  const mounts = heroMounts(game);
  const chosen = selectedMount(game);
  return `<h3 class="stable-title">Stalla di Lightshire <small>[H] monta e smonta</small></h3>
    <ul class="stable">${MOUNTS.map((m) => row(game, m, mounts, chosen)).join('')}</ul>`;
}
