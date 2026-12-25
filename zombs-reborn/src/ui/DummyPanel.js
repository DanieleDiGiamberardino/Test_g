// Pannello del Manichino: struttura ridisegnata solo al cambio dei toggle, numeri aggiornati a testo
import { $, setHtml, setText, show } from './dom.js';
import { DUMMY } from '../data/dummy.js';
import { SKILL_BY_ID } from '../data/config.js';
import { findDummy, dummyDistance } from '../game/DummySystem.js';
import { readMeter, isMeasuring } from '../game/DpsMeter.js';
import { formatNumber } from '../core/format.js';

const SOURCES = { basic: 'Attacco base', other: 'Effetti e riflessi' };
const sourceName = (id) => SOURCES[id] || SKILL_BY_ID[id]?.name || id;

const skeleton = (game) => `
  <header><strong>MANICHINO</strong><small class="dm-state"></small></header>
  <dl>
    <dt>DPS medio</dt><dd class="dm-dps"></dd>
    <dt>Danno totale</dt><dd class="dm-total"></dd>
    <dt>Colpo massimo</dt><dd class="dm-max"></dd>
    <dt>Stagger/s</dt><dd class="dm-stagger"></dd>
  </dl>
  <ol class="dm-top"><li></li><li></li><li></li></ol>
  <div class="dm-bar ${game.dummyMode === 'boss' ? '' : 'hidden'}"><div></div></div>
  <div class="dm-actions">
    <button class="game-btn" data-action="dummymode" data-arg="${game.dummyMode === 'boss' ? 'normal' : 'boss'}" title="Cambia il tipo di Manichino">Tipo: ${game.dummyMode === 'boss' ? 'Boss' : 'Normale'}</button>
    <button class="game-btn ${game.dummyPractice ? 'btn-green' : ''}" data-action="dummypractice" title="Attacchi innocui per allenare Schivata Perfetta e Parata">Pratica: ${game.dummyPractice ? 'sì' : 'no'}</button>
    <button class="game-btn" data-action="dummyreset">Azzera</button>
  </div>`;

export function renderDummyPanel(game, capacity) {
  const el = $('dummy-panel');
  const dummy = !game.inMenu && !game.dungeon && findDummy(game);
  const measuring = isMeasuring(game.meter, game.time);
  const open = Boolean(dummy) && (dummyDistance(game) <= DUMMY.panelRange || measuring);
  show(el, open);
  if (!open) return;
  setHtml(el, `${game.dummyMode}|${game.dummyPractice}`, () => skeleton(game));
  const m = readMeter(game.meter);
  setText(el.querySelector('.dm-state'), measuring ? `${m.seconds.toFixed(0)} s` : m.total ? `fermo a ${m.seconds.toFixed(0)} s` : 'colpiscilo');
  setText(el.querySelector('.dm-dps'), formatNumber(Math.round(m.dps)));
  setText(el.querySelector('.dm-total'), formatNumber(Math.round(m.total)));
  setText(el.querySelector('.dm-max'), formatNumber(Math.round(m.max)));
  setText(el.querySelector('.dm-stagger'), game.dummyMode === 'boss' ? m.staggerPerSecond.toFixed(1) : '—');
  el.querySelectorAll('.dm-top li').forEach((li, i) => {
    const row = m.top[i];
    setText(li, row ? `${Math.round(row.share * 100)}% ${sourceName(row.source)}` : '');
  });
  if (dummy.stagger) {
    const fill = dummy.broken > 0 ? 1 : dummy.stagger.value / capacity(game, dummy);
    el.querySelector('.dm-bar div').style.width = `${Math.min(100, fill * 100).toFixed(1)}%`;
  }
}
