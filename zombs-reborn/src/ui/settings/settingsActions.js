import { getSettings, setSetting } from '../../core/Settings.js';
import { applyVolumes } from '../../game/soundMix.js';
import { exportSave, importSave, validateImport, restoreBackup } from '../../game/SaveTransfer.js';
import { $ } from '../dom.js';
import { settingsState as state, say } from './settingsState.js';

export function applyGraphics() {
  document.body.classList.toggle('reduced-fx', getSettings().reducedFx);
}

function download(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), {
    href: url, download: `lightshire-salvataggio-${new Date().toISOString().slice(0, 10)}.json`,
  });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function bindFields(game, refresh) {
  const modal = $('settings-modal');
  modal.addEventListener('input', (e) => {
    const { volume } = e.target.dataset;
    if (volume) {
      game.sound.unlock();
      const value = setSetting(volume, e.target.value / 100)[volume];
      applyVolumes(game.sound);
      modal.querySelector(`output[data-for="${volume}"]`).textContent = `${Math.round(value * 100)}%`;
    } else if (e.target.matches('[data-import]')) {
      state.importText = e.target.value;
      // Il testo è cambiato: la conferma riguardava quello di prima
      if (state.confirm) { state.confirm = null; refresh(); }
    }
  });
  modal.addEventListener('change', async (e) => {
    if (e.target.dataset.volume === 'sfx') game.sound.playBuy();
    const file = e.target.matches('[data-file]') && e.target.files[0];
    if (!file) return;
    try {
      state.importText = await file.text();
      state.confirm = null;
      say(`File “${file.name}” caricato: premi IMPORTA.`);
      // La firma non vede il testo: si aggiorna il campo direttamente
      modal.querySelector('[data-import]').value = state.importText;
    } catch {
      say('Il file non è leggibile.', 'error');
    }
    refresh();
  });
}

export function settingsActions(game) {
  const refresh = () => game.emitHud();
  // La partita in memoria non deve riscrivere i dati appena sostituiti uscendo dalla pagina
  const reloadAfter = (result) => {
    if (result.ok) {
      game.started = false;
      window.location.reload();
      return;
    }
    say(result.error, 'error');
    refresh();
  };
  bindFields(game, refresh);
  applyGraphics();
  return {
    settings: () => {
      Object.assign(state, { message: '', exportText: '', importText: '', confirm: null, restoring: false });
      game.settingsOpen = true;
      refresh();
    },
    setclose: () => { game.settingsOpen = false; refresh(); },
    settoggle: (key) => { setSetting(key, !getSettings()[key]); applyGraphics(); refresh(); },
    setchoice: (arg) => { setSetting(...arg.split(':')); refresh(); },
    sexport: () => {
      const result = exportSave(game);
      if (result.ok) {
        state.exportText = result.json;
        say(result.warnings.join(' ') || 'Salvataggio pronto: scaricalo o copia il testo.', result.warnings.length ? 'error' : 'ok');
      } else say(result.error, 'error');
      refresh();
    },
    sdownload: () => download(state.exportText),
    scopy: async () => {
      try {
        await navigator.clipboard.writeText(state.exportText);
        say('Testo copiato negli appunti.');
      } catch {
        $('settings-modal').querySelector('[data-export]').select();
        say('Copia automatica non disponibile: il testo è selezionato, premi Ctrl+C.', 'error');
      }
      refresh();
    },
    simport: () => {
      if (!state.importText.trim()) say('Scegli un file o incolla il testo del salvataggio.', 'error');
      else {
        const checked = validateImport(state.importText);
        state.confirm = checked.ok ? checked : null;
        say(checked.ok ? '' : checked.error, checked.ok ? 'ok' : 'error');
      }
      refresh();
    },
    simportno: () => { state.confirm = null; refresh(); },
    simportok: () => {
      const result = importSave(state.importText);
      state.confirm = null;
      reloadAfter(result);
    },
    srestore: () => { state.restoring = true; refresh(); },
    srestoreno: () => { state.restoring = false; refresh(); },
    srestoreok: () => {
      state.restoring = false;
      reloadAfter(restoreBackup());
    },
  };
}
