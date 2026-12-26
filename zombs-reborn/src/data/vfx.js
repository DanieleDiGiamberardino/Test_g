// Archetipi visivi delle skill (campo `vfx` in data/skills/). La durata vale per anelli e fendenti;
// i tipi classici tengono il disegno generico. Solo grafica: la simulazione non li legge
export const VFX_LIFE = {
  sky: 0.7, cone: 0.45, pillar: 0.6, banner: 0.6, crack: 0.65, vortex: 0.5, storm: 0.45, lance: 0.2, net: 1.2,
};
export const CLASSIC_VFX = ['slash', 'arrow', 'bolt', 'rain', 'nova', 'aura', 'parry'];

// 0 = tipo classico o sconosciuto (il valore può arrivare dalla rete)
export const vfxLife = (vfx) => (Object.hasOwn(VFX_LIFE, vfx) ? VFX_LIFE[vfx] : 0);
