import { UI_SVGS } from './icons.js';
import { showBanner } from './Banner.js';
import { dom } from './dom.js';
import { renderAbilities, renderLoadout, renderShop } from './ShopHud.js';
import { renderRelicDraft, renderRelicHud } from './RelicHud.js';
import { renderHotbar, renderInspector } from './BuildingHud.js';

let roadmapSig = '';
let minedNodeSig = '';
let lastBannerSeq = 0;

function renderChapterRoadmap(hud) {
  const total = hud.wavesPerChapter || 5;
  const step = ((hud.dayNumber - 1) % total) + 1;
  const state = hud.isBossWave ? 'boss' : hud.isNight ? 'night' : 'day';
  const sig = `${hud.chapter?.id}|${step}|${state}`;
  if (sig === roadmapSig) return;
  roadmapSig = sig;

  let html = '';
  for (let i = 1; i <= total; i++) {
    const isBossNode = i === total;
    const cls = i < step ? 'done' : i === step ? `current ${state}` : 'upcoming';
    if (i > 1) {
      html += `<span class="rm-link ${i <= step ? 'done' : ''}"></span>`;
    }
    html += `<span class="rm-node ${cls} ${isBossNode ? 'is-boss' : ''}" title="${isBossNode ? 'Boss del Capitolo' : `Notte ${i} di ${total}`}">${isBossNode ? '☠' : i}</span>`;
  }
  dom.chapterRoadmap.innerHTML = html;
}

function renderMinedNodeBanner(hud) {
  const mn = hud.minedNode;
  if (!mn) {
    dom.nodeDurability.classList.add('hidden');
    minedNodeSig = '';
    return;
  }

  dom.nodeDurability.classList.remove('hidden');
  const sig = `${mn.type}|${mn.amount}|${mn.maxAmount}`;
  if (sig === minedNodeSig) return;
  minedNodeSig = sig;

  const pct = Math.max(0, Math.min(100, (mn.amount / mn.maxAmount) * 100));
  const label = mn.type === 'tree' ? 'ALBERO' : 'ROCCIA';
  const stateText = mn.amount <= 0 ? 'ESAURITO' : `${mn.amount}/${mn.maxAmount}`;

  dom.nodeDurability.innerHTML = `
    <div class="nd-row">
      <span class="nd-label ${mn.type}">${label}</span>
      <strong class="nd-val">${stateText}</strong>
    </div>
    <div class="nd-track">
      <div class="nd-fill ${mn.type}" style="width:${pct.toFixed(1)}%"></div>
    </div>`;
}

function positionBodyOnArc(el, progress, visible) {
  const p = Math.max(0, Math.min(1, progress));
  const ang = Math.PI + 0.22 - p * (Math.PI + 0.44);
  const cx = 86;
  const cy = 68;
  const rx = 62;
  const ry = 50;
  el.style.left = `${(cx + Math.cos(ang) * rx).toFixed(1)}px`;
  el.style.top = `${(cy - Math.sin(ang) * ry).toFixed(1)}px`;
  el.style.opacity = visible ? '1' : '0';
}

function updateWaveAndMenusHud(hud) {
  const progress = hud.cycleStarted ? 1 - hud.phasePct / 100 : 0.22;

  let sky = 'noon';
  if (hud.isNight) {
    sky = hud.isBossWave ? 'boss' : 'night';
  } else if (hud.cycleStarted) {
    if (progress < 0.16 && hud.dayNumber > 1) sky = 'dawn';
    else if (progress > 0.72) sky = 'sunset';
  }
  dom.celestialHud.dataset.sky = sky;

  positionBodyOnArc(dom.sunBody, hud.isNight ? 1 : progress, !hud.isNight);
  positionBodyOnArc(dom.moonBody, hud.isNight ? progress : 0, hud.isNight);

  dom.waveSub.classList.remove('night-alert', 'boss-alert');
  if (!hud.cycleStarted) {
    dom.waveLabel.textContent = `CAP.${hud.chapter.id} • ${hud.chapter.name.toUpperCase()}`;
    dom.waveSub.textContent = 'PIAZZA STASH [1]';
  } else if (hud.isNight) {
    dom.waveLabel.textContent = `NOTTE ${hud.dayNumber}`;
    dom.waveSub.textContent = hud.isBossWave ? `BOSS • ${hud.zombiesAlive} RIMASTI` : `${hud.zombiesAlive} RIMASTI`;
    dom.waveSub.classList.add(hud.isBossWave ? 'boss-alert' : 'night-alert');
  } else {
    dom.waveLabel.textContent = `GIORNO ${hud.dayNumber}`;
    dom.waveSub.textContent = hud.isBossWave ? 'BOSS STANOTTE' : hud.chapter.name.toUpperCase();
    if (hud.isBossWave) dom.waveSub.classList.add('boss-alert');
  }

  dom.menuOverlay.classList.toggle('hidden', !hud.inMenu);
  if (hud.inMenu) {
    dom.menuBest.textContent = `RECORD: ONDATA ${hud.bestWave}`;
    dom.btnMenuContinue.classList.toggle('hidden', !hud.hasSave);
  }

  dom.pauseOverlay.classList.toggle('hidden', !hud.paused);
  if (hud.paused) {
    dom.pauseWave.textContent = hud.dayNumber;
    dom.pauseKills.textContent = hud.kills;
    dom.pauseLv.textContent = `LV.${hud.heroLevel}`;
  }
}

export function createHudUpdater(getGame) {
  return function onHudUpdate(hud) {
    renderChapterRoadmap(hud);
    renderMinedNodeBanner(hud);
    const game = getGame();
    if (!game) return;

    document.body.dataset.phase = hud.boss ? 'boss' : hud.isNight ? 'night' : 'day';
    if (hud.chapter?.accent) document.documentElement.style.setProperty('--chapter-accent', hud.chapter.accent);
    const nightLock = Boolean(hud.cycleStarted && hud.isNight);

    dom.wood.textContent = hud.resources.wood;
    dom.stone.textContent = hud.resources.stone;
    dom.gold.textContent = hud.resources.gold;

    dom.hpPlayerText.textContent = `${hud.playerHp}/${hud.playerMaxHp}`;
    dom.hpPlayerFill.style.width = `${(hud.playerHp / hud.playerMaxHp) * 100}%`;
    dom.hpPlayerFill.classList.toggle('hp-critical', hud.playerMaxHp > 0 && hud.playerHp / hud.playerMaxHp < 0.3);

    if (hud.stashHp !== null) {
      dom.hpStashText.textContent = `${hud.stashHp}/${hud.stashMaxHp} (L${hud.stashLevel})`;
      dom.hpStashFill.style.width = `${(hud.stashHp / hud.stashMaxHp) * 100}%`;
    } else {
      dom.hpStashText.textContent = 'NON PIAZZATO';
      dom.hpStashFill.style.width = '0%';
    }

    updateWaveAndMenusHud(hud);

    dom.bossBar.classList.toggle('hidden', !hud.boss);
    if (hud.boss) {
      dom.bossName.textContent = hud.boss.name;
      dom.bossHpText.textContent = `${hud.boss.hp} / ${hud.boss.maxHp}`;
      dom.bossHpFill.style.width = `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%`;
    }

    if (dom.btnMute.dataset.muted !== String(hud.muted)) {
      dom.btnMute.dataset.muted = String(hud.muted);
      dom.btnMute.innerHTML = hud.muted ? UI_SVGS.soundOff : UI_SVGS.soundOn;
    }
    dom.saveStatus.textContent = hud.saveStatus.toUpperCase();
    dom.bestWave.textContent = `REC ${hud.bestWave}`;

    dom.btnRepair.textContent = `RIPARA BASE (${hud.repairCost}G)`;
    dom.btnRepair.disabled = nightLock || hud.repairCost <= 0 || hud.resources.gold < hud.repairCost;

    dom.btnUpWalls.textContent = `MURA (${hud.upWallsCount})`;
    dom.btnUpWalls.disabled = nightLock || hud.upWallsCount === 0;
    dom.btnUpMines.textContent = `MINIERE (${hud.upMinesCount})`;
    dom.btnUpMines.disabled = nightLock || hud.upMinesCount === 0;
    dom.btnUpTurrets.textContent = `TORRI (${hud.upTurretsCount})`;
    dom.btnUpTurrets.disabled = nightLock || hud.upTurretsCount === 0;

    dom.hotbar.classList.toggle('night-locked', nightLock);
    dom.btnShop.disabled = nightLock;
    dom.btnSkip.classList.toggle('hidden', !hud.cycleStarted || hud.isNight);

    dom.gameOver.classList.toggle('hidden', !hud.gameOver);
    if (hud.gameOver) {
      dom.gameOverReason.textContent = hud.gameOverReason;
      dom.statWaves.textContent = hud.dayNumber;
      dom.statBest.textContent = hud.bestWave;
      dom.statKills.textContent = hud.kills;
    }

    dom.heroLv.textContent = `LV. ${hud.heroLevel}`;
    dom.heroXpText.textContent = `${hud.heroXp}/${hud.heroXpNext} XP`;
    dom.heroXpFill.style.width = `${Math.min(100, (hud.heroXp / hud.heroXpNext) * 100)}%`;

    renderAbilities(hud);
    renderLoadout(hud);
    renderShop(hud);
    renderRelicDraft(hud);
    renderRelicHud(hud);
    renderHotbar(hud, game);
    renderInspector(hud, game);

    if (hud.banner && hud.banner.seq !== lastBannerSeq) {
      lastBannerSeq = hud.banner.seq;
      showBanner(hud.banner);
    }
  };
}