// Aiuti di scrittura del catalogo. Una skill Evoluta è descritta da campi letti da game/skills/:
// `shape` (come colpisce), effetti sui nemici, effetti sull'eroe. Una runa sovrascrive quei campi (`set`)
export const rune = (id, name, desc, set, extra = {}) => ({ id, name, desc, set, ...extra });

// Le 5 skill di un ramo, in ordine di gradino
export const specialization = (spec, skills) => skills.map((s, i) => ({ ...s, spec, tier: i + 1 }));
