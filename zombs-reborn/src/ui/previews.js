import { $ } from './dom.js';
import { drawClassPreview, drawHeroPreview } from './HeroPreview.js';
import { animateLobby } from './lobby/Lobby.js';

// Ritratti e anteprime si ridisegnano a ogni frame: sono canvas, il DOM non cambia
export function animatePreviews(game, now) {
  if (game.inMenu) {
    animateLobby(now);
    return;
  }
  drawClassPreview($('portrait'), game.hero.classId, game, now, { scale: 1.05, attack: false, lift: -18 });
  if (game.panel === 'role') drawHeroPreview($('role-panel').querySelector('.hero-preview'), game, now);
}
