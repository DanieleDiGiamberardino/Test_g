// Impostazioni di interfaccia: non entrano in nessuna formula di gioco
export const SETTINGS_KEY = 'idle_rpg_settings_v1';

// I volumi sono moltiplicatori del mix di base: 1 = audio originale
export const DEFAULT_SETTINGS = { music: 1, sfx: 1, damageNumbers: true, reducedFx: false };

export const VOLUME_SETTINGS = [
  { id: 'music', label: 'Volume Musica' },
  { id: 'sfx', label: 'Volume Effetti (SFX)' },
];

export const TOGGLE_SETTINGS = [
  { id: 'damageNumbers', label: 'Mostra numeri di danno', hint: 'Cure, Oro, combo e livelli restano sempre visibili' },
  { id: 'reducedFx', label: 'Effetti ridotti', hint: 'Meno particelle, niente tremolio né animazioni decorative' },
];
