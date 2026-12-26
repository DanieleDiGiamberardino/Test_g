// Azioni `data-action` del Campo Base
import { openStation, upgradeStation } from '../../game/CampSystem.js';
import { forgeItem } from '../../game/ForgeSystem.js';
import { transmute, chooseBlessing } from '../../game/AltarSystem.js';
import { buyMount, selectMount } from '../../game/MountSystem.js';

export const campActions = (game) => ({
  campopen: (id) => openStation(game, id),
  campup: (id) => upgradeStation(game, id),
  forgetab: (id) => { game.forgeTab = id; game.emitHud(); },
  forge: (arg) => forgeItem(game, ...arg.split(':')),
  transmute: (mode) => transmute(game, mode),
  bless: (id) => chooseBlessing(game, id),
  mountbuy: (id) => buyMount(game, id),
  mountpick: (id) => selectMount(game, id),
});
