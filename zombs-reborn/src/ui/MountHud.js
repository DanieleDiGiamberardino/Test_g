// Pulsante del destriero accanto alla barra
import { $, setHtml } from './dom.js';
import { UI_SVGS } from './icons.js';
import { selectedMount } from '../game/MountSystem.js';
import { MOUNT_BY_ID } from '../data/mounts.js';

export function renderMountHud(game) {
  const btn = $('mount-btn');
  const id = game.hero.mount || selectedMount(game);
  const title = id ? `${MOUNT_BY_ID[id].name} [H]` : 'Nessun destriero: compralo alla Stalla [H]';
  setHtml(btn, `${id}`, () => `${UI_SVGS.mount}<span class="keycap">H</span>`);
  if (btn.title !== title) btn.title = title;
  btn.classList.toggle('on', Boolean(game.hero.mount));
  btn.classList.toggle('none', !id || Boolean(game.dungeon));
}
