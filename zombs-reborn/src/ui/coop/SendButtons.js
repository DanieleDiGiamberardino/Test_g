// "Invia a [Nome]" sulle card degli oggetti, solo in squadra
import { INVENTORY_SIZE } from '../../data/config.js';

const mates = (game) => (game.net?.room?.players || []).filter((p) => p.id !== game.net.you && p.connected);

// Entra nelle firme degli overlay: i pulsanti seguono chi c'è e quanto ha lo zaino pieno
export const sendSignature = (game) => mates(game).map((p) => `${p.id}:${p.bag >= INVENTORY_SIZE}`).join(',');

export function sendButtons(game, item) {
  return mates(game).map((p) => {
    const why = item.locked ? 'Oggetto bloccato' : p.bag >= INVENTORY_SIZE ? 'Zaino pieno' : '';
    return `<button class="game-btn send-btn" data-action="csend" data-arg="${item.uid}:${p.id}" ${why ? `disabled title="${why}"` : ''}>Invia a ${p.name}</button>`;
  }).join('');
}
