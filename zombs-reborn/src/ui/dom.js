export const $ = (id) => document.getElementById(id);

export const dom = {
  wood: $('res-wood'),
  stone: $('res-stone'),
  gold: $('res-gold'),
  hpPlayerText: $('hp-player-text'),
  hpPlayerFill: $('hp-player-fill'),
  hpStashText: $('hp-stash-text'),
  hpStashFill: $('hp-stash-fill'),
  loadout: $('player-loadout'),
  heroLv: $('hero-lv-label'),
  heroXpText: $('hero-xp-text'),
  heroXpFill: $('hero-xp-fill'),
  abilityBar: $('ability-bar'),
  relicHud: $('relic-hud'),

  celestialHud: $('celestial-hud'),
  sunBody: $('sun-body'),
  moonBody: $('moon-body'),
  waveLabel: $('wave-label'),
  waveSub: $('wave-sub'),

  bossBar: $('boss-bar'),
  bossName: $('boss-name'),
  bossHpText: $('boss-hp-text'),
  bossHpFill: $('boss-hp-fill'),

  hotbar: $('hotbar'),
  inspector: $('inspector-panel'),
  shopOverlay: $('shop-overlay'),
  shopModal: $('shop-modal'),
  relicOverlay: $('relic-overlay'),
  relicModal: $('relic-modal'),

  saveStatus: $('save-status'),
  bestWave: $('best-wave-label'),

  menuOverlay: $('menu-overlay'),
  menuBest: $('menu-best-wave'),
  btnMenuContinue: $('btn-menu-continue'),
  btnMenuNew: $('btn-menu-new'),

  pauseOverlay: $('pause-overlay'),
  pauseWave: $('pause-wave'),
  pauseKills: $('pause-kills'),
  pauseLv: $('pause-lv'),
  btnPause: $('btn-pause'),
  btnPauseResume: $('btn-pause-resume'),
  btnPauseSave: $('btn-pause-save'),
  btnPauseMenu: $('btn-pause-menu'),

  btnShop: $('btn-shop'),
  btnMute: $('btn-mute'),
  btnNewGame: $('btn-newgame'),
  btnRepair: $('btn-repair'),
  btnUpWalls: $('btn-up-walls'),
  btnUpMines: $('btn-up-mines'),
  btnUpTurrets: $('btn-up-turrets'),
  btnSkip: $('btn-skip'),

  gameOver: $('gameover-overlay'),
  gameOverReason: $('gameover-reason'),
  statWaves: $('stat-waves'),
  statBest: $('stat-best'),
  statKills: $('stat-kills'),
  btnRestart: $('btn-restart'),

  chapterRoadmap: $('chapter-roadmap'),
  nodeDurability: $('node-durability-banner'),
};

const DISPLAY_NAMES = { arrow: 'Balestra' };

export function getDisplayName(def) {
  return DISPLAY_NAMES[def.id] || def.name;
}

export function formatCostPlain(cost) {
  if (!cost) return 'MAX';
  const parts = [];
  if (cost.wood > 0) parts.push(`${cost.wood}L`);
  if (cost.stone > 0) parts.push(`${cost.stone}P`);
  if (cost.gold > 0) parts.push(`${cost.gold}G`);
  return parts.length ? parts.join(' ') : 'GRATIS';
}

export function renderCostPills(cost, res) {
  if (!cost) return '<span class="cost-ok gold">MAX</span>';
  const parts = [];
  if (cost.wood > 0) parts.push(`<span class="${res.wood >= cost.wood ? 'cost-ok wood' : 'cost-miss'}">${cost.wood}L</span>`);
  if (cost.stone > 0) parts.push(`<span class="${res.stone >= cost.stone ? 'cost-ok stone' : 'cost-miss'}">${cost.stone}P</span>`);
  if (cost.gold > 0) parts.push(`<span class="${res.gold >= cost.gold ? 'cost-ok gold' : 'cost-miss'}">${cost.gold}G</span>`);
  return parts.length ? parts.join(' ') : '<span class="cost-ok gold">FREE</span>';
}