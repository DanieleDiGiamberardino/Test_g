// Impostazioni del giocatore. Solo `allClassLoot` tocca il gioco (classe delle armi trovate in Solo)
export const SETTINGS_KEY = 'idle_rpg_settings_v1';

// I volumi sono moltiplicatori del mix di base: 1 = audio originale
export const DEFAULT_SETTINGS = { music: 1, sfx: 1, damageNumbers: true, reducedFx: false, allClassLoot: false, allyFx: 'reduced' };
// Opacità degli effetti dei compagni con "Ridotti"
export const ALLY_FADE = 0.4;
// Scelte a più valori. Cure, scudi, aure utili e avvisi nemici restano sempre pieni
export const CHOICE_SETTINGS = [
  {
    id: 'allyFx', label: 'Effetti Alleati', hint: 'In squadra: colpi e aree dei compagni. Cure, scudi e avvisi nemici restano sempre visibili',
    options: [['reduced', 'Ridotti'], ['full', 'Completi'], ['support', 'Solo Aure Utili']],
  },
];

export const VOLUME_SETTINGS = [
  { id: 'music', label: 'Volume Musica' },
  { id: 'sfx', label: 'Volume Effetti (SFX)' },
];

export const TOGGLE_SETTINGS = [
  { id: 'damageNumbers', label: 'Mostra numeri di danno', hint: 'Cure, Oro, combo e livelli restano sempre visibili' },
  { id: 'allClassLoot', label: 'Bottino di tutte le classi', hint: 'In Solo le armi trovate sono di ogni classe in parti uguali, per gli altri eroi' },
  { id: 'reducedFx', label: 'Effetti ridotti', hint: 'Meno particelle, niente tremolio né animazioni decorative' },
];
