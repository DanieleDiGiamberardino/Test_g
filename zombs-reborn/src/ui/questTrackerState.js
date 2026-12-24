// Preferenza di interfaccia: chiave separata dal salvataggio di gioco
export const UI_PREFS_KEY = 'idle_rpg_ui_quest';

export function createTrackerState(storage) {
  const store = () => storage ?? globalThis.localStorage;
  let expanded = false;
  try {
    expanded = store().getItem(UI_PREFS_KEY) === '1';
  } catch {
    // Storage non disponibile: si parte compatti
  }
  return {
    isExpanded: () => expanded,
    toggle() {
      expanded = !expanded;
      try {
        store().setItem(UI_PREFS_KEY, expanded ? '1' : '0');
      } catch {
        // La preferenza vale solo per la sessione
      }
      return expanded;
    },
  };
}
