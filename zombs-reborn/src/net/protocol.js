// Messaggi tra client e server: JSON con un campo `t`
export const PROTOCOL = 9;

export const ERRORS = {
  not_found: 'Stanza non trovata o scaduta.',
  expired: 'La stanza è scaduta.',
  full: 'La stanza è piena (3/3).',
  running: 'Spedizione in corso: entra quando la squadra torna in Campagna.',
  bad_hero: 'Il salvataggio dell’eroe non è valido.',
  offline: 'Server offline o irraggiungibile.',
  rate: 'Troppi messaggi: connessione limitata.',
  version: 'Versione diversa: ricarica la pagina.',
  busy: 'Il server è pieno, riprova tra poco.',
  locked: 'Non ancora sbloccato per il Leader.',
};

export const encode = (message) => JSON.stringify(message);

// Ciò che arriva può finire nell'HTML, e il server si può scegliere con `?ws=`:
// niente caratteri capaci di aprire un tag o chiudere un attributo
const UNSAFE = /[<>"`]/g;
const scrub = (key, value) => {
  if (key.search(UNSAFE) >= 0) return undefined;
  return typeof value === 'string' ? value.replace(UNSAFE, '') : value;
};

// Null se non è un messaggio
export function decode(text, reviver) {
  try {
    const message = JSON.parse(text, reviver);
    return message && typeof message === 'object' && typeof message.t === 'string' ? message : null;
  } catch {
    return null;
  }
}

export const decodeSafe = (text) => decode(text, scrub);

export const normalizeCode = (code) => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const formatCode = (code) => `${code.slice(0, 3)}-${code.slice(3)}`;
