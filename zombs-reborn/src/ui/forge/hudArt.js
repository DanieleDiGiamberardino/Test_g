// Ornamenti dell'HUD in partita: ghiera dei globi, telaio della minimappa con la bussola, cresta del Boss, asta
// dello stendardo. Entrano nelle variabili `--art-*` insieme alle cornici della Forgia
const stops = (list) => list.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('');
const linear = (id, list, axis = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${axis}>${stops(list)}</linearGradient>`;
const IRON = [[0, '#8b8f98'], [0.2, '#555962'], [0.6, '#2f3138'], [1, '#17181c']];
const BRASS = [[0, '#f0d9a2'], [0.3, '#b78e4b'], [0.7, '#7a5726'], [1, '#3f2a10']];
const TILT = 'x1="0.15" y1="0" x2="0.85" y2="1"';
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const circle = (r, stroke, width, extra = '') => `<circle cx="66" cy="66" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}"${extra}/>`;
const spin = (n, from, draw) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${from + (i * 360) / n} 66 66)">${draw}</g>`).join('');

// Ghiera dei globi: anello di ferro, filo d'ottone e quattro artigli che stringono il vetro
function orb() {
  const claw = '<path d="M54 1.5H78L74.5 13L66 21L57.5 13Z" fill="url(#b)" stroke="#0a0705" stroke-width="1.8"/><path d="M58 4H74L71.5 11.5L66 17" fill="none" stroke="#fff1c8" stroke-opacity="0.55" stroke-width="1.2"/>';
  const notch = '<path d="M66 3.5V9.5" stroke="#050506" stroke-width="2"/>';
  return svg(132, 132, `<defs>${linear('i', IRON, TILT)}${linear('b', BRASS, TILT)}</defs>
    ${circle(59, 'url(#i)', 11)}${circle(64.8, '#050506', 2)}${circle(62.8, '#c3c7cf', 1, ' stroke-opacity="0.55"')}${spin(24, 7.5, notch)}
    ${circle(54.6, 'url(#b)', 3.4)}${circle(56.8, '#050506', 1.2)}${circle(52.4, '#050506', 2)}${spin(4, 45, claw)}`);
}

// Lettere a tratti: in un'immagine i font della pagina non esistono
const GLYPHS = { N: 'M-3 4V-4L3 4V-4', S: 'M3 -3Q0 -5 -2.6 -3T0 0T2.6 3Q0 5 -3 3', E: 'M3 -4H-2.6V4H3M-2.6 0H2', O: 'M0 -4.2A3.6 4.2 0 1 1 0 4.2A3.6 4.2 0 1 1 0 -4.2Z' };
// Telaio quadrato della minimappa: 188 px fuori, 168 dentro
function compass() {
  const ring = (inset, stroke, width) => `<rect x="${inset}" y="${inset}" width="${188 - inset * 2}" height="${188 - inset * 2}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
  const corner = [[0, 0, 1, 1], [188, 0, -1, 1], [0, 188, 1, -1], [188, 188, -1, -1]].map(([x, y, a, b]) => `<g transform="translate(${x} ${y}) scale(${a} ${b})"><path d="M1 1H27L21 9L12 12L9 21L1 27Z" fill="url(#b)" stroke="#0a0705" stroke-width="1.6"/><path d="M3 3H22" stroke="#fff1c8" stroke-opacity="0.5"/><circle cx="7" cy="7" r="2.6" fill="#2a1c0b"/><circle cx="6.6" cy="6.5" r="1.9" fill="#f0d9a2"/></g>`).join('');
  const tab = ([letter, x, y]) => `<g transform="translate(${x} ${y})"><path d="M-9 -6.5H9L7 6.5H-7Z" fill="#1b1613" stroke="url(#b)" stroke-width="1.5"/><path d="${GLYPHS[letter]}" fill="none" stroke="${letter === 'N' ? '#f6dfa8' : '#b9a98c'}" stroke-width="1.7" transform="scale(0.92)"/></g>`;
  return svg(188, 188, `<defs>${linear('i', IRON, TILT)}${linear('b', BRASS, TILT)}</defs><path fill-rule="evenodd" d="M0 0H188V188H0ZM10 10V178H178V10Z" fill="url(#i)"/>
    ${ring(0.8, '#050506', 1.6)}${ring(2.2, '#a5a9b2', 0.9)}${ring(6.4, '#17181c', 1)}${ring(8.4, '#b78e4b', 1.2)}${ring(9.8, '#050506', 1.6)}${corner}
    ${[['N', 94, 7], ['S', 94, 181], ['O', 9, 94], ['E', 179, 94]].map(tab).join('')}`);
}

// Cresta del Boss: teschio cornuto su medaglione d'ametista
function crest() {
  return svg(64, 64, `<defs>${linear('i', IRON, TILT)}${linear('b', BRASS, TILT)}${linear('o', [[0, '#f6ecd4'], [0.6, '#c3af8b'], [1, '#6f5c41']])}<radialGradient id="g" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#8a4fc4"/><stop offset="1" stop-color="#1c0b2e"/></radialGradient></defs>
    <circle cx="32" cy="33" r="25" fill="url(#g)" stroke="url(#i)" stroke-width="6"/><circle cx="32" cy="33" r="28.4" fill="none" stroke="#050506" stroke-width="1.6"/><circle cx="32" cy="33" r="21.6" fill="none" stroke="url(#b)" stroke-width="1.8"/>
    <path d="M22 25C10 24 5 15 7 4C12 12 18 15 26 17ZM42 25C54 24 59 15 57 4C52 12 46 15 38 17Z" fill="url(#b)" stroke="#120a05" stroke-width="1.8"/>
    <path d="M32 14C22 14 17 21 18 30C18 35 21 37 23 39L24 47H40L41 39C43 37 46 35 46 30C47 21 42 14 32 14Z" fill="url(#o)" stroke="#120a05" stroke-width="2"/>
    <path d="M22 29L30 32L28 37H23ZM42 29L34 32L36 37H41ZM32 36L34 41H30Z" fill="#1a0c22"/><path d="M28 42V47M32 42V47M36 42V47" stroke="#3a2a1b" stroke-width="1.5"/><path d="M22 23C24 18 28 16.5 32 16.5" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1.5"/>`);
}

// Asta dello stendardo, con due puntali
const rod = () => svg(400, 16, `<defs>${linear('b', BRASS)}</defs><path d="M14 5H386V11H14Z" fill="url(#b)" stroke="#070504" stroke-width="1.4"/><path d="M1 8L10 1.5L19 8L10 14.5ZM399 8L390 1.5L381 8L390 14.5Z" fill="url(#b)" stroke="#070504" stroke-width="1.4"/>`);

// Pelo del liquido: due creste per piastrella, nel colore del globo
const wave = (color) => svg(36, 7, `<path d="M0 4Q9 0 18 4T36 4V7H0Z" fill="${color}"/>`);

export const HUD_ART = {
  orb: orb(),
  compass: compass(),
  crest: crest(),
  rod: rod(),
  'wave-hp': wave('#ff8a72'),
  'wave-hp2': wave('#d62f2c'),
  'wave-mana': wave('#8cc4ff'),
  'wave-mana2': wave('#3272d8'),
};

// Lastre che nell'HUD e nelle finestre si ridipingono coi numeri: si cuociono una volta in bitmap, così il rumore dell'SVG non si
// ricalcola a ogni ridisegno. Finché non sono pronte (o senza canvas) vale l'SVG della Forgia
const BAKED = { plate: [564, 212], slab: [456, 720], stone: [980, 772] };
export async function bakeHudArt(uris, doc = document) {
  await Promise.all(Object.entries(BAKED).map(async ([name, [w, h]]) => {
    const image = new Image(w, h);
    image.src = uris[name];
    await image.decode();
    const canvas = Object.assign(doc.createElement('canvas'), { width: w, height: h });
    canvas.getContext('2d').drawImage(image, 0, 0, w, h);
    const blob = await new Promise((done) => { canvas.toBlob(done); });
    if (blob) doc.documentElement.style.setProperty(`--hud-${name}`, `url("${URL.createObjectURL(blob)}")`);
  }));
}
