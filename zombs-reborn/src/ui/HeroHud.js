import { $, setHtml, setText, show, pct } from './dom.js';
import { UI_SVGS } from './icons.js';
import { PARAGON_UNLOCK_LEVEL } from '../data/config.js';
import { getXpProgress } from '../game/ParagonSystem.js';
import { formatNumber } from '../core/format.js';

export function renderHeroHud(game) {
  const hero = game.hero;
  const { xp, needed } = getXpProgress(game);
  const paragon = hero.level >= PARAGON_UNLOCK_LEVEL ? `Paragon ${game.paragon.level} • ` : '';
  setText($('hero-name'), `${game.heroName} • Lv.${hero.level}`);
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

  show($('death-note'), hero.dead);
  if (hero.dead) setText($('death-note'), `Rinasci tra ${Math.max(1, Math.ceil(hero.respawnTimer))}…`);
}
