# Graph Report - Test_g  (2026-12-29)

## Corpus Check
- 738 files · ~454,473 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 5345 nodes · 19611 edges · 162 communities (156 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 461 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96b3abbe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- motifs.js
- main.js
- palette.js
- vfx-catalog.test.js
- formatNumber
- CombatSystem.js
- ref_node_assert
- SaveTransfer.js
- GameState.js
- Renderer.js
- DummySystem.js
- package.json
- Game.js
- MinimapRenderer.js
- saveGame
- clericArmor.js
- SaveSystem.js
- dropRules.js
- README.md
- ZoneSystem.js
- brush.js
- Lobby.js
- polish-visual.mjs
- ClassLoot.js
- vfx-slice.mjs
- SurvivalSystem.js
- CampaignGuide.js
- newGame
- SkillSystem.js
- landmarksGreen.js
- step7b.test.js
- $
- EnhanceTab.js
- AllyRenderer.js
- registry.js
- explore-ai-visual.mjs
- ClientSession
- visual-slice-shots.mjs
- DungeonRooms.js
- DungeonLayout.js
- CampPanel.js
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
- poly
- BountySystem.js
- icons/README.md
- mobKit.js
- Snapshot.js
- HeroSprite.js
- protocol.js
- SlotStore.js
- balance-bench.mjs
- scene/ground.js
- WardrobeSystem.js
- Rooms
- LoadoutSystem.js
- archerArmor.js
- balance.js
- heroManifest.js
- AccountStore.js
- MigrationTappa4.js
- DungeonSystem.js
- Effects.js
- getZone
- visual-foes.test.js
- join
- Support.js
- MobRenderer.js
- coop-slots.test.js
- textures.js
- classes.js
- gear-visual.mjs
- StashSystem.js
- HeroRenderer.js
- roomSummary.js
- BatchInventorySystem.js
- worldManifest.js
- HeroTrack.js
- addRing
- DodgeSystem.js
- vfx-fingerprints.test.js
- Room
- join
- visual-foes-bosses.test.js
- weaponsRanged.js
- skills/index.js
- MapPanel.js
- SoundSkills.js
- ExploreSystem.js
- DifficultySystem.js
- InventorySystem.js
- coop
- SpawnSystem.js
- items.js
- progress-bench.mjs
- services
- foe-visual.mjs
- BiomeMobShapes.js
- dungeonProps.js
- materials.js
- noise
- pacing-visual.mjs
- Party
- taper
- HeroSystem.js
- BuffAuraRenderer.js
- polar
- getClass
- auras.js
- data/relics.js
- data/zones.js
- BonusSystem.js
- RoleModal.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- TeamStash
- HeroRenderer.js
- BasicAttack.js
- tappa5a-sprites.test.js
- dragons.js
- parries.js
- skillMastery/index.js
- landscape.js
- visual-gear.test.js
- kite-bench.mjs
- SkillHud.js
- legwear.js
- LEATHER
- rains.js
- fase2-visual.mjs
- RuinMobShapes.js
- BuffSystem.js
- getSettings
- InteractionSystem.js
- HeroRenderer.js
- ReforgeSystem.js
- hero-visual.mjs
- ZoneEventSystem.js
- step3.test.js
- visual-biomes.test.js
- BuffHud.js
- ViewState.js
- step2a.test.js
- skill-visual.mjs
- gearLooks.js
- tappa4-variants.test.js
- gear-render.test.js
- Room.js
- zone.js
- .render
- visual-dungeons.test.js
- DungeonPanel.js
- visual-gear-classes.test.js
- ref_node_test
- dungeonFloor.js
- foeManifest.js
- step3b.test.js
- step2b.test.js

## God Nodes (most connected - your core abstractions)
1. `join()` - 104 edges
2. `$` - 101 edges
3. `saveGame()` - 99 edges
4. `getClass()` - 85 edges
5. `newGame()` - 81 edges
6. `formatNumber()` - 78 edges
7. `getZone()` - 78 edges
8. `taper()` - 72 edges
9. `resetWorld()` - 71 edges
10. `noise()` - 70 edges

## Surprising Connections (you probably didn't know these)
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Co-op: regole` --references--> `clearSlotData()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/AccountStore.js
- `Eroi, gear e icone` --references--> `resolveAppearance()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Appearance.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Obiettivi, Campo Base e Manichino` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js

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

## Communities (162 total, 6 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.08
Nodes (23): CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist(), DT (+15 more)

### Community 1 - "coopController.js"
Cohesion: 0.19
Nodes (14): importHero(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop(), bind() (+6 more)

### Community 2 - "motifs.js"
Cohesion: 0.10
Nodes (62): CLASS_COLORS, doc(), INK, makeKit(), SKIN, accent(), art(), disc() (+54 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (43): repeatFromSummary(), toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, changed(), equipItem() (+35 more)

### Community 4 - "palette.js"
Cohesion: 0.09
Nodes (35): bone(), claw(), MARBLE, OLD_GOLD, ossarch(), rock(), shard(), SHROUD (+27 more)

### Community 5 - "vfx-catalog.test.js"
Cohesion: 0.06
Nodes (40): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+32 more)

### Community 6 - "formatNumber"
Cohesion: 0.07
Nodes (71): Grafica (tema dark fantasy), formatNumber(), UNITS, AFFIXES, BASE_ROLL, ITEM_LORE, ITEM_SETS, RARITIES (+63 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.09
Nodes (53): Classi e combo, startCharge(), pullMobs(), areaAttack(), hitMob(), blockedAt(), sees(), updateDash() (+45 more)

### Community 8 - "ref_node_assert"
Cohesion: 0.05
Nodes (48): snapshotView(), DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+40 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.10
Nodes (40): SCHEMA_T3B, allKeys(), BACKUP_KEY, currentHeroes(), exportSave(), fail(), heroList(), importSave() (+32 more)

### Community 10 - "GameState.js"
Cohesion: 0.06
Nodes (21): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, CoopGame, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), createAutoState() (+13 more)

### Community 11 - "Renderer.js"
Cohesion: 0.06
Nodes (88): Combattimento nelle spedizioni, Spedizioni: piante, Bauli, ingressi, EXPEDITION_BY_ID, isKnown(), allyAlpha(), flame(), drawAllies(), drawDownedSigns() (+80 more)

### Community 12 - "DummySystem.js"
Cohesion: 0.18
Nodes (20): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), recordStagger(), touch(), createDummy() (+12 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.13
Nodes (32): assignIds(), stepCoop(), stepHero(), updateSync(), contentLevel(), crawl(), endTeleportGuard(), SpatialGrid (+24 more)

### Community 15 - "MinimapRenderer.js"
Cohesion: 0.08
Nodes (42): DIFFICULTY_THEMES, DUNGEON, GRID, isPartSeen(), nextUnseenRoom(), dot(), drawCoopMinimap(), drawPings() (+34 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (31): isMet(), refreshMilestones(), HOME_PORTAL, PORTAL_BY_ID, PORTALS, sanitizePortals(), belongs(), disownEscrow() (+23 more)

### Community 17 - "clericArmor.js"
Cohesion: 0.09
Nodes (21): AMBER, arrow(), FEATHER, GREEN, HEMS, QUIVERS, vial(), CAPES (+13 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.12
Nodes (34): slotKeys(), sanitizeBestiary(), sanitizeEnhance(), legacyHeroUid(), backup3b(), computeSkillRefund(), legacyCost(), migrate3b() (+26 more)

### Community 19 - "dropRules.js"
Cohesion: 0.16
Nodes (24): STASH_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.06
Nodes (21): restoreRandom(), assert(), duel(), lair(), LAIRS, click(), el(), elements (+13 more)

### Community 22 - "brush.js"
Cohesion: 0.11
Nodes (35): HOT, clamp(), INK, TAU, force, novaHoly, volt, banner (+27 more)

### Community 23 - "Lobby.js"
Cohesion: 0.20
Nodes (17): isDifficultyUnlocked(), readTrash(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), heroes, difficultyIcon(), animateLobby() (+9 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.16
Nodes (20): Loot per classe e Poteri, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS, POWER_BY_ID (+12 more)

### Community 26 - "vfx-slice.mjs"
Cohesion: 0.08
Nodes (47): BROKEN, CLEARS, scene(), SCENES, STATES, TEAM, TRIO, trio() (+39 more)

### Community 27 - "SurvivalSystem.js"
Cohesion: 0.36
Nodes (9): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), sanitizeSurvival(), survivalBonuses(), pc() (+1 more)

### Community 28 - "CampaignGuide.js"
Cohesion: 0.09
Nodes (47): MILESTONE_BY_ID, MILESTONES, pinnedBounty(), bossGuide(), campaignGuide(), entranceZone(), expeditionGuide(), guideFor() (+39 more)

### Community 29 - "newGame"
Cohesion: 0.05
Nodes (41): wounded(), dummy(), newGame(), refill(), resetWorld(), CHAIN, range(), ready() (+33 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.09
Nodes (42): SKILL_SCALING, CHAIN, SKILL_MILESTONES, SKILL_BY_ID, AFK_HEAL, AIMED, autoCast(), CAST_ORDER (+34 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "step7b.test.js"
Cohesion: 0.07
Nodes (17): quiet, seedRandom(), sound, begin(), eventGame(), fight(), slay(), spotOf() (+9 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (50): getXpProgress(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner(), bountySig(), renderBuffHud() (+42 more)

### Community 34 - "EnhanceTab.js"
Cohesion: 0.17
Nodes (27): AWAKENINGS, ENHANCE, enhanceCap(), getEnhanceCost(), isAwakeningStep(), nextEnhanceCap(), GEAR_SLOTS, getEnhanceMultiplier() (+19 more)

### Community 35 - "AllyRenderer.js"
Cohesion: 0.19
Nodes (19): drawGroundVfx(), drawMarks(), hasAirVfx(), isFieldVfx(), pass(), SHAKE, signatureShake(), wait() (+11 more)

### Community 36 - "registry.js"
Cohesion: 0.08
Nodes (38): crescent(), disc(), flash(), FLAT, rim(), ringRim(), cone, crack (+30 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.19
Nodes (23): at(), born, calm(), caster(), clashes, clock(), dash(), DUNES (+15 more)

### Community 38 - "ClientSession"
Cohesion: 0.07
Nodes (6): ClientSession, Interpolation, Prediction, normalizeCode(), PROTOCOL, applyDelta()

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.07
Nodes (39): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, EXPEDITIONS, PARTY, FIELD (+31 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.10
Nodes (42): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+34 more)

### Community 41 - "DungeonLayout.js"
Cohesion: 0.11
Nodes (31): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+23 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.08
Nodes (60): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, FACILITIES, FORGE, STATION_COSTS, TRANSMUTE, WARMTH (+52 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.10
Nodes (47): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, applyBuff(), flushBuffs(), awardPerfectDodge() (+39 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.11
Nodes (43): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), applyBleed(), bleedTick(), reflectThorns() (+35 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.11
Nodes (50): BRANCH_MAX_POINTS, getTalentPointsForLevel(), HYBRID_MIN_POINTS, TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet() (+42 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.11
Nodes (19): emptyTalents, near(), talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun() (+11 more)

### Community 48 - "poly"
Cohesion: 0.15
Nodes (41): Skill, barra e Parata, at(), crystal(), halo(), PARRY_SHAPES, shield(), arrow(), beatOf() (+33 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.12
Nodes (32): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), bountyHint() (+24 more)

### Community 51 - "mobKit.js"
Cohesion: 0.09
Nodes (26): SACK, STRAW, ELITE_ART, ICE, MOSS, ROYAL, spike(), WINE (+18 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.23
Nodes (18): teleportWait(), brakePace(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due() (+10 more)

### Community 53 - "HeroSprite.js"
Cohesion: 0.08
Nodes (52): GEM_LIGHT, mannequin(), ALPHA, colorOf(), drawShoulderAura(), drawWeaponAura(), drawWeaponRunes(), glow() (+44 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "SlotStore.js"
Cohesion: 0.15
Nodes (18): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, STALE (+10 more)

### Community 56 - "balance-bench.mjs"
Cohesion: 0.07
Nodes (27): CLASSES, DRAGONS, EXPEDITIONS, main(), mean(), MODES, REGIONS, server (+19 more)

### Community 57 - "scene/ground.js"
Cohesion: 0.04
Nodes (102): RNG, WORLD_SIZE, landscapeOf(), setupInteractables(), LEASH, drawDifficultyGround(), drawDifficultyProps(), cobble() (+94 more)

### Community 58 - "WardrobeSystem.js"
Cohesion: 0.22
Nodes (17): auraStage(), bandOf(), isLook(), accentOf(), decodeLook(), lookOf(), resolveAppearance(), apply() (+9 more)

### Community 59 - "Rooms"
Cohesion: 0.15
Nodes (8): closeSockets, http, last, loop, rooms, shutdown(), newCode(), Rooms

### Community 60 - "LoadoutSystem.js"
Cohesion: 0.49
Nodes (8): carryAutoCast(), equipSkill(), placeComboSkill(), setCombo(), toggleComboSkill(), writeCombos(), loadoutActions(), openSkills()

### Community 61 - "archerArmor.js"
Cohesion: 0.06
Nodes (36): CAPES, dark(), FUR, helm(), HELMS, look(), RIMS, SET_HELMS (+28 more)

### Community 62 - "balance.js"
Cohesion: 0.11
Nodes (19): ASH_MARK, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, GOLD_GROWTH (+11 more)

### Community 63 - "heroManifest.js"
Cohesion: 0.17
Nodes (19): fore(), shin(), SHINS, SLEEVES, thigh(), upper(), WRIST, lifted() (+11 more)

### Community 64 - "AccountStore.js"
Cohesion: 0.21
Nodes (18): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), CAMP_KEY (+10 more)

### Community 65 - "MigrationTappa4.js"
Cohesion: 0.35
Nodes (10): LEGACY_QUEST_IDS, emptyTransmog(), sanitizeTransmog(), decodeExplored(), createHeroExtras(), flags(), isObject(), num() (+2 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.10
Nodes (48): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+40 more)

### Community 67 - "Effects.js"
Cohesion: 0.10
Nodes (33): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+25 more)

### Community 68 - "getZone"
Cohesion: 0.11
Nodes (34): Mosse anti-kite, updateFixate(), stepMobs(), canFightBoss(), MOVE_KEYS, pickGoal(), afkChest(), nextRoom() (+26 more)

### Community 69 - "visual-foes.test.js"
Cohesion: 0.10
Nodes (11): at(), mobPose(), RIGS, STIFF, strikeOf(), ARCHETYPES, COMMON, deepFreeze() (+3 more)

### Community 70 - "join"
Cohesion: 0.15
Nodes (41): BODY, body(), quiver(), cape(), PADS, pads(), BODY, body() (+33 more)

### Community 71 - "Support.js"
Cohesion: 0.17
Nodes (16): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus(), alliesOf() (+8 more)

### Community 72 - "MobRenderer.js"
Cohesion: 0.08
Nodes (31): STATIONS, ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly() (+23 more)

### Community 73 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 74 - "textures.js"
Cohesion: 0.10
Nodes (34): Profili visivi: terreno, luce e atmosfera, calm(), drawAir(), drawClouds(), drawMotes(), calm(), drawDrift(), drawMist() (+26 more)

### Community 75 - "classes.js"
Cohesion: 0.34
Nodes (12): ARCHER_TREE, CLERIC_TREE, branch(), buildTree(), choice(), fx(), LAYOUT, node() (+4 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "StashSystem.js"
Cohesion: 0.26
Nodes (16): clean(), INVENTORY_SIZE, ITEM_SLOTS, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem() (+8 more)

### Community 78 - "HeroRenderer.js"
Cohesion: 0.05
Nodes (69): setSetting(), CHAPTERS, getChapter(), CLASS_IDS, CLASSES, SET_LOOKS, HERO, powersFor() (+61 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.15
Nodes (24): ROOM_SIZE, NAME_MAX, listSlots(), formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml() (+16 more)

### Community 80 - "BatchInventorySystem.js"
Cohesion: 0.09
Nodes (47): GEAR_PRESETS, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+39 more)

### Community 81 - "worldManifest.js"
Cohesion: 0.11
Nodes (24): shade(), STROKE, tint(), dummy(), house(), tent(), basalt(), cactus() (+16 more)

### Community 82 - "HeroTrack.js"
Cohesion: 0.08
Nodes (38): BRAKE, DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET (+30 more)

### Community 83 - "addRing"
Cohesion: 0.26
Nodes (15): addRing(), powerParry(), obeliskNear(), nearestFoe(), resolveParry(), strikeBack(), voiceParry(), addStagger() (+7 more)

### Community 84 - "DodgeSystem.js"
Cohesion: 0.23
Nodes (14): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), createDodgeState() (+6 more)

### Community 85 - "vfx-fingerprints.test.js"
Cohesion: 0.10
Nodes (20): AGES, at, FILE, MARKS, paint(), plain(), prints(), recorder() (+12 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "join"
Cohesion: 0.12
Nodes (31): coin(), eye(), oracle(), BOSS_SIGNS, FIRE, altar(), banner(), board() (+23 more)

### Community 88 - "visual-foes-bosses.test.js"
Cohesion: 0.15
Nodes (11): drawing(), freeze(), hallBoss(), HALLS, IDS, mobOf(), nameOf(), names (+3 more)

### Community 89 - "weaponsRanged.js"
Cohesion: 0.07
Nodes (42): focus(), weaponOf(), CENSERS, chain(), CLUBS, FLANGES, HAMMERS, KINDS (+34 more)

### Community 90 - "skills/index.js"
Cohesion: 0.20
Nodes (14): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, LOADOUT_SIZE, SPEC_GATES (+6 more)

### Community 91 - "MapPanel.js"
Cohesion: 0.23
Nodes (13): canSyncMax(), toggleSyncMax(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels() (+5 more)

### Community 92 - "SoundSkills.js"
Cohesion: 0.21
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 93 - "ExploreSystem.js"
Cohesion: 0.18
Nodes (15): Esplorazione e guida di Campagna, AUTOSAVE_SECONDS, ZONES, BYTES, CELL, cellOf(), encodeExplored(), exploreDungeon() (+7 more)

### Community 94 - "DifficultySystem.js"
Cohesion: 0.11
Nodes (30): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, areaLevels() (+22 more)

### Community 95 - "InventorySystem.js"
Cohesion: 0.11
Nodes (50): Eventi di Zona, dragonClock, TOLERANCE, cashSack(), grantRewards(), magicFind(), record(), rollItem() (+42 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (41): ENEMY_TYPES, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, OBELISK, TACTICAL, TACTICAL_FROM (+33 more)

### Community 98 - "items.js"
Cohesion: 0.12
Nodes (17): Regole di bilanciamento (numeri in `data/balance.js`), referenceStat(), syncFor(), endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES (+9 more)

### Community 99 - "progress-bench.mjs"
Cohesion: 0.23
Nodes (12): BANDS, CLASSES, main(), MARKS, mean(), round1(), worker(), bestZone() (+4 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "foe-visual.mjs"
Cohesion: 0.20
Nodes (13): compare(), enter(), FOGLI, [OUT, MODE = 'scatta', ...ARGS], PACK, PLACES, scene(), SCENES (+5 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.16
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "materials.js"
Cohesion: 0.09
Nodes (24): BAND_METAL, BAND_WOOD, CLASS_CLOTH, CLASS_LIGHT, finish(), GEMS, HEADROOM, HERO_MATERIALS (+16 more)

### Community 105 - "noise"
Cohesion: 0.15
Nodes (26): blend(), cracks(), debris(), seedOf(), smoke(), bolt(), ribbon(), spine() (+18 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.21
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "Party"
Cohesion: 0.06
Nodes (20): Co-op: regole, addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onPartyEvent() (+12 more)

### Community 108 - "taper"
Cohesion: 0.13
Nodes (47): baron(), DUSTY(), matriarch(), PINK, SACK, VELVET, wings(), chatelaine() (+39 more)

### Community 109 - "HeroSystem.js"
Cohesion: 0.11
Nodes (46): SET_TUNING, vfxLife(), registerKill(), sumBuffStats(), updateCharge(), updateShield(), arcAttack(), damageMob() (+38 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.14
Nodes (20): buff(), BUFF_CATEGORY_RANK, BUFFS, add(), CARVED, drawBuffGround(), drawBuffOver(), drawShieldShell() (+12 more)

### Community 111 - "polar"
Cohesion: 0.19
Nodes (13): chevrons(), polar(), consecrate, glyph(), GLYPHS, isConsecrateRing(), passedOf(), star() (+5 more)

### Community 112 - "getClass"
Cohesion: 0.20
Nodes (24): getClass(), CLASS_SKILLS, branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout(), syncLoadout() (+16 more)

### Community 113 - "auras.js"
Cohesion: 0.21
Nodes (11): auraArcane, auraFire, auraHaste, auraHoly, auraIron, AURAS, auraWar, flat() (+3 more)

### Community 114 - "data/relics.js"
Cohesion: 0.38
Nodes (5): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "BonusSystem.js"
Cohesion: 0.20
Nodes (14): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), BONUS_KEYS, collectBonuses(), getAwakeningCount() (+6 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.14
Nodes (28): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+20 more)

### Community 118 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.15
Nodes (12): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, Eroi, gear e icone, graphify, Il gioco, Mondo, Portali e Draghi (+4 more)

### Community 120 - "HeroRenderer.js"
Cohesion: 0.23
Nodes (11): HIDDEN, parseLook(), build(), options, PARTS, resolved, settled, colorOf() (+3 more)

### Community 121 - "BasicAttack.js"
Cohesion: 0.32
Nodes (12): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+4 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.06
Nodes (76): Nemici e Boss (disegno), buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey(), place(), bossSigns() (+68 more)

### Community 123 - "dragons.js"
Cohesion: 0.29
Nodes (17): body(), claws(), CRYSTAL, duneDragon(), fore(), frostDragon(), GLASS, hind() (+9 more)

### Community 124 - "parries.js"
Cohesion: 0.14
Nodes (16): blades(), easeOut(), star(), blade(), bladePath(), grownDust(), burstOf(), clang() (+8 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "landscape.js"
Cohesion: 0.13
Nodes (9): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE, ROAD_DRIFT, NODES (+1 more)

### Community 127 - "visual-gear.test.js"
Cohesion: 0.17
Nodes (3): defined, LEVELS, PARTS

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "SkillHud.js"
Cohesion: 0.44
Nodes (8): formatShort(), emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid(), slotHtml()

### Community 130 - "legwear.js"
Cohesion: 0.07
Nodes (33): TROUSERS, drawHelm(), drawWeapon(), weaponSize(), BANDS, GEAR_SHAPES, relic(), ring() (+25 more)

### Community 131 - "LEATHER"
Cohesion: 0.17
Nodes (17): Sopravvivenza, Destrieri, Combo, bale(), BEAM, HAY, PLANK, stable(), TILE, LEATHER (+9 more)

### Community 132 - "rains.js"
Cohesion: 0.28
Nodes (7): arrow(), arrowField(), fireLook, frac(), mireLook, rainFire, rainMire

### Community 133 - "fase2-visual.mjs"
Cohesion: 0.09
Nodes (25): createHttp(), fileFor(), TYPES, chrome, connect(), errors, http, last (+17 more)

### Community 134 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 135 - "BuffSystem.js"
Cohesion: 0.13
Nodes (22): moveParty(), ageSources(), excessOverOwn(), highest(), settle(), TEAM_CAPPED, ADAPTERS, clearBuffs (+14 more)

### Community 136 - "getSettings"
Cohesion: 0.05
Nodes (42): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+34 more)

### Community 137 - "InteractionSystem.js"
Cohesion: 0.07
Nodes (59): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), campSpots() (+51 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.56
Nodes (12): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+4 more)

### Community 139 - "ReforgeSystem.js"
Cohesion: 0.22
Nodes (16): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), holdEntry(), canReforge(), changed(), getReforgeCost() (+8 more)

### Community 140 - "hero-visual.mjs"
Cohesion: 0.16
Nodes (18): COMBOS, dress(), CLASSES, CLIP, compare(), enter(), lineup(), [OUT, MODE = 'scatta', ...ARGS] (+10 more)

### Community 141 - "ZoneEventSystem.js"
Cohesion: 0.14
Nodes (19): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, makeElite() (+11 more)

### Community 142 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 143 - "visual-biomes.test.js"
Cohesion: 0.21
Nodes (8): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook()

### Community 144 - "BuffHud.js"
Cohesion: 0.24
Nodes (12): active, bonusLines(), buffTooltip(), LABELS, longest, secondsLabel(), secondsLeft(), sweepShare() (+4 more)

### Community 145 - "ViewState.js"
Cohesion: 0.19
Nodes (20): createStorage(), withStorage(), layoutFor(), pillarNodes(), createView(), setWorld(), applyState(), chargeOf() (+12 more)

### Community 147 - "skill-visual.mjs"
Cohesion: 0.17
Nodes (14): AHEAD, capture(), classOf(), comma(), field(), framesOf(), match(), MOMENTS (+6 more)

### Community 148 - "gearLooks.js"
Cohesion: 0.15
Nodes (20): AURA_COLORS, AURA_STEPS, BANDS, KNOWN, LOOK_CATALOG, LOOK_SLOT_NAMES, LOOK_SLOTS, lookName() (+12 more)

### Community 149 - "tappa4-variants.test.js"
Cohesion: 0.50
Nodes (3): ATTACKS, defs(), world()

### Community 150 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 154 - "Room.js"
Cohesion: 0.07
Nodes (30): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, InputBuffer, cardOf() (+22 more)

### Community 155 - "zone.js"
Cohesion: 0.10
Nodes (33): fissure(), fist(), greave(), HALL, HEAVY, plateArm(), WORLD, BRAWN (+25 more)

### Community 157 - ".render"
Cohesion: 0.08
Nodes (27): drawAmbientWeather(), drawVignette(), angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER (+19 more)

### Community 158 - "visual-dungeons.test.js"
Cohesion: 0.28
Nodes (5): inside(), recorder(), rgb(), unlit(), withCanvas()

### Community 159 - "DungeonPanel.js"
Cohesion: 0.15
Nodes (24): setDifficulty(), canEnterDungeon(), isCleared(), isUnlocked(), restoreTrash(), resetSignatures(), defaultSelection(), expeditionState() (+16 more)

### Community 162 - "visual-gear-classes.test.js"
Cohesion: 0.22
Nodes (4): couples, FACES, forms(), outlines()

### Community 163 - "ref_node_test"
Cohesion: 0.09
Nodes (9): line(), stone(), foggy(), lit(), total(), CASTS, crypt(), env (+1 more)

### Community 166 - "dungeonFloor.js"
Cohesion: 0.21
Nodes (17): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+9 more)

### Community 168 - "foeManifest.js"
Cohesion: 0.09
Nodes (36): DUNGEON_BOSSES, MYTHIC_BOSS, VOID, hunter(), obelisk(), bossEntries(), HALLS, REALM (+28 more)

### Community 171 - "step3b.test.js"
Cohesion: 0.09
Nodes (9): run(), castAndRun(), powerGame(), targets(), both(), dungeonRun(), classGame(), KINDS (+1 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Party` connect `Party` to `GameState.js`, `Support.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07822410147991543 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `formatNumber`, `CombatSystem.js`, `SaveTransfer.js`, `GameState.js`, `Renderer.js`, `MinimapRenderer.js`, `SaveSystem.js`, `Lobby.js`, `ClassLoot.js`, `CampaignGuide.js`, `SkillSystem.js`, `$`, `TalentSystem.js`, `BountySystem.js`, `Snapshot.js`, `SlotStore.js`, `getZone`, `Support.js`, `classes.js`, `roomSummary.js`, `HeroTrack.js`, `InventorySystem.js`, `items.js`, `Party`, `HeroSystem.js`, `BonusSystem.js`, `BasicAttack.js`, `BuffSystem.js`, `.render`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `motifs.js` be split into smaller, more focused modules?**
  _Cohesion score 0.095797825448134 - nodes in this community are weakly interconnected._
- **Why does `ENEMY_TYPES` connect `SpawnSystem.js` to `CampaignGuide.js`, `DungeonRooms.js`, `BountySystem.js`, `scene/ground.js`, `DungeonSystem.js`, `getZone`, `HeroRenderer.js`, `ExploreSystem.js`, `DifficultySystem.js`, `items.js`, `BonusSystem.js`, `tappa5a-sprites.test.js`, `landscape.js`, `ZoneEventSystem.js`, `foeManifest.js`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.039644565960355434 - nodes in this community are weakly interconnected._
- **Should `palette.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08902439024390243 - nodes in this community are weakly interconnected._