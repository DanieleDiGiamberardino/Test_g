// Card dei compagni (74px): classe, nome, HP e scudo, mana, debuff, a terra e stato del collegamento
import { $, setHtml, setText, show, pct } from '../dom.js';
import { getClass } from '../../data/config.js';
import { drawClassPreview } from '../HeroPreview.js';
import { formatNumber } from '../../core/format.js';
import { escapeHtml } from '../lobby/lobbyState.js';

// Il TP sta accanto alla card, non dentro: due pulsanti non si annidano
const card = (a) => `
  <div class="ally-wrap">
  <button class="ally-card" style="--cls:${getClass(a.classId).color}" data-action="cfocus" data-arg="${a.id}" data-ally="${a.id}" title="Priorità delle tue cure [F1 / F2]">
    <canvas width="88" height="112"></canvas>
    <span class="ally-info">
      <span class="ally-head"><strong>${escapeHtml(a.name)}</strong><small class="ally-level"></small></span>
      <span class="ally-hp"><i class="fill"></i><i class="shield"></i></span>
      <span class="ally-mana"><i></i></span>
      <span class="ally-foot"><em class="ally-state"></em><b class="ally-debuff hidden" title="Debuff da purificare">☣</b></span>
    </span>
  </button>
  <button class="ally-tp" data-action="ctp" data-arg="${a.id}" title="Teletrasportati da ${escapeHtml(a.name)}"></button>
  </div>`;

// Solo il Leader: sta sotto le card perché nella pillola non c'è posto
const LOBBY = '<button class="ally-lobby" data-action="clobby" title="Chiude la partita per tutta la squadra">Torna in Lobby</button>';

function stateText(ally) {
  if (!ally.connected) return 'DISCONNESSO';
  if (ally.down) return ally.down.out ? 'FUORI COMBATTIMENTO' : ally.down.progress > 0 ? `RIANIMAZIONE ${Math.round(ally.down.progress * 100)}%` : `A TERRA ${ally.down.bleed}s`;
  if (ally.idle) return '[Inattivo]';
  if (ally.sync) return ally.sync === 'mentor' ? 'Mentore' : 'Sidekick';
  return '';
}

export function renderAllyCards(game) {
  const el = $('coop-allies');
  const allies = [...game.allies.values()];
  const leader = game.squad?.leader === game.youId;
  show(el, allies.length > 0 || leader);
  setHtml(el, [leader, ...allies.map((a) => `${a.id}:${a.classId}:${a.name}`)].join('|'), () => allies.map(card).join('') + (leader ? LOBBY : ''));
  for (const ally of allies) {
    const node = el.querySelector(`[data-ally="${ally.id}"]`);
    if (!node) continue;
    const { hero } = ally;
    drawClassPreview(node.querySelector('canvas'), ally.classId, { look: ally.look }, performance.now() / 1000, { scale: 1.84, lift: -32 });
    setText(node.querySelector('.ally-level'), `Lv.${hero.level} • CP ${formatNumber(ally.cp)}`);
    node.querySelector('.ally-hp .fill').style.width = ally.down ? pct(ally.down.progress, 1) : pct(hero.hp, hero.stats.maxHp);
    node.querySelector('.ally-hp .shield').style.width = pct(hero.shield || 0, hero.stats.maxHp);
    node.querySelector('.ally-mana i').style.width = pct(hero.mana, hero.stats.maxMana || 1);
    setText(node.querySelector('.ally-state'), stateText(ally));
    show(node.querySelector('.ally-debuff'), ally.debuff);
    node.classList.toggle('down', Boolean(ally.down));
    node.classList.toggle('lost', !ally.connected);
    node.classList.toggle('focus', game.focusId === ally.id);
    const tp = el.querySelector(`.ally-tp[data-arg="${ally.id}"]`);
    show(tp, !game.dungeon);
    tp.disabled = game.tpWait > 0 || !ally.connected || Boolean(ally.down) || Boolean(game.down);
    setText(tp, game.tpWait > 0 ? String(game.tpWait) : '⇱');
  }
}
