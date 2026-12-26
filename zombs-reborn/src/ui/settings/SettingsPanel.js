import { $, setHtml, show } from '../dom.js';
import { getSettings } from '../../core/Settings.js';
import { VOLUME_SETTINGS, TOGGLE_SETTINGS, CHOICE_SETTINGS } from '../../data/settings.js';
import { escapeHtml } from '../lobby/lobbyState.js';
import { readBackup, currentHeroes } from '../../game/SaveTransfer.js';
import { settingsState as state } from './settingsState.js';

const percent = (v) => `${Math.round(v * 100)}%`;

function volumeRow({ id, label }) {
  const value = getSettings()[id];
  return `
    <label class="volume-row">
      <span>${label}</span>
      <input type="range" min="0" max="100" step="5" value="${Math.round(value * 100)}" data-volume="${id}" />
      <output data-for="${id}">${percent(value)}</output>
    </label>`;
}

function toggleRow({ id, label, hint }) {
  const on = getSettings()[id];
  return `
    <button class="toggle-row ${on ? 'on' : ''}" data-action="settoggle" data-arg="${id}" aria-pressed="${on}">
      <i class="switch"></i><span><strong>${label}</strong><small>${hint}</small></span>
    </button>`;
}

function choiceRow({ id, label, hint, options }) {
  const value = getSettings()[id];
  return `
    <div class="choice-row">
      <span><strong>${label}</strong><small>${hint}</small></span>
      <div>${options.map(([v, name]) => `<button class="${value === v ? 'on' : ''}" data-action="setchoice" data-arg="${id}:${v}" aria-pressed="${value === v}">${name}</button>`).join('')}</div>
    </div>`;
}

const heroNames = (list) => (list.length
  ? list.map((h) => `<b>${escapeHtml(h.name)}</b> (${h.className} Lv.${h.level})`).join(', ') : 'nessuno');

function confirmHtml() {
  const { heroes, stashed, stash, camp } = state.confirm;
  const kept = [!stash && 'Baule Condiviso', !camp && 'Campo Base'].filter(Boolean);
  return `
    <div class="import-confirm">
      <p>Il file contiene: ${heroNames(heroes)}.</p>
      <p>Sostituisce <b>tutti e 4 gli slot</b>. Eroi attuali: ${heroNames(currentHeroes())}.</p>
      ${stash ? `<p>Sostituisce il Baule Condiviso (<b>${stashed}</b> oggetti nel file).</p>` : ''}
      ${camp ? '<p>Sostituisce il Campo Base: Sigilli, stazioni, destrieri e difficoltà.</p>' : ''}
      ${kept.length ? `<p>Assente nel file, resta com’è: <b>${kept.join(' e ')}</b>.</p>` : ''}
      <p class="hint">Dei dati attuali resta una copia ripristinabile.</p>
      <button class="game-btn btn-red" data-action="simportok">SÌ, SOSTITUISCI</button>
      <button class="game-btn" data-action="simportno">ANNULLA</button>
    </div>`;
}

function backupHtml() {
  const backup = readBackup();
  if (!backup) return '';
  const when = new Date(backup.createdAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
  if (!state.restoring) return `<button class="game-btn" data-action="srestore">RIPRISTINA COPIA PRECEDENTE</button><small class="hint">Copia del ${when}.</small>`;
  return `
    <div class="import-confirm">
      <p>La copia del ${when} contiene: ${heroNames(backup.heroes)}, con il loro Baule e Campo Base. Prende il posto dei dati attuali, che diventano la nuova copia.</p>
      <button class="game-btn btn-red" data-action="srestoreok">SÌ, RIPRISTINA</button>
      <button class="game-btn" data-action="srestoreno">ANNULLA</button>
    </div>`;
}

function panelHtml() {
  const exported = state.exportText
    ? `<textarea readonly rows="3" data-export aria-label="Salvataggio esportato">${escapeHtml(state.exportText)}</textarea>
       <div class="settings-buttons">
         <button class="game-btn btn-green" data-action="sdownload">SCARICA FILE</button>
         <button class="game-btn" data-action="scopy">COPIA TESTO</button>
       </div>`
    : '';
  return `
    <header><h2>IMPOSTAZIONI</h2><button class="close-btn" data-action="setclose" title="Chiudi [Esc]">✕</button></header>
    <div class="settings-columns">
      <section>
        <h3>AUDIO E GRAFICA</h3>
        ${VOLUME_SETTINGS.map(volumeRow).join('')}
        ${TOGGLE_SETTINGS.map(toggleRow).join('')}
        ${CHOICE_SETTINGS.map(choiceRow).join('')}
        <small class="hint">Il tasto U silenzia tutto senza cambiare i volumi.</small>
      </section>
      <section>
        <h3>SALVATAGGIO</h3>
        <p class="hint">Un solo file con i 4 slot eroe, il Baule Condiviso e il Campo Base.</p>
        <button class="game-btn btn-gold" data-action="sexport">ESPORTA SALVATAGGIO</button>
        ${exported}
        <h3>IMPORTA</h3>
        <input type="file" accept=".json,application/json" data-file aria-label="Scegli il file di salvataggio" />
        <textarea rows="3" data-import placeholder="…oppure incolla qui il testo esportato">${escapeHtml(state.importText)}</textarea>
        ${state.confirm ? confirmHtml() : '<button class="game-btn" data-action="simport">IMPORTA</button>'}
        ${backupHtml()}
      </section>
    </div>
    <p class="settings-message ${state.kind}" role="status">${escapeHtml(state.message)}</p>`;
}

export function renderSettings(game) {
  show($('settings-overlay'), Boolean(game.settingsOpen));
  if (!game.settingsOpen) return;
  // Volumi e testo incollato non entrano nella firma: ridisegnare mentre si trascina o si scrive romperebbe il controllo
  const settings = getSettings();
  const sig = JSON.stringify([
    state.message, state.kind, state.exportText, state.confirm && [state.confirm.heroes, state.confirm.stashed, state.confirm.stash, state.confirm.camp], state.restoring,
    [...TOGGLE_SETTINGS, ...CHOICE_SETTINGS].map((t) => settings[t.id]),
  ]);
  setHtml($('settings-modal'), sig, panelHtml);
}
