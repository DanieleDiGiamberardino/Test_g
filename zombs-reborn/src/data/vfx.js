// Archetipi visivi delle skill (campo `vfx` in data/skills/), con la durata di anelli e fendenti.
// I tipi classici tengono il disegno generico. Solo grafica: la simulazione non li legge
export const VFX_LIFE = {
  // Firme
  sky: 0.7, glacial: 1.1, ionstorm: 0.6, carnage: 1.2, bastion: 0.8, cavalry: 1.4, deadshot: 0.6, pierced: 0.35,
  huntnet: 1, deluge: 0.6, judgement: 0.75, verdict: 0.7, miracle: 1.5, blessed: 1.2, lightbanner: 0.6,
  // Colpi a terra, ad arco e in cono
  crack: 0.65, slash: 0.55, slam: 0.5, cone: 0.45, vortex: 0.5, force: 0.55, volt: 0.5, brand: 0.8,
  novaFrost: 0.6, novaBlood: 0.65, novaFire: 0.9, novaHoly: 0.6, novaHeal: 0.8, novaShout: 0.7,
  // Zone
  banner: 0.6, storm: 0.45, blizzard: 0.6, rainFire: 0.6, rainMire: 0.6, well: 0.6, ward: 0.6, mine: 0.6,
  // Potenziamenti
  auraWar: 0.8, auraIron: 0.8, auraArcane: 0.8, auraFire: 0.8, auraHaste: 0.7, auraHoly: 0.9,
  // Proiettili
  heavyarrow: 0.2, icelance: 0.2, beam: 0.2, boltArcane: 0.2, boltFire: 0.2, boltHoly: 0.2, knight: 0.2,
  // Parate riuscite: una per skill
  riposte: 0.5, steelguard: 0.5, tacticalparry: 0.5, crystalbarrier: 0.5, shadowstep: 0.5, reactivedodge: 0.5, avengingshield: 0.5, divineaegis: 0.5,
};
export const CLASSIC_VFX = ['arrow', 'arc', 'bolt', 'aura', 'parry'];

// Che scoppio lascia un proiettile che esplode
export const BURST_VFX = { boltFire: 'novaFire', boltArcane: 'force', boltHoly: 'novaHoly' };

// Luce delle skill: bianco-caldo del contatto, e quota che resta alla luce dei compagni (oltre ad `ALLY_FADE`)
export const HOT = '#fff8e6';
export const ALLY_LIGHT = 0.5;

// Cure e aure utili: dai compagni si vedono sempre piene
export const SUPPORT_VFX = new Set(['miracle', 'blessed', 'novaHeal', 'auraWar', 'auraHoly']);

// 0 = tipo classico o sconosciuto (il valore può arrivare dalla rete)
export const vfxLife = (vfx) => (Object.hasOwn(VFX_LIFE, vfx) ? VFX_LIFE[vfx] : 0);
