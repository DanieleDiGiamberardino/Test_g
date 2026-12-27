// Rework skill, blocco 5-6: peso dei colpi, numeri, voci delle abilità e disegni delle altre firme
import test from 'node:test';
import assert from 'node:assert/strict';
import { referenceGame } from './helpers-tappa3.js';

const { Hitstop, dangerSoon, elementColor, groupTexts, impactPunch, shardColor, textMotion } = await import('../src/game/render/juice.js');
const { HITSTOP, NUMBERS } = await import('../src/data/juice.js');
const { TEXT_STYLES, IMPACT } = await import('../src/data/fx.js');
const { VFX_LIFE, SUPPORT_VFX } = await import('../src/data/vfx.js');
const { ALLY_FADE } = await import('../src/data/settings.js');
const { CLASS_SKILLS, CLASS_IDS, ENEMY_TYPES } = await import('../src/data/config.js');
const { VOICES, THEME_SOUNDS, SKILL_SOUNDS, VOICE_CAP } = await import('../src/data/skillSounds.js');
const { SoundSkills, pickVictim, skillVoice, voiceLength } = await import('../src/game/SoundSkills.js');
const { Sound } = await import('../src/game/Sound.js');
const { formatNumber, parseNumber } = await import('../src/core/format.js');
const { castSkill } = await import('../src/game/SkillSystem.js');
const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { ARCHETYPES } = await import('../src/game/render/vfx/registry.js');
const { drawAirVfx, drawGroundVfx } = await import('../src/game/render/SkillVfxRenderer.js');

const impact = (o = {}) => ({ x: 0, y: 0, radius: 100, weight: 3, theme: 'sky', life: IMPACT.life, maxLife: IMPACT.life, ...o });
const stage = (o = {}) => ({ mobs: [], blasts: [], impacts: [], hitstopSeq: 0, auto: { enabled: false }, ...o });

test('fermo immagine: pesa l’impatto, uno ogni 400 ms, mai per gli alleati né con effetti ridotti', () => {
  const length = (weight) => {
    const stop = new Hitstop();
    const game = stage({ impacts: [impact({ weight })] });
    let ms = 0;
    for (let i = 0; i < 200; i++) if (stop.frozen(game, 1 + i / 1000, false)) ms += 1;
    return ms;
  };
  [30, 50, 70].forEach((ms, i) => assert.ok(Math.abs(length(i + 1) - ms) <= 1, `peso ${i + 1}`));
  const stop = new Hitstop();
  // Ferma sul contatto: il fotogramma dell'impatto si disegna, quelli dopo restano fermi
  const holds = (s, game, at, reduced = false) => {
    assert.equal(s.frozen(game, at, reduced), false);
    return s.frozen(game, at + 0.02, reduced);
  };
  assert.ok(holds(stop, stage({ impacts: [impact()] }), 1));
  assert.equal(holds(stop, stage({ impacts: [impact()] }), 1.2), false);
  assert.ok(holds(stop, stage({ impacts: [impact()] }), 1.01 + HITSTOP.gap));
  assert.equal(holds(new Hitstop(), stage({ impacts: [impact({ ally: true })] }), 1), false);
  assert.equal(holds(new Hitstop(), stage({ impacts: [impact()], hitstopSeq: 1 }), 1, true), false);
  assert.ok(holds(new Hitstop(), stage({ hitstopSeq: 1 }), 1), 'Parata e Schivata Perfetta restano');
});

test('fermo immagine: mai con un preavviso nemico in scadenza; in AFK solo le firme', () => {
  const due = { time: 0.2, windup: 1 };
  const threats = [{ blasts: [due] }, { mobs: [{ telegraph: due }] }, { dungeon: { telegraphs: [due] } }];
  for (const extra of threats) {
    const game = stage({ impacts: [impact()], ...extra });
    assert.ok(dangerSoon(game));
    const stop = new Hitstop();
    assert.deepEqual([1, 1.02].map((at) => stop.frozen(game, at, false)), [false, false]);
  }
  assert.equal(dangerSoon(stage({ blasts: [{ ...due, time: 0.6 }] })), false);
  assert.equal(dangerSoon(stage({ blasts: [{ ...due, harmless: true }] })), false);
  const afk = (weight) => {
    const stop = new Hitstop();
    const game = stage({ impacts: [impact({ weight })], auto: { enabled: true } });
    return [1, 1.02].map((at) => stop.frozen(game, at, false)).at(-1);
  };
  assert.deepEqual([afk(1), afk(2), afk(3)], [false, false, true]);
});

test('spinta dei nemici: cresce col peso, i Boss quasi fermi, niente per i colpi altrui', () => {
  const mob = { x: 50, y: 0, radius: 16, def: {} };
  const push = (o, m = mob, reduced) => impactPunch(m, [impact(o)], reduced)?.x;
  assert.ok(push({ weight: 1 }) < push({ weight: 2 }) && push({ weight: 2 }) < push({ weight: 3 }));
  assert.ok(push({}, { ...mob, def: { isBoss: true } }) < push({}) / 2);
  assert.equal(push({ ally: true }), undefined);
  assert.equal(push({}, { ...mob, x: 400 }), undefined);
  assert.equal(push({}, mob, true), 0);
});

test('frammenti: colore dell’elemento di chi ha dato il colpo', () => {
  const fx = { x: 20, y: 0, life: 0.45, maxLife: 0.45 };
  assert.equal(shardColor({ impacts: [impact({ theme: 'glacial' })] }, fx), elementColor('glacial'));
  assert.notEqual(elementColor('sky'), elementColor('glacial'));
  assert.equal(shardColor({ impacts: [impact({ x: 900 })] }, fx), null);
  assert.equal(shardColor({ impacts: [impact({ life: 1 })] }, fx), null);
  assert.equal(elementColor('toString'), null);
});

test('numeri: critico con scatto e arco, zone sommate in un numero solo, alleati piccoli e fermi', () => {
  const text = (o) => ({ x: 10, y: 0, text: '100', life: 0.95, maxLife: 0.95, kind: 'zone', ...o });
  for (const v of [7, 9999, 12400, 3.2e6]) assert.ok(Math.abs(parseNumber(`${formatNumber(v)}!`) - v) <= v * 0.01);
  const [older, newer] = [text({ life: 0.55, y: -14 }), text()];
  const [one, ...rest] = groupTexts([older, newer]);
  assert.equal(rest.length, 0);
  assert.deepEqual([one.text, one.y], ['200', 0]);
  // Il totale continua a salire anche quando il primo numero è svanito
  assert.equal(groupTexts([newer, text({ y: 14 })]).at(-1).text, '300');
  assert.equal(groupTexts([text(), text({ x: 200 }), text({ ally: true })]).length, 3);
  assert.ok(TEXT_STYLES.zone.size < TEXT_STYLES.normal.size);
  const crit = (o, reduced) => textMotion(text({ kind: 'crit', ...o }), TEXT_STYLES.crit, reduced);
  assert.ok(crit().scale > 1.6 && crit({ life: 0.8 }).scale < 1 && crit({ life: 0.3 }).scale === 1);
  assert.notEqual(crit({ life: 0.4 }).x, 0);
  assert.deepEqual(crit({ ally: true }), { x: 0, y: 0, scale: NUMBERS.ally });
  assert.deepEqual(crit({}, true), { x: 0, y: 0, scale: 1 });
});

test('ogni skill ha una voce, i nomi esistono e una firma non aspetta mai il suo turno', () => {
  for (const def of CLASS_IDS.flatMap((c) => CLASS_SKILLS[c]).filter((s) => s.shape !== 'parry' && s.id !== 'whirlwind')) {
    const names = ['draw', 'cast', 'hit'].map((m) => skillVoice(def.id, m)).filter(Boolean);
    assert.ok(names.length, def.id);
    for (const name of names) assert.equal(typeof SoundSkills[`play${name}`], 'function', name);
    if (def.tier === 5) assert.ok(names.some((n) => VOICES[n].rank === 3), def.id);
  }
  const named = [...Object.values(THEME_SOUNDS), ...Object.values(SKILL_SOUNDS)].flatMap((o) => Object.values(o)).filter(Boolean);
  for (const name of named) assert.ok(VOICES[name], name);
  for (const [name, voice] of Object.entries(VOICES)) assert.ok(voiceLength(voice) <= 2 && voice.layers.every((l) => l.vol <= 0.56), name);
  // Il fischio della Meteora arriva fino all'impatto
  assert.ok(Math.abs(voiceLength(VOICES.MeteorFall) - 0.9) < 0.05);
  const six = Array.from({ length: VOICE_CAP }, (_, i) => ({ rank: i ? 2 : 1 }));
  assert.equal(pickVictim(six.slice(1), 1), null);
  assert.equal(pickVictim(six, 3), six[0]);
  assert.equal(pickVictim(six, 1), undefined);
});

// Contesto audio finto: conta i nodi e registra i volumi
function fakeSound() {
  const gains = [];
  const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime(v) { gains.push(v); }, exponentialRampToValueAtTime() {}, setTargetAtTime(v) { this.target = v; } });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), connect() {}, start() {}, stop() {} });
  const sound = Object.assign(new Sound(), { canPlay: () => true, sfxBus: node(), noiseBuf: { duration: 1.5 }, brownBuf: { duration: 1.5 } });
  sound.ctx = { currentTime: 0, createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node };
  return { sound, gains };
}

test('voci: al massimo sei insieme, alleati al 35%, uscita sempre liberata', () => {
  const { sound, gains } = fakeSound();
  for (let i = 0; i < 9; i++) sound.playBlade();
  assert.equal(sound.skillVoices.length, VOICE_CAP);
  sound.playMeteorImpact();
  assert.equal(sound.skillVoices.length, VOICE_CAP);
  assert.equal(sound.skillVoices.filter((v) => v.rank === 3).length, 1);
  assert.equal(sound.out, null);
  sound.ctx.currentTime = 9;
  gains.length = 0;
  sound.playThunder();
  const own = gains.splice(0);
  sound.ctx.currentTime = 18;
  sound.playAlly('playThunder');
  gains.forEach((v, i) => assert.ok(Math.abs(v - own[i] * 0.35) < 1e-9));
  assert.equal(sound.voice, 1);
  sound.playAlly('toggleMute');
  assert.equal(sound.muted, false);
});

test('Tiro Rapido e Pioggia suonano d’arco, la Palla di Fuoco scoppia dove arriva', () => {
  const cast = (classId, id) => {
    const game = referenceGame({ level: 60, recommendedCp: 4000 }, 1, 3, classId);
    const played = [];
    game.sound = new Proxy({}, { get: (t, k) => () => played.push(k) });
    Object.assign(game.hero, { x: 1760, y: 640 });
    game.equippedSkills = [id, null, null, null, null];
    game.hero.mana = 1e6;
    game.mobs = [createMob(scaleToLevel(Object.values(ENEMY_TYPES)[0], 15), { alive: 1, spawn: {} }, game.hero.x + 180, game.hero.y)];
    Object.assign(game.mobs[0], { hp: 1e9, maxHp: 1e9 });
    game.mobGrid.rebuild(game.mobs);
    assert.ok(castSkill(game, id, { manual: true }), id);
    const first = [...played];
    for (let i = 0; i < 40; i++) game.update(1 / 60);
    return [first, played.slice(first.length)];
  };
  assert.ok(cast('archer', 'rapidshot')[0].includes('playVolley'));
  assert.ok(cast('archer', 'rain')[0].includes('playArrowRain'));
  const [thrown, landed] = cast('mage', 'fireball');
  assert.ok(thrown.includes('playFireCast') && !thrown.includes('playFireBurst'));
  assert.ok(landed.includes('playFireBurst'));
});

// Disegni: contesto finto che segue l'opacità dentro save/restore
function record(o, { reduced = false, list = 'rings' } = {}) {
  const alphas = [];
  const styles = new Set();
  let calls = 0;
  const saved = [];
  const state = { globalAlpha: 1 };
  const ctx = new Proxy({}, {
    get: (t, key) => {
      if (key in state) return state[key];
      return () => {
        if (key === 'save') saved.push({ ...state });
        else if (key === 'restore') Object.assign(state, saved.pop());
        else if (key === 'createLinearGradient') return { addColorStop() {} };
        else if (['fill', 'stroke', 'fillRect'].includes(key)) { calls += 1; alphas.push(state.globalAlpha); }
        return undefined;
      };
    },
    set: (t, key, v) => { state[key] = v; if (/Style$/.test(key)) styles.add(v); assert.notEqual(key, 'shadowBlur'); return true; },
  });
  const game = { rings: [], slashes: [], areas: [], impacts: [], [list]: [o] };
  drawGroundVfx(ctx, game, 1.3, reduced);
  drawAirVfx(ctx, game, 1.3, reduced);
  assert.equal(saved.length, 0);
  return { top: Math.max(0, ...alphas), calls, styles };
}

test('ogni disegno: alleati attenuati, aiuti pieni, mai il rosso dei preavvisi, ridotto più leggero', () => {
  const real = Math.random;
  Math.random = () => assert.fail('Math.random nel disegno');
  try {
    let [full, light] = [0, 0];
    for (const [vfx, art] of Object.entries(ARCHETYPES)) {
      for (const t of [0.05, 0.3, 0.7]) {
        const maxLife = VFX_LIFE[vfx];
        const o = { x: 300, y: 300, radius: 120, angle: 0.4, arc: 1.4, color: '#7dd3fc', vfx, theme: vfx, weight: 3, life: maxLife * (1 - t), maxLife, duration: 6, time: 6 * (1 - t), interval: 0.5, style: 'banner' };
        const scenes = [[art.field ? 'areas' : 'rings', o]];
        if (art.mark) scenes.push(['impacts', o]);
        if (art.wait || art.fall) scenes.push(['areas', { ...o, windup: 1, duration: 0.1, time: 0.1 + (1 - t) }]);
        for (const [list, item] of scenes) {
          const own = record(item, { list });
          const low = record(item, { list, reduced: true });
          full += own.calls;
          light += low.calls;
          assert.ok(low.calls <= own.calls, `${vfx} ${list} ${t}`);
          assert.ok(!own.styles.has('#ef4444'), vfx);
          const { top } = record({ ...item, ally: !SUPPORT_VFX.has(vfx) }, { list });
          assert.ok(top <= (SUPPORT_VFX.has(vfx) ? 1 : ALLY_FADE) + 1e-9, `${vfx} ${list}: ${top}`);
        }
      }
    }
    assert.ok(light < full * 0.8, `${light}/${full}`);
  } finally {
    Math.random = real;
  }
});
