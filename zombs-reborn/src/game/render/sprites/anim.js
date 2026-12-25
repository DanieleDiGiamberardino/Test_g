// Animazioni procedurali: funzioni pure di tempo e fase, nessuna casualità e nessuno stato
export const SWING = 0.2;
// Soglie del lampo bianco: con il decadimento di `hitFlash` valgono circa 80 ms
export const HERO_FLASH = 0.6;

export function breath(now) {
  const k = Math.sin(now * 2.6) * 0.025;
  return { sx: 1 - k * 0.6, sy: 1 + k };
}

// Passo elastico: rimbalzo verticale e schiacciamento all'appoggio
export function stride(phase) {
  const lift = Math.abs(Math.sin(phase));
  return { bob: -lift * 3.2, sx: 1.04 - lift * 0.07, sy: 0.96 + lift * 0.07, tilt: 0.07 + Math.sin(phase) * 0.035 };
}

// Fendente in tre tempi. `k`: -1 carica, +1 colpo a segno; `weight`: quanto l'arma segue il bersaglio
export function attack(swingTimer) {
  if (!(swingTimer > 0)) return { k: 0, weight: 0 };
  const u = Math.min(1, Math.max(0, 1 - swingTimer / SWING));
  if (u < 0.2) return { k: -u / 0.2, weight: u / 0.2 };
  if (u < 0.55) {
    const s = (u - 0.2) / 0.35;
    return { k: -1 + 2 * (1 - (1 - s) ** 3), weight: 1 };
  }
  const s = (u - 0.55) / 0.45;
  // Ritorno elastico: supera di poco la posa di riposo
  return { k: (1 - s) * Math.cos(s * Math.PI * 1.5), weight: 1 - s };
}

// Lato verso cui si guarda (+1 destra). Zona morta: mirando quasi in verticale non sfarfalla
export function facing(angle, previous = 1) {
  const c = Math.cos(angle);
  return Math.abs(c) < 0.12 ? previous : Math.sign(c);
}
