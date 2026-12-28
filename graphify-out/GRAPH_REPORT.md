# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 688 files · ~375,211 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4717 nodes · 17257 edges · 171 communities (158 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 420 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de97d11a`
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
- GameState.js
- Renderer.js
- DummySystem.js
- package.json
- Game.js
- DungeonPanel.js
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
- skill-visual.mjs
- SpawnSystem.js
- HeroSystem.js
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- ReforgeSystem.js
- $
- RelicSystem.js
- MobMoves.js
- signatures/cleric.js
- explore-ai-visual.mjs
- ClientSession
- visual-slice-shots.mjs
- DungeonRooms.js
- ManualAutoCast.js
- CampSystem.js
- addRing
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
- poly
- BountySystem.js
- icons/README.md
- CoopGame.js
- Snapshot.js
- MigrationTappa4.js
- protocol.js
- getZone
- AccountStore.js
- RNG
- HeroRenderer.js
- Rooms
- getClass
- dungeons.js
- hash
- .render
- AccountStore.js
- saveGame
- DungeonSystem.js
- Effects.js
- classes.js
- HeroStats.js
- bible.js
- ViewState.js
- lairs.js
- store
- TerrainRenderer.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- gear-visual.mjs
- refreshHeroStats
- gallery-pages.js
- roomSummary.js
- InventorySystem.js
- shade
- DungeonLayout.js
- DungeonRenderer.js
- ExploreSystem.js
- novas.js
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
- textures.js
- InventoryTab.js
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
- strikes.js
- talents/index.js
- data/zones.js
- CoopGame
- RoleModal.js
- balance.js
- TeamStash
- Sound
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- SkillVfxRenderer.js
- skillMastery/index.js
- landscape.js
- DungeonInteract.js
- kite-bench.mjs
- coopMechanics.js
- Prediction
- worldManifest.js
- SoundSkills.js
- fase2-visual.mjs
- skill-visual.mjs
- ClientSession.js
- getSettings
- InteractionSystem.js
- HeroRenderer.js
- formatNumber
- sprite-gallery.js
- pacing-economy.test.js
- weaponsMelee.js
- visual-biomes.test.js
- BuffHud.js
- StashPanel.js
- fase3a-visual.mjs
- SurvivalSystem.js
- shadows.js
- WorldSystem.js
- gear-render.test.js
- InputBuffer
- Revive.js
- DungeonProps.js
- config.js
- zone.js
- RuinMobShapes.js
- biomeGround.js
- MemoryNetwork
- scripts
- tactical.js
- CampPanel.js
- gallery-gear.js
- step2a.test.js
- step8.test.js
- mobEntries
- desert.js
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
8. `refreshHeroStats()` - 67 edges
9. `restoreRandom()` - 63 edges
10. `addFloatingText()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Co-op: regole` --references--> `clearSlotData()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/AccountStore.js
- `Co-op: regole` --references--> `receiveBuff()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/BuffSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/BossDirector.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/BossDirector.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonRooms.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonRooms.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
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
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`

## Communities (171 total, 13 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.13
Nodes (25): AUTOSAVE_SECONDS, exploreDungeon(), updateExplore(), legacyHeroUid(), sanitizePortals(), saveGame(), healthUrl(), normalizeServer() (+17 more)

### Community 2 - "icons.js"
Cohesion: 0.10
Nodes (63): makeKit(), accent(), art(), disc(), dot(), flat(), glow(), grad() (+55 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (35): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop (+27 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "render/juice.js"
Cohesion: 0.16
Nodes (19): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFx() (+11 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.07
Nodes (61): endgameScale(), INVENTORY_SIZE, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, DUNGEON_SET_LORE, DUNGEON_SETS (+53 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.10
Nodes (51): startCharge(), updateCharge(), areaAttack(), blockedAt(), sees(), volley(), aim(), giveShield() (+43 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (45): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+37 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.14
Nodes (31): setSetting(), SCHEMA_T3B, allKeys(), BACKUP_KEY, exportSave(), fail(), heroList(), importSave() (+23 more)

### Community 10 - "GameState.js"
Cohesion: 0.11
Nodes (13): STARTER_ITEM, createAutoState(), createBuffState(), createEnhanceState(), Game, initState(), newHeroUid(), createLootFeed() (+5 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (74): Combattimento nelle spedizioni, Profili visivi: terreno, luce e atmosfera, Spedizioni: piante, Bauli, ingressi, EXPEDITION_BY_ID, allyAlpha(), drawAllies(), drawDowned(), drawLabel() (+66 more)

### Community 12 - "DummySystem.js"
Cohesion: 0.22
Nodes (15): DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy(), dummyDistance() (+7 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+10 more)

### Community 14 - "Game.js"
Cohesion: 0.12
Nodes (32): pickTarget(), updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), syncFor() (+24 more)

### Community 15 - "DungeonPanel.js"
Cohesion: 0.30
Nodes (13): canEnterDungeon(), isCleared(), isUnlocked(), cpHtml(), detailHtml(), drawBossPreview(), partyHtml(), defaultSelection() (+5 more)

### Community 16 - "saveGame"
Cohesion: 0.15
Nodes (33): isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done(), readStash(), refuse() (+25 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.18
Nodes (18): SKIN, tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS, HORN (+10 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (39): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, slotKeys(), STALE, sanitizeBestiary() (+31 more)

### Community 19 - "dropRules.js"
Cohesion: 0.16
Nodes (24): STASH_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.05
Nodes (33): newGame(), resetWorld(), restoreRandom(), field(), ready(), click(), el(), elements (+25 more)

### Community 22 - "brush.js"
Cohesion: 0.09
Nodes (40): aura(), AURAS, chevron(), cross(), hexagon(), plates(), rising(), clamp() (+32 more)

### Community 23 - "HeroPreview.js"
Cohesion: 0.62
Nodes (5): drawClassPreview(), drawHeroPreview(), heroes, animateLobby(), animatePreviews()

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.14
Nodes (21): CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, ITEM_NAMES, RARITY_ORDER (+13 more)

### Community 26 - "skill-visual.mjs"
Cohesion: 0.15
Nodes (22): stage(), duo(), openDuo(), SPOT, ARENA, errors, openPage(), openStage() (+14 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.16
Nodes (20): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, makeElite(), pickAffixes(), rollElite(), dropZoneEvent() (+12 more)

### Community 28 - "HeroSystem.js"
Cohesion: 0.09
Nodes (42): DODGE, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+34 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.07
Nodes (27): quiet, dummy(), near(), refill(), run(), castAndRun(), powerGame(), targets() (+19 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.11
Nodes (34): SKILL_SCALING, SKILL_BY_ID, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS (+26 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "ReforgeSystem.js"
Cohesion: 0.15
Nodes (15): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), canReforge(), changed(), getReforgeCost(), resolveReforge() (+7 more)

### Community 33 - "$"
Cohesion: 0.09
Nodes (55): MASTERY, getXpProgress(), getCapacity(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner() (+47 more)

### Community 34 - "RelicSystem.js"
Cohesion: 0.10
Nodes (40): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, STATIONS, TRANSMUTE, fine() (+32 more)

### Community 35 - "MobMoves.js"
Cohesion: 0.09
Nodes (34): BRAKE, DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET (+26 more)

### Community 36 - "signatures/cleric.js"
Cohesion: 0.13
Nodes (21): streaks(), INK, rim(), consecrate, ARCHETYPES, STYLE_FIELDS, deadshot, deluge (+13 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.19
Nodes (23): at(), born, calm(), caster(), clashes, clock(), dash(), DUNES (+15 more)

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.16
Nodes (20): args, at(), crypt(), danger(), DANGER, dungeon(), duoIn(), fight() (+12 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.15
Nodes (29): stackMult(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, callAdds(), cast(), towers(), updateBoss() (+21 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 42 - "CampSystem.js"
Cohesion: 0.31
Nodes (16): chooseBlessing(), applyWarmth(), canUpgradeStation(), canUseCamp, openStation(), stationLevel(), updateCamp(), upgradeCost() (+8 more)

### Community 43 - "addRing"
Cohesion: 0.15
Nodes (36): applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), getDodge(), isInvulnerable(), startDodge(), updateDodgeCharges() (+28 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.09
Nodes (60): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun(), bleedTick() (+52 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (48): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+40 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 48 - "poly"
Cohesion: 0.24
Nodes (21): Skill, barra e Parata, chunk(), ink(), poly(), flameTail(), streak(), tongue(), beam() (+13 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.09
Nodes (47): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), ZONES (+39 more)

### Community 51 - "CoopGame.js"
Cohesion: 0.24
Nodes (11): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), importHero(), createStorage() (+3 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.25
Nodes (17): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState(), due(), eventState() (+9 more)

### Community 53 - "MigrationTappa4.js"
Cohesion: 0.14
Nodes (21): Esplorazione e guida di Campagna, LEGACY_QUEST_IDS, MILESTONES, emptyTransmog(), sanitizeTransmog(), BYTES, CELL, cellOf() (+13 more)

### Community 54 - "protocol.js"
Cohesion: 0.16
Nodes (8): attachSockets(), MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub(), WsTransport

### Community 55 - "getZone"
Cohesion: 0.13
Nodes (35): contentLevel(), ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), bossGuide(), campaignGuide(), entranceZone() (+27 more)

### Community 56 - "AccountStore.js"
Cohesion: 0.04
Nodes (48): line(), stone(), assert(), duel(), lair(), LAIRS, DRAGONS, FILES (+40 more)

### Community 57 - "RNG"
Cohesion: 0.09
Nodes (19): RNG, WORLD_SIZE, DIFFICULTY_THEMES, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette() (+11 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.11
Nodes (37): Gear visibile e Guardaroba, lookOfHero(), AURA_STEPS, auraStage(), bandOf(), BANDS, isLook(), KNOWN (+29 more)

### Community 60 - "getClass"
Cohesion: 0.24
Nodes (17): LOADOUT_SIZE, SPEC_GATES, carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout(), syncLoadout() (+9 more)

### Community 61 - "dungeons.js"
Cohesion: 0.11
Nodes (19): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_MODES, EXPEDITIONS, PARTY, FIELD (+11 more)

### Community 62 - "hash"
Cohesion: 0.15
Nodes (14): cracks(), banner, circle(), floor(), storm, vortex, cone, tongues() (+6 more)

### Community 63 - ".render"
Cohesion: 0.08
Nodes (24): PING_KINDS, drawAmbientWeather(), drawVignette(), angles, drawOffscreenArrows(), edgePoint(), ICON, INSET (+16 more)

### Community 64 - "AccountStore.js"
Cohesion: 0.11
Nodes (35): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), SAVE_KEY (+27 more)

### Community 65 - "saveGame"
Cohesion: 0.13
Nodes (23): moveParty(), ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK (+15 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.13
Nodes (38): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+30 more)

### Community 67 - "Effects.js"
Cohesion: 0.12
Nodes (21): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+13 more)

### Community 68 - "classes.js"
Cohesion: 0.17
Nodes (16): buff(), BUFF_CATEGORY_RANK, BUFFS, ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE (+8 more)

### Community 69 - "HeroStats.js"
Cohesion: 0.13
Nodes (34): GOLD_GROWTH, FORGE, AWAKENINGS, ENHANCE, enhanceCap(), getEnhanceCost(), isAwakeningStep(), nextEnhanceCap() (+26 more)

### Community 70 - "bible.js"
Cohesion: 0.18
Nodes (22): CLASS_COLORS, body(), cape(), quiver(), bandCape(), pauldrons(), body(), cape() (+14 more)

### Community 71 - "ViewState.js"
Cohesion: 0.27
Nodes (15): decodeLook(), layoutFor(), setWorld(), applyState(), chargeOf(), newAlly(), newMob(), parryOf() (+7 more)

### Community 72 - "lairs.js"
Cohesion: 0.14
Nodes (29): BORDER, BORDER_ALPHA, drawLair(), drawReach(), ICE, PAINTERS, shard(), solid() (+21 more)

### Community 73 - "store"
Cohesion: 0.08
Nodes (15): seedRandom(), store, begin(), eventGame(), fight(), slay(), spotOf(), dungeonRun() (+7 more)

### Community 74 - "TerrainRenderer.js"
Cohesion: 0.13
Nodes (25): landscapeOf(), sceneTheme(), drawRuinNode(), drawTent(), outdoorGlows(), regionGlows(), sprites, isLit() (+17 more)

### Community 75 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.15
Nodes (15): Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Sprite (mondo di gioco) (+7 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.16
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "refreshHeroStats"
Cohesion: 0.07
Nodes (45): Architettura dei moduli (`src/`), cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus() (+37 more)

### Community 78 - "gallery-pages.js"
Cohesion: 0.09
Nodes (37): CHAPTERS, getChapter(), DRAGON_SHAPES, drawDragon(), poly(), impactPunch(), drawKing(), drawMob() (+29 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.13
Nodes (31): referenceStat(), getClass(), ROOM_SIZE, listSlots(), formatCode(), heroChoices(), menuHtml(), renderCoopLobby() (+23 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.08
Nodes (51): Buff, zaino e Auto-Cast, AUTO_SALVAGE_RARITIES, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets() (+43 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.14
Nodes (28): Mosse anti-kite, setupInteractables(), allPillars(), around(), blocker(), cache, ends(), hops() (+20 more)

### Community 83 - "DungeonRenderer.js"
Cohesion: 0.21
Nodes (17): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+9 more)

### Community 84 - "ExploreSystem.js"
Cohesion: 0.16
Nodes (24): ALLY_LIGHT, isKnown(), isPartSeen(), nextUnseenRoom(), drawDungeonPlan(), elementColor(), accent(), collectLights() (+16 more)

### Community 85 - "novas.js"
Cohesion: 0.15
Nodes (21): TAU, GLYPHS, passedOf(), star(), strength(), blot(), fissures(), front() (+13 more)

### Community 86 - "Room"
Cohesion: 0.16
Nodes (8): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor(), isDifficultyUnlocked(), recordUnlocks()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "scene/ground.js"
Cohesion: 0.15
Nodes (36): cobble(), drawPool(), drawStream(), inBed(), island(), palm(), river(), STREAMS (+28 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.15
Nodes (16): setColors(), setLight(), setHelm(), gemOf(), metal(), ornaments(), bow(), BOW_RUNES (+8 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "MapPanel.js"
Cohesion: 0.12
Nodes (26): Grafica (tema dark fantasy), profileOf(), bestiaryHtml(), tintOf(), scopeHtml(), difficultyHtml(), scopeTag(), BEAST_SVGS (+18 more)

### Community 92 - "dungeonLayouts.js"
Cohesion: 0.10
Nodes (20): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+12 more)

### Community 93 - "rains.js"
Cohesion: 0.33
Nodes (8): arrow(), arrowField(), fireLook, frac(), passedOf(), rain(), rainFire, rainMire

### Community 94 - "WorldMap.js"
Cohesion: 0.19
Nodes (17): zoneLevels(), HOME_PORTAL, PORTAL_BY_ID, PORTALS, bossLine(), follower(), found(), links() (+9 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.10
Nodes (56): Eventi di Zona, Loot per classe e Poteri, Regole di bilanciamento (numeri in `data/balance.js`), getXpForLevel(), MILESTONE_BY_ID, updateAccount(), bountyGold(), stampClass() (+48 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.11
Nodes (36): BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE (+28 more)

### Community 98 - "textures.js"
Cohesion: 0.17
Nodes (19): fillPattern(), paintBase(), axis(), canvasOf(), clouds, cloudTile(), detailTile(), DIRT (+11 more)

### Community 99 - "InventoryTab.js"
Cohesion: 0.31
Nodes (8): GEAR_PRESETS, ITEM_SLOTS, dollColumn(), inventoryTabHtml(), LEFT_SLOTS, presetsHtml(), relicCell(), RIGHT_SLOTS

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "MountSystem.js"
Cohesion: 0.17
Nodes (22): Sopravvivenza, Destrieri, Combo, LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, canBuyMount(), dismount() (+14 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.16
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "defs.js"
Cohesion: 0.17
Nodes (12): LEATHER, STEEL, GILT, IRON, RUNE, BACKGROUNDS, HALOS, ICON_DEFS (+4 more)

### Community 105 - "meteor.js"
Cohesion: 0.15
Nodes (16): blend(), seedOf(), feathers(), motes(), along(), BACK, DIST, flame() (+8 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.19
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "BuffSystem.js"
Cohesion: 0.08
Nodes (12): addThreat(), dist(), healThreat(), roleFactor(), taunt(), onReward(), LagComp, rewindTicks() (+4 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "CombatSystem.js"
Cohesion: 0.14
Nodes (34): STAGGER, OBELISK, emitCombatEvent(), dropGold(), killMob(), zoneCoins(), openChest(), present() (+26 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.25
Nodes (13): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+5 more)

### Community 111 - "MinimapRenderer.js"
Cohesion: 0.13
Nodes (28): GRID, drawFog(), FOG, paintMask(), paintVeil(), trace(), updateFog(), veil (+20 more)

### Community 112 - "getClass"
Cohesion: 0.18
Nodes (23): CHAIN, activeData(), comboPreview(), leaves(), synergies(), branchPoints(), getGearSkillBonus(), getSkillEffectiveness() (+15 more)

### Community 113 - "strikes.js"
Cohesion: 0.15
Nodes (17): HOT, blade(), bladePath(), bolt(), ribbon(), spine(), add(), glow() (+9 more)

### Community 114 - "talents/index.js"
Cohesion: 0.28
Nodes (14): ARCHER_TREE, CLERIC_TREE, branch(), BRANCH_MAX_POINTS, buildTree(), choice(), fx(), HYBRID_MIN_POINTS (+6 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "CoopGame"
Cohesion: 0.17
Nodes (3): Co-op: regole, RoomSim, CoopGame

### Community 117 - "RoleModal.js"
Cohesion: 0.15
Nodes (25): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+17 more)

### Community 118 - "balance.js"
Cohesion: 0.10
Nodes (20): ASH_MARK, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, LEVEL_DELTA (+12 more)

### Community 119 - "TeamStash"
Cohesion: 0.28
Nodes (3): clean(), TeamStash, validId()

### Community 120 - "Sound"
Cohesion: 0.15
Nodes (7): noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.05
Nodes (90): FACILITIES, AURA_COLORS, doc(), headKey(), HERO_ENTRIES, lookSvg(), buildSvg(), MANIFEST (+82 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "SkillVfxRenderer.js"
Cohesion: 0.19
Nodes (19): drawGroundVfx(), drawMarks(), hasAirVfx(), isFieldVfx(), pass(), SHAKE, signatureShake(), wait() (+11 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "landscape.js"
Cohesion: 0.12
Nodes (10): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE, ROAD_DRIFT, NODES (+2 more)

### Community 127 - "DungeonInteract.js"
Cohesion: 0.11
Nodes (18): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, ELITE (+10 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "coopMechanics.js"
Cohesion: 0.16
Nodes (17): rescaleParty(), scaleMobs(), AGGRO, CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC (+9 more)

### Community 131 - "worldManifest.js"
Cohesion: 0.17
Nodes (16): STROKE, dummy(), house(), tent(), bale(), COAT, HAY, stable() (+8 more)

### Community 132 - "SoundSkills.js"
Cohesion: 0.16
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 133 - "fase2-visual.mjs"
Cohesion: 0.14
Nodes (14): createHttp(), fileFor(), TYPES, chrome, connect(), errors, http, last (+6 more)

### Community 134 - "skill-visual.mjs"
Cohesion: 0.17
Nodes (14): AHEAD, capture(), classOf(), comma(), field(), framesOf(), match(), MOMENTS (+6 more)

### Community 135 - "ClientSession.js"
Cohesion: 0.14
Nodes (7): Interpolation, PROTOCOL, applyDelta(), decay(), place(), updateViewFrame(), updateTimers()

### Community 136 - "getSettings"
Cohesion: 0.09
Nodes (31): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+23 more)

### Community 137 - "InteractionSystem.js"
Cohesion: 0.10
Nodes (45): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), teleportWait() (+37 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.32
Nodes (19): HIDDEN, parseLook(), drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse() (+11 more)

### Community 139 - "formatNumber"
Cohesion: 0.16
Nodes (21): formatNumber(), formatShort(), UNITS, readMeter(), holdEntry(), renderDummyPanel(), skeleton(), sourceName() (+13 more)

### Community 140 - "sprite-gallery.js"
Cohesion: 0.14
Nodes (9): CLASSES, PARRY_SHAPES, canvas, cells, ctx, gear(), icons(), page (+1 more)

### Community 141 - "pacing-economy.test.js"
Cohesion: 0.18
Nodes (5): foggy(), lit(), total(), CHAIN, range()

### Community 142 - "weaponsMelee.js"
Cohesion: 0.19
Nodes (11): centered(), GUARDS, HEADS, mace(), MACE_SIZES, MACES, RUNES, sword() (+3 more)

### Community 143 - "visual-biomes.test.js"
Cohesion: 0.21
Nodes (9): all(), APPROVED, drawAirOf(), gameIn(), NEW, plain(), recorder(), view() (+1 more)

### Community 144 - "BuffHud.js"
Cohesion: 0.22
Nodes (11): compare(), listActiveBuffs(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+3 more)

### Community 145 - "StashPanel.js"
Cohesion: 0.25
Nodes (12): setDifficulty(), resetSignatures(), resetDungeonUi(), lobbyActions(), resetHeroUi(), selectTab(), grid(), keyOf() (+4 more)

### Community 146 - "fase3a-visual.mjs"
Cohesion: 0.21
Nodes (11): chrome, connect(), errors, http, last, openPage(), profile, rooms (+3 more)

### Community 147 - "SurvivalSystem.js"
Cohesion: 0.36
Nodes (8): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), sanitizeSurvival(), pc(), survivalTooltip()

### Community 148 - "shadows.js"
Cohesion: 0.31
Nodes (10): paintShadows(), blob(), blobs, canvasOf(), castShape(), contact(), offsetShape(), setLight() (+2 more)

### Community 149 - "WorldSystem.js"
Cohesion: 0.06
Nodes (26): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook() (+18 more)

### Community 150 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 151 - "InputBuffer"
Cohesion: 0.22
Nodes (3): InputBuffer, cardOf(), newToken()

### Community 152 - "Revive.js"
Cohesion: 0.38
Nodes (9): campWipe(), channelTime(), helpersOf(), isWiped(), respawnAtCamp(), revive(), standUp(), updateRevive() (+1 more)

### Community 153 - "DungeonProps.js"
Cohesion: 0.38
Nodes (9): chord(), drawChest(), drawEntrances(), drawInteractables(), drawLabel(), drawShrine(), labelSpot(), plate() (+1 more)

### Community 154 - "config.js"
Cohesion: 0.08
Nodes (29): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, closeSockets, http (+21 more)

### Community 155 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 156 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 157 - "biomeGround.js"
Cohesion: 0.29
Nodes (4): drawBiomeGround(), PAINTERS, spot(), tones()

### Community 159 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, server, smoke:coop, test

### Community 160 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 161 - "CampPanel.js"
Cohesion: 0.38
Nodes (6): BODIES, bonusText(), fireHtml(), NEXT, pc(), SHARED

### Community 162 - "gallery-gear.js"
Cohesion: 0.52
Nodes (6): cell(), gear(), plus(), rows, sets, SLOTS

### Community 165 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 166 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

### Community 167 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ClientSession` connect `ClientSession` to `coopController.js`, `Prediction`, `ClientSession.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0730804810360777 - nodes in this community are weakly interconnected._
- **Why does `Party` connect `BuffSystem.js` to `CoopGame.js`, `refreshHeroStats`, `config.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1268939393939394 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `formatNumber` to `render/juice.js`, `ItemCard.js`, `DungeonPanel.js`, `HeroSystem.js`, `$`, `CampSystem.js`, `addRing`, `ComboSystem.js`, `BountySystem.js`, `DungeonSystem.js`, `Effects.js`, `HeroStats.js`, `refreshHeroStats`, `roomSummary.js`, `InventorySystem.js`, `LootSystem.js`, `InventoryTab.js`, `MountSystem.js`, `CombatSystem.js`, `RoleModal.js`, `BuffHud.js`, `CampPanel.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09658002735978112 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04170324846356453 - nodes in this community are weakly interconnected._