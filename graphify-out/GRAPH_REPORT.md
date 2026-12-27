# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 548 files · ~263,357 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3542 nodes · 13068 edges · 125 communities (114 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 294 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `99139f3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- base.js
- main.js
- mobManifest.js
- polish-visual.mjs
- ItemCard.js
- shapes.js
- ref_node_test
- SaveTransfer.js
- refreshHeroStats
- Renderer.js
- ComboSystem.js
- package.json
- Game.js
- SettingsPanel.js
- saveGame
- grad
- SaveSystem.js
- SkillSystem.js
- README.md
- ref_node_assert
- ProjectileRenderer.js
- CoopLobby.js
- dropRules.js
- ClassLoot.js
- DungeonInteract.js
- SpawnSystem.js
- formatNumber
- tappa1.test.js
- applyRewards.js
- HeroRenderer.js
- CombatSystem.js
- $
- ParrySystem.js
- tappa2-balance.test.js
- SlotStore.js
- InputBuffer
- Lobby.js
- resetWorld
- EnhanceTab.js
- BountySystem.js
- saveGame
- DodgeSystem.js
- LootSystem.js
- TalentSystem.js
- MobRenderer.js
- TeamStash
- balance.js
- DungeonProps.js
- icons/README.md
- MapPanel.js
- Snapshot.js
- DragonRewards.js
- protocol.js
- ManualAutoCast.js
- fase2-visual.mjs
- HeroSystem.js
- ClassLoot.js
- Rooms
- SpriteCache.js
- InteractionSystem.js
- addRing
- DungeonSystem.js
- Game
- step3b.test.js
- getClass
- HeroStats.js
- HeroSprite.js
- DifficultyScenery.js
- bible.js
- ClientSession
- BasicAttack.js
- zombs_reborn_tests_helpers3b_config
- ForgeSystem.js
- coop-visual.mjs
- balance.js
- world-visual.mjs
- dungeonLayouts.js
- DungeonRooms.js
- DungeonLayout.js
- shade
- Rooms.js
- StashSystem.js
- zones.js
- DifficultySystem.js
- Room
- stations.js
- QuestTracker.js
- LegendaryPowers.js
- coop-slots.test.js
- ViewState.js
- coop
- SkillHud.js
- HeroImport.js
- InventorySystem.js
- StashPanel.js
- Prediction
- BatchInventorySystem.js
- skillMastery/index.js
- services
- dungeons.js
- CampRenderer.js
- StaggerSystem.js
- step2b.test.js
- LoadoutSystem.js
- RNG
- Party
- folk.js
- DungeonRenderer.js
- crests.js
- coopMechanics.js
- dragons.js
- frost.js
- dungeon.js
- tactical.js
- TacticalMapRenderer.js
- talents.js
- dungeonBosses.js
- BuffHud.js
- zone.js
- RuinMobShapes.js
- step3.test.js
- obsidian.js
- overlays.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 92 edges
3. `getClass()` - 80 edges
4. `formatNumber()` - 70 edges
5. `getZone()` - 67 edges
6. `refreshHeroStats()` - 67 edges
7. `newGame()` - 61 edges
8. `addFloatingText()` - 59 edges
9. `addRing()` - 57 edges
10. `setHtml()` - 57 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Architettura dei moduli (`src/`)` --references--> `saveGame()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/SaveSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/LegendaryPowers.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/ComboSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/TalentProcs.js -> zombs-reborn/src/game/ComboSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`

## Communities (125 total, 11 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.12
Nodes (24): legacyHeroUid(), sanitizePortals(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop() (+16 more)

### Community 2 - "base.js"
Cohesion: 0.12
Nodes (31): accent(), art(), disc(), dot(), glow(), INK, line(), spark() (+23 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (47): repeatFromSummary(), toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, changed(), equipItem() (+39 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (19): ENEMY_TYPES, ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf() (+11 more)

### Community 5 - "polish-visual.mjs"
Cohesion: 0.08
Nodes (25): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+17 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.09
Nodes (45): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, GEAR_PRESETS, GEAR_SLOTS (+37 more)

### Community 7 - "shapes.js"
Cohesion: 0.22
Nodes (21): pullMobs(), sees(), addShake(), spawnParticles(), updateDash(), volley(), aim(), heal() (+13 more)

### Community 8 - "ref_node_test"
Cohesion: 0.07
Nodes (34): Co-op: regole, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+26 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.13
Nodes (33): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+25 more)

### Community 10 - "refreshHeroStats"
Cohesion: 0.09
Nodes (39): Architettura dei moduli (`src/`), moveParty(), getChapter(), SET_TUNING, createAutoState(), ageSources(), excessOverOwn(), highest() (+31 more)

### Community 11 - "Renderer.js"
Cohesion: 0.06
Nodes (58): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, allyAlpha() (+50 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.12
Nodes (38): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), hitMob(), applyState(), burst() (+30 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.09
Nodes (43): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), referenceStat(), syncFor() (+35 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.07
Nodes (35): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+27 more)

### Community 16 - "saveGame"
Cohesion: 0.23
Nodes (20): belongs(), disownEscrow(), ESCROW_STALE, full(), holds(), lendItem(), newId(), readEscrow() (+12 more)

### Community 17 - "grad"
Cohesion: 0.27
Nodes (25): flat(), grad(), shape(), quiver(), arrow(), axe(), banner(), bolt() (+17 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (45): slotKeys(), getXpForLevel(), LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, sanitizeBestiary(), sanitizeEnhance(), backup3b() (+37 more)

### Community 19 - "SkillSystem.js"
Cohesion: 0.09
Nodes (39): SKILL_SCALING, CHAIN, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS (+31 more)

### Community 21 - "ref_node_assert"
Cohesion: 0.06
Nodes (26): DUO, near(), newGame(), restoreRandom(), store, ready(), IDS, LINKS (+18 more)

### Community 22 - "ProjectileRenderer.js"
Cohesion: 0.10
Nodes (27): drawCombatEffects(), AREAS, disc(), drawProjectiles(), glow(), orb(), SHAPES, zone() (+19 more)

### Community 23 - "CoopLobby.js"
Cohesion: 0.19
Nodes (18): ROOM_SIZE, BOSS_FRAGMENT_MULT, DIFFICULTIES, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml() (+10 more)

### Community 24 - "dropRules.js"
Cohesion: 0.13
Nodes (27): INVENTORY_SIZE, LOADOUT_SIZE, applyPreset(), meetsLevel(), bindDragDrop(), cancel(), finish(), hover() (+19 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.14
Nodes (26): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, MAGE_BASE, MAGE_SPECS (+18 more)

### Community 26 - "DungeonInteract.js"
Cohesion: 0.20
Nodes (17): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, hasBuff() (+9 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.08
Nodes (36): CHAPTERS, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, OBELISK, TACTICAL, TACTICAL_FROM (+28 more)

### Community 28 - "formatNumber"
Cohesion: 0.09
Nodes (44): Grafica (tema dark fantasy), formatNumber(), UNITS, ITEM_SETS, RARITIES, holdEntry(), canRaster(), forgeHtml() (+36 more)

### Community 29 - "tappa1.test.js"
Cohesion: 0.08
Nodes (24): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+16 more)

### Community 30 - "applyRewards.js"
Cohesion: 0.21
Nodes (13): SURVIVAL, grantRecycle(), addSurvival(), eliteMult(), gainOf(), gainSurvival(), reviveSurvival(), sanitizeSurvival() (+5 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.10
Nodes (44): buff(), BUFF_CATEGORY_RANK, BUFFS, add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite() (+36 more)

### Community 32 - "CombatSystem.js"
Cohesion: 0.10
Nodes (37): Classi e combo, CLASSIC_VFX, VFX_LIFE, vfxLife(), bleedTick(), reflectThorns(), emitCombatEvent(), damageMob() (+29 more)

### Community 33 - "$"
Cohesion: 0.09
Nodes (59): readMeter(), dummyDistance(), getXpProgress(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner() (+51 more)

### Community 34 - "ParrySystem.js"
Cohesion: 0.34
Nodes (11): healHero(), giveShield(), nearestFoe(), resolveParry(), startParry(), applySelf(), castData(), scaled() (+3 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 36 - "SlotStore.js"
Cohesion: 0.12
Nodes (24): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, STALE (+16 more)

### Community 38 - "Lobby.js"
Cohesion: 0.26
Nodes (13): isDifficultyUnlocked(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), animateLobby(), deleteRow(), difficultyRow(), emptyCard() (+5 more)

### Community 39 - "resetWorld"
Cohesion: 0.14
Nodes (12): resetWorld(), seedRandom(), rider(), hero(), SLOTS, counted(), FIXTURE, mobs() (+4 more)

### Community 40 - "EnhanceTab.js"
Cohesion: 0.17
Nodes (24): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), RELIC_GRADES, getEnhanceMultiplier(), canEnhance() (+16 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.15
Nodes (23): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+15 more)

### Community 42 - "saveGame"
Cohesion: 0.10
Nodes (49): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, TRANSMUTE, WARMTH, STATION_MAX (+41 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.15
Nodes (30): applyBuff(), awardPerfectDodge(), checkPerfectDodge(), isInvulnerable(), PILLAR_BLOCK, damageHero(), debuffs(), fireFan() (+22 more)

### Community 44 - "LootSystem.js"
Cohesion: 0.16
Nodes (27): DROP_LIFE, PRECIOUS_DROP_LIFE, CP_BANDS, MASTERY, cashSack(), grantRewards(), magicFind(), record() (+19 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.11
Nodes (32): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, makeElite(), pickAffixes(), rollElite(), BIOME_SHAPES, drawBrute() (+24 more)

### Community 48 - "balance.js"
Cohesion: 0.10
Nodes (20): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+12 more)

### Community 49 - "DungeonProps.js"
Cohesion: 0.12
Nodes (22): Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`) (+14 more)

### Community 51 - "MapPanel.js"
Cohesion: 0.10
Nodes (30): ZONES, canSyncMax(), profileOf(), setDifficulty(), toggleSyncMax(), HOME_PORTAL, PORTAL_BY_ID, PORTALS (+22 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), FLAT (+8 more)

### Community 53 - "DragonRewards.js"
Cohesion: 0.48
Nodes (6): Mondo, Portali e Draghi, claimDragon(), dragonClock, dragonWait(), grantDragonSigils(), respawnOf()

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "ManualAutoCast.js"
Cohesion: 0.10
Nodes (29): AUTO_CAST, DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy() (+21 more)

### Community 56 - "fase2-visual.mjs"
Cohesion: 0.07
Nodes (28): CLASSES, DRAGONS, EXPEDITIONS, MODES, REGIONS, server, chrome, connect() (+20 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.10
Nodes (33): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), DODGE (+25 more)

### Community 58 - "ClassLoot.js"
Cohesion: 0.14
Nodes (23): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, ITEM_NAMES (+15 more)

### Community 60 - "SpriteCache.js"
Cohesion: 0.08
Nodes (27): Combattimento nelle spedizioni, MOUNT_BY_ID, MOUNTS, INK, body(), buildSvg(), entry(), MANIFEST (+19 more)

### Community 61 - "InteractionSystem.js"
Cohesion: 0.10
Nodes (43): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), OFFLINE (+35 more)

### Community 62 - "addRing"
Cohesion: 0.21
Nodes (24): CHARGE_IMPACT, PULL, absorbWithShield(), applyStun(), updateShield(), areaAttack(), forEachMobInRadius(), teslaChain() (+16 more)

### Community 63 - "DungeonSystem.js"
Cohesion: 0.10
Nodes (43): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+35 more)

### Community 64 - "Game"
Cohesion: 0.12
Nodes (9): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, pluck(), importHero(), createStorage(), withStorage(), DIFFICULTY_BY_ID, Game (+1 more)

### Community 65 - "step3b.test.js"
Cohesion: 0.12
Nodes (3): dungeonRun(), classGame(), KINDS

### Community 66 - "getClass"
Cohesion: 0.13
Nodes (28): getClass(), CLASS_SKILLS, SKILL_BY_ID, SPEC_GATES, branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeCombos() (+20 more)

### Community 67 - "HeroStats.js"
Cohesion: 0.22
Nodes (13): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, registerKill(), BONUS_KEYS, collectBonuses(), getAwakeningCount() (+5 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.08
Nodes (51): campStage(), drawDodgeFx(), BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff(), FEET (+43 more)

### Community 69 - "DifficultyScenery.js"
Cohesion: 0.14
Nodes (19): WORLD_SIZE, PING_KINDS, DIFFICULTY_THEMES, EXPEDITION_BY_ID, dot(), drawCoopMinimap(), drawPings(), difficultyLook() (+11 more)

### Community 70 - "bible.js"
Cohesion: 0.15
Nodes (21): CLASS_COLORS, doc(), makeKit(), SKIN, STROKE, tint(), body(), bow() (+13 more)

### Community 71 - "ClientSession"
Cohesion: 0.09
Nodes (6): ClientSession, Interpolation, normalizeCode(), PROTOCOL, applyDelta(), updateTimers()

### Community 72 - "BasicAttack.js"
Cohesion: 0.29
Nodes (14): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+6 more)

### Community 73 - "zombs_reborn_tests_helpers3b_config"
Cohesion: 0.10
Nodes (12): sound, assert(), duel(), lair(), LAIRS, click(), el(), elements (+4 more)

### Community 74 - "ForgeSystem.js"
Cohesion: 0.46
Nodes (7): GOLD_GROWTH, FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets()

### Community 75 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 76 - "balance.js"
Cohesion: 0.15
Nodes (25): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+17 more)

### Community 77 - "world-visual.mjs"
Cohesion: 0.24
Nodes (11): chrome, connect(), errors, go(), http, key(), profile, run() (+3 more)

### Community 78 - "dungeonLayouts.js"
Cohesion: 0.10
Nodes (19): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+11 more)

### Community 79 - "DungeonRooms.js"
Cohesion: 0.13
Nodes (32): stackMult(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, TELEGRAPHS, callAdds(), cast(), towers() (+24 more)

### Community 80 - "DungeonLayout.js"
Cohesion: 0.25
Nodes (18): allPillars(), around(), blockedAt(), blocker(), cache, ends(), hops(), inShape() (+10 more)

### Community 81 - "shade"
Cohesion: 0.13
Nodes (20): shade(), dummy(), house(), tent(), basalt(), cactus(), glacier(), redrock() (+12 more)

### Community 82 - "Rooms.js"
Cohesion: 0.08
Nodes (24): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf() (+16 more)

### Community 83 - "StashSystem.js"
Cohesion: 0.25
Nodes (15): clean(), validId(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done() (+7 more)

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "DifficultySystem.js"
Cohesion: 0.13
Nodes (39): contentLevel(), HERO, REGION_BANDS, RISK, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels() (+31 more)

### Community 86 - "Room"
Cohesion: 0.16
Nodes (7): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor(), EXPEDITIONS

### Community 87 - "stations.js"
Cohesion: 0.10
Nodes (19): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+11 more)

### Community 88 - "QuestTracker.js"
Cohesion: 0.25
Nodes (14): chestProgress(), currentMilestone(), milestoneState(), campaignHtml(), TABS, bountyRow(), campaignRow(), claim() (+6 more)

### Community 89 - "LegendaryPowers.js"
Cohesion: 0.21
Nodes (17): around(), barrierBurst(), dist(), emberTrail(), hasPower(), healingTide(), ON_CAST, onPowerHit() (+9 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ViewState.js"
Cohesion: 0.22
Nodes (15): createContext(), emptyOutbox(), HERO_FIELDS, layoutFor(), createRunMetrics(), applyState(), newAlly(), newMob() (+7 more)

### Community 93 - "SkillHud.js"
Cohesion: 0.38
Nodes (9): formatShort(), UI_SVGS, emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid() (+1 more)

### Community 94 - "HeroImport.js"
Cohesion: 0.25
Nodes (12): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), CLASSES (+4 more)

### Community 95 - "InventorySystem.js"
Cohesion: 0.13
Nodes (32): NEVER_SALVAGE_RARITIES, PROTECTED_RARITIES, fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, store() (+24 more)

### Community 96 - "StashPanel.js"
Cohesion: 0.33
Nodes (9): STASH_SIZE, TEAM_STASH_SIZE, button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem() (+1 more)

### Community 98 - "BatchInventorySystem.js"
Cohesion: 0.10
Nodes (41): AUTO_SALVAGE_RARITIES, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+33 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "dungeons.js"
Cohesion: 0.20
Nodes (7): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, PARTY

### Community 102 - "CampRenderer.js"
Cohesion: 0.16
Nodes (14): STATIONS, ANIMATE, drawCamp(), DRAWS, drawStation(), getSprite(), registerSprite(), registerSprites() (+6 more)

### Community 103 - "StaggerSystem.js"
Cohesion: 0.40
Nodes (9): obeliskNear(), addStagger(), breakBoss(), damageFactor(), getCapacity(), interrupt(), onHeroStrike(), cancelCasts() (+1 more)

### Community 105 - "LoadoutSystem.js"
Cohesion: 0.31
Nodes (10): Skill, barra e Parata, carryAutoCast(), equipSkill(), placeComboSkill(), setCombo(), toggleComboSkill(), writeCombos(), buildUi (+2 more)

### Community 106 - "RNG"
Cohesion: 0.12
Nodes (16): RNG, drawDifficultyGround(), drawDifficultyProps(), drawRuinNode(), BIOMES, drawVillagePaving(), drawZoneDetails(), floors (+8 more)

### Community 107 - "Party"
Cohesion: 0.05
Nodes (31): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onPartyEvent(), onReward() (+23 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "DungeonRenderer.js"
Cohesion: 0.24
Nodes (12): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), drawHazards(), drawPillar(), floorFor(), floors (+4 more)

### Community 110 - "crests.js"
Cohesion: 0.47
Nodes (5): crest(), CREST_SVGS, DIFFICULTY_SVGS, DIFFICULTY_SYMBOLS, SYMBOLS

### Community 111 - "coopMechanics.js"
Cohesion: 0.16
Nodes (17): rescaleParty(), scaleMobs(), AGGRO, CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC (+9 more)

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 113 - "frost.js"
Cohesion: 0.40
Nodes (4): brute(), BRUTE_POINTS, rime(), RIME_POINTS

### Community 115 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 118 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 120 - "talents.js"
Cohesion: 0.43
Nodes (4): buffIcon(), MOTIFS, TALENT_MOTIFS, talentIcon()

### Community 123 - "BuffHud.js"
Cohesion: 0.27
Nodes (9): compare(), listActiveBuffs(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+1 more)

### Community 126 - "zone.js"
Cohesion: 0.19
Nodes (12): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), creature() (+4 more)

### Community 127 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 129 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 135 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `SaveTransfer.js`, `refreshHeroStats`, `Game.js`, `saveGame`, `SaveSystem.js`, `SkillSystem.js`, `dropRules.js`, `applyRewards.js`, `CombatSystem.js`, `SlotStore.js`, `EnhanceTab.js`, `BountySystem.js`, `TalentSystem.js`, `MapPanel.js`, `ManualAutoCast.js`, `HeroSystem.js`, `InteractionSystem.js`, `DungeonSystem.js`, `Game`, `ForgeSystem.js`, `balance.js`, `StashSystem.js`, `DifficultySystem.js`, `coop`, `InventorySystem.js`, `BatchInventorySystem.js`, `LoadoutSystem.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07180851063829788 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `ItemCard.js`, `SaveTransfer.js`, `refreshHeroStats`, `Renderer.js`, `Game.js`, `SaveSystem.js`, `SkillSystem.js`, `CoopLobby.js`, `ClassLoot.js`, `formatNumber`, `CombatSystem.js`, `$`, `SlotStore.js`, `Lobby.js`, `BountySystem.js`, `saveGame`, `LootSystem.js`, `TalentSystem.js`, `HeroSystem.js`, `ClassLoot.js`, `HeroStats.js`, `DifficultyScenery.js`, `BasicAttack.js`, `DifficultySystem.js`, `HeroImport.js`, `InventorySystem.js`, `Party`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `Party` connect `Party` to `Game`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `base.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1191919191919192 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.039197530864197534 - nodes in this community are weakly interconnected._