import { $, setHtml, setText, show, pct } from './dom.js';
import { UI_SVGS } from './icons.js';
import { PARAGON_UNLOCK_LEVEL, STAGGER } from '../data/config.js';
import { getCapacity } from '../game/StaggerSystem.js';
import { getXpProgress } from '../game/ParagonSystem.js';
import { formatNumber } from '../core/format.js';

export function renderHeroHud(game) {
  const hero = game.hero;
  const { xp, needed } = getXpProgress(game);
  const paragon = hero.level >= PARAGON_UNLOCK_LEVEL ? `Paragon ${game.paragon.level} • ` : '';
  setText($('hero-name'), `${game.heroName} • Lv.${hero.level}`);
  setText($('hero-level'), hero.level);
  setText($('hero-cp'), formatNumber(hero.stats.cp));
  setText($('hero-gold'), formatNumber(game.gold));
  setText($('hero-fragments'), formatNumber(game.fragments));
  setText($('hero-xp-text'), `${paragon}${formatNumber(xp)}/${formatNumber(needed)} XP`);
  $('hero-xp-fill').style.width = pct(xp, needed);
  setText($('save-status'), game.saveStatus);
  setHtml($('btn-mute'), game.sound.muted, () => (game.sound.muted ? UI_SVGS.soundOff : UI_SVGS.soundOn));

  const boss = game.boss;
  show($('boss-bar'), Boolean(boss));
  if (boss) {
    setText($('boss-name'), boss.def.name);
    setText($('boss-hp-text'), `${formatNumber(Math.max(0, Math.ceil(boss.hp)))} / ${formatNumber(boss.maxHp)}`);
    $('boss-hp-fill').style.width = pct(boss.hp, boss.maxHp);
  }
  renderStagger(game, boss);

  show($('death-note'), hero.dead);
  if (hero.dead) setText($('death-note'), `Rinasci tra ${Math.max(1, Math.ceil(hero.respawnTimer))}…`);
}

// Barra Stagger: piena spezza il Boss; il testo avvisa del lancio da interrompere
function renderStagger(game, boss) {
  const stagger = boss?.stagger || null;
  show($('boss-stagger'), Boolean(stagger));
  if (!stagger) return;
  const broken = boss.broken > 0;
  const cast = game.dungeon ? boss.cast : boss.telegraph;
  const casting = Boolean(cast?.interruptible);
  const el = $('boss-stagger');
  el.classList.toggle('broken', broken);
  el.classList.toggle('casting', casting);
  $('boss-stagger-fill').style.width = broken ? pct(boss.broken, STAGGER.window) : pct(stagger.value, getCapacity(game, boss));
  setText($('boss-stagger-text'), broken ? `VULNERABILE +${STAGGER.damageBonus * 100}%`
    : casting ? `⚡ INTERROMPI: ${cast.name || 'Raggio del Vuoto'}` : 'Stagger');
}
