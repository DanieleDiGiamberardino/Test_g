// Identità stabile di un eroe: impedisce di scrivere un eroe sopra un altro nello stesso slot.
// Niente `Math.random`: sposterebbe le simulazioni con seme

export const newHeroUid = () => `h-${Date.now().toString(36)}-${[...crypto.getRandomValues(new Uint32Array(2))].map((n) => n.toString(36)).join('')}`;

// Salvataggi precedenti l'uid: ricavato da ciò che non cambia mai, così due schede ottengono lo stesso
export const legacyHeroUid = (save) => `old-${save.classId || 'warrior'}-${save.worldSeed}`;
