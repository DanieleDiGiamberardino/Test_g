# Graph Report - Test_g  (2026-12-27)

## Corpus Check
- 605 files · ~294,149 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3954 nodes · 14518 edges · 149 communities (135 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 338 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3af0ce00`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- icons.js
- main.js
- mobManifest.js
- polish-visual.mjs
- ItemCard.js
- LegendaryPowers.js
- ref_node_test
- sprite-gallery.js
- GameState.js
- Renderer.js
- ComboSystem.js
- package.json
- CoopStep.js
- SettingsPanel.js
- saveGame
- heroManifest.js
- SaveSystem.js
- SkillSystem.js
- README.md
- ref_node_assert
- ProjectileRenderer.js
- CoopLobby.js
- dropRules.js
- ClassLoot.js
- DungeonInteract.js
- gallery-pages.js
- SkillHud.js
- tappa1.test.js
- Revive.js
- landmarksGreen.js
- Effects.js
- $
- InventorySystem.js
- tappa2-balance.test.js
- Game.js
- InputBuffer
- Lobby.js
- RelicSystem.js
- EnhanceTab.js
- BountySystem.js
- saveGame
- DodgeSystem.js
- DungeonDetail.js
- TalentSystem.js
- world-visual.mjs
- ClassLoot.js
- Support.js
- HeroRenderer.js
- icons/README.md
- MapPanel.js
- Snapshot.js
- gear-visual.mjs
- protocol.js
- ManualAutoCast.js
- s1-dragons.test.js
- BasicAttack.js
- ZoneEventRewards.js
- Rooms
- SpriteCache.js
- InteractionSystem.js
- CombatSystem.js
- DungeonSystem.js
- Game
- config.js
- getClass
- HeroStats.js
- drawSprite
- DungeonProps.js
- bible.js
- ClientSession
- streams.js
- step7b.test.js
- balance.js
- fase3a-visual.mjs
- ParagonSystem.js
- MountSystem.js
- AltarSystem.js
- DungeonRooms.js
- DungeonLayout.js
- shade
- Room.js
- CoopGame
- zones.js
- AutoPilot.js
- Room
- stations.js
- saveGame
- heroManifest.js
- coop-slots.test.js
- ZoneEventSystem.js
- coop
- DungeonSummaryModal.js
- SaveTransfer.js
- LootSystem.js
- Sound
- SpawnSystem.js
- AutoEquipSystem.js
- skillMastery/index.js
- services
- BagSection.js
- MobRenderer.js
- dungeonProps.js
- ThreatSystem.js
- config.js
- RNG
- Party
- folk.js
- coop-visual.mjs
- DungeonPanel.js
- coopMechanics.js
- dragons.js
- MountRenderer.js
- dungeon.js
- tactical.js
- BiomeMobShapes.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- MinimapRenderer.js
- TeamStash
- OffscreenArrows.js
- WorldMap.js
- dungeonBosses.js
- BuffHud.js
- w2-landscape.test.js
- mobEntries
- zone.js
- RuinMobShapes.js
- desert.js
- step2b.test.js
- PartyHooks.js
- worldManifest.js
- TerrainRenderer.js
- w2-render.test.js
- landscape.js
- obsidian.js
- overlays.js
- InteractionSystem.js
- DungeonRenderer.js
- Prediction
- TeamBuffs.js
- StaggerSystem.js
- lairs.js
- coopNet.js
- LagComp
- defs.js
- MemoryNetwork
- StashPanel.js
- mountTalentGraph

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 97 edges
3. `getClass()` - 80 edges
4. `getZone()` - 72 edges
5. `formatNumber()` - 72 edges
6. `refreshHeroStats()` - 67 edges
7. `newGame()` - 64 edges
8. `addFloatingText()` - 62 edges
9. `addRing()` - 61 edges
10. `loadGame()` - 57 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Co-op: regole` --references--> `clearSlotData()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/AccountStore.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Obiettivi, Campo Base e Manichino` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MountSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MountSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`

## Communities (149 total, 14 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (26): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+18 more)

### Community 1 - "coopController.js"
Cohesion: 0.11
Nodes (32): pluck(), clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX (+24 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (73): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+65 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (22): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop (+14 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.13
Nodes (19): STROKE, ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf() (+11 more)

### Community 5 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.11
Nodes (41): endgameScale(), AFFIXES, RARITIES, REFORGE, RELIC_GRADES, affixPool(), baseQualities(), clamp01() (+33 more)

### Community 7 - "LegendaryPowers.js"
Cohesion: 0.10
Nodes (45): applyState(), sees(), ARCHER_EFFECTS, volley(), CLERIC_EFFECTS, aim(), giveShield(), heal() (+37 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (45): Co-op: regole, DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+37 more)

### Community 9 - "sprite-gallery.js"
Cohesion: 0.12
Nodes (18): HERO, allyAlpha(), drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor(), drawHero() (+10 more)

### Community 10 - "GameState.js"
Cohesion: 0.11
Nodes (25): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, sanitizeTransmog(), createAutoState(), createBuffState(), createEnhanceState(), initState() (+17 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (42): Combattimento nelle spedizioni, PING_KINDS, TEXT_POP_TIME, TEXT_STYLES, drawAmbientWeather(), drawVignette(), dot(), drawCoopMinimap() (+34 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.11
Nodes (40): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), bleedTick(), reflectThorns(), updateShield() (+32 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "CoopStep.js"
Cohesion: 0.30
Nodes (11): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), referenceStat(), syncFor() (+3 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.08
Nodes (44): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+36 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (37): clean(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), canOpenStash(), depositItem(), done() (+29 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.27
Nodes (12): SKIN, tint(), BARE_HEADS, archer(), cleric(), halo(), HORN, horns() (+4 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (46): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+38 more)

### Community 19 - "SkillSystem.js"
Cohesion: 0.09
Nodes (39): ACTIVE, HANDLERS, CHAIN, SKILL_BY_ID, AFK_HEAL, AIMED, autoCast(), CAST_ORDER (+31 more)

### Community 21 - "ref_node_assert"
Cohesion: 0.06
Nodes (31): newGame(), resetWorld(), restoreRandom(), ready(), click(), el(), elements, roleGame() (+23 more)

### Community 22 - "ProjectileRenderer.js"
Cohesion: 0.09
Nodes (32): drawCombatEffects(), AREAS, disc(), drawAreas(), drawProjectiles(), glow(), orb(), SHAPES (+24 more)

### Community 23 - "CoopLobby.js"
Cohesion: 0.21
Nodes (18): ROOM_SIZE, ZONES, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE (+10 more)

### Community 24 - "dropRules.js"
Cohesion: 0.16
Nodes (24): STASH_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.14
Nodes (26): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, MAGE_BASE, MAGE_SPECS (+18 more)

### Community 26 - "DungeonInteract.js"
Cohesion: 0.23
Nodes (14): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, CHEST_RANGE (+6 more)

### Community 27 - "gallery-pages.js"
Cohesion: 0.10
Nodes (33): CHAPTERS, getChapter(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, BOSS_EXTRA, HUNTER, OBELISK (+25 more)

### Community 28 - "SkillHud.js"
Cohesion: 0.44
Nodes (8): formatShort(), emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid(), slotHtml()

### Community 29 - "tappa1.test.js"
Cohesion: 0.06
Nodes (26): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), rider() (+18 more)

### Community 30 - "Revive.js"
Cohesion: 0.19
Nodes (17): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), SURVIVAL (+9 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "Effects.js"
Cohesion: 0.12
Nodes (21): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, CLASSIC_VFX, VFX_LIFE, vfxLife() (+13 more)

### Community 33 - "$"
Cohesion: 0.09
Nodes (62): formatNumber(), UNITS, PARAGON_UNLOCK_LEVEL, readMeter(), holdEntry(), updateHud(), ensureBannerEl(), showBanner() (+54 more)

### Community 34 - "InventorySystem.js"
Cohesion: 0.16
Nodes (25): applyAutoEquip(), executeBatchRecycle(), previewBatch(), removable(), repeatFromSummary(), addItem(), canAcceptItem(), changed() (+17 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.10
Nodes (22): emptyTalents, near(), talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun() (+14 more)

### Community 36 - "Game.js"
Cohesion: 0.15
Nodes (19): OFFLINE, clearSlotData(), cleanName(), applyOfflineRewards(), computeOfflineRewards(), ensureIndex(), listSlots(), PRE_7A_KEY (+11 more)

### Community 38 - "Lobby.js"
Cohesion: 0.18
Nodes (19): NAME_MAX, drawClassPreview(), drawHeroPreview(), heroes, BARS, classButton(), createHtml(), animateLobby() (+11 more)

### Community 39 - "RelicSystem.js"
Cohesion: 0.16
Nodes (24): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, transmute(), gainXp(), withFragmentBonus() (+16 more)

### Community 40 - "EnhanceTab.js"
Cohesion: 0.27
Nodes (15): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+7 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.11
Nodes (35): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), bountyHint() (+27 more)

### Community 42 - "saveGame"
Cohesion: 0.13
Nodes (35): BLESSING_BY_ID, BLESSINGS, FORGE, STATION_COSTS, STATIONS, WARMTH, STATION_MAX, chooseBlessing() (+27 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.15
Nodes (38): applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), getDodge(), isInvulnerable(), startDodge(), enrage() (+30 more)

### Community 44 - "DungeonDetail.js"
Cohesion: 0.12
Nodes (21): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, BASE_ROLL, DROP_LIFE, ITEM_LORE, ITEM_SETS, ITEM_SLOTS (+13 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "ClassLoot.js"
Cohesion: 0.15
Nodes (22): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, ITEM_NAMES (+14 more)

### Community 48 - "Support.js"
Cohesion: 0.27
Nodes (9): taunt(), cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus() (+1 more)

### Community 49 - "HeroRenderer.js"
Cohesion: 0.05
Nodes (83): CLASSES, AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook(), KNOWN (+75 more)

### Community 51 - "MapPanel.js"
Cohesion: 0.14
Nodes (19): getStars(), bestiaryHtml(), tintOf(), difficultyHtml(), scopeTag(), difficultyIcon(), UI_SVGS, boxesOverlap() (+11 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.19
Nodes (21): landing(), STRIKES, teleport(), teleportWait(), buildState(), byId(), DEF_KEYS, defKey() (+13 more)

### Community 53 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 54 - "protocol.js"
Cohesion: 0.13
Nodes (11): attachSockets(), MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), ERRORS, normalizeCode() (+3 more)

### Community 55 - "ManualAutoCast.js"
Cohesion: 0.15
Nodes (19): anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance(), isSteering() (+11 more)

### Community 56 - "s1-dragons.test.js"
Cohesion: 0.08
Nodes (24): assert(), duel(), lair(), LAIRS, DRAGONS, CLASSES, DRAGONS, EXPEDITIONS (+16 more)

### Community 57 - "BasicAttack.js"
Cohesion: 0.34
Nodes (13): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+5 more)

### Community 58 - "ZoneEventRewards.js"
Cohesion: 0.16
Nodes (22): Eventi di Zona, Gear visibile e Guardaroba, updateAccount(), bountyGold(), claimDragon(), dragonClock, dragonWait(), grantDragonSigils() (+14 more)

### Community 60 - "SpriteCache.js"
Cohesion: 0.15
Nodes (17): doc(), HERO_ENTRIES, buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey(), SWING (+9 more)

### Community 61 - "InteractionSystem.js"
Cohesion: 0.13
Nodes (35): toggleAuto(), autoSelection(), cancelSelection(), findAll(), findInferiorItems(), getSelection(), hasSpecialAffix(), includesRare() (+27 more)

### Community 62 - "CombatSystem.js"
Cohesion: 0.09
Nodes (62): registerKill(), applyBleed(), applyStun(), pullMobs(), arcAttack(), areaAttack(), dropGold(), forEachMobInRadius() (+54 more)

### Community 63 - "DungeonSystem.js"
Cohesion: 0.08
Nodes (51): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage() (+43 more)

### Community 64 - "Game"
Cohesion: 0.12
Nodes (4): SpatialGrid, Game, isMet(), refreshMilestones()

### Community 65 - "config.js"
Cohesion: 0.13
Nodes (18): AUTO_CAST, buff(), BUFF_CATEGORY_RANK, BUFFS, SET_TUNING, ageSources(), excessOverOwn(), highest() (+10 more)

### Community 66 - "getClass"
Cohesion: 0.22
Nodes (20): getClass(), LOADOUT_SIZE, SPEC_GATES, hasParry(), branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeCombos() (+12 more)

### Community 67 - "HeroStats.js"
Cohesion: 0.26
Nodes (9): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), BONUS_KEYS, collectBonuses(), getAwakeningCount() (+1 more)

### Community 68 - "drawSprite"
Cohesion: 0.08
Nodes (54): AURA_COLORS, campStage(), stamp(), drawDodgeFx(), drawPillar(), ALPHA, colorOf(), drawShoulderAura() (+46 more)

### Community 69 - "DungeonProps.js"
Cohesion: 0.28
Nodes (12): Spedizioni: piante, Bauli, ingressi, chord(), drawChest(), drawEntrances(), drawInteractableLabels(), drawInteractables(), drawLabel(), drawShrine() (+4 more)

### Community 70 - "bible.js"
Cohesion: 0.14
Nodes (29): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+21 more)

### Community 71 - "ClientSession"
Cohesion: 0.05
Nodes (34): DUMMY, decodeLook(), createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy() (+26 more)

### Community 72 - "streams.js"
Cohesion: 0.20
Nodes (22): blob(), jaggedRing(), polyline(), ribbon(), scatter(), trace(), drawPlazas(), nearestOnRoads() (+14 more)

### Community 73 - "step7b.test.js"
Cohesion: 0.07
Nodes (17): quiet, seedRandom(), sound, store, begin(), eventGame(), fight(), slay() (+9 more)

### Community 74 - "balance.js"
Cohesion: 0.09
Nodes (21): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+13 more)

### Community 75 - "fase3a-visual.mjs"
Cohesion: 0.10
Nodes (20): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+12 more)

### Community 76 - "ParagonSystem.js"
Cohesion: 0.21
Nodes (19): getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar(), canResetStars() (+11 more)

### Community 77 - "MountSystem.js"
Cohesion: 0.23
Nodes (15): MOUNT, MOUNT_BY_ID, MOUNTS, buyMount(), dismount(), heroMounts(), nearSegment(), onRoad() (+7 more)

### Community 78 - "AltarSystem.js"
Cohesion: 0.23
Nodes (18): BLESSING_FROM, TRANSMUTE, activeBlessing(), ownedRelics(), refuse(), spareRelics(), transmuteBlock(), canUpgradeRelic() (+10 more)

### Community 79 - "DungeonRooms.js"
Cohesion: 0.07
Nodes (47): stackMult(), boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS (+39 more)

### Community 80 - "DungeonLayout.js"
Cohesion: 0.09
Nodes (44): DODGE, ease(), updateDodge(), allPillars(), around(), blockedAt(), blocker(), cache (+36 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "Room.js"
Cohesion: 0.18
Nodes (16): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf() (+8 more)

### Community 83 - "CoopGame"
Cohesion: 0.19
Nodes (4): RoomSim, applyCommand(), CoopGame, onManualCommand()

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "AutoPilot.js"
Cohesion: 0.23
Nodes (21): contentLevel(), LEVEL_DELTA, ENEMY_TYPES, canFightBoss(), holdAuto(), MOVE_KEYS, pickGoal(), updateAutoPilot() (+13 more)

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "saveGame"
Cohesion: 0.09
Nodes (40): Skill, barra e Parata, moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, boardMult() (+32 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.09
Nodes (32): HELMS, lifted(), setColors(), setLight(), setHelm(), gemOf(), metal(), ornaments() (+24 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ZoneEventSystem.js"
Cohesion: 0.20
Nodes (16): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, dropZoneEvent(), aliveHeroes(), dist(), eventRng() (+8 more)

### Community 92 - "coop"
Cohesion: 0.17
Nodes (6): healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), coop

### Community 93 - "DungeonSummaryModal.js"
Cohesion: 0.32
Nodes (10): INVENTORY_SIZE, findOwnedItem(), mates(), sendButtons(), sendSignature(), cardHtml(), causeText(), html() (+2 more)

### Community 94 - "SaveTransfer.js"
Cohesion: 0.13
Nodes (33): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+25 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.15
Nodes (30): ITEM_LEVEL_SCALING, RARITY_ORDER, CP_BANDS, MASTERY, cashSack(), grantRewards(), magicFind(), record() (+22 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.26
Nodes (17): getDifficulty(), ramp(), scaleMob(), variantRng(), makeElite(), pickAffixes(), rollElite(), createAttackTimers() (+9 more)

### Community 98 - "AutoEquipSystem.js"
Cohesion: 0.38
Nodes (9): ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor(), wearable() (+1 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "BagSection.js"
Cohesion: 0.23
Nodes (14): AUTO_SALVAGE_RARITIES, GEAR_PRESETS, bagHtml(), batchHtml(), salvageFilters(), toggle(), toolsHtml(), dollColumn() (+6 more)

### Community 102 - "MobRenderer.js"
Cohesion: 0.09
Nodes (32): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES (+24 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.20
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "ThreatSystem.js"
Cohesion: 0.20
Nodes (12): HUNTER_SET_CHANCE, HUNTER_SETS, THREAT, advanceBounties(), HANDLERS, HARD, addThreat(), findHunter() (+4 more)

### Community 105 - "config.js"
Cohesion: 0.31
Nodes (13): CLASS_SKILLS, getGearSkillBonus(), getSkillEffectiveness(), buildUi, skillIcon(), comboCard(), comboSectionHtml(), catalogGroup() (+5 more)

### Community 106 - "RNG"
Cohesion: 0.14
Nodes (13): RNG, DIFFICULTY_THEMES, bountyRng(), setupInteractables(), drawDifficultyGround(), drawDifficultyProps(), PROPS, rebuildTerrainCache() (+5 more)

### Community 107 - "Party"
Cohesion: 0.12
Nodes (5): onReward(), applySync(), Party, knockDown(), setApplier()

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 110 - "DungeonPanel.js"
Cohesion: 0.42
Nodes (10): canEnterDungeon(), isCleared(), isUnlocked(), drawBossPreview(), defaultSelection(), expeditionState(), panelHtml(), renderDungeonPanel() (+2 more)

### Community 111 - "coopMechanics.js"
Cohesion: 0.14
Nodes (18): rescaleParty(), scaleMobs(), AGGRO, CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC (+10 more)

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 113 - "MountRenderer.js"
Cohesion: 0.29
Nodes (10): drawMounted(), FAR, gallop(), layer(), memory, NEAR, place(), rasters() (+2 more)

### Community 115 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 116 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 117 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.13
Nodes (14): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Classi e combo, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi (+6 more)

### Community 118 - "MinimapRenderer.js"
Cohesion: 0.15
Nodes (25): landscapeOf(), difficultyLook(), drawDifficultyVignette(), sceneTheme(), drawDungeonPlan(), dungeonView(), drawFallback(), drawLabel() (+17 more)

### Community 120 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

### Community 121 - "WorldMap.js"
Cohesion: 0.26
Nodes (12): riskOf(), zoneLevels(), bossLine(), follower(), links(), portalButton(), regionCard(), regionState() (+4 more)

### Community 123 - "BuffHud.js"
Cohesion: 0.32
Nodes (7): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), updateSlot()

### Community 124 - "w2-landscape.test.js"
Cohesion: 0.19
Nodes (8): roadPaths(), cornerCuts(), curveLine(), ROAD_DRIFT, segment(), streamPaths(), NODES, SEEDS

### Community 125 - "mobEntries"
Cohesion: 0.53
Nodes (6): obelisk(), creature(), framed(), mobEntries(), pair(), spec()

### Community 126 - "zone.js"
Cohesion: 0.29
Nodes (6): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS

### Community 127 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 128 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

### Community 129 - "step2b.test.js"
Cohesion: 0.12
Nodes (5): sound, store, skillKeys, sound, store

### Community 130 - "PartyHooks.js"
Cohesion: 0.23
Nodes (8): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), onPartyEvent(), summaryOf(), ENEMY_XP_GROWTH

### Community 131 - "worldManifest.js"
Cohesion: 0.19
Nodes (10): dummy(), house(), tent(), waypoint(), framed(), landmarks, make(), nodes (+2 more)

### Community 132 - "TerrainRenderer.js"
Cohesion: 0.23
Nodes (8): WORLD_SIZE, BIOMES, drawVillagePaving(), drawZoneDetails(), floors, pebble(), NATURAL, TALL

### Community 133 - "w2-render.test.js"
Cohesion: 0.17
Nodes (5): drawBiomeGround(), PAINTERS, spot(), tones(), FILES

### Community 134 - "landscape.js"
Cohesion: 0.24
Nodes (6): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE

### Community 135 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

### Community 137 - "InteractionSystem.js"
Cohesion: 0.38
Nodes (11): interactables(), arrive(), clearOrder(), findTarget(), interact(), interactNearby(), orderAt(), updateOrder() (+3 more)

### Community 138 - "DungeonRenderer.js"
Cohesion: 0.33
Nodes (10): bounds(), drawBarrier(), drawDungeon(), drawHazards(), floorFor(), floors, layoutBounds(), paint() (+2 more)

### Community 140 - "TeamBuffs.js"
Cohesion: 0.33
Nodes (7): alliesOf(), dist(), receiveAura(), shareCastBuffs(), SHARED, shareVoidHit(), receiveBuff()

### Community 141 - "StaggerSystem.js"
Cohesion: 0.40
Nodes (9): obeliskNear(), addStagger(), breakBoss(), damageFactor(), getCapacity(), interrupt(), onHeroStrike(), cancelCasts() (+1 more)

### Community 142 - "lairs.js"
Cohesion: 0.24
Nodes (9): BORDER, BORDER_ALPHA, drawLair(), drawReach(), ICE, lairOf(), PAINTERS, shard() (+1 more)

### Community 143 - "coopNet.js"
Cohesion: 0.25
Nodes (6): CLASS_ROLE, CODE_ALPHABET, CODE_LENGTH, FIXED_STEP_MS, TEAM_STASH_SIZE, TEAM_TP

### Community 145 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 147 - "StashPanel.js"
Cohesion: 0.46
Nodes (7): button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `ComboSystem.js`, `saveGame`, `SaveSystem.js`, `SkillSystem.js`, `InventorySystem.js`, `Game.js`, `RelicSystem.js`, `EnhanceTab.js`, `saveGame`, `TalentSystem.js`, `HeroRenderer.js`, `ManualAutoCast.js`, `s1-dragons.test.js`, `ZoneEventRewards.js`, `InteractionSystem.js`, `DungeonSystem.js`, `Game`, `getClass`, `ParagonSystem.js`, `MountSystem.js`, `AltarSystem.js`, `coop`, `SaveTransfer.js`, `AutoEquipSystem.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._
- **Why does `RARITIES` connect `ItemCard.js` to `coopController.js`, `saveGame`, `heroManifest.js`, `$`, `InventorySystem.js`, `BountySystem.js`, `saveGame`, `DungeonDetail.js`, `HeroRenderer.js`, `SpriteCache.js`, `DungeonSummaryModal.js`, `LootSystem.js`, `BagSection.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10520487264673312 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `coopController.js`, `main.js`, `Game.js`, `ZoneEventRewards.js`, `DungeonSystem.js`, `CoopGame`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08204493918779633 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04472396925227114 - nodes in this community are weakly interconnected._