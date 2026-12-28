// Collega la sessione co-op al gioco: il profilo locale resta fermo e salvabile, si gioca sulla vista
import { Save } from '../../core/Save.js';
import { saveGame } from '../../game/SaveSystem.js';
import { legacyHeroUid } from '../../game/heroUid.js';
import { importHero } from '../../coop/HeroImport.js';
import { ClientSession } from '../../net/ClientSession.js';
import { WsTransport } from '../../net/WsTransport.js';
import { createView } from '../../net/CoopView.js';
import { applyRewards } from '../../net/applyRewards.js';
import { resolveServer, saveServer, wakeServer } from '../../net/serverUrl.js';
import { normalizeCode } from '../../net/protocol.js';
import { readIndex, listSlots } from '../../game/SlotStore.js';
import { FIXED_STEP_MS } from '../../data/config.js';
import { resetSignatures } from '../dom.js';
import { resetHeroUi } from '../resetHeroUi.js';
import { pickSlot } from './pickSlot.js';
import { renderCoopLobby } from './CoopLobby.js';
import { mirror, buildSignature, heroUpdate } from './coopProfile.js';
import { createCoopStash } from './coopStash.js';
import { createCoopExplore } from './coopExplore.js';
import { arrive, INTERACT_RANGE } from '../../game/InteractionSystem.js';
import { updateCamp } from '../../game/CampSystem.js';
import { canOpenStash } from '../../game/StashSystem.js';

const STEP = FIXED_STEP_MS / 1000;

// `transport` e `wake` si sostituiscono nei test
export function createCoop({ profile, updateHud, onWorldChange, transport = (url) => new WsTransport(url), wake = wakeServer }) {
  const ui = { open: false, slot: null, code: '', server: '', custom: false, wake: 'idle', busy: false };
  const coop = {
    ui, profile, session: null, keys: {}, debt: 0, hudClock: 0, wasPlaying: false,
    // Stazione o NPC cliccato da lontano, firma dell'ultima build spedita, Calore visto l'ultima volta
    pending: null, sentSig: null, lastWarmth: 0,
    // Cambia a ogni uscita: ciò che era in attesa da prima non deve più agire
    epoch: 0,
  };

  coop.team = createCoopStash(coop);
  const explore = createCoopExplore(profile);

  const server = () => {
    const found = resolveServer({ search: window.location.search, storage: localStorage, env: import.meta.env || {}, location: window.location });
    Object.assign(ui, { server: found.url, custom: found.custom });
    return found.url;
  };

  coop.playing = () => Boolean(coop.session?.view && coop.session.room?.state === 'running' && coop.session.status !== 'closed');

  coop.render = () => {
    document.body.classList.toggle('coop-room', ui.open && !coop.playing() && coop.session?.status === 'joined');
    renderCoopLobby(coop);
  };

  // `UPDATE_HERO` quando la build è cambiata (scheda, Campo, premi); `force` per il Falò rinnovato
  coop.pushHero = (force = false) => {
    const { session } = coop;
    if (session?.status !== 'joined' || !session.transport) return;
    const sig = buildSignature(profile, profile.saveSlot);
    if (!force && sig === coop.sentSig) return;
    coop.sentSig = sig;
    session.send(heroUpdate(profile, profile.saveSlot));
  };

  // Sveglia il server in anticipo, appena si apre la lobby
  coop.wake = () => {
    const url = server();
    const current = () => ui.open && ui.server === url;
    ui.wake = 'checking';
    coop.render();
    return wake(url, { alive: current, onWaking: () => { if (current()) { ui.wake = 'waking'; coop.render(); } } })
      .then((ok) => {
        if (ui.server === url) ui.wake = ok ? 'ready' : 'offline';
        coop.render();
        return ok;
      });
  };

  // Lo slot scelto può essere stato cancellato nel frattempo
  const checkSlot = () => { ui.slot = pickSlot(listSlots(), ui.slot, readIndex()?.active); };

  coop.open = (code = '') => {
    ui.open = true;
    checkSlot();
    ui.code = normalizeCode(code);
    coop.wake().then((ok) => { if (ok && ui.code && !coop.session) coop.preview(); });
  };

  // Il link d'invito è servito: ricaricando non si deve tornare nella stanza
  function dropInvite() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('room')) return;
    url.searchParams.delete('room');
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
  }

  // "Cambia Eroe" e "Indietro": fuori dalla stanza e di nuovo alla scelta dell'eroe
  coop.close = () => {
    coop.leave();
    Object.assign(ui, { open: false, code: '' });
    dropInvite();
    profile.emitHud();
    coop.render();
  };

  coop.setServer = (text) => {
    coop.leave();
    saveServer(localStorage, text);
    // Il parametro del link non deve sovrascrivere la scelta appena fatta
    window.history.replaceState(null, '', window.location.pathname);
    coop.wake();
  };

  // L'eroe scelto diventa il profilo: da qui ogni salvataggio va nel suo slot (`profile.saveSlot`)
  function bind(slot) {
    if (profile.saveSlot !== slot) resetHeroUi(profile);
    if (!profile.selectHero(slot)) throw new Error('Eroe non disponibile');
  }

  // Lo salva e ne prepara la copia per il server
  function payload() {
    saveGame(profile);
    coop.sentSig = buildSignature(profile, profile.saveSlot);
    return { save: Save.load(profile.saveSlot), camp: profile.camp, slot: profile.saveSlot };
  }

  function newSession() {
    return new ClientSession({
      open: () => transport(ui.server),
      hello: () => {
        bind(ui.slot);
        return payload();
      },
      meta: () => ({ slot: profile.saveSlot, uid: profile.heroUid }),
      createView: () => {
        // Dalla lobby l'eroe può essere cambiato: la vista parte dal profilo di adesso, sullo stesso slot
        bind(profile.saveSlot);
        const view = createView(importHero(payload(), profile.sound), { sound: profile.sound, onHudUpdate: updateHud, onWorldChange });
        mirror(view, profile);
        view.net = coop.session;
        Object.assign(profile, { panel: null, overlay: null, batch: null });
        // Dopo un rientro il server può avere una build vecchia
        coop.sentSig = null;
        coop.lastWarmth = view.warmth;
        coop.pending = null;
        return view;
      },
      store: sessionStorage,
      onChange: () => coop.render(),
      onRewards: (data) => {
        if (data.transfer || data.escrow) return coop.team.deliver(data);
        applyRewards(profile, data);
        const { view } = coop.session;
        if (!view) return true;
        mirror(view, profile);
        view.toasts = [...view.toasts, ...profile.toasts.splice(0)].slice(-5);
        if (data.summary) view.dungeonSummary = profile.dungeonSummary;
        return true;
      },
    });
  }

  async function connect(intent) {
    if (ui.busy) return;
    ui.busy = true;
    const { epoch } = coop;
    try {
      coop.session?.leave();
      coop.session = null;
      const ok = ui.wake === 'ready' || await coop.wake();
      if (!ok || !ui.open || epoch !== coop.epoch) return;
      if (intent.action !== 'preview') checkSlot();
      if (intent.action !== 'preview' && ui.slot === null) return;
      coop.session = newSession();
      coop.session.connect(intent);
    } finally {
      if (epoch === coop.epoch) ui.busy = false;
      coop.render();
    }
  }

  coop.create = () => connect({ action: 'create' });
  coop.preview = () => (ui.code.length === 6 ? connect({ action: 'preview', code: ui.code }) : coop.render());
  coop.join = () => {
    checkSlot();
    if (ui.slot === null) return;
    if (coop.session?.status === 'preview') coop.session.join(ui.code);
    else connect({ action: 'join', code: ui.code });
  };

  // Uscita dalla stanza, la stessa per ogni strada: salva, avvisa il server e non lascia residui
  coop.leave = () => {
    const { session } = coop;
    coop.epoch += 1;
    if (session && profile.started) saveGame(profile);
    const left = session?.token;
    session?.leave();
    coop.session = null;
    sessionStorage.removeItem('coop.session');
    coop.team.release(left);
    Object.assign(coop, { keys: {}, debt: 0, hudClock: 0, pending: null, sentSig: null, lastWarmth: 0 });
    ui.busy = false;
    coop.resetInput?.();
    if (session) {
      // Ciò che la stanza ha aperto o accodato si chiude con essa
      Object.assign(profile, {
        panel: null, overlay: null, batch: null, keys: {}, settingsOpen: false,
        dungeonSummary: null, offlineSummary: null, rerun: null,
      });
      if (profile.started && !profile.inMenu) profile.returnToMenu();
    }
    coop.sync();
    profile.emitHud();
  };

  // Ricarica della pagina: si rientra nella stanza col token della scheda, con l'eroe di prima
  coop.resume = () => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('coop.session')); } catch { /* voce illeggibile */ }
    if (!saved?.token) return false;
    // Lo slot è quello della scheda: l'indice è condiviso e un'altra scheda può averlo cambiato
    const slot = saved.slot ?? readIndex()?.active;
    const hero = slot ? Save.load(slot) : null;
    const same = hero && (!saved.uid || (hero.uid || legacyHeroUid(hero)) === saved.uid);
    // L'eroe si lega subito: i premi arretrati possono arrivare prima della vista
    if (!same || !profile.selectHero(slot)) {
      sessionStorage.removeItem('coop.session');
      return false;
    }
    Object.assign(ui, { open: true, slot });
    const { epoch } = coop;
    coop.wake().then((ok) => {
      if (!ok || coop.session || epoch !== coop.epoch) return;
      coop.session = newSession();
      Object.assign(coop.session, { token: saved.token, room: { code: saved.code, players: [] } });
      coop.session.connect({ action: 'join', code: saved.code });
    });
    return true;
  };

  // Passaggio tra lobby e partita: classe sul body, cache del terreno e HUD
  coop.sync = () => {
    const playing = coop.playing();
    if (playing === coop.wasPlaying) return;
    coop.wasPlaying = playing;
    document.body.classList.toggle('coop', playing);
    resetSignatures();
    onWorldChange();
    if (!playing) {
      coop.pending = null;
      coop.keys = {};
      // Tornati in lobby il server deve ripartire dall'eroe di adesso, non da quello dell'ingresso
      coop.sentSig = null;
      if (profile.started && !profile.inMenu) profile.returnToMenu();
      profile.emitHud();
    } else document.getElementById('lobby-overlay').classList.add('hidden');
    coop.render();
  };

  function move() {
    const k = coop.keys;
    const down = (a, b) => (k[a] || k[b] ? 1 : 0);
    return { x: down('d', 'arrowright') - down('a', 'arrowleft'), y: down('s', 'arrowdown') - down('w', 'arrowup') };
  }

  // Ciò che nel Solo fa `Game.update` attorno al Campo: Calore, finestre che si chiudono, arrivo alla meta
  function campStep(view, dt) {
    updateCamp(view, dt);
    if (view.panel === 'stash' && !canOpenStash(view)) view.panel = null;
    const spot = coop.pending;
    if (spot && Math.hypot(spot.target.x - view.hero.x, spot.target.y - view.hero.y) <= INTERACT_RANGE) {
      coop.pending = null;
      arrive(view, spot);
    }
    profile.warmth = view.warmth;
    // Acceso o rinnovato (fuoco, clic, E): il server lo deve sapere per XP e Oro
    const lit = view.warmth > coop.lastWarmth + 30 || (coop.lastWarmth <= 0 && view.warmth > 0);
    coop.lastWarmth = view.warmth;
    if (lit) coop.pushHero(true);
  }

  coop.loop = (dt) => {
    coop.team.tick(dt);
    const { session } = coop;
    if (!session) return;
    coop.debt = Math.min(coop.debt + dt, STEP * 6);
    while (coop.debt >= STEP) {
      session.tick(move());
      coop.debt -= STEP;
    }
    session.frame(Math.min(dt, 0.1));
    coop.sync();
    coop.hudClock += dt;
    const due = coop.hudClock >= 0.1;
    if (!coop.playing()) {
      // In stanza si può già cambiare la build
      if (due) { coop.hudClock = 0; coop.pushHero(); }
      return;
    }
    session.view.keys = coop.keys;
    explore(session.view, dt);
    if (due) {
      campStep(session.view, coop.hudClock);
      coop.hudClock = 0;
      coop.pushHero();
      session.view.emitHud();
    }
  };

  return coop;
}
