import { talentIcon } from './talents.js';
import { skillIcon } from '../icons.js';

// Motivo di ogni buff (stesse sagome dei nodi talento, col colore del buff)
const MOTIFS = {
  shrine_fury: 'claw', shrine_wind: 'wind', shrine_aegis: 'shield',
  campfire: 'fire', poison: 'drop', shield: 'shield', consecrated_ground: 'circle', hunter: 'bow', eclipse: 'sun',
  apex_guard: 'wall', apex_power: 'star', apex_focus: 'eye', apex_haste: 'wings',
  carnage_fury: 'claw', bastion_guard: 'spikes', war_command: 'banner', pyre_flames: 'fire', glacial_heart: 'crystal',
  thunder_avatar: 'bolt', windrunner: 'wind', deluge: 'quiver', divine_sentence: 'hammer', light_aegis: 'cross', sanctuary: 'sun',
  frenzy: 'claw', ferocity: 'drop', last_stand: 'hands', retaliation: 'sword', momentum: 'wind', combustion: 'burst',
  frost_ward: 'snow', static_charge: 'bolt', focus: 'target', perfect_aim: 'arrow', dodge: 'shield', tailwind: 'wings',
  perfect_reflex: 'wind', corrosion: 'drop', chill: 'snow', agility: 'boot', barrage: 'arrow', zeal: 'sun', penance: 'burst', grace: 'leaf', fervor: 'fire',
};

export const buffIcon = (buff) => (buff.iconKey.startsWith('skill:') ? skillIcon(buff.iconKey.slice(6)) : talentIcon(MOTIFS[buff.id], buff.color));
