// Arte del Design System «Forgia»: cornici, trame e scene come SVG, consegnate al CSS in variabili `--art-*`.
// Sono immagini: si rasterizzano una volta, hanno gradienti propri e non pesano sul DOM. Niente casualità
import { alcove, chamber, hall, pedestal } from './hall.js';
import { HUD_ART, bakeHudArt } from './hudArt.js';
import { ITEM_ART } from './itemArt.js';

const stops = (list) => list.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('');
export const linear = (id, list, axis = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${axis}>${stops(list)}</linearGradient>`;

export const IRON = [[0, '#74777e'], [0.18, '#4a4d54'], [0.6, '#2c2e34'], [1, '#17181c']];
export const BRASS = [[0, '#f0d9a2'], [0.3, '#b78e4b'], [0.7, '#7a5726'], [1, '#3f2a10']];

const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`;

// Un rivetto: sede scura, testa bombata, punto di luce in alto a sinistra
const rivet = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y + 0.8}" r="${r + 1.2}" fill="#000" fill-opacity="0.6"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#b)"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.34}" fill="#fff6dc"/>`;
const ring = (inset, stroke, width = 1, r = 0) => `<rect x="${inset}" y="${inset}" width="${96 - inset * 2}" height="${96 - inset * 2}" rx="${r}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const four = (draw) => [[0, 0, 1, 1], [96, 0, -1, 1], [0, 96, 1, -1], [96, 96, -1, -1]].map(([x, y, sx, sy]) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${draw}</g>`).join('');

// Cornice pesante: banda di ferro a doppio smusso, filetto d'ottone nel solco, piastre angolari bullonate
function heavy() {
  const plate = '<path d="M1 1H31L31 9L25 15H15V25L9 31H1Z" fill="url(#b)" stroke="#0a0806" stroke-width="1.6"/><path d="M3 3H28.5V8L23.5 12.6H12.6V23.5L8 28.5H3Z" fill="none" stroke="#fbe9bd" stroke-opacity="0.45"/><path d="M15 25V15H25" fill="none" stroke="#1a0f04" stroke-opacity="0.8" stroke-width="1.4"/>';
  return svg(96, 96, `<defs>${linear('i', IRON)}${linear('b', BRASS, 'x1="0" y1="0" x2="1" y2="1"')}</defs>
    <path fill-rule="evenodd" d="M0 0H96V96H0ZM13 13V83H83V13Z" fill="url(#i)"/>
    ${ring(0.8, '#050506', 1.6)}${ring(2.4, '#a5a9b2', 1)}${ring(5.6, '#08080a', 2.2)}${ring(7.2, '#b78e4b', 1.4)}${ring(8.6, '#2a1c0b', 1)}${ring(12.2, '#050506', 2.4)}${ring(13.6, '#6a6d75', 0.7)}
    ${four(plate)}${[[8, 8], [88, 8], [8, 88], [88, 88]].map(([x, y]) => rivet(x, y)).join('')}`);
}
// Cornice media: ferro battuto coi soli rivetti
function iron() {
  return svg(96, 96, `<defs>${linear('i', IRON)}${linear('b', BRASS, 'x1="0" y1="0" x2="1" y2="1"')}</defs>
    <path fill-rule="evenodd" d="M0 0H96V96H0ZM10 10V86H86V10Z" fill="url(#i)"/>
    ${ring(0.8, '#050506', 1.6)}${ring(2.2, '#8f939c', 0.9)}${ring(9, '#050506', 2)}${ring(10.4, '#5b5e66', 0.6)}
    ${four('<path d="M1 1H19L10 10V19L1 19Z" fill="#3b3e45" stroke="#08080a"/>')}${[[6.4, 6.4], [89.6, 6.4], [6.4, 89.6], [89.6, 89.6]].map(([x, y]) => rivet(x, y, 2.6)).join('')}`);
}
// Filo d'ottone con smusso: bottoni, castoni, targhe
function brass(tones, light) {
  return svg(96, 96, `<defs>${linear('b', tones)}</defs>
    <path fill-rule="evenodd" d="M12 0H84L96 12V84L84 96H12L0 84V12ZM16 8L8 16V80L16 88H80L88 80V16L80 8Z" fill="url(#b)"/>
    <path d="M12 0.8H84L95.2 12V84L84 95.2H12L0.8 84V12Z" fill="none" stroke="#070504" stroke-width="1.6"/>
    <path d="M13 3H83L93 13V83" fill="none" stroke="${light}" stroke-opacity="0.75" stroke-width="1.2"/><path d="M13 3L3 13V83" fill="none" stroke="${light}" stroke-opacity="0.5" stroke-width="1.2"/>
    <path d="M16 8H80L88 16V80L80 88H16L8 80V16Z" fill="none" stroke="#070504" stroke-width="2"/>`);
}
// Orlo di pergamena: bruciato e irregolare
function parchment() {
  const edge = 'M4 7L14 3L27 6L41 2L55 5L70 3L82 6L92 4L94 15L91 28L94 42L92 56L94 70L91 82L93 92L81 94L68 91L54 94L40 92L26 94L13 91L4 93L2 81L5 68L2 54L4 40L2 27L5 15Z';
  return svg(96, 96, `<path d="${edge}" fill="#3d2f1f" stroke="#120b05" stroke-width="3"/><path d="${edge}" fill="none" stroke="#8a6a3c" stroke-opacity="0.55" stroke-width="1" transform="translate(48 48) scale(0.94) translate(-48 -48)"/>`);
}
// Rilievo di superficie: rumore illuminato dall'alto a sinistra. Il piano resta trasparente, luci e ombre si
// posano sul colore di sotto: così la materia non lo ingrigisce
const relief = (id, freq, octaves, seed, depth, light, dark) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/><feDiffuseLighting lighting-color="#fff" surfaceScale="${depth}" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>
  <feColorMatrix in="l" values="0 0 0 0 1 0 0 0 0 0.93 0 0 0 0 0.8 ${light} 0 0 0 ${-light * 0.78}" result="hi"/><feColorMatrix in="l" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-dark} 0 0 0 ${dark * 0.75}" result="lo"/><feMerge><feMergeNode in="lo"/><feMergeNode in="hi"/></feMerge></filter>`;
const grain = (size, ...spec) => svg(size, size, `${relief('n', ...spec)}<rect width="${size}" height="${size}" filter="url(#n)"/>`);
// Solco inciso: ombra e, un filo più in basso, la luce sul labbro
const groove = (d, w = 2) => `<path d="${d}" fill="none" stroke="#050403" stroke-opacity="0.85" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#ffe9c4" stroke-opacity="0.3" stroke-width="${w * 0.6}" transform="translate(${w * 0.7} ${w * 0.7})"/>`;

// Lastra d'ardesia: spigolo scalpellato, riquadro inciso, crepe e scheggiature, bordi in ombra
function slab(framed) {
  const panel = 'M27 15H277L289 27V453L277 465H27L15 453V27Z';
  const cracks = 'M292 88L268 96L259 112L240 117M12 372L30 366L41 380L58 383L66 396M205 468L199 451L208 438M12 60L22 66L25 80';
  const chips = 'M0 150L6 156L4 171L0 176ZM304 300L296 306L298 322L304 330ZM96 480L104 473L121 475L127 480ZM210 0L216 6L232 4L236 0Z';
  return svg(304, 480, `<defs>${linear('s', [[0, '#5a4d43'], [0.3, '#3a312b'], [0.7, '#241e1b'], [1, '#14100e']], 'x1="0.1" y1="0" x2="0.6" y2="1"')}<radialGradient id="v" cx="0.45" cy="0.34" r="0.78"><stop offset="0.35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.72"/></radialGradient>${relief('r', 0.035, 5, 9, 4.4, 0.75, 1.15)}${relief('q', 0.6, 2, 3, 1.3, 0.5, 0.8)}</defs>
    <rect width="304" height="480" fill="url(#s)"/><rect width="304" height="480" filter="url(#r)"/><rect width="304" height="480" filter="url(#q)"/>
    <path d="${panel}" fill="#000" fill-opacity="0.22"/><rect width="304" height="480" fill="url(#v)"/>
    ${framed ? groove(panel, 2) : ''}${groove(cracks, 1.7)}<path d="${chips}" fill="#0a0807" stroke="#ffe9c4" stroke-opacity="0.25"/>
    <path d="M1.5 480V1.5H304" fill="none" stroke="#ffe9c4" stroke-opacity="0.4" stroke-width="2"/><path d="M302.5 0V478.5H0" fill="none" stroke="#000" stroke-opacity="0.8" stroke-width="3"/>`, ' preserveAspectRatio="none"');
}
// Piastra di ferro: martellata, graffiata, con un riflesso di taglio
function plate() {
  const scratches = 'M40 14L92 9M120 96L190 88M210 22L262 15M14 70L38 66M150 40L171 37M230 74L276 67M66 58L84 55';
  return svg(282, 106, `<defs>${linear('p', [[0, '#676c76'], [0.35, '#3d4047'], [0.75, '#23252a'], [1, '#121316']])}<linearGradient id="k" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0.3" stop-color="#fff" stop-opacity="0"/><stop offset="0.44" stop-color="#e9eeff" stop-opacity="0.2"/><stop offset="0.52" stop-color="#fff" stop-opacity="0"/></linearGradient>${relief('h', 0.075, 2, 5, 3.4, 0.9, 1.3)}${relief('q', 0.7, 2, 3, 1.2, 0.5, 0.7)}</defs>
    <rect width="282" height="106" fill="url(#p)"/><rect width="282" height="106" filter="url(#h)"/><rect width="282" height="106" filter="url(#q)"/><rect width="282" height="106" fill="url(#k)"/>
    ${groove(scratches, 1)}<path d="M1 106V1H282" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/><path d="M281 0V105H0" fill="none" stroke="#000" stroke-opacity="0.75" stroke-width="3"/>`, ' preserveAspectRatio="none"');
}

// Ghiera tonda con otto rivetti, per ritratti e stemmi
function bezel() {
  const rivets = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return rivet(+(64 + Math.cos(a) * 56).toFixed(1), +(64 + Math.sin(a) * 56).toFixed(1), 2.7); }).join('');
  return svg(128, 128, `<defs>${linear('i', IRON, 'x1="0.15" y1="0" x2="0.85" y2="1"')}${linear('b', BRASS, 'x1="0.1" y1="0" x2="0.9" y2="1"')}</defs>
    <circle cx="64" cy="64" r="56" fill="none" stroke="url(#i)" stroke-width="13"/><circle cx="64" cy="64" r="62.8" fill="none" stroke="#050506" stroke-width="1.8"/><circle cx="64" cy="64" r="61" fill="none" stroke="#a5a9b2" stroke-opacity="0.6"/>
    <circle cx="64" cy="64" r="49.4" fill="none" stroke="url(#b)" stroke-width="3.6"/><circle cx="64" cy="64" r="47" fill="none" stroke="#050506" stroke-width="2.4"/><circle cx="64" cy="64" r="51.8" fill="none" stroke="#050506" stroke-width="1"/>${rivets}`);
}
// Ceralacca: colata irregolare, disco timbrato al centro
function seal() {
  const blob = 'M60 5C74 2 82 11 93 15C106 20 112 31 112 44C119 55 115 68 110 78C108 92 96 100 84 104C74 115 58 116 47 109C33 110 20 102 15 90C5 82 3 68 8 56C5 42 13 29 24 23C32 11 46 9 60 5Z';
  return svg(120, 120, `<defs><radialGradient id="w" cx="0.36" cy="0.28" r="0.85"><stop offset="0" stop-color="#e2564f"/><stop offset="0.4" stop-color="#a81f2a"/><stop offset="1" stop-color="#4c0c14"/></radialGradient>${linear('c', [[0, '#6b111b'], [1, '#b02a34']], 'x1="0" y1="0" x2="1" y2="1"')}</defs>
    <path d="${blob}" fill="#000" fill-opacity="0.5" transform="translate(2 4)"/><path d="${blob}" fill="url(#w)" stroke="#26050a" stroke-width="2.5"/>
    <path d="M22 40C28 24 42 15 58 13" fill="none" stroke="#ffc9ba" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="41" fill="url(#c)" stroke="#3a0810" stroke-width="3"/><circle cx="60" cy="60" r="43.4" fill="none" stroke="#ff9e8e" stroke-opacity="0.35" stroke-width="1.6"/><circle cx="60" cy="60" r="36" fill="none" stroke="#3a0810" stroke-opacity="0.8" stroke-width="1.6" stroke-dasharray="3 3"/>`, ' preserveAspectRatio="none"');
}
// Fregio sotto i titoli: due lame e una gemma
const divider = () => svg(360, 20, `<defs>${linear('b', BRASS)}</defs><path d="M4 10L150 6.5L164 10L150 13.5ZM356 10L210 6.5L196 10L210 13.5Z" fill="url(#b)" stroke="#070504"/><path d="M180 1L191 10L180 19L169 10Z" fill="#7d1620" stroke="url(#b)" stroke-width="2.4"/><path d="M180 4.5L186.5 10H173.5Z" fill="#ff9a8a" fill-opacity="0.7"/>`);

export const FORGE_ART = {
  'frame-heavy': heavy(),
  'frame-iron': iron(),
  'frame-brass': brass(BRASS, '#fff3d0'),
  'frame-steel': brass(IRON, '#c9ccd4'),
  'frame-parch': parchment(),
  'grain-iron': grain(192, 0.5, 3, 4, 1.5, 0.7, 1),
  slab: slab(true),
  stone: slab(false),
  plate: plate(),
  bezel: bezel(),
  seal: seal(),
  divider: divider(),
  hall: hall(),
  chamber: chamber(),
  alcove: alcove(),
  pedestal: pedestal(),
  ...HUD_ART,
  ...ITEM_ART,
};

const encode = (source) => `data:image/svg+xml,${encodeURIComponent(source.replace(/>\s+</g, '><'))}`;
export const dataUri = (source) => `url("${encode(source)}")`;
export const forgeCss = () => `:root{${Object.entries(FORGE_ART).map(([name, source]) => `--art-${name}:${dataUri(source)};`).join('')}}`;

// Una volta sola, prima del primo disegno (main.js)
export function installForge(doc = document) {
  const style = doc.createElement('style');
  style.id = 'forge-art';
  style.textContent = forgeCss();
  doc.head.append(style);
  bakeHudArt(Object.fromEntries(Object.entries(FORGE_ART).map(([name, source]) => [name, encode(source)])), doc).catch(() => {});
}
