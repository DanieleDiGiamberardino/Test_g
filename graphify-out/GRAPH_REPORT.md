# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 509 files · ~231,058 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3202 nodes · 11822 edges · 125 communities (115 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 236 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9f9dc8db`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- base.js
- main.js
- mobManifest.js
- HeroStats.js
- ItemCard.js
- addRing
- ref_node_test
- SaveTransfer.js
- BuffSystem.js
- Renderer.js
- ComboSystem.js
- package.json
- Game.js
- SettingsPanel.js
- saveGame
- SpawnSystem.js
- SaveSystem.js
- SkillSystem.js
- README.md
- ZoneSystem.js
- step3b.test.js
- CoopLobby.js
- RelicSystem.js
- InventorySystem.js
- config.js
- gallery-pages.js
- fx.js
- tappa1.test.js
- InventorySystem.js
- HeroRenderer.js
- ProjectileSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- SlotStore.js
- HeroImport.js
- resetWorld
- config.js
- EnhanceTab.js
- BountySystem.js
- CampSystem.js
- DodgeSystem.js
- SlotStore.js
- TalentSystem.js
- MobRenderer.js
- itemIcon
- balance.js
- getZone
- icons/README.md
- Revive.js
- BountySystem.js
- BatchInventorySystem.js
- protocol.js
- DummySystem.js
- coop-visual.mjs
- HeroSystem.js
- step2b.test.js
- refreshHeroStats
- TeamStash
- saveGame
- DungeonPanel.js
- CoopDungeon.js
- Lobby.js
- .next
- skillCards.js
- ManualAutoCast.js
- tappa5a-sprites.test.js
- grad
- bible.js
- ClientSession
- MinionSystem.js
- RuinMobShapes.js
- ForgeSystem.js
- icons.js
- balance.js
- coopNet.js
- DungeonRewards.js
- coopMechanics.js
- BossDirector.js
- worldManifest.js
- Rooms.js
- formatNumber
- zones.js
- DifficultySystem.js
- Room
- stations.js
- Snapshot.js
- coopActions.js
- coop-slots.test.js
- BasicAttack.js
- coop
- items.js
- CoopGame.js
- AltarPanel.js
- Rooms
- DungeonDetail.js
- BagSection.js
- skillMastery/index.js
- services
- MountRenderer.js
- TalentSystem.js
- DungeonSystem.js
- AutoEquipSystem.js
- getClass
- RNG
- Party
- folk.js
- SurvivalSystem.js
- server/index.js
- defs.js
- dragons.js
- SpatialGrid
- dungeon.js
- tactical.js
- OffscreenArrows.js
- DummyPanel.js
- TacticalMapRenderer.js
- crests.js
- step2a.test.js
- mobEntries
- dungeonBosses.js
- MINION_ARCHETYPES
- WaypointRenderer.js

## God Nodes (most connected - your core abstractions)
1. `$` - 94 edges
2. `saveGame()` - 93 edges
3. `getClass()` - 77 edges
4. `formatNumber()` - 68 edges
5. `refreshHeroStats()` - 67 edges
6. `getZone()` - 65 edges
7. `loadGame()` - 57 edges
8. `newGame()` - 57 edges
9. `addRing()` - 56 edges
10. `setHtml()` - 55 edges

## Surprising Connections (you probably didn't know these)
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Co-op: regole` --references--> `receiveBuff()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/BuffSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BossDirector.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/BossDirector.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`

## Communities (125 total, 10 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.12
Nodes (18): FIXTURE, record(), snapshot(), near(), createBot(), dist(), DT, escape() (+10 more)

### Community 1 - "coopController.js"
Cohesion: 0.16
Nodes (18): legacyHeroUid(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop(), bind() (+10 more)

### Community 2 - "base.js"
Cohesion: 0.12
Nodes (24): accent(), art(), dot(), glow(), INK, line(), svg(), tint() (+16 more)

### Community 3 - "main.js"
Cohesion: 0.05
Nodes (24): advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop, COOP_LOBBY (+16 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.12
Nodes (23): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), ACCENT (+15 more)

### Community 5 - "HeroStats.js"
Cohesion: 0.12
Nodes (22): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue() (+14 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.11
Nodes (43): INVENTORY_SIZE, AFFIXES, RARITIES, RELIC_GRADES, affixPool(), baseQualities(), clamp01(), getAffixQuality() (+35 more)

### Community 7 - "addRing"
Cohesion: 0.12
Nodes (34): aim(), giveShield(), heal(), nearestMob(), slotHit(), startBuff(), thirdSlotMods(), around() (+26 more)

### Community 8 - "ref_node_test"
Cohesion: 0.09
Nodes (30): Co-op: regole, DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+22 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.12
Nodes (31): count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount(), STATION_IDS (+23 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.22
Nodes (9): ageSources(), excessOverOwn(), highest(), settle(), TEAM_CAPPED, ADAPTERS, compare(), listActiveBuffs() (+1 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (41): WORLD_SIZE, allyAlpha(), drawAmbientWeather(), drawVignette(), dot(), drawCoopMinimap(), drawPings(), drawParry() (+33 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.12
Nodes (37): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyState(), burst(), cool() (+29 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.12
Nodes (40): assignIds(), stepCoop(), stepHero(), updateSync(), contentLevel(), crawl(), endTeleportGuard(), landing() (+32 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.09
Nodes (30): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+22 more)

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (33): clean(), validId(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), canOpenStash(), depositItem() (+25 more)

### Community 17 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (39): BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE, VETERANS (+31 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (44): Regole di bilanciamento (numeri in `data/balance.js`), slotKeys(), getXpForLevel(), LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, sanitizeBestiary(), sanitizeEnhance() (+36 more)

### Community 19 - "SkillSystem.js"
Cohesion: 0.13
Nodes (28): SKILL_BY_ID, CAST_ORDER, WANTS, warriorCast(), finish(), startCombo(), updateCombo(), comboPreview() (+20 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.07
Nodes (26): newGame(), restoreRandom(), store, click(), el(), elements, roleGame(), IDS (+18 more)

### Community 22 - "step3b.test.js"
Cohesion: 0.07
Nodes (6): sound, dungeonRun(), classGame(), KINDS, defined, atDummy()

### Community 23 - "CoopLobby.js"
Cohesion: 0.17
Nodes (18): setDifficulty(), NAME_MAX, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE (+10 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.17
Nodes (23): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, store(), addItem(), withFragmentBonus() (+15 more)

### Community 25 - "InventorySystem.js"
Cohesion: 0.19
Nodes (19): applyAutoEquip(), repeatFromSummary(), canAcceptItem(), changed(), equipItem(), getItemPower(), getRecycleValue(), getSalvageValue() (+11 more)

### Community 26 - "config.js"
Cohesion: 0.09
Nodes (20): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+12 more)

### Community 27 - "gallery-pages.js"
Cohesion: 0.13
Nodes (22): CHAPTERS, ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, HUNTER, drawMob(), hitOffset(), mobTop() (+14 more)

### Community 28 - "fx.js"
Cohesion: 0.16
Nodes (15): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+7 more)

### Community 29 - "tappa1.test.js"
Cohesion: 0.08
Nodes (24): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+16 more)

### Community 30 - "InventorySystem.js"
Cohesion: 0.18
Nodes (21): record(), grantRecycle(), isUpgrade(), shouldAutoSalvage(), FEED, merge(), push(), pushCurrency() (+13 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.10
Nodes (47): MOUNT, MOUNT_BY_ID, MOUNTS, dismount(), heroMounts(), nearSegment(), onRoad(), ownedMounts() (+39 more)

### Community 32 - "ProjectileSystem.js"
Cohesion: 0.21
Nodes (23): PULL, applyStun(), pullMobs(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain() (+15 more)

### Community 33 - "$"
Cohesion: 0.13
Nodes (42): getXpProgress(), getCapacity(), updateHud(), ensureBannerEl(), showBanner(), renderCampPanel(), card(), renderAllyCards() (+34 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.13
Nodes (37): STAGGER, SET_TUNING, OBELISK, emitCombatEvent(), dropGold(), killMob(), zoneCoins(), grantDragonSigils() (+29 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 36 - "SlotStore.js"
Cohesion: 0.08
Nodes (14): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+6 more)

### Community 37 - "HeroImport.js"
Cohesion: 0.40
Nodes (9): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), CAMP_KEY (+1 more)

### Community 38 - "resetWorld"
Cohesion: 0.13
Nodes (14): resetWorld(), seedRandom(), assert(), duel(), lair(), LAIRS, ready(), rider() (+6 more)

### Community 39 - "config.js"
Cohesion: 0.12
Nodes (19): CLASS_ROLE, CODE_ALPHABET, CODE_LENGTH, FIXED_STEP_MS, PING_KINDS, ROOM_SIZE, TEAM_STASH_SIZE, TEAM_TP (+11 more)

### Community 40 - "EnhanceTab.js"
Cohesion: 0.27
Nodes (15): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+7 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.16
Nodes (19): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+11 more)

### Community 42 - "CampSystem.js"
Cohesion: 0.28
Nodes (17): updateAccount(), chooseBlessing(), refuse(), transmute(), applyWarmth(), canUpgradeStation(), canUseCamp, openStation() (+9 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.11
Nodes (41): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, applyBuff(), flushBuffs(), awardPerfectDodge() (+33 more)

### Community 44 - "SlotStore.js"
Cohesion: 0.20
Nodes (15): classOf(), isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, clearBlessing(), ensureIndex(), listSlots() (+7 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.19
Nodes (27): getTalentPointsForLevel(), TIER_GATES, describe(), pointsBelow(), canLearn(), canResetTalents(), getBranchPoints(), getBuildName() (+19 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.12
Nodes (21): ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly(), drawKing() (+13 more)

### Community 47 - "itemIcon"
Cohesion: 0.15
Nodes (16): CLASSES, GEAR_SHAPES, SLOT_SVGS, FINISH, itemIcon(), weaponClass(), SET_STYLES, setOverlay() (+8 more)

### Community 48 - "balance.js"
Cohesion: 0.06
Nodes (52): Loot per classe e Poteri, buff(), BUFF_CATEGORY_RANK, BUFFS, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights() (+44 more)

### Community 49 - "getZone"
Cohesion: 0.20
Nodes (21): LEVEL_DELTA, autoCast(), canFightBoss(), MOVE_KEYS, pickGoal(), updateAutoPilot(), respawn(), findKitePoint() (+13 more)

### Community 51 - "Revive.js"
Cohesion: 0.44
Nodes (8): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), createDodgeState()

### Community 52 - "BountySystem.js"
Cohesion: 0.14
Nodes (26): chestProgress(), chestsReady(), currentMilestone(), milestoneState(), bountiesHtml(), bountySig(), chestHtml(), row() (+18 more)

### Community 53 - "BatchInventorySystem.js"
Cohesion: 0.22
Nodes (18): autoSelection(), executeBatchRecycle(), findAll(), findInferiorItems(), hasSpecialAffix(), includesRare(), isRare(), presetUids() (+10 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "DummySystem.js"
Cohesion: 0.14
Nodes (19): ACTIVE, applyCommand(), HANDLERS, onManualCommand(), DUMMY, createMeter(), isMeasuring(), recordHit() (+11 more)

### Community 56 - "coop-visual.mjs"
Cohesion: 0.06
Nodes (39): createHttp(), fileFor(), TYPES, server, chrome, closeSockets, connect(), errors (+31 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.12
Nodes (28): Classi e combo, CRIT_MULT, DODGE, absorbWithShield(), bleedTick(), reflectThorns(), updateShield(), damageMob() (+20 more)

### Community 59 - "refreshHeroStats"
Cohesion: 0.11
Nodes (35): moveParty(), getChapter(), ZONES, createAutoState(), clearBuffs, createBuffState(), regenerate(), clearEffects() (+27 more)

### Community 61 - "saveGame"
Cohesion: 0.17
Nodes (25): REVIVE, toggleAuto(), cancelSelection(), dodgeDirection(), closeSummary(), toggleRepeat(), bindInputs(), handleKey() (+17 more)

### Community 62 - "DungeonPanel.js"
Cohesion: 0.16
Nodes (15): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS (+7 more)

### Community 63 - "CoopDungeon.js"
Cohesion: 0.24
Nodes (17): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+9 more)

### Community 64 - "Lobby.js"
Cohesion: 0.24
Nodes (14): isDifficultyUnlocked(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), UI_SVGS, animateLobby(), deleteRow(), difficultyRow() (+6 more)

### Community 65 - ".next"
Cohesion: 0.11
Nodes (30): DIFFICULTY_THEMES, campStage(), difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette(), PROPS (+22 more)

### Community 66 - "skillCards.js"
Cohesion: 0.32
Nodes (12): SPEC_GATES, getGearSkillBonus(), getSkillEffectiveness(), catalogGroup(), gearBadge(), loadoutBar(), skillDetail(), skillTabHtml() (+4 more)

### Community 67 - "ManualAutoCast.js"
Cohesion: 0.12
Nodes (22): AUTO_CAST, SKILL_SCALING, SKILL_MILESTONES, anyWithin(), area(), buff(), BY_AI, CAST_ORDER (+14 more)

### Community 68 - "tappa5a-sprites.test.js"
Cohesion: 0.08
Nodes (46): doc(), body(), buildSvg(), entry(), MANIFEST, resOf(), sizeOf(), variantKey() (+38 more)

### Community 69 - "grad"
Cohesion: 0.26
Nodes (26): disc(), flat(), grad(), shape(), quiver(), arrow(), axe(), banner() (+18 more)

### Community 70 - "bible.js"
Cohesion: 0.18
Nodes (16): CLASS_COLORS, SKIN, tint(), body(), bow(), quiver(), body(), hammer() (+8 more)

### Community 71 - "ClientSession"
Cohesion: 0.06
Nodes (20): updateLootFeed(), ClientSession, Interpolation, Prediction, normalizeCode(), applyDelta(), decay(), place() (+12 more)

### Community 72 - "MinionSystem.js"
Cohesion: 0.26
Nodes (12): onMobStunned(), prepare(), updateDungeonMob(), isHeroSafe(), keepOutOfVillage(), provokePack(), separate(), updateMob() (+4 more)

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "ForgeSystem.js"
Cohesion: 0.32
Nodes (13): ITEM_SETS, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml(), mirataHtml() (+5 more)

### Community 75 - "icons.js"
Cohesion: 0.13
Nodes (20): Grafica (tema dark fantasy), bestiaryHtml(), tintOf(), active, bonusLines(), buffTooltip(), LABELS, longest (+12 more)

### Community 76 - "balance.js"
Cohesion: 0.15
Nodes (25): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+17 more)

### Community 77 - "coopNet.js"
Cohesion: 0.20
Nodes (7): InputBuffer, cardOf(), gearOf(), newToken(), applySettings(), gameView(), unlockedFor()

### Community 78 - "DungeonRewards.js"
Cohesion: 0.25
Nodes (14): CP_BANDS, MASTERY, defeatSummary(), freeze(), grantRewards(), magicFind(), rollItem(), rollRewardRarity() (+6 more)

### Community 79 - "coopMechanics.js"
Cohesion: 0.16
Nodes (16): rescaleParty(), scaleMobs(), AGGRO, CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC (+8 more)

### Community 80 - "BossDirector.js"
Cohesion: 0.44
Nodes (8): stackMult(), callAdds(), cast(), towers(), updateBoss(), updateDebuffs(), mechanicDamage(), spawnTelegraph()

### Community 81 - "worldManifest.js"
Cohesion: 0.09
Nodes (28): INK, makeKit(), shade(), STROKE, dummy(), house(), tent(), body() (+20 more)

### Community 82 - "Rooms.js"
Cohesion: 0.16
Nodes (14): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, RoomSim (+6 more)

### Community 83 - "formatNumber"
Cohesion: 0.17
Nodes (21): formatNumber(), formatShort(), UNITS, holdEntry(), sendSignature(), causeText(), html(), rank() (+13 more)

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "DifficultySystem.js"
Cohesion: 0.10
Nodes (36): ENEMY_TYPES, REGION_BANDS, RISK, areaLevels(), canSyncMax(), HARD_DRAGONS, isSynced(), riskOf() (+28 more)

### Community 86 - "Room"
Cohesion: 0.20
Nodes (3): Room, defaultSettings(), settingsValid()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), FLAT (+8 more)

### Community 89 - "coopActions.js"
Cohesion: 0.16
Nodes (20): STASH_SIZE, copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions(), PROFILE_ACTIONS, selectDungeonMode(), selectExpedition() (+12 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "BasicAttack.js"
Cohesion: 0.26
Nodes (16): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+8 more)

### Community 93 - "items.js"
Cohesion: 0.08
Nodes (18): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES, DROP_LIFE, GEAR_PRESETS, ITEM_SLOTS, NEVER_SALVAGE_RARITIES (+10 more)

### Community 94 - "CoopGame.js"
Cohesion: 0.13
Nodes (12): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, CoopGame, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), importHero() (+4 more)

### Community 95 - "AltarPanel.js"
Cohesion: 0.26
Nodes (16): activeBlessing(), ownedRelics(), spareRelics(), transmuteBlock(), canUpgradeRelic(), getRelicUpgradeCost(), relicDescription(), relicEffects() (+8 more)

### Community 97 - "DungeonDetail.js"
Cohesion: 0.22
Nodes (14): referenceStat(), syncFor(), endgameScale(), BASE_ROLL, ITEM_LEVEL_SCALING, ITEM_LORE, SLOT_STATS, bestOwned() (+6 more)

### Community 98 - "BagSection.js"
Cohesion: 0.27
Nodes (13): getSelection(), bagHtml(), batchHtml(), salvageFilters(), toggle(), toolsHtml(), dollColumn(), inventoryTabHtml() (+5 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "MountRenderer.js"
Cohesion: 0.29
Nodes (10): drawMounted(), FAR, gallop(), layer(), memory, NEAR, place(), rasters() (+2 more)

### Community 102 - "TalentSystem.js"
Cohesion: 0.20
Nodes (21): canRefundNode(), createTalentState(), gateMet(), hasParent(), isTreeStateValid(), refundedState, resolveEffect(), sanitizeTree() (+13 more)

### Community 103 - "DungeonSystem.js"
Cohesion: 0.22
Nodes (18): updateModifiers(), abandonDungeon(), fail(), isCleared(), leaveDungeon(), MOVE_KEYS, pauseIfFull(), scaleEnemy() (+10 more)

### Community 104 - "AutoEquipSystem.js"
Cohesion: 0.38
Nodes (9): ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor(), wearable() (+1 more)

### Community 105 - "getClass"
Cohesion: 0.22
Nodes (18): getClass(), CHAIN, CLASS_SKILLS, branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout() (+10 more)

### Community 106 - "RNG"
Cohesion: 0.11
Nodes (10): Combattimento nelle spedizioni, RNG, drawArena(), drawHazards(), onRasterReady(), arenaFloor(), BIOMES, floors (+2 more)

### Community 107 - "Party"
Cohesion: 0.05
Nodes (33): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), updateFixate(), onPartyEvent() (+25 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "SurvivalSystem.js"
Cohesion: 0.39
Nodes (7): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), reviveSurvival(), sanitizeSurvival()

### Community 110 - "server/index.js"
Cohesion: 0.29
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 111 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 115 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 116 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

### Community 117 - "DummyPanel.js"
Cohesion: 0.53
Nodes (5): readMeter(), renderDummyPanel(), skeleton(), sourceName(), SOURCES

### Community 118 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 119 - "crests.js"
Cohesion: 0.47
Nodes (5): crest(), CREST_SVGS, DIFFICULTY_SVGS, DIFFICULTY_SYMBOLS, SYMBOLS

### Community 121 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 123 - "MINION_ARCHETYPES"
Cohesion: 0.50
Nodes (3): BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES

### Community 124 - "WaypointRenderer.js"
Cohesion: 0.83
Nodes (3): drawFallback(), drawWaypoints(), swirl()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `SaveTransfer.js`, `Game.js`, `saveGame`, `SaveSystem.js`, `SkillSystem.js`, `CoopLobby.js`, `RelicSystem.js`, `InventorySystem.js`, `InventorySystem.js`, `HeroRenderer.js`, `CombatSystem.js`, `SlotStore.js`, `EnhanceTab.js`, `BountySystem.js`, `CampSystem.js`, `SlotStore.js`, `BatchInventorySystem.js`, `HeroSystem.js`, `refreshHeroStats`, `CoopDungeon.js`, `ManualAutoCast.js`, `ForgeSystem.js`, `balance.js`, `DifficultySystem.js`, `coop`, `items.js`, `AltarPanel.js`, `TalentSystem.js`, `DungeonSystem.js`, `AutoEquipSystem.js`, `getClass`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `$` connect `$` to `coopController.js`, `main.js`, `SettingsPanel.js`, `ZoneSystem.js`, `CoopLobby.js`, `BountySystem.js`, `DungeonPanel.js`, `Lobby.js`, `icons.js`, `balance.js`, `formatNumber`, `DifficultySystem.js`, `coopActions.js`, `coop-slots.test.js`, `TalentSystem.js`, `DummyPanel.js`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `base.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1226890756302521 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `SlotStore.js` to `main.js`, `Game.js`, `HeroImport.js`, `CoopGame.js`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04579124579124579 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11576354679802955 - nodes in this community are weakly interconnected._