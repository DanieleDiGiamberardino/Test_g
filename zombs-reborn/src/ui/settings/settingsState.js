// Stato del pannello Impostazioni: vive solo nella UI
export const settingsState = { message: '', kind: 'ok', exportText: '', importText: '', confirm: null, restoring: false };

export function say(message, kind = 'ok') {
  Object.assign(settingsState, { message, kind });
}
