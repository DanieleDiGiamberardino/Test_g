// Baule di Squadra e invio agli alleati sul client: sposta gli oggetti sul profilo locale e parla col server
import { TEAM_STASH_SIZE } from '../../data/config.js';
import { canOpenStash } from '../../game/StashSystem.js';
import {
  lendItem, settleEscrow, returnEscrow, restoreOrphans, touchEscrow, receiveTransfer,
} from '../../game/TeamEscrow.js';
import { editProfile } from './coopProfile.js';

const REASONS = { stash_full: 'Il Baule di Squadra è pieno.', bag_full: 'Zaino del compagno pieno.', gone: 'Il compagno è uscito.', invalid: 'Oggetto non accettato.' };
const EVERY = 2;

function savedToken() {
  try {
    return JSON.parse(sessionStorage.getItem('coop.session'))?.token || null;
  } catch {
    return null;
  }
}

export function createCoopStash(coop) {
  const { profile } = coop;
  let clock = EVERY;
  // La stanza in cui sono, anche mentre la pagina ricaricata sta ancora rientrando
  const token = () => coop.session?.token ?? savedToken();
  const toast = (title, sub) => (coop.session?.view || profile).pushToast(title, sub);

  // In partita il profilo si modifica dalla posizione dell'eroe, e la vista lo ricopia
  function edit(fn) {
    const view = coop.session?.view;
    let out;
    if (view) editProfile(profile, view, () => { out = fn(profile); });
    else out = fn(profile);
    return out;
  }

  function lend(uid, message) {
    const lent = edit((p) => {
      p.overlay = null;
      return lendItem(p, uid, token());
    });
    if (!lent) {
      toast('Baule di Squadra', 'Salvataggio non riuscito: oggetto rimasto nello zaino.');
      return;
    }
    coop.session.send({ ...message, eid: lent.eid, item: lent.item });
    coop.pushHero();
  }

  const toBag = () => Boolean(coop.session?.view) || (profile.started && !profile.inMenu);

  function restored(items) {
    for (const item of items) toast('Oggetto recuperato', `${item.name} è di nuovo tuo`);
  }

  return {
    put(uid) {
      const view = coop.session?.view;
      if (!view || !canOpenStash(view)) return toast('Baule di Squadra', 'Si apre solo nell’area sicura.');
      if (coop.session.stash.length >= TEAM_STASH_SIZE) return toast('Baule di Squadra', REASONS.stash_full);
      return lend(uid, { t: 'STASH_PUT' });
    },
    take(eid) {
      coop.session?.send({ t: 'STASH_TAKE', eid });
    },
    // Anche fuori dal villaggio
    send(uid, to) {
      if (coop.session?.status === 'joined') lend(uid, { t: 'SEND_ITEM', to });
    },
    // Messaggi del canale affidabile. false = rifiutato, torna indietro
    deliver({ transfer, escrow }) {
      if (transfer) {
        const got = edit((p) => receiveTransfer(p, transfer));
        toast(got ? 'Oggetto ricevuto' : 'Zaino pieno', got ? `${transfer.item.name} da ${transfer.from}` : `${transfer.item.name} è tornato indietro`);
        if (got) coop.pushHero();
        return got;
      }
      for (const { eid, done, by, reason } of escrow) {
        if (done) {
          const entry = settleEscrow(eid);
          if (entry) toast('Consegnato', `${by} ha ricevuto ${entry.item.name}`);
        } else {
          const item = edit((p) => returnEscrow(p, eid));
          if (item) toast('Oggetto restituito', REASONS[reason] || item.name);
        }
      }
      return true;
    },
    // Lasciata la stanza: ciò che era in prestito torna subito
    release(left) {
      if (left) restored(restoreOrphans(profile, { left, token: null, now: -Infinity, toBag: toBag() }));
    },
    tick(dt) {
      clock += dt;
      if (clock < EVERY) return;
      clock = 0;
      touchEscrow(coop.session?.token);
      const now = Date.now();
      const current = token();
      const found = edit((p) => restoreOrphans(p, { token: current, now, toBag: toBag() }));
      restored(found);
    },
  };
}
