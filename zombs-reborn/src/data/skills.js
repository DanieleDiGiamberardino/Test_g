export const SKILL_BRANCHES = [
  { id: 'warrior',   name: 'GUERRIERO',  color: '#f87171' },
  { id: 'architect', name: 'ARCHITETTO', color: '#38bdf8' },
  { id: 'engineer',  name: 'INGEGNERE',  color: '#facc15' },
];

export const SKILLS = {
  // --- GUERRIERO ---
  w_might: {
    id: 'w_might',
    branch: 'warrior',
    name: 'Braccio Pesante',
    desc: '+12% danno armi e abilità per grado',
    maxRank: 5,
    perRank: 0.12,
  },
  w_vitality: {
    id: 'w_vitality',
    branch: 'warrior',
    name: 'Tempra Ferrea',
    desc: '+25 HP massimi per grado',
    maxRank: 5,
    perRank: 25,
  },
  w_swift: {
    id: 'w_swift',
    branch: 'warrior',
    name: 'Passo Rapido',
    desc: '+7% velocità movimento e -8% cooldown abilità',
    maxRank: 4,
    perRank: 0.07,
  },

  // --- ARCHITETTO ---
  a_firepower: {
    id: 'a_firepower',
    branch: 'architect',
    name: 'Balistica',
    desc: '+10% danno di tutte le Torrette per grado',
    maxRank: 5,
    perRank: 0.10,
  },
  a_reload: {
    id: 'a_reload',
    branch: 'architect',
    name: 'Ricarica Rapida',
    desc: '+8% velocità di fuoco Torrette per grado',
    maxRank: 4,
    perRank: 0.08,
  },
  a_masonry: {
    id: 'a_masonry',
    branch: 'architect',
    name: 'Riparazione Furba',
    desc: '-12% costo in Oro per riparare gli edifici',
    maxRank: 4,
    perRank: 0.12,
  },

  // --- INGEGNERE ---
  e_harvest: {
    id: 'e_harvest',
    branch: 'engineer',
    name: 'Boscaiolo Pro',
    desc: '+20% risorse raccolte col Piccone',
    maxRank: 4,
    perRank: 0.20,
  },
  e_industry: {
    id: 'e_industry',
    branch: 'engineer',
    name: 'Industria',
    desc: '+15% produzione Miniere, Segherie e Cave',
    maxRank: 5,
    perRank: 0.15,
  },
  e_greed: {
    id: 'e_greed',
    branch: 'engineer',
    name: 'Cacciatore di Taglie',
    desc: '+15% Oro e XP dagli zombie uccisi',
    maxRank: 4,
    perRank: 0.15,
  },
};