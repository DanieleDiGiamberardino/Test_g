import { $ } from './dom.js';
import { drawHeroPreview } from './HeroPreview.js';
import { drawBust } from './lobby/HeroStage.js';
import { animateLobby } from './lobby/Lobby.js';
import { animateCoop } from './coop/CoopLobby.js';

// Ritratti e anteprime si ridisegnano a ogni frame: sono canvas, il DOM non cambia
export function animatePreviews(game, now, coop) {
  // La lobby co-op copre il Titolo, e in stanza resta aperta anche fuori dal menu
  const team = coop?.ui.open && !coop.playing();
  if (team) animateCoop(coop, now);
  if (game.inMenu) {
    if (!team) animateLobby(now);
    return;
  }
  drawBust($('portrait'), game.hero.classId, game, now);
  if (game.panel === 'role') drawHeroPreview($('role-panel').querySelector('.hero-preview'), game, now);
}
