// Numeri grandi leggibili (12,4K / 1,2M): usato sia dalla simulazione sia dalla UI
const UNITS = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];

export function formatNumber(value) {
  const v = Math.round(value);
  if (Math.abs(v) < 10000) return `${v}`;
  const [size, unit] = UNITS.find(([s]) => Math.abs(v) >= s);
  return `${(v / size).toFixed(1).replace('.', ',')}${unit}`;
}

// Il contrario di `formatNumber`, anche con il «!» dei critici
export function parseNumber(text) {
  const [, digits, unit] = /^([\d,]+)([KMB]?)/.exec(text) || [];
  if (!digits) return 0;
  return Number(digits.replace(',', '.')) * (UNITS.find(([, u]) => u === unit)?.[0] || 1);
}

// Per gli spazi stretti (sfere HP): da tre cifre in su il decimale non si mostra
export function formatShort(value) {
  const v = Math.round(value);
  const unit = UNITS.find(([s]) => Math.abs(v) >= s);
  if (!unit || Math.abs(v) / unit[0] < 100) return formatNumber(v);
  return `${Math.round(v / unit[0])}${unit[1]}`;
}
