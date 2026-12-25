import { STAT_CAPS, CRIT_MULT } from './balance.js';

const pc = (v) => `${Math.round(v * 100)}%`;

// Schede di "Statistiche": l'ordine è quello mostrato; il valore lo calcola la UI
export const STAT_INFO = {
  base: {
    hp: { label: 'HP', desc: 'Punti vita massimi.', source: 'Livello, armature, Stelle.' },
    mana: { label: 'Mana', desc: 'Riserva spesa dalle abilità.', source: 'Livello, anello, Risveglio dell’elmo.' },
    attack: { label: 'Attacco', desc: 'Intervallo di danno di un colpo base, prima dei critici.', source: 'Livello, arma, anello, abilità di potenziamento.' },
    defense: { label: 'Difesa', desc: 'Riduce il danno subito: conta meno contro nemici di livello più alto. La percentuale è contro un nemico del tuo livello.', source: 'Livello e armature.' },
    speed: { label: 'Velocità', desc: 'Velocità di movimento dell’eroe.', source: 'Stivali e Risveglio degli stivali.' },
    cp: { label: 'Potenza (CP)', desc: 'Indice sintetico di forza, senza i bonus temporanei.', source: 'Stat base e affissi.' },
  },
  advanced: {
    crit: { label: 'Critico', desc: 'Probabilità di colpo critico.', source: 'Livello, anello, Risveglio dell’arma.', cap: pc(STAT_CAPS.crit) },
    critDamage: { label: 'Danno Critico', desc: `Moltiplicatore dei colpi critici (base ${pc(CRIT_MULT)}).`, source: 'Affissi, Stelle, talenti e proc.' },
    overcapDamage: { label: 'Overcap Critico', desc: 'Il Critico oltre il tetto diventa Danno Critico, 1,5 per ogni punto. Già compreso nel Danno Critico.', source: 'Talenti dei rami Critico.' },
    atkSpeed: { label: 'Velocità d’Attacco', desc: 'Accelera gli attacchi base.', source: 'Affissi, Stelle, rune, Reliquia.' },
    cdr: { label: 'Riduzione Cooldown', desc: 'Accorcia la ricarica delle abilità.', source: 'Affissi, Risveglio dell’anello.', cap: pc(STAT_CAPS.cdr) },
    lifesteal: { label: 'Rubavita', desc: 'Recuperi HP in base al danno inflitto.', source: 'Affissi.', cap: pc(STAT_CAPS.lifesteal) },
    thorns: { label: 'Spine', desc: 'Riflette parte del danno subito su chi ti colpisce.', source: 'Affissi e runa Bastione.' },
    bossDamage: { label: 'Danno ai Boss', desc: 'Danno aggiuntivo contro i boss.', source: 'Affissi, Stelle, Bestiario.' },
    dungeonDamage: { label: 'Danno Dungeon', desc: 'Danno aggiuntivo nei Dungeon Mitici.', source: 'Stelle e Bestiario.' },
    dropRate: { label: 'Magic Find', desc: 'Più probabilità di loot e di rarità alte.', source: 'Stelle, Bestiario, oggetti e Set da Dungeon.' },
    goldPct: { label: 'Oro', desc: 'Oro aggiuntivo da nemici, Dungeon e offline.', source: 'Stelle, Bestiario, oggetti e Set da Dungeon.' },
    xpPct: { label: 'XP', desc: 'Esperienza aggiuntiva da qualsiasi fonte.', source: 'Oggetti e Set da Dungeon.' },
    fragmentPct: { label: 'Frammenti', desc: 'Frammenti aggiuntivi da smontaggio e premi dei Dungeon.', source: 'Oggetti e Set da Dungeon.' },
    afkGoldPct: { label: 'Oro AFK', desc: 'Oro aggiuntivo in modalità AFK e offline.', source: 'Stelle.' },
    manaRegen: { label: 'Rigenerazione Mana', desc: 'Mana recuperato ogni secondo.', source: 'Base dell’eroe.' },
  },
};
