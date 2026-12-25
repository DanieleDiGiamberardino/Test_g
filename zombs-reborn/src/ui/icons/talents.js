import { art, shape, line, grad } from './base.js';
import { TALENT_MOTIFS } from './talentMotifs.js';

// Icona di un nodo: sagoma del motivo su un fondo tinto col colore del ramo
export function talentIcon(motif, color) {
  const [material, path, detail] = TALENT_MOTIFS[motif] || TALENT_MOTIFS.star;
  return art('neutral', [
    `<circle cx="32" cy="32" r="29" fill="${color}" fill-opacity="0.28"/>`,
    shape(path, grad(material)),
    detail ? line(detail, '#fff', 2, 0.55) : '',
  ].join(''));
}
