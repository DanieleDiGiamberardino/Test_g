# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 700 files · ~396,470 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4823 nodes · 17758 edges · 159 communities (147 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 424 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `46ab07e0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- icons.js
- main.js
- mobManifest.js
- render/juice.js
- ItemCard.js
- CombatSystem.js
- ref_node_test
- SaveTransfer.js
- Game.js
- Renderer.js
- DummySystem.js
- package.json
- Game.js
- coopActions.js
- saveGame
- heroManifest.js
- SaveSystem.js
- dropRules.js
- README.md
- ZoneSystem.js
- brush.js
- HeroPreview.js
- polish-visual.mjs
- ClassLoot.js
- vfx-slice.mjs
- SpawnSystem.js
- QuestTracker.js
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- w2-events.test.js
- $
- RelicSystem.js
- InputSystem.js
- registry.js
- explore-ai-visual.mjs
- ViewState.js
- visual-slice-shots.mjs
- DungeonRooms.js
- ManualAutoCast.js
- CampPanel.js
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
- poly
- BountySystem.js
- icons/README.md
- ZoneSystem.js
- Snapshot.js
- WardrobeSection.js
- protocol.js
- getZone
- balance-bench.mjs
- TerrainRenderer.js
- HeroRenderer.js
- Rooms
- getClass
- vfx-catalog.mjs
- clamp
- OffscreenArrows.js
- HeroImport.js
- saveGame
- DungeonSystem.js
- Effects.js
- classes.js
- vfx-catalog.test.js
- bible.js
- BuffSystem.js
- GameState.js
- AccountStore.js
- glow.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- gear-visual.mjs
- PartyHooks.js
- gallery-pages.js
- roomSummary.js
- InventorySystem.js
- shade
- DungeonLayout.js
- textures.js
- coop-visual.mjs
- vfx-fingerprints.test.js
- Room
- stations.js
- scene/ground.js
- heroManifest.js
- coop-slots.test.js
- MapPanel.js
- dungeonLayouts.js
- rains.js
- WorldMap.js
- LootSystem.js
- coop
- SpawnSystem.js
- items.js
- progress-bench.mjs
- services
- MountSystem.js
- BiomeMobShapes.js
- dungeonProps.js
- defs.js
- meteor.js
- pacing-visual.mjs
- BuffSystem.js
- folk.js
- CombatSystem.js
- BuffAuraRenderer.js
- MinimapRenderer.js
- getClass
- auras.js
- talents/index.js
- data/zones.js
- CoopGame
- RoleModal.js
- config.js
- TeamStash
- Sound
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- parries.js
- skillMastery/index.js
- landscape.js
- DungeonInteract.js
- kite-bench.mjs
- coopMechanics.js
- Sound.js
- worldManifest.js
- fase2-visual.mjs
- visual-dungeons.test.js
- SpatialGrid
- Settings.js
- InteractionSystem.js
- HeroRenderer.js
- formatNumber
- DummyPanel.js
- FxRenderer.js
- wardrobeActions.js
- visual-biomes.test.js
- BuffHud.js
- frost.js
- scene/index.js
- gear-render.test.js
- coopNet.js
- Revive.js
- Room.js
- zone.js
- RuinMobShapes.js
- tactical.js
- gallery-gear.js
- step2a.test.js
- obsidian.js
- dungeonBosses.js
- overlays.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 99 edges
3. `getClass()` - 85 edges
4. `newGame()` - 81 edges
5. `formatNumber()` - 78 edges
6. `getZone()` - 78 edges
7. `resetWorld()` - 71 edges
8. `noise()` - 70 edges
9. `refreshHeroStats()` - 67 edges
10. `restoreRandom()` - 64 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Co-op: regole` --references--> `receiveBuff()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/BuffSystem.js
- `Skill, barra e Parata` --references--> `flameTail()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/vfx/kit/trail.js
- `Skill, barra e Parata` --references--> `streak()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/vfx/kit/trail.js
- `Skill, barra e Parata` --references--> `isParryRing()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/vfx/parries.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/game/render/TerrainRenderer.js -> zombs-reborn/src/game/render/scene/ground.js -> zombs-reborn/src/game/render/TerrainRenderer.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`

## Communities (159 total, 12 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.08
Nodes (23): CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist(), DT (+15 more)

### Community 1 - "coopController.js"
Cohesion: 0.09
Nodes (33): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, AUTOSAVE_SECONDS, setDifficulty(), exploreDungeon(), updateExplore(), legacyHeroUid(), createView() (+25 more)

### Community 2 - "icons.js"
Cohesion: 0.09
Nodes (65): makeKit(), accent(), art(), disc(), dot(), flat(), glow(), grad() (+57 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (25): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, toggleAutoSalvage(), savePreset(), ACTIONS (+17 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (19): ENEMY_TYPES, ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf() (+11 more)

### Community 5 - "render/juice.js"
Cohesion: 0.18
Nodes (13): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, age(), dangerSoon() (+5 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.08
Nodes (47): INVENTORY_SIZE, STASH_SIZE, GEAR_PRESETS, affixPool(), baseQualities(), clamp01(), getAffixQuality(), getAffixTier() (+39 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.08
Nodes (54): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, vfxLife(), startCharge(), updateCharge() (+46 more)

### Community 8 - "ref_node_test"
Cohesion: 0.05
Nodes (46): onPartyEvent(), summaryOf(), snapshotView(), DUO, DUNGEON, lobby(), start(), TRIO (+38 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.11
Nodes (35): count(), isObject(), isValidAccount(), SCHEMA_T3B, allKeys(), BACKUP_KEY, currentHeroes(), fail() (+27 more)

### Community 10 - "Game.js"
Cohesion: 0.10
Nodes (23): clearSlotData(), readAccount(), recordUnlocks(), Game, cleanName(), seedMounts(), applyOfflineRewards(), computeOfflineRewards() (+15 more)

### Community 11 - "Renderer.js"
Cohesion: 0.05
Nodes (96): Combattimento nelle spedizioni, Spedizioni: piante, Bauli, ingressi, getSettings(), allyAlpha(), drawAmbientWeather(), drawVignette(), drawAllies(), drawDowned() (+88 more)

### Community 12 - "DummySystem.js"
Cohesion: 0.28
Nodes (12): DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy(), practice() (+4 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.10
Nodes (42): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), syncFor(), crawl() (+34 more)

### Community 15 - "coopActions.js"
Cohesion: 0.14
Nodes (26): setSetting(), normalizeCode(), copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions(), PROFILE_ACTIONS, drawBossPreview() (+18 more)

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (31): Co-op: regole, clean(), encodeExplored(), isValidItem(), normalizeItem(), repairRelic(), saveGame(), readStash() (+23 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.31
Nodes (12): tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS, HORN, horns() (+4 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.08
Nodes (50): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+42 more)

### Community 19 - "dropRules.js"
Cohesion: 0.17
Nodes (23): bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick(), DRAG_THRESHOLD (+15 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.05
Nodes (39): wounded(), line(), stone(), foggy(), lit(), total(), newGame(), resetWorld() (+31 more)

### Community 22 - "brush.js"
Cohesion: 0.11
Nodes (34): Skill, barra e Parata, HOT, crescent(), FLAT, INK, TAU, force, novaHoly (+26 more)

### Community 23 - "HeroPreview.js"
Cohesion: 0.62
Nodes (5): drawClassPreview(), drawHeroPreview(), heroes, animateLobby(), animatePreviews()

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.14
Nodes (21): CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, ITEM_NAMES, LEGENDARY_POWERS (+13 more)

### Community 26 - "vfx-slice.mjs"
Cohesion: 0.08
Nodes (41): duo(), openDuo(), SPOT, ARENA, errors, openPage(), openStage(), sleep() (+33 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.12
Nodes (31): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, getDifficulty() (+23 more)

### Community 28 - "QuestTracker.js"
Cohesion: 0.17
Nodes (25): bountyHint(), eventHint(), pinnedBounty(), spawnHint(), towards(), isComplete(), campaignGuide(), guideLine() (+17 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.06
Nodes (25): dummy(), near(), refill(), run(), castAndRun(), powerGame(), targets(), both() (+17 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.11
Nodes (34): SKILL_BY_ID, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast() (+26 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "w2-events.test.js"
Cohesion: 0.12
Nodes (16): seedRandom(), begin(), eventGame(), fight(), slay(), spotOf(), classGame(), kingDuel() (+8 more)

### Community 33 - "$"
Cohesion: 0.10
Nodes (53): getXpProgress(), getCapacity(), updateHud(), ensureBannerEl(), showBanner(), bountySig(), renderCampPanel(), card() (+45 more)

### Community 34 - "RelicSystem.js"
Cohesion: 0.10
Nodes (43): AWAKENINGS, ENHANCE, enhanceCap(), getEnhanceCost(), isAwakeningStep(), nextEnhanceCap(), fine(), pc() (+35 more)

### Community 35 - "InputSystem.js"
Cohesion: 0.22
Nodes (20): toggleAuto(), autoSelection(), cancelSelection(), startSelection(), togglePin(), toggleProtectSpecial(), pushCommand(), dodgeDirection() (+12 more)

### Community 36 - "registry.js"
Cohesion: 0.07
Nodes (41): chevrons(), disc(), polar(), rim(), ringRim(), smoke(), consecrate, glyph() (+33 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.18
Nodes (24): stage(), at(), born, calm(), caster(), clashes, clock(), dash() (+16 more)

### Community 38 - "ViewState.js"
Cohesion: 0.06
Nodes (20): layoutFor(), ClientSession, setWorld(), Interpolation, Prediction, applyDelta(), applyState(), chargeOf() (+12 more)

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.08
Nodes (34): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, EXPEDITIONS, PARTY, diffFolders() (+26 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.15
Nodes (30): stackMult(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, callAdds(), cast(), towers(), updateBoss() (+22 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (16): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+8 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (54): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), FACILITIES, FORGE, STATION_COSTS, STATIONS (+46 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.06
Nodes (67): DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET, RIME (+59 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.08
Nodes (73): Classi e combo, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), applyBleed() (+65 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 48 - "poly"
Cohesion: 0.16
Nodes (38): at(), blades(), crystal(), halo(), PARRY_SHAPES, shield(), arrow(), beatOf() (+30 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.14
Nodes (25): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), boardMult() (+17 more)

### Community 51 - "ZoneSystem.js"
Cohesion: 0.16
Nodes (12): distToSegment(), generateWorld(), isReserved(), assert(), duel(), lair(), LAIRS, DRAGONS (+4 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), eventState(), FLAT (+8 more)

### Community 53 - "WardrobeSection.js"
Cohesion: 0.18
Nodes (18): HIDDEN, lookName(), parseLook(), lookSvg(), build(), lookFor(), options, resolved (+10 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), PROTOCOL (+2 more)

### Community 55 - "getZone"
Cohesion: 0.17
Nodes (26): contentLevel(), canFightBoss(), MOVE_KEYS, pickGoal(), bossGuide(), entranceZone(), expeditionGuide(), guideFor() (+18 more)

### Community 56 - "balance-bench.mjs"
Cohesion: 0.13
Nodes (13): CLASSES, DRAGONS, EXPEDITIONS, main(), mean(), MODES, REGIONS, measureSkills() (+5 more)

### Community 57 - "TerrainRenderer.js"
Cohesion: 0.04
Nodes (67): RNG, WORLD_SIZE, DIFFICULTY_THEMES, LANDSCAPES, setupInteractables(), LEASH, drawDifficultyGround(), drawDifficultyProps() (+59 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.15
Nodes (22): AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS, isLook(), KNOWN, LOOK_CATALOG (+14 more)

### Community 60 - "getClass"
Cohesion: 0.22
Nodes (19): getClass(), CHAIN, CLASS_SKILLS, branchPoints(), carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos() (+11 more)

### Community 61 - "vfx-catalog.mjs"
Cohesion: 0.14
Nodes (16): FIELD, frameTimes(), ms(), OVERLAPS, rank(), cell(), CLIP, compare() (+8 more)

### Community 62 - "clamp"
Cohesion: 0.19
Nodes (18): clamp(), debris(), LENGTH, LOOKS, memory, paint(), track(), trail() (+10 more)

### Community 63 - "OffscreenArrows.js"
Cohesion: 0.31
Nodes (8): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER, smooth(), drawObjectiveArrow()

### Community 64 - "HeroImport.js"
Cohesion: 0.29
Nodes (10): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), createStorage() (+2 more)

### Community 65 - "saveGame"
Cohesion: 0.13
Nodes (22): moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, clearBuffs, canSyncMax() (+14 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.12
Nodes (41): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+33 more)

### Community 67 - "Effects.js"
Cohesion: 0.09
Nodes (34): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+26 more)

### Community 68 - "classes.js"
Cohesion: 0.24
Nodes (11): ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, LOADOUT_SIZE, SPEC_GATES, MAGE_SPECS (+3 more)

### Community 69 - "vfx-catalog.test.js"
Cohesion: 0.13
Nodes (18): AGES, ALL, at, CALM, draw(), FIELDS, FLYING, GRADIENT (+10 more)

### Community 70 - "bible.js"
Cohesion: 0.15
Nodes (26): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+18 more)

### Community 71 - "BuffSystem.js"
Cohesion: 0.16
Nodes (13): buff(), BUFF_CATEGORY_RANK, BUFFS, ageSources(), excessOverOwn(), highest(), settle(), TEAM_CAPPED (+5 more)

### Community 72 - "GameState.js"
Cohesion: 0.21
Nodes (15): STARTER_ITEM, emptyAccount(), loadAccount(), createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid() (+7 more)

### Community 73 - "AccountStore.js"
Cohesion: 0.06
Nodes (19): STATION_IDS, changed(), running(), quiet, sound, store, click(), el() (+11 more)

### Community 74 - "glow.js"
Cohesion: 0.18
Nodes (16): Profili visivi: terreno, luce e atmosfera, DUNGEON, calm(), drawDrift(), drawMist(), drawPuffs(), SHAPES, wrap() (+8 more)

### Community 75 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.13
Nodes (17): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+9 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "PartyHooks.js"
Cohesion: 0.10
Nodes (28): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), applySync(), knockDown() (+20 more)

### Community 78 - "gallery-pages.js"
Cohesion: 0.07
Nodes (47): CHAPTERS, getChapter(), HUNTER, DRAGON_SHAPES, drawDragon(), poly(), impactPunch(), drawKing() (+39 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.12
Nodes (33): ROOM_SIZE, isDifficultyUnlocked(), NAME_MAX, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml() (+25 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.10
Nodes (40): applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor() (+32 more)

### Community 81 - "shade"
Cohesion: 0.14
Nodes (18): INK, shade(), SKIN, STROKE, body(), leg(), MOUNT_PARTS, mountEntries() (+10 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.07
Nodes (61): Mosse anti-kite, FIXED_STEP_MS, DODGE, BRAKE, attackReach(), getAttack(), isHoldingFire(), isRanged() (+53 more)

### Community 83 - "textures.js"
Cohesion: 0.10
Nodes (36): bounds(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint(), trace() (+28 more)

### Community 84 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 85 - "vfx-fingerprints.test.js"
Cohesion: 0.20
Nodes (11): AGES, at, FILE, MARKS, paint(), plain(), prints(), recorder() (+3 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "scene/ground.js"
Cohesion: 0.10
Nodes (50): cobble(), drawPool(), drawStream(), inBed(), island(), palm(), river(), STREAMS (+42 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.09
Nodes (33): HEADROOM, lifted(), RUNE, setColors(), setLight(), setHelm(), gemOf(), metal() (+25 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 92 - "dungeonLayouts.js"
Cohesion: 0.10
Nodes (20): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+12 more)

### Community 93 - "rains.js"
Cohesion: 0.28
Nodes (7): arrow(), arrowField(), fireLook, frac(), mireLook, rainFire, rainMire

### Community 94 - "WorldMap.js"
Cohesion: 0.19
Nodes (17): riskOf(), HOME_PORTAL, PORTAL_BY_ID, PORTALS, bossLine(), follower(), found(), links() (+9 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.09
Nodes (61): Eventi di Zona, Gear visibile e Guardaroba, Loot per classe e Poteri, ITEM_LEVEL_SCALING, RARITY_ORDER, MILESTONE_BY_ID, MILESTONES, SURVIVAL (+53 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (31): BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE, VETERANS (+23 more)

### Community 98 - "items.js"
Cohesion: 0.16
Nodes (11): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, ITEM_LORE, NEVER_SALVAGE_RARITIES (+3 more)

### Community 99 - "progress-bench.mjs"
Cohesion: 0.23
Nodes (12): BANDS, CLASSES, main(), MARKS, mean(), round1(), worker(), bestZone() (+4 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "MountSystem.js"
Cohesion: 0.19
Nodes (20): LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, canBuyMount(), dismount(), heroMounts() (+12 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.16
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 105 - "meteor.js"
Cohesion: 0.14
Nodes (24): blend(), cracks(), flash(), seedOf(), star(), jagged(), noise(), feathers() (+16 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.21
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "BuffSystem.js"
Cohesion: 0.08
Nodes (9): onReward(), createContext(), emptyOutbox(), HERO_FIELDS, pluck(), LagComp, rewindTicks(), Party (+1 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "CombatSystem.js"
Cohesion: 0.14
Nodes (35): CRIT_MULT, STAGGER, SET_TUNING, OBELISK, emitCombatEvent(), dropGold(), killMob(), zoneCoins() (+27 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.17
Nodes (17): add(), CARVED, drawBuffGround(), drawBuffOver(), drawShieldShell(), drawTrail(), makeSprite(), readVisuals() (+9 more)

### Community 111 - "MinimapRenderer.js"
Cohesion: 0.06
Nodes (71): Esplorazione e guida di Campagna, EXPEDITION_BY_ID, landscapeOf(), ALLY_LIGHT, BYTES, CELL, cellOf(), exploreRegion() (+63 more)

### Community 112 - "getClass"
Cohesion: 0.16
Nodes (29): formatShort(), getActiveSkillMilestones(), getAutoRank(), getGearSkillBonus(), getSkillEffectiveness(), patch(), resolveSkill(), variantOf() (+21 more)

### Community 113 - "auras.js"
Cohesion: 0.14
Nodes (17): auraArcane, auraFire, auraHaste, auraHoly, auraIron, AURAS, auraWar, flat() (+9 more)

### Community 114 - "talents/index.js"
Cohesion: 0.24
Nodes (16): ARCHER_BASE, MAGE_BASE, ARCHER_TREE, CLERIC_TREE, branch(), BRANCH_MAX_POINTS, buildTree(), choice() (+8 more)

### Community 115 - "data/zones.js"
Cohesion: 0.21
Nodes (9): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE (+1 more)

### Community 116 - "CoopGame"
Cohesion: 0.15
Nodes (3): applyCommand(), CoopGame, onManualCommand()

### Community 117 - "RoleModal.js"
Cohesion: 0.13
Nodes (29): Regole di bilanciamento (numeri in `data/balance.js`), PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+21 more)

### Community 118 - "config.js"
Cohesion: 0.05
Nodes (44): referenceStat(), ASH_MARK, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, endgameScale() (+36 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.04
Nodes (94): doc(), headKey(), HERO_ENTRIES, buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey() (+86 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "parries.js"
Cohesion: 0.31
Nodes (6): burstOf(), clang(), isParryRing(), LOOKS, MARKS, PARRIES

### Community 125 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "landscape.js"
Cohesion: 0.27
Nodes (5): DESERTO_LANDSCAPE, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE

### Community 127 - "DungeonInteract.js"
Cohesion: 0.20
Nodes (17): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, hasBuff() (+9 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "coopMechanics.js"
Cohesion: 0.19
Nodes (15): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+7 more)

### Community 130 - "Sound.js"
Cohesion: 0.33
Nodes (6): noise, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 131 - "worldManifest.js"
Cohesion: 0.13
Nodes (16): Sopravvivenza, Destrieri, Combo, dummy(), house(), tent(), bale(), COAT, HAY, stable() (+8 more)

### Community 133 - "fase2-visual.mjs"
Cohesion: 0.07
Nodes (31): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+23 more)

### Community 134 - "visual-dungeons.test.js"
Cohesion: 0.28
Nodes (5): inside(), recorder(), rgb(), unlit(), withCanvas()

### Community 136 - "Settings.js"
Cohesion: 0.10
Nodes (24): clean(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY, TOGGLE_SETTINGS (+16 more)

### Community 137 - "InteractionSystem.js"
Cohesion: 0.14
Nodes (24): ACTIVE, HANDLERS, campSpots(), REVIVE, resetMeter(), togglePractice(), interactables(), arrive() (+16 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.46
Nodes (14): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+6 more)

### Community 139 - "formatNumber"
Cohesion: 0.08
Nodes (47): Grafica (tema dark fantasy), formatNumber(), UNITS, AFFIXES, ITEM_SLOTS, RARITIES, CP_BANDS, MASTERY (+39 more)

### Community 140 - "DummyPanel.js"
Cohesion: 0.48
Nodes (6): readMeter(), dummyDistance(), renderDummyPanel(), skeleton(), sourceName(), SOURCES

### Community 141 - "FxRenderer.js"
Cohesion: 0.57
Nodes (6): circle(), drawFx(), drawPillar(), drawShards(), drawSparks(), shardColor()

### Community 142 - "wardrobeActions.js"
Cohesion: 0.62
Nodes (6): apply(), canRestyle(), resetTransmog(), setTransmog(), toggleHelm(), wardrobeActions()

### Community 143 - "visual-biomes.test.js"
Cohesion: 0.23
Nodes (9): all(), APPROVED, drawAirOf(), gameIn(), NEW, plain(), recorder(), view() (+1 more)

### Community 144 - "BuffHud.js"
Cohesion: 0.27
Nodes (11): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), secondsLabel(), secondsLeft() (+3 more)

### Community 145 - "frost.js"
Cohesion: 0.40
Nodes (4): brute(), BRUTE_POINTS, rime(), RIME_POINTS

### Community 149 - "scene/index.js"
Cohesion: 0.21
Nodes (8): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook()

### Community 150 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 151 - "coopNet.js"
Cohesion: 0.12
Nodes (8): InputBuffer, newToken(), CLASS_ROLE, CODE_ALPHABET, CODE_LENGTH, PING_KINDS, TEAM_STASH_SIZE, TEAM_TP

### Community 152 - "Revive.js"
Cohesion: 0.40
Nodes (9): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), createDodgeState() (+1 more)

### Community 154 - "Room.js"
Cohesion: 0.14
Nodes (20): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf(), lookOfHero() (+12 more)

### Community 155 - "zone.js"
Cohesion: 0.19
Nodes (12): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), creature() (+4 more)

### Community 156 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 160 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 162 - "gallery-gear.js"
Cohesion: 0.43
Nodes (7): SET_LOOKS, cell(), gear(), plus(), rows, sets, SLOTS

### Community 167 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `RNG` connect `TerrainRenderer.js` to `Renderer.js`, `ClassLoot.js`, `SpawnSystem.js`, `RelicSystem.js`, `CampPanel.js`, `BountySystem.js`, `ZoneSystem.js`, `protocol.js`, `saveGame`, `DungeonSystem.js`, `GameState.js`, `scene/ground.js`, `LootSystem.js`, `DungeonInteract.js`, `Sound.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._
- **Why does `ClientSession` connect `ViewState.js` to `coopController.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08773784355179703 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game.js` to `coopController.js`, `main.js`, `Game.js`, `ZoneSystem.js`, `HeroImport.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `LootSystem.js`, `BuffSystem.js`, `MinimapRenderer.js`, `CoopGame`, `worldManifest.js`, `Room.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09141981613891727 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041979949874686714 - nodes in this community are weakly interconnected._