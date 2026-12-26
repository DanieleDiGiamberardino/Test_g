// Codici stanza a 6 caratteri, senza vocali né lettere ambigue
import { CODE_ALPHABET, CODE_LENGTH } from '../src/data/config.js';

const randomIndex = (n) => globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % n;

export function newCode(taken, pick = randomIndex) {
  for (;;) {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i++) code += CODE_ALPHABET[pick(CODE_ALPHABET.length)];
    if (!taken.has(code)) return code;
  }
}

export const newToken = () => globalThis.crypto.randomUUID();
