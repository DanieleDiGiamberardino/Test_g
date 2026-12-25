import { DAMAGE_TEXT_KINDS, REDUCED_PARTICLE_SIZE } from '../../data/fx.js';

export const visibleTexts = (texts, { damageNumbers }) => (damageNumbers
  ? texts
  : texts.filter((t) => !DAMAGE_TEXT_KINDS.includes(t.kind)));

// Criterio sulla grandezza: è stabile nella vita della particella, quindi non sfarfalla
export const visibleParticles = (particles, { reducedFx }) => (reducedFx
  ? particles.filter((p) => p.size >= REDUCED_PARTICLE_SIZE)
  : particles);
