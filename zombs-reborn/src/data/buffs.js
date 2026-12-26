// Catalogo dei buff e debuff visibili. I numeri dei proc stanno nei talenti (`mods` per carica):
// qui ci sono aspetto, ordine e regole di accumulo. Ordine a video: categoria, `order`, id

import { CLASS_SKILLS } from './skills/index.js';

export const BUFF_CATEGORY_RANK = { debuff: 0, major: 1, proc: 2, set: 3 };

const buff = (id, category, order, name, desc, color, rest = {}) => ({
  id, category, order, name, desc, color, iconKey: id, maxStacks: 1, duration: 6, stackMode: 'refresh', icd: 0, visualHint: null, ...rest,
});

export const BUFFS = Object.fromEntries([
  // Debuff
  buff('corrosion', 'debuff', 0, 'Corrosione', 'Meno Difesa e danni nel tempo. Il Chierico la purifica.', '#84cc16', { duration: 8, visualHint: 'tint' }),
  buff('poison', 'debuff', 1, 'Veleno', 'Subisci danni nel tempo.', '#f87171', { duration: 4, visualHint: 'tint' }),
  buff('chill', 'debuff', 2, 'Gelo', 'Sei rallentato dal gelo.', '#7dd3fc', { duration: 3, visualHint: 'tint' }),
  // Potenziamenti principali: abilità, scudi, Keystone
  buff('campfire', 'major', -1, 'Calore del Falò', 'Più XP e Oro.', '#fb923c', { duration: 600 }),
  buff('perfect_reflex', 'major', 0, 'Riflesso Perfetto', 'Schivata perfetta: Attacco e velocità d’attacco.', '#67e8f9', { duration: 4, visualHint: 'aura' }),
  buff('skill_buff', 'major', 1, 'Potenziamento', 'Effetto della quarta abilità.', '#f59e0b', { visualHint: 'aura' }),
  buff('shield', 'major', 2, 'Scudo', 'Assorbe i danni.', '#7dd3fc', { visualHint: 'shield' }),
  buff('consecrated_ground', 'major', 3, 'Suolo Consacrato', 'Sei dentro il tuo Cerchio Consacrato.', '#fde68a', { visualHint: 'aura' }),
  // Apice delle abilità (rango 10)
  buff('apex_guard', 'proc', 1, 'Guardia dell’Apice', 'Meno danni subiti.', '#93c5fd', { duration: 4 }),
  buff('apex_power', 'proc', 2, 'Potere dell’Apice', 'Danni aumentati.', '#fbbf24', { duration: 4 }),
  buff('apex_focus', 'proc', 3, 'Mira dell’Apice', 'Danno Critico aumentato.', '#f472b6', { duration: 4 }),
  buff('apex_haste', 'proc', 4, 'Impeto dell’Apice', 'Velocità d’attacco aumentata.', '#4ade80', { duration: 4 }),
  // Copie ricevute da un compagno (co-op)
  buff('warcry', 'major', 6, 'Grido di Guerra', 'Attacco dal Grido di un compagno.', '#f59e0b', { duration: 8, iconKey: 'skill:warcry' }),
  buff('blessing', 'major', 7, 'Benedizione', 'Potere dalla Benedizione di un compagno.', '#fde68a', { duration: 8, iconKey: 'skill:blessing' }),
  // Keystone
  buff('carnage_fury', 'major', 10, 'Carneficina', 'I critici ti caricano di furia.', '#f87171', { duration: 5, visualHint: 'aura' }),
  buff('bastion_guard', 'major', 11, 'Bastione', 'Lo scudo è esploso: sei protetto.', '#60a5fa', { duration: 6, visualHint: 'aura' }),
  buff('war_command', 'major', 12, 'Aura di Comando', 'Il Grido ti rende più forte.', '#facc15', { duration: 8, visualHint: 'aura' }),
  buff('pyre_flames', 'major', 13, 'Fiamme della Pira', 'Alimentate dalle uccisioni.', '#fb923c', { duration: 6, visualHint: 'aura' }),
  buff('glacial_heart', 'major', 14, 'Cuore Glaciale', 'Cristalli che proteggono e gelano.', '#7dd3fc', { duration: 8, visualHint: 'aura' }),
  buff('thunder_avatar', 'major', 15, 'Avatar del Tuono', 'Scariche orbitali.', '#a78bfa', { duration: 6, visualHint: 'orbit' }),
  buff('windrunner', 'major', 16, 'Cacciatore Inafferrabile', 'Il vento ti segue.', '#4ade80', { duration: 6, visualHint: 'trail' }),
  buff('deluge', 'major', 17, 'Diluvio', 'Una pioggia di frecce.', '#facc15', { duration: 6, visualHint: 'aura' }),
  buff('divine_sentence', 'major', 18, 'Sentenza Divina', 'Il giudizio ti infiamma.', '#f87171', { duration: 6, visualHint: 'aura' }),
  buff('light_aegis', 'major', 19, 'Egida della Luce', 'La luce in eccesso ti protegge.', '#fde68a', { duration: 8, visualHint: 'aura' }),
  buff('sanctuary', 'major', 20, 'Santuario Mobile', 'Il suolo sacro cammina con te.', '#fde68a', { duration: 9, visualHint: 'aura' }),
  // Santuari delle spedizioni
  buff('shrine_fury', 'major', 21, 'Furia', 'Velocità d’attacco e Critico dal Santuario.', '#f87171', { duration: 35, visualHint: 'aura' }),
  buff('shrine_wind', 'major', 22, 'Vento', 'Più veloce e ricariche ridotte dal Santuario.', '#4ade80', { duration: 35, visualHint: 'trail' }),
  buff('shrine_aegis', 'major', 23, 'Egida', 'Scudo e rigenerazione dal Santuario.', '#fde68a', { duration: 35, visualHint: 'shield' }),
  // Proc dei talenti
  buff('frenzy', 'proc', 10, 'Frenesia', 'Velocità d’attacco e Danno Critico.', '#f87171', { duration: 6, maxStacks: 5, visualHint: 'orbit' }),
  buff('ferocity', 'proc', 11, 'Ferocia', 'Danno aumentato dopo un’uccisione.', '#f87171', { duration: 6 }),
  buff('last_stand', 'proc', 12, 'Ultima Difesa', 'Meno danni subiti.', '#60a5fa', { duration: 6, visualHint: 'aura' }),
  buff('retaliation', 'proc', 13, 'Rappresaglia', 'Danno aumentato dopo un colpo subito.', '#60a5fa', { duration: 6 }),
  buff('momentum', 'proc', 14, 'Slancio', 'Danno e velocità dopo un’abilità.', '#facc15', { duration: 5, visualHint: 'trail' }),
  buff('combustion', 'proc', 15, 'Combustione', 'Danno aumentato.', '#fb923c', { duration: 5, maxStacks: 3, visualHint: 'orbit' }),
  buff('frost_ward', 'proc', 16, 'Gelo Protettivo', 'Meno danni subiti.', '#7dd3fc', { duration: 6 }),
  buff('static_charge', 'proc', 17, 'Carica Statica', 'Velocità d’attacco.', '#a78bfa', { duration: 6, maxStacks: 5, visualHint: 'orbit' }),
  buff('focus', 'proc', 18, 'Concentrazione', 'Danno Critico aumentato.', '#f472b6', { duration: 6 }),
  buff('perfect_aim', 'proc', 19, 'Mira Perfetta', 'Danno e Danno Critico.', '#f472b6', { duration: 6, maxStacks: 5, visualHint: 'orbit' }),
  buff('dodge', 'proc', 20, 'Schivata', 'Meno danni subiti.', '#4ade80', { duration: 3, visualHint: 'trail' }),
  buff('tailwind', 'proc', 21, 'Vento in Poppa', 'Più veloce.', '#4ade80', { duration: 4, visualHint: 'trail' }),
  buff('agility', 'proc', 22, 'Agilità', 'Meno danni subiti.', '#4ade80', { duration: 5, visualHint: 'trail' }),
  buff('barrage', 'proc', 23, 'Raffica', 'Velocità d’attacco.', '#facc15', { duration: 6, maxStacks: 6, visualHint: 'trail' }),
  buff('zeal', 'proc', 24, 'Zelo', 'Danno e velocità d’attacco.', '#f87171', { duration: 6 }),
  buff('penance', 'proc', 25, 'Penitenza', 'Danno aumentato.', '#4ade80', { duration: 6 }),
  buff('grace', 'proc', 26, 'Grazia', 'Meno danni subiti.', '#4ade80', { duration: 6, visualHint: 'aura' }),
  buff('fervor', 'proc', 27, 'Fervore', 'Danno e velocità d’attacco.', '#facc15', { duration: 8 }),
  // Set
  buff('hunter', 'set', 1, 'Cariche del Cercatore', 'Attacco e velocità d’attacco per ogni carica.', '#34d399', { maxStacks: 8, duration: 5, visualHint: 'orbit' }),
  buff('eclipse', 'set', 2, 'Eclissi', 'Attacco aumentato dopo un’abilità.', '#a78bfa', { duration: 6, visualHint: 'aura' }),
  // Potenziamenti e aure delle skill Evolute: un buff per skill, con la sua icona
  ...Object.values(CLASS_SKILLS).flat().filter((s) => s.effect || s.aura).map((s, i) => buff(
    s.id, 'major', 30 + i, s.name, s.desc, s.color || '#fbbf24', { iconKey: `skill:${s.id}`, visualHint: 'aura' },
  )),
].map((b) => [b.id, b]));
