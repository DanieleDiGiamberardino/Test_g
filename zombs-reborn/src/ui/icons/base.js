// Mattoni comuni delle icone: contorno nel colore corrente e due toni di riempimento
export const svg = (body) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

// Tono pieno leggero: la sagoma resta leggibile anche a 20px
export const tint = (d) => `<path d="${d}" fill="currentColor" fill-opacity="0.25"/>`;

// Tono d'accento, per gemme, lame e dettagli in rilievo
export const accent = (d) => `<path d="${d}" fill="currentColor" fill-opacity="0.65" stroke="none"/>`;

export const dot = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;

// --- Icone illustrate (64×64): fondo tematico, sagoma con contorno e toni sfumati di defs.js ---
export const INK = '#07070b';
export const grad = (id) => `url(#${id})`;

export const art = (bg, body) => `<svg class="art" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="64" height="64" rx="9" fill="url(#bg-${bg})"/>${body}<rect x="1" y="1" width="62" height="62" rx="8" stroke="#000" stroke-opacity="0.55" stroke-width="2"/></svg>`;

// Sagoma piena con contorno scuro
export const shape = (d, fill, width = 2.5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
// Luci e ombre senza contorno
export const flat = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"/>`;
export const line = (d, color, width = 2, opacity = 1) => `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}"/>`;
export const disc = (cx, cy, r, fill, width = 0) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${width ? ` stroke="${INK}" stroke-width="${width}"` : ''}/>`;
export const glow = (id, cx = 32, cy = 32, r = 30) => disc(cx, cy, r, grad(`glow-${id}`));
// Scintilla a quattro punte
export const spark = (x, y, r, color = '#fff') => flat(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, color);
