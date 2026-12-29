// La sala della Shell: parete di conci, nicchia ad arco, colonne con torce, pavimento. Luce da in alto a sinistra
const W = 1280;
const H = 720;
const FLOOR = 566;
const svg = (w, h, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${attrs}>${body}</svg>`;
const f = (n) => +n.toFixed(1);
// Variazione fissa da un indice: stessa sala a ogni avvio
const vary = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function wall() {
  const out = [];
  let n = 0;
  for (let y = 0, row = 0; y < FLOOR; y += 52, row++) {
    for (let x = row % 2 ? -58 : -8; x < W;) {
      const w = 88 + Math.floor(vary(++n) * 44);
      const tone = vary(n + 500);
      out.push(`<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="49" rx="3" fill="${tone > 0.5 ? '#fff' : '#000'}" fill-opacity="${f(Math.abs(tone - 0.5) * 0.14 + 0.01) || 0.02}"/>`,
        `<path d="M${x + 3} ${y + 50}V${y + 3}H${x + w - 3}" stroke="#d8c7ac" stroke-opacity="0.13" stroke-width="1.6" fill="none"/>`,
        `<path d="M${x + 1} ${y + 51}H${x + w - 1}V${y + 1}" stroke="#000" stroke-opacity="0.6" stroke-width="2.6" fill="none"/>`);
      if (tone > 0.84) out.push(`<path d="M${x + w * 0.3} ${y + 4}l7 13l-5 9l9 12" stroke="#000" stroke-opacity="0.5" stroke-width="1.5" fill="none"/>`);
      x += w;
    }
  }
  return out.join('');
}

// Conci dell'arco attorno alla nicchia
function arch(cx, cy, r, depth = 42) {
  const n = 15;
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / n;
    const b = Math.PI + ((i + 1) * Math.PI) / n;
    const key = i === (n - 1) / 2;
    const out = r + depth + (key ? 14 : 0);
    const p = (ang, rad) => `${f(cx + Math.cos(ang) * rad)} ${f(cy + Math.sin(ang) * rad)}`;
    return `<path d="M${p(a, r)}L${p(a, out)}A${out} ${out} 0 0 1 ${p(b, out)}L${p(b, r)}A${r} ${r} 0 0 0 ${p(a, r)}Z" fill="${key ? 'url(#brass)' : i < n / 2 ? 'url(#stoneL)' : 'url(#stoneR)'}" stroke="#0b0908" stroke-width="2.5"/>
      <path d="M${p(a + 0.02, out - 3)}A${out - 3} ${out - 3} 0 0 1 ${p(b - 0.02, out - 3)}" stroke="#e8d4b0" stroke-opacity="${i < n / 2 ? 0.34 : 0.14}" stroke-width="2" fill="none"/>`;
  }).join('');
}

function column(x) {
  const flutes = [0, 1, 2, 3, 4].map((i) => `<path d="M${x + 13 + i * 12} 118V540" stroke="#000" stroke-opacity="0.36" stroke-width="4"/><path d="M${x + 16 + i * 12} 118V540" stroke="#e8d4b0" stroke-opacity="0.12" stroke-width="1.4"/>`).join('');
  return `<rect x="${x}" y="100" width="74" height="450" fill="url(#col)" stroke="#0b0908" stroke-width="2"/>${flutes}
    <path d="M${x - 15} 70H${x + 89}V88L${x + 76} 112H${x - 2}L${x - 15} 88Z" fill="url(#cap)" stroke="#0b0908" stroke-width="2.5"/><path d="M${x - 12} 73H${x + 86}" stroke="#f0dcb6" stroke-opacity="0.4" stroke-width="2"/><rect x="${x - 4}" y="112" width="82" height="7" fill="url(#brass)" stroke="#0b0908"/>
    <path d="M${x - 5} 530H${x + 79}L${x + 91} 556V582H${x - 17}V556Z" fill="url(#cap)" stroke="#0b0908" stroke-width="2.5"/><path d="M${x - 4} 533H${x + 78}" stroke="#f0dcb6" stroke-opacity="0.35" stroke-width="2"/>`;
}

const torch = (x, y) => `<circle cx="${x}" cy="${y - 26}" r="150" fill="url(#fire)"/>
  <path d="M${x - 5} ${y + 8}H${x + 5}L${x + 3} ${y + 52}H${x - 3}Z" fill="#17120e" stroke="#000"/><path d="M${x - 19} ${y - 8}H${x + 19}L${x + 11} ${y + 11}H${x - 11}Z" fill="url(#brass)" stroke="#0b0908" stroke-width="2"/>
  <path d="M${x} ${y - 62}C${x + 6} ${y - 44} ${x + 18} ${y - 34} ${x + 14} ${y - 19}C${x + 12} ${y - 8} ${x - 12} ${y - 8} ${x - 14} ${y - 19}C${x - 16} ${y - 31} ${x - 4} ${y - 38} ${x} ${y - 62}Z" fill="#f08a2a"/><path d="M${x + 1} ${y - 42}C${x + 5} ${y - 31} ${x + 10} ${y - 26} ${x + 7} ${y - 17}C${x + 5} ${y - 11} ${x - 6} ${y - 11} ${x - 7} ${y - 18}C${x - 8} ${y - 26} ${x - 2} ${y - 29} ${x + 1} ${y - 42}Z" fill="#ffe7a0"/>`;

function floor() {
  const lines = [];
  for (let i = -9; i <= 9; i++) lines.push(`<path d="M${640 + i * 74} ${FLOOR}L${640 + i * 190} ${H}" stroke="#000" stroke-opacity="0.5" stroke-width="2.4"/><path d="M${642 + i * 74} ${FLOOR}L${643 + i * 190} ${H}" stroke="#e8d4b0" stroke-opacity="0.07" stroke-width="1.4"/>`);
  for (const y of [584, 610, 646, 694]) lines.push(`<path d="M0 ${y}H${W}" stroke="#000" stroke-opacity="0.5" stroke-width="2.6"/><path d="M0 ${y + 2}H${W}" stroke="#e8d4b0" stroke-opacity="0.08" stroke-width="1.6"/>`);
  return `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="url(#floor)"/>${lines.join('')}<rect y="${FLOOR - 6}" width="${W}" height="9" fill="#0d0a09"/>`;
}

const lin = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((s, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient>`;
const side = (id, ...c) => lin(id, ...c).replace('x2="0" y2="1"', 'x2="1" y2="0"');
const DEFS = `<defs>${lin('wall', '#4a423d', '#332d2a', '#211d1c')}${lin('stoneL', '#7d6f61', '#4e443c')}${lin('stoneR', '#5d5249', '#352e29')}${lin('cap', '#7a6c5e', '#3a322c')}${side('col', '#7b6d5f', '#574c43', '#2c2622')}${lin('brass', '#e6c98c', '#9a7436', '#4a3414')}${lin('floor', '#3a322d', '#191514')}${lin('niche', '#0c0b0f', '#1c1920', '#2a2526')}
    <radialGradient id="fire"><stop offset="0" stop-color="#ffb14d" stop-opacity="0.62"/><stop offset="0.35" stop-color="#e06a1c" stop-opacity="0.24"/><stop offset="1" stop-color="#a03a08" stop-opacity="0"/></radialGradient>
    <radialGradient id="dark" cx="0.5" cy="0.46" r="0.72"><stop offset="0.35" stop-color="#050406" stop-opacity="0"/><stop offset="1" stop-color="#050406" stop-opacity="0.86"/></radialGradient>
    <linearGradient id="beam" x1="0.2" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="#ffe9bf" stop-opacity="0.26"/><stop offset="0.5" stop-color="#ffe9bf" stop-opacity="0.12"/><stop offset="0.9" stop-color="#ffe9bf" stop-opacity="0"/></linearGradient><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20"/></filter></defs>`;

export function hall() {
  const niche = 'M452 572V282A188 188 0 0 1 828 282V572Z';
  return svg(W, H, `${DEFS}
    <rect width="${W}" height="${FLOOR}" fill="url(#wall)"/>${wall()}
    <path d="${niche}" fill="url(#niche)"/><path d="M452 572V282A188 188 0 0 1 640 94" stroke="#000" stroke-opacity="0.7" stroke-width="16" fill="none"/>
    ${floor()}${arch(640, 282, 188)}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="410" y="${283 + i * 49}" width="42" height="48" fill="url(#stoneL)" stroke="#0b0908" stroke-width="2.5"/><rect x="828" y="${283 + i * 49}" width="42" height="48" fill="url(#stoneR)" stroke="#0b0908" stroke-width="2.5"/><path d="M412 ${285 + i * 49}H450M830 ${285 + i * 49}H868" stroke="#e8d4b0" stroke-opacity="0.24" stroke-width="2"/>`).join('')}
    ${column(326)}${column(880)}${torch(363, 300)}${torch(917, 300)}
    <path d="M430 -90L590 -90L820 600L540 600Z" fill="url(#beam)" filter="url(#soft)"/><rect width="${W}" height="${H}" fill="url(#dark)"/>`, 'preserveAspectRatio="xMidYMid slice"');
}

// La stessa sala senza nicchia: la parete dietro alle tre postazioni della squadra
export const chamber = () => svg(W, H, `${DEFS}<rect width="${W}" height="${FLOOR}" fill="url(#wall)"/>${wall()}${floor()}
  <path d="M60 -90L300 -90L640 600L260 600Z" fill="url(#beam)" filter="url(#soft)"/><rect width="${W}" height="${H}" fill="url(#dark)"/>`, 'preserveAspectRatio="xMidYMid slice"');

// Postazione di un membro: nicchia ad arco con pedana, 288×440. Il piano della pedana è a y 356
export function alcove() {
  const inner = 'M34 372V146A110 110 0 0 1 254 146V372Z';
  const blocks = [0, 1, 2, 3, 4].map((i) => `<rect x="4" y="${148 + i * 48}" width="30" height="47" fill="url(#stoneL)" stroke="#0b0908" stroke-width="2.2"/><rect x="254" y="${148 + i * 48}" width="30" height="47" fill="url(#stoneR)" stroke="#0b0908" stroke-width="2.2"/><path d="M6 ${150 + i * 48}H32M256 ${150 + i * 48}H282" stroke="#e8d4b0" stroke-opacity="0.3" stroke-width="1.8"/>`).join('');
  return svg(288, 440, `${DEFS}<path d="${inner}" fill="url(#niche)"/><path d="M34 372V146A110 110 0 0 1 144 36" stroke="#000" stroke-opacity="0.7" stroke-width="14" fill="none"/>
    ${arch(144, 146, 110, 30)}${blocks}
    <path d="M22 356V384A122 24 0 0 0 266 384V356Z" fill="url(#cap)" stroke="#080605" stroke-width="2.5"/><ellipse cx="144" cy="356" rx="122" ry="24" fill="#6a5d50" stroke="#080605" stroke-width="2.5"/><path d="M25 359A119 23 0 0 0 263 359" fill="none" stroke="#f0dcb6" stroke-opacity="0.45" stroke-width="1.8"/><ellipse cx="144" cy="355" rx="98" ry="17" fill="none" stroke="#080605" stroke-width="5"/><ellipse cx="144" cy="355" rx="98" ry="17" fill="none" stroke="url(#brass)" stroke-width="2.8"/>`);
}

// Pedana a tre gradini vista di tre quarti: il centro del piano è a (260, 46)
export function pedestal() {
  const tier = (cy, rx, ry, h, top) => `<path d="M${260 - rx} ${cy}V${cy + h}A${rx} ${ry} 0 0 0 ${260 + rx} ${cy + h}V${cy}Z" fill="url(#side)" stroke="#080605" stroke-width="2.5"/><ellipse cx="260" cy="${cy}" rx="${rx}" ry="${ry}" fill="${top}" stroke="#080605" stroke-width="2.5"/><path d="M${260 - rx + 3} ${cy + 3}A${rx - 3} ${ry - 1} 0 0 0 ${260 + rx - 3} ${cy + 3}" fill="none" stroke="#f0dcb6" stroke-opacity="0.38" stroke-width="2"/>`;
  const joints = [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((k) => `<path d="M${f(260 + k * 236)} ${f(92 + Math.sqrt(1 - k * k) * 50)}v26" stroke="#080605" stroke-width="2.4"/>`).join('');
  const runes = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; const [x, y] = [260 + Math.cos(a) * 140, 46 + Math.sin(a) * 30]; return `<path d="M${f(x - 4)} ${f(y - 2)}L${f(x)} ${f(y + 2)}L${f(x + 4)} ${f(y - 2)}" stroke="#f0d28c" stroke-opacity="0.75" stroke-width="1.6" fill="none"/>`; }).join('');
  return svg(520, 190, `<defs><linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#75685b"/><stop offset="0.35" stop-color="#554a41"/><stop offset="1" stop-color="#1d1917"/></linearGradient>
    <radialGradient id="top" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stop-color="#94836f"/><stop offset="0.6" stop-color="#5b5046"/><stop offset="1" stop-color="#372f2a"/></radialGradient>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d9a2"/><stop offset="0.45" stop-color="#a67c3a"/><stop offset="1" stop-color="#4a3414"/></linearGradient></defs>
    <ellipse cx="260" cy="148" rx="256" ry="40" fill="#000" fill-opacity="0.55"/>
    ${tier(92, 236, 52, 28, 'url(#top)')}${joints}${tier(66, 204, 46, 22, 'url(#top)')}${tier(46, 170, 38, 16, 'url(#top)')}
    <ellipse cx="260" cy="46" rx="154" ry="34" fill="none" stroke="#080605" stroke-width="7"/><ellipse cx="260" cy="46" rx="154" ry="34" fill="none" stroke="url(#b)" stroke-width="4"/><ellipse cx="260" cy="46" rx="124" ry="26" fill="none" stroke="url(#b)" stroke-width="2.4"/>${runes}`);
}
