import { $, setHtml, setText, show, pct } from './dom.js';
import { UI_SVGS } from './icons.js';
import { getXpForLevel } from '../data/config.js';

export function renderHeroHud(game) {
  const hero = game.hero;
  const needed = getXpForLevel(hero.level);
  setText($('hero-name'), `Guerriero • Lv.${hero.level}`);
  setText($('hero-cp'), hero.stats.cp);
  setText($('hero-gold'), game.gold);
  setText($('hero-fragments'), game.fragments);
  setText($('hero-xp-text'), `${hero.xp}/${needed} XP`);
  $('hero-xp-fill').style.width = pct(hero.xp, needed);
  setText($('save-status'), game.saveStatus);
  setHtml($('btn-mute'), game.sound.muted, () => (game.sound.muted ? UI_SVGS.soundOff : UI_SVGS.soundOn));

  const boss = game.boss;
  show($('boss-bar'), Boolean(boss));
  if (boss) {
    setText($('boss-name'), boss.def.name);
    setText($('boss-hp-text'), `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`);
    $('boss-hp-fill').style.width = pct(boss.hp, boss.maxHp);
  }

  show($('death-note'), hero.dead);
  if (hero.dead) setText($('death-note'), `Rinasci tra ${Math.max(1, Math.ceil(hero.respawnTimer))}…`);
}
