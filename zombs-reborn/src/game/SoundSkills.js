// Voci delle abilità, aggiunte al prototipo di Sound: un metodo `play<Nome>` per voce (dati in data/skillSounds.js).
// Al massimo VOICE_CAP insieme: una firma toglie la voce meno importante, il resto aspetta il suo turno
import { SKILL_BY_ID } from '../data/config.js';
import { PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICES, VOICE_CAP } from '../data/skillSounds.js';

const GAP_MS = 70;
const FADE = 0.03;

export const voiceLength = ({ layers }) => Math.max(...layers.map((l) => (l.delay || 0) + l.dur));

// Quale voce lascia il posto: `null` = c'è spazio, `undefined` = la nuova non è abbastanza importante
export function pickVictim(voices, rank) {
  if (voices.length < VOICE_CAP) return null;
  const weakest = voices.reduce((a, b) => (b.rank < a.rank ? b : a));
  return weakest.rank < rank ? weakest : undefined;
}

function playVoice(sound, name) {
  const voice = VOICES[name];
  if (!sound.canPlay(name, GAP_MS)) return;
  const t = sound.ctx.currentTime;
  // Un compagno non toglie mai la voce a un colpo proprio della stessa importanza
  const rank = (voice.rank || 1) - (sound.voice < 1 ? 0.5 : 0);
  sound.skillVoices = (sound.skillVoices || []).filter((v) => v.until > t);
  const victim = pickVictim(sound.skillVoices, rank);
  if (victim === undefined) return;
  if (victim) {
    victim.out.gain.setTargetAtTime(0, t, FADE);
    sound.skillVoices.splice(sound.skillVoices.indexOf(victim), 1);
  }
  const out = sound.ctx.createGain();
  out.connect(sound.sfxBus);
  sound.skillVoices.push({ out, rank, until: t + voiceLength(voice) });
  sound.out = out;
  // Una variazione sola per tutti gli strati: gli accordi restano intonati
  const bend = sound.jitter(1, 0.03);
  try {
    for (const { t: kind, ...layer } of voice.layers) {
      const tuned = { ...layer, freq: layer.freq * bend, ...(layer.endFreq ? { endFreq: layer.endFreq * bend } : {}) };
      if (kind === 'n') sound.noise(tuned);
      else sound.tone(tuned);
    }
  } finally {
    sound.out = null;
  }
}

export const SoundSkills = Object.fromEntries(Object.keys(VOICES).map((name) => [`play${name}`, function play() { playVoice(this, name); }]));

export function skillVoice(id, moment) {
  const own = SKILL_SOUNDS[id]?.[moment];
  return own || THEME_SOUNDS[SKILL_BY_ID[id]?.vfx]?.[moment] || null;
}

// Dalla simulazione: suona la voce di una skill (`draw`, `cast`, `hit`), o quella generica se non ne ha
export function voiceSkill(game, id, moment, fallback = null) {
  const name = skillVoice(id, moment);
  if (name) game.sound[`play${name}`]?.();
  else if (fallback) game.sound[fallback]();
}

export const voiceParry = (game) => game.sound[`play${PARRY_SOUNDS[game.hero.classId]}`]?.();
