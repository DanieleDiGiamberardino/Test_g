// Trascinamento col mouse (Pointer Events). Sotto la soglia, o rilasciando sullo stesso elemento,
// resta un normale clic. Le regole stanno in `dropRules.js`
import { canDrag, parseRef, resolveDrop } from './dropRules.js';
import { setDragging } from './dragState.js';

export const DRAG_THRESHOLD = 6;
const EDGE = 36;
const SCROLL = 10;

const refOf = (el, attr) => parseRef(el.dataset[attr], Boolean(el.closest('#skill-frame')));

// `game()` = la partita che si vede; `dispatch` = la stessa strada dei clic
export function bindDragDrop({ game, dispatch }) {
  const hud = document.getElementById('hud');
  let press = null;
  let ghost = null;
  let frame = 0;
  let swallow = false;

  const targetAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-drop]') || null;
  const actionFor = (target) => resolveDrop(press.ref, target && refOf(target, 'drop'), game());

  function mark() {
    for (const el of hud.querySelectorAll('[data-drop]')) el.classList.toggle('drag-ok', Boolean(actionFor(el)));
  }

  function hover() {
    const target = targetAt(press.x, press.y);
    const valid = target && actionFor(target) ? target : null;
    for (const el of hud.querySelectorAll('.drag-over')) if (el !== valid) el.classList.remove('drag-over');
    valid?.classList.add('drag-over');
    ghost.style.transform = `translate(${press.x - press.w / 2}px, ${press.y - press.h / 2}px)`;
  }

  // Ai bordi della scheda il contenuto scorre; se la sorgente sparisce (pannello chiuso) si annulla
  function tick() {
    if (!press.el.isConnected || !press.el.offsetParent) return finish();
    const body = document.elementFromPoint(press.x, press.y)?.closest('.role-body');
    if (body) {
      const r = body.getBoundingClientRect();
      const step = press.y < r.top + EDGE ? -SCROLL : press.y > r.bottom - EDGE ? SCROLL : 0;
      if (step) {
        body.scrollTop += step;
        hover();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function start() {
    const { el } = press;
    const box = el.getBoundingClientRect();
    press.w = Math.max(box.width, 30);
    press.h = Math.max(box.height, 30);
    setDragging(true);
    ghost = document.createElement('div');
    // Sta in `body`: senza `forge` la copia perderebbe i castoni
    ghost.className = 'drag-ghost forge';
    ghost.style.width = `${press.w}px`;
    ghost.style.height = `${press.h}px`;
    ghost.style.setProperty('--branch', getComputedStyle(el).getPropertyValue('--branch'));
    const copy = el.cloneNode(true);
    for (const name of ['data-drag', 'data-drop', 'data-action', 'data-tip', 'id']) copy.removeAttribute(name);
    ghost.append(copy);
    document.body.append(ghost);
    document.body.classList.add('dragging');
    mark();
    frame = requestAnimationFrame(tick);
  }

  // Fine del gesto, riuscito o no: si ridisegna subito ciò che era rimasto fermo
  function finish() {
    const dragged = Boolean(ghost);
    press = null;
    if (!dragged) return;
    cancelAnimationFrame(frame);
    ghost.remove();
    ghost = null;
    setDragging(false);
    document.body.classList.remove('dragging');
    for (const el of hud.querySelectorAll('.drag-ok, .drag-over')) el.classList.remove('drag-ok', 'drag-over');
    game().emitHud();
  }

  function cancel() {
    if (ghost) swallow = true;
    finish();
  }

  hud.addEventListener('pointerdown', (e) => {
    swallow = false;
    if (press || e.button !== 0 || e.ctrlKey || e.pointerType === 'touch') return;
    const el = e.target.closest?.('[data-drag]');
    if (!el) return;
    const ref = refOf(el, 'drag');
    if (canDrag(ref, game())) press = { el, ref, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!press) return;
    Object.assign(press, { x: e.clientX, y: e.clientY });
    if (!ghost && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) >= DRAG_THRESHOLD) start();
    if (ghost) hover();
  });
  window.addEventListener('pointerup', (e) => {
    if (!press) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    // Sullo stesso elemento: il browser genera il suo clic
    if (!ghost || press.el.contains(hit)) {
      finish();
      return;
    }
    const result = actionFor(targetAt(e.clientX, e.clientY));
    swallow = true;
    setTimeout(() => { swallow = false; }, 0);
    finish();
    if (result) dispatch(result.action, result.arg);
  });
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('blur', cancel);
  // In cattura: Esc annulla il gesto senza chiudere anche il pannello
  window.addEventListener('keydown', (e) => {
    if (!ghost || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    cancel();
  }, true);
  document.addEventListener('click', (e) => {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  hud.addEventListener('dragstart', (e) => e.preventDefault());
}
