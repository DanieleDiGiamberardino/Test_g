// Mattoni comuni delle icone: contorno nel colore corrente e due toni di riempimento
export const svg = (body) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

// Tono pieno leggero: la sagoma resta leggibile anche a 20px
export const tint = (d) => `<path d="${d}" fill="currentColor" fill-opacity="0.25"/>`;

// Tono d'accento, per gemme, lame e dettagli in rilievo
export const accent = (d) => `<path d="${d}" fill="currentColor" fill-opacity="0.65" stroke="none"/>`;

export const dot = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
