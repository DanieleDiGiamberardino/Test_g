// Volumi scelti nelle Impostazioni, applicati come moltiplicatori del mix di base
import { getSettings } from '../core/Settings.js';

export const SFX_BASE_GAIN = 0.85;
export const musicLevel = (value) => value * getSettings().music;
export const sfxLevel = () => SFX_BASE_GAIN * getSettings().sfx;

export function applyVolumes(sound) {
  if (!sound.ctx) return;
  sound.sfxBus.gain.setTargetAtTime(sfxLevel(), sound.ctx.currentTime, 0.03);
  sound.applyAmbienceTargets();
}
