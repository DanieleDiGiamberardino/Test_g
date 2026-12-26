// Scuderia nella scheda Falò: compra il primo destriero e scegli quale montare
import { MOUNTS } from '../../data/mounts.js';
import { heroMounts, selectedMount } from '../../game/MountSystem.js';

export function stableHtml(game) {
  const owned = heroMounts(game);
  const chosen = selectedMount(game);
  const rows = MOUNTS.map((m) => {
    let action = '<button class="game-btn" disabled>BLOCCATO</button>';
    if (owned.includes(m.id)) {
      action = m.id === chosen ? '<button class="game-btn btn-gold" disabled>IN USO</button>'
        : `<button class="game-btn" data-action="mountpick" data-arg="${m.id}">SCEGLI</button>`;
    } else if (m.price) {
      action = `<button class="game-btn btn-green" data-action="mountbuy" data-arg="${m.id}" ${game.gold >= m.price ? '' : 'disabled'}>${m.price} Oro</button>`;
    }
    return `<li class="stable-row ${owned.includes(m.id) ? '' : 'locked'}"><i style="background:${m.coat[0]};border-color:${m.mane}"></i>
      <span><strong>${m.name}</strong><small>${owned.includes(m.id) ? 'Tuo per tutti gli eroi' : m.hint}</small></span>${action}</li>`;
  }).join('');
  return `<h3 class="stable-title">Scuderia <small>[H] monta e smonta</small></h3><ul class="stable">${rows}</ul>`;
}
