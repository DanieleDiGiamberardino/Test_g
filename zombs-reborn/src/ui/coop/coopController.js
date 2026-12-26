// Collega la sessione co-op al gioco: il profilo locale resta fermo e salvabile, si gioca sulla vista
import { Save } from '../../core/Save.js';
import { saveGame } from '../../game/SaveSystem.js';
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
import { renderCoopLobby } from './CoopLobby.js';
import { mirror, buildSignature, heroUpdate } from './coopProfile.js';
import { arrive, INTERACT_RANGE } from '../../game/InteractionSystem.js';
import { updateCamp } from '../../game/CampSystem.js';
import { canOpenStash } from '../../game/StashSystem.js';

const STEP = FIXED_STEP_MS / 1000;

export function createCoop({ profile, updateHud, onWorldChange }) {
  const ui = { open: false, slot: null, code: '', server: '', custom: false, wake: 'idle', busy: false };
  const coop = {
    ui, profile, session: null, keys: {}, debt: 0, hudClock: 0, wasPlaying: false,
    // Stazione o NPC cliccato da lontano, firma dell'ultima build spedita, Calore visto l'ultima volta
    pending: null, sentSig: null, lastWarmth: 0,
  };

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
    const sig = buildSignature(profile, ui.slot);
    if (!force && sig === coop.sentSig) return;
    coop.sentSig = sig;
    session.send(heroUpdate(profile, ui.slot));
  };

  // Sveglia il server in anticipo, appena si apre la lobby
  coop.wake = () => {
    const url = server();
    const current = () => ui.open && ui.server === url;
    ui.wake = 'checking';
    coop.render();
    return wakeServer(url, { alive: current, onWaking: () => { if (current()) { ui.wake = 'waking'; coop.render(); } } })
      .then((ok) => {
        if (ui.server === url) ui.wake = ok ? 'ready' : 'offline';
        coop.render();
        return ok;
      });
  };

  coop.open = (code = '') => {
    ui.fromMenu = profile.inMenu;
    const slots = listSlots().filter((s) => !s.empty && !s.corrupted);
    const active = readIndex()?.active;
    ui.open = true;
    ui.slot ??= (slots.find((s) => s.slot === active) || slots[0])?.slot ?? null;
    ui.code = normalizeCode(code);
    coop.wake().then((ok) => { if (ok && ui.code && !coop.session) coop.preview(); });
  };

  coop.close = () => {
    coop.leave();
    ui.open = false;
    // Si torna dove si era: la Pre-Home non deve ritrovarsi dentro la partita
    if (ui.fromMenu !== false && profile.started && !profile.inMenu) profile.returnToMenu();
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

  // Lo slot scelto diventa il profilo attivo; il server ne riceve una copia
  function payload() {
    if (!profile.selectHero(ui.slot)) throw new Error('Eroe non disponibile');
    saveGame(profile);
    coop.sentSig = buildSignature(profile, ui.slot);
    return { save: Save.load(), camp: profile.camp, slot: ui.slot };
  }

  function newSession() {
    let cached = null;
    const hello = () => (cached ||= payload());
    return new ClientSession({
      open: () => new WsTransport(ui.server),
      hello,
      createView: () => {
        // Dalla lobby l'eroe può essere cambiato: la vista parte dal profilo di adesso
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
        applyRewards(profile, data);
        const { view } = coop.session;
        if (!view) return;
        mirror(view, profile);
        view.toasts = [...view.toasts, ...profile.toasts.splice(0)].slice(-5);
        if (data.summary) view.dungeonSummary = profile.dungeonSummary;
      },
    });
  }

  async function connect(intent) {
    if (ui.busy) return;
    ui.busy = true;
    try {
      coop.session?.leave();
      coop.session = null;
      const ok = ui.wake === 'ready' || await coop.wake();
      if (!ok || !ui.open) return;
      if (intent.action !== 'preview' && ui.slot === null) return;
      coop.session = newSession();
      coop.session.connect(intent);
    } finally {
      ui.busy = false;
      coop.render();
    }
  }

  coop.create = () => connect({ action: 'create' });
  coop.preview = () => (ui.code.length === 6 ? connect({ action: 'preview', code: ui.code }) : coop.render());
  coop.join = () => {
    if (ui.slot === null) return;
    if (coop.session?.status === 'preview') coop.session.join(ui.code);
    else connect({ action: 'join', code: ui.code });
  };

  coop.leave = () => {
    coop.session?.leave();
    coop.session = null;
    coop.keys = {};
    // La scheda aperta nella stanza si chiude con essa
    if (profile.panel || profile.overlay) {
      Object.assign(profile, { panel: null, overlay: null });
      profile.emitHud();
    }
    coop.sync();
  };

  // Ricarica della pagina: si rientra nella stanza col token della scheda
  coop.resume = () => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('coop.session')); } catch { /* voce illeggibile */ }
    if (!saved?.token) return false;
    ui.open = true;
    ui.slot ??= readIndex()?.active ?? null;
    coop.wake().then((ok) => {
      if (!ok || coop.session) return;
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
    if (due) {
      campStep(session.view, coop.hudClock);
      coop.hudClock = 0;
      coop.pushHero();
      session.view.emitHud();
    }
  };

  return coop;
}
