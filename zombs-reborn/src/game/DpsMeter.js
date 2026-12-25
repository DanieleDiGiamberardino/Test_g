// Misuratore puro: il tempo parte al primo colpo e si ferma dopo `idle` secondi senza colpi.
// La coda inattiva non entra nella media; il colpo successivo apre una nuova misura
import { DUMMY } from '../data/dummy.js';

export const createMeter = () => ({ start: null, last: null, total: 0, max: 0, stagger: 0, bySource: {} });

export const isMeasuring = (meter, now) => meter.start !== null && now - meter.last < DUMMY.idle;

function touch(meter, now) {
  if (meter.start !== null && !isMeasuring(meter, now)) Object.assign(meter, createMeter());
  if (meter.start === null) meter.start = now;
  meter.last = now;
}

export function recordHit(meter, now, amount, source) {
  touch(meter, now);
  meter.total += amount;
  meter.max = Math.max(meter.max, amount);
  meter.bySource[source] = (meter.bySource[source] || 0) + amount;
}

export function recordStagger(meter, now, amount) {
  touch(meter, now);
  meter.stagger += amount;
}

export function readMeter(meter) {
  // Sotto il secondo una raffica non deve gonfiare la media
  const seconds = meter.start === null ? 0 : Math.max(1, meter.last - meter.start);
  const top = Object.entries(meter.bySource).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([source, damage]) => ({ source, damage, share: damage / meter.total }));
  return {
    seconds, total: meter.total, max: meter.max, top,
    dps: seconds ? meter.total / seconds : 0,
    staggerPerSecond: seconds ? meter.stagger / seconds : 0,
  };
}
