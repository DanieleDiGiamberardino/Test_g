import { computeHeroStats } from './HeroSystem.js';

// CP reale dell'eroe con un altro equipaggiamento: stesse formule e stessi tetti, su una copia
export const cpWith = (game, equipped) => computeHeroStats({ ...game, equipped }).cp;
