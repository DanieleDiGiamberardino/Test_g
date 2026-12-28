# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 679 files · ~367,721 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4646 nodes · 17002 edges · 156 communities (146 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 411 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `23c8dca5`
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
- step3b.test.js
- Renderer.js
- StaggerSystem.js
- package.json
- Game.js
- Sound
- saveGame
- heroManifest.js
- SaveSystem.js
- dropRules.js
- README.md
- resetWorld
- noise
- Lobby.js
- polish-visual.mjs
- ClassLoot.js
- skill-visual.mjs
- DungeonSystem.js
- BasicAttack.js
- newGame
- SkillSystem.js
- landmarksGreen.js
- DungeonSummaryModal.js
- $
- BountySystem.js
- MobMoves.js
- registry.js
- explore-ai-visual.mjs
- getRaster
- MountSystem.js
- DungeonRooms.js
- ManualAutoCast.js
- CampPanel.js
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
- ink
- BountySystem.js
- icons/README.md
- HeroImport.js
- Snapshot.js
- ExploreSystem.js
- protocol.js
- getZone
- ref_node_fs
- DifficultyScenery.js
- HeroRenderer.js
- Rooms
- getClass
- visual-slice-shots.mjs
- glow.js
- .render
- Game
- saveGame
- CoopDungeon.js
- TalentTab.js
- classes.js
- HeroStats.js
- bible.js
- ClientSession
- w2-landscape.test.js
- w2-events.test.js
- AutoEquipSystem.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- gear-visual.mjs
- signatures/warrior.js
- MobRenderer.js
- roomSummary.js
- InventorySystem.js
- shade
- DungeonLayout.js
- DungeonRenderer.js
- dungeonLights.js
- novas.js
- Room
- stations.js
- details.js
- heroManifest.js
- coop-slots.test.js
- sprite-gallery.js
- coopMechanics.js
- SKILL_BY_ID
- WorldMap.js
- LootSystem.js
- coop
- variants.js
- textures.js
- ground.js
- services
- AccountStore.js
- BiomeMobShapes.js
- dungeonProps.js
- defs.js
- meteor.js
- pacing-visual.mjs
- BuffSystem.js
- folk.js
- config.js
- fase2-visual.mjs
- MinimapRenderer.js
- ComboRules.js
- SoundSkills.js
- talents/index.js
- data/zones.js
- CoopGame
- RoleModal.js
- balance.js
- TeamStash
- telegraphShapes.js
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- MinionSystem.js
- skillMastery/index.js
- dungeonLayouts.js
- progress-bench.mjs
- kite-bench.mjs
- tactical.js
- landscape.js
- worldManifest.js
- visual-biomes.test.js
- HeroPreview.js
- InputBuffer
- BuffSystem.js
- getSettings
- BatchInventorySystem.js
- gear-render.test.js
- formatNumber
- mobEntries
- SurvivalSystem.js
- TalentTooltip.js
- TerrainRenderer.js
- step3.test.js
- Panels.js
- SpatialGrid
- BestiaryTab.js
- explore-fog.test.js
- scene/index.js
- obsidian.js
- gallery-pages.js
- step2a.test.js
- MINION_ARCHETYPES
- server/index.js
- vfx/zones.js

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
- `Profili visivi: terreno, luce e atmosfera` --references--> `wadi()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/scene/details.js
- `Profili visivi: terreno, luce e atmosfera` --references--> `hazardList()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/scene/hazards.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/render/TerrainRenderer.js -> zombs-reborn/src/game/render/scene/ground.js -> zombs-reborn/src/game/render/TerrainRenderer.js`
- 2-file cycle: `zombs-reborn/src/game/render/scene/details.js -> zombs-reborn/src/game/render/scene/streams.js -> zombs-reborn/src/game/render/scene/details.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/data/skillMastery/index.js -> zombs-reborn/src/data/skillMastery/mage.js -> zombs-reborn/src/data/skillMastery/index.js`
- 2-file cycle: `zombs-reborn/src/data/skillMastery/index.js -> zombs-reborn/src/data/skillMastery/warrior.js -> zombs-reborn/src/data/skillMastery/index.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`

## Communities (156 total, 10 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (26): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), near(), createBot() (+18 more)

### Community 1 - "coopController.js"
Cohesion: 0.08
Nodes (44): Co-op: regole, isValidSaveData(), clearSlotData(), setDifficulty(), isMet(), refreshMilestones(), sanitizePortals(), ensureIndex() (+36 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (74): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+66 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (29): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, savePreset(), ACTIONS, canvas (+21 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.09
Nodes (31): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), ACCENT (+23 more)

### Community 5 - "render/juice.js"
Cohesion: 0.08
Nodes (31): parseNumber(), DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES (+23 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.06
Nodes (73): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, GEAR_PRESETS (+65 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.07
Nodes (98): Spedizioni: piante, Bauli, ingressi, CRIT_MULT, vfxLife(), registerKill(), startCharge(), updateCharge(), applyStun(), pullMobs() (+90 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (43): DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby(), results() (+35 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.12
Nodes (38): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+30 more)

### Community 10 - "step3b.test.js"
Cohesion: 0.09
Nodes (9): run(), castAndRun(), powerGame(), targets(), both(), dungeonRun(), classGame(), KINDS (+1 more)

### Community 11 - "Renderer.js"
Cohesion: 0.09
Nodes (60): Combattimento nelle spedizioni, drawCamp(), drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor(), drawInteractableLabels() (+52 more)

### Community 12 - "StaggerSystem.js"
Cohesion: 0.17
Nodes (21): DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy(), practice() (+13 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.07
Nodes (55): updateFixate(), ACTIVE, applyCommand(), HANDLERS, assignIds(), stepCoop(), stepHero(), stepMobs() (+47 more)

### Community 15 - "Sound"
Cohesion: 0.11
Nodes (8): paintFloor(), noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (37): clean(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), canOpenStash(), depositItem(), done() (+29 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.15
Nodes (23): SKIN, STROKE, tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS (+15 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.08
Nodes (46): classOf(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), STALE (+38 more)

### Community 19 - "dropRules.js"
Cohesion: 0.16
Nodes (24): TEAM_STASH_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 21 - "resetWorld"
Cohesion: 0.07
Nodes (23): line(), stone(), resetWorld(), restoreRandom(), ready(), duel(), IDS, NEW (+15 more)

### Community 22 - "noise"
Cohesion: 0.17
Nodes (23): rising(), chunk(), cracks(), debris(), flash(), FLAT, polar(), smoke() (+15 more)

### Community 23 - "Lobby.js"
Cohesion: 0.11
Nodes (33): TOGGLE_SETTINGS, VOLUME_SETTINGS, isDifficultyUnlocked(), NAME_MAX, heroChoices(), menuHtml(), renderCoopLobby(), statusHtml() (+25 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.14
Nodes (21): CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, ITEM_NAMES, RARITY_ORDER (+13 more)

### Community 26 - "skill-visual.mjs"
Cohesion: 0.13
Nodes (22): duo(), openDuo(), SPOT, ARENA, errors, openPage(), openStage(), sleep() (+14 more)

### Community 27 - "DungeonSystem.js"
Cohesion: 0.04
Nodes (109): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, enterCoopDungeon(), createContext(), HERO_FIELDS, pluck(), moveParty(), campWipe() (+101 more)

### Community 28 - "BasicAttack.js"
Cohesion: 0.10
Nodes (39): BRAKE, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+31 more)

### Community 29 - "newGame"
Cohesion: 0.06
Nodes (34): dummy(), newGame(), refill(), field(), CHAIN, range(), ready(), IDS (+26 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.10
Nodes (39): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+31 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "DungeonSummaryModal.js"
Cohesion: 0.32
Nodes (10): mates(), sendButtons(), sendSignature(), cardHtml(), causeText(), html(), rank(), renderDungeonSummary() (+2 more)

### Community 33 - "$"
Cohesion: 0.12
Nodes (40): MASTERY, getXpProgress(), updateHud(), renderComboHud(), card(), renderAllyCards(), stateText(), quality() (+32 more)

### Community 34 - "BountySystem.js"
Cohesion: 0.17
Nodes (12): RNG, GOLD_GROWTH, advanceBounties(), boardMult(), bountyReward(), bountyRng(), claimBounty(), creditSigils() (+4 more)

### Community 35 - "MobMoves.js"
Cohesion: 0.10
Nodes (26): DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET, RIME (+18 more)

### Community 36 - "registry.js"
Cohesion: 0.10
Nodes (25): streaks(), crescent(), rim(), TAU, banner, circle(), floor(), storm (+17 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.19
Nodes (23): at(), born, calm(), caster(), clashes, clock(), dash(), DUNES (+15 more)

### Community 38 - "getRaster"
Cohesion: 0.06
Nodes (62): ANIMATE, DRAWS, drawStation(), flame(), campStage(), stamp(), chord(), drawChest() (+54 more)

### Community 39 - "MountSystem.js"
Cohesion: 0.18
Nodes (21): LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, canBuyMount(), dismount(), heroMounts() (+13 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.26
Nodes (17): guardianDef(), roomById(), roomCircle(), BOSS_SPAWN, heroes(), nextRoom(), openBarrier(), place() (+9 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.12
Nodes (22): AUTO_CAST, SKILL_SCALING, SKILL_MILESTONES, anyWithin(), area(), buff(), BY_AI, CAST_ORDER (+14 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (51): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), FACILITIES, FORGE, STATION_COSTS, STATIONS (+43 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.11
Nodes (41): updateCoopDungeon(), DODGE, applyBuff(), awardPerfectDodge(), checkPerfectDodge(), ease(), getDodge(), isInvulnerable() (+33 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.08
Nodes (60): Classi e combo, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), applyBleed() (+52 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.21
Nodes (20): canRefundNode(), createTalentState(), gateMet(), hasParent(), isTreeStateValid(), refundedState, resolveEffect(), sanitizeTree() (+12 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 48 - "ink"
Cohesion: 0.35
Nodes (15): ink(), poly(), beam(), beatOf(), boltArcane(), boltFire(), boltHoly(), deadshot() (+7 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.11
Nodes (34): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), pinnedBounty() (+26 more)

### Community 51 - "HeroImport.js"
Cohesion: 0.26
Nodes (13): clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX, statCap() (+5 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.23
Nodes (18): teleportWait(), brakePace(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due() (+10 more)

### Community 53 - "ExploreSystem.js"
Cohesion: 0.11
Nodes (26): Esplorazione e guida di Campagna, AUTOSAVE_SECONDS, LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, emptyTransmog(), sanitizeTransmog(), BYTES (+18 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "getZone"
Cohesion: 0.12
Nodes (32): canFightBoss(), pickGoal(), bossGuide(), entranceZone(), expeditionGuide(), guideFor(), GUIDES, isBoss() (+24 more)

### Community 56 - "ref_node_fs"
Cohesion: 0.07
Nodes (27): CLASSES, DRAGONS, EXPEDITIONS, main(), mean(), MODES, REGIONS, server (+19 more)

### Community 57 - "DifficultyScenery.js"
Cohesion: 0.14
Nodes (17): DIFFICULTY_THEMES, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyVignette(), PROPS, sceneTheme(), getSprite() (+9 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.06
Nodes (77): buff(), BUFF_CATEGORY_RANK, BUFFS, AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS (+69 more)

### Community 60 - "getClass"
Cohesion: 0.21
Nodes (21): Skill, barra e Parata, getClass(), LOADOUT_SIZE, hasParry(), branchPoints(), carryAutoCast(), createLoadout(), isSkillUnlocked() (+13 more)

### Community 61 - "visual-slice-shots.mjs"
Cohesion: 0.07
Nodes (39): DUNGEON, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, EXPEDITIONS, PARTY, FIELD (+31 more)

### Community 62 - "glow.js"
Cohesion: 0.18
Nodes (19): Profili visivi: terreno, luce e atmosfera, landscapeOf(), calm(), drawDrift(), drawMist(), drawPuffs(), SHAPES, wrap() (+11 more)

### Community 63 - ".render"
Cohesion: 0.11
Nodes (18): drawAmbientWeather(), drawVignette(), angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER (+10 more)

### Community 64 - "Game"
Cohesion: 0.13
Nodes (7): recordUnlocks(), createEnhanceState(), Game, initState(), newHeroUid(), createLootFeed(), createPresets()

### Community 65 - "saveGame"
Cohesion: 0.14
Nodes (28): affixPool(), rollAffix(), rollAffixes(), canAcceptItem(), findOwnedItem(), getItemPower(), getRecycleValue(), getSalvageValue() (+20 more)

### Community 66 - "CoopDungeon.js"
Cohesion: 0.09
Nodes (35): failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), win(), CHESTS, GUARDIAN (+27 more)

### Community 67 - "TalentTab.js"
Cohesion: 0.25
Nodes (21): getTalentPointsForLevel(), canLearn(), canRefund(), canResetTalents(), getBranchPoints(), getBuildName(), getFreePoints(), getNodeState() (+13 more)

### Community 68 - "classes.js"
Cohesion: 0.17
Nodes (17): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, SPEC_GATES, MAGE_BASE (+9 more)

### Community 69 - "HeroStats.js"
Cohesion: 0.14
Nodes (29): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, AWAKENINGS, ENHANCE, enhanceCap(), getEnhanceCost() (+21 more)

### Community 70 - "bible.js"
Cohesion: 0.21
Nodes (21): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+13 more)

### Community 71 - "ClientSession"
Cohesion: 0.05
Nodes (25): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, ClientSession, Interpolation, Prediction, PROTOCOL (+17 more)

### Community 72 - "w2-landscape.test.js"
Cohesion: 0.12
Nodes (29): LEASH, BORDER, BORDER_ALPHA, drawLair(), drawReach(), ICE, PAINTERS, shard() (+21 more)

### Community 73 - "w2-events.test.js"
Cohesion: 0.07
Nodes (22): seedRandom(), assert(), duel(), lair(), LAIRS, begin(), eventGame(), fight() (+14 more)

### Community 74 - "AutoEquipSystem.js"
Cohesion: 0.19
Nodes (18): applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor() (+10 more)

### Community 75 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.12
Nodes (18): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+10 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "signatures/warrior.js"
Cohesion: 0.25
Nodes (7): KNIGHT_LANE, bastion, carnage, cavalry, CUTS, merlon(), walls()

### Community 78 - "MobRenderer.js"
Cohesion: 0.14
Nodes (22): DRAGON_SHAPES, drawDragon(), poly(), drawKing(), drawMob(), drawRatkin(), drawVectorMob(), drawWolf() (+14 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.22
Nodes (14): ROOM_SIZE, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, formatCode(), chip(), leaderHtml(), roomHtml() (+6 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.16
Nodes (25): AUTO_SALVAGE_RARITIES, autoSelection(), executeBatchRecycle(), findAll(), findInferiorItems(), getSelection(), hasSpecialAffix(), includesRare() (+17 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.19
Nodes (20): Mosse anti-kite, around(), blocker(), cache, ends(), hops(), inShape(), insideWalls() (+12 more)

### Community 83 - "DungeonRenderer.js"
Cohesion: 0.20
Nodes (18): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+10 more)

### Community 84 - "dungeonLights.js"
Cohesion: 0.21
Nodes (19): allPillars(), isKnown(), isPartSeen(), nextUnseenRoom(), drawDungeonPlan(), elementColor(), accent(), collectLights() (+11 more)

### Community 85 - "novas.js"
Cohesion: 0.18
Nodes (10): brand, force, novaBlood, novaFire, novaHeal, novaHoly, NOVAS, novaShout (+2 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "details.js"
Cohesion: 0.24
Nodes (21): cobble(), drawPool(), inBed(), island(), palm(), river(), STREAMS, tuft() (+13 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.08
Nodes (30): setColors(), setLight(), CAPES, HELMS, PAULDRONS, setHelm(), gemOf(), metal() (+22 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "sprite-gallery.js"
Cohesion: 0.14
Nodes (11): drawDodgeFx(), PARRY_SHAPES, rasterStats(), canvas, cells, ctx, frame(), gear() (+3 more)

### Community 92 - "coopMechanics.js"
Cohesion: 0.19
Nodes (15): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+7 more)

### Community 93 - "SKILL_BY_ID"
Cohesion: 0.13
Nodes (27): SKILL_BY_ID, aura(), AURAS, chevron(), cross(), hexagon(), plates(), clamp() (+19 more)

### Community 94 - "WorldMap.js"
Cohesion: 0.12
Nodes (31): canSyncMax(), isSynced(), riskOf(), formatLevels(), getTacticalMap(), pointsOfInterest(), boxesOverlap(), candidates() (+23 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.09
Nodes (58): Eventi di Zona, Gear visibile e Guardaroba, Loot per classe e Poteri, bountyGold(), stampClass(), cashSack(), grantRewards(), magicFind() (+50 more)

### Community 97 - "variants.js"
Cohesion: 0.15
Nodes (17): BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, OBELISK, TACTICAL, TACTICAL_FROM, THREAT (+9 more)

### Community 98 - "textures.js"
Cohesion: 0.19
Nodes (17): axis(), canvasOf(), clouds, cloudTile(), DIRT, field(), grainAt(), grits (+9 more)

### Community 99 - "ground.js"
Cohesion: 0.18
Nodes (20): drawDifficultyProps(), drawStream(), fillPattern(), FLAT, paintBase(), paintCracks(), paintDifficulty(), paintDunes() (+12 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "AccountStore.js"
Cohesion: 0.06
Nodes (17): DUO, quiet, sound, store, click(), el(), elements, roleGame() (+9 more)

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
Cohesion: 0.15
Nodes (16): blend(), seedOf(), feathers(), motes(), along(), BACK, DIST, flame() (+8 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.21
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "BuffSystem.js"
Cohesion: 0.07
Nodes (12): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onReward(), LagComp (+4 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "config.js"
Cohesion: 0.09
Nodes (25): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf(), lookOfHero() (+17 more)

### Community 110 - "fase2-visual.mjs"
Cohesion: 0.09
Nodes (25): createHttp(), fileFor(), TYPES, chrome, connect(), errors, http, last (+17 more)

### Community 111 - "MinimapRenderer.js"
Cohesion: 0.13
Nodes (30): bountyHint(), eventHint(), spawnHint(), towards(), GRID, drawFog(), FOG, paintMask() (+22 more)

### Community 112 - "ComboRules.js"
Cohesion: 0.23
Nodes (14): CHAIN, CLASS_SKILLS, activeData(), comboPreview(), leaves(), synergies(), getVariant(), buildUi (+6 more)

### Community 113 - "SoundSkills.js"
Cohesion: 0.21
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 114 - "talents/index.js"
Cohesion: 0.40
Nodes (10): branch(), BRANCH_MAX_POINTS, buildTree(), choice(), fx(), HYBRID_MIN_POINTS, LAYOUT, node() (+2 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 117 - "RoleModal.js"
Cohesion: 0.15
Nodes (25): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+17 more)

### Community 118 - "balance.js"
Cohesion: 0.11
Nodes (16): ASH_MARK, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, INVENTORY_SIZE, MAX_HERO_LEVEL (+8 more)

### Community 120 - "telegraphShapes.js"
Cohesion: 0.20
Nodes (11): BOSS_ROOM, ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, arenaCoverage(), arenaPoints() (+3 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.07
Nodes (52): doc(), headKey(), lookSvg(), buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey() (+44 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "MinionSystem.js"
Cohesion: 0.35
Nodes (11): stackMult(), EXPEDITION_BY_ID, callAdds(), cast(), towers(), updateBoss(), prepare(), updateDungeonMob() (+3 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "dungeonLayouts.js"
Cohesion: 0.19
Nodes (9): boss, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars(), span() (+1 more)

### Community 127 - "progress-bench.mjs"
Cohesion: 0.23
Nodes (12): BANDS, CLASSES, main(), MARKS, mean(), round1(), worker(), bestZone() (+4 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 130 - "landscape.js"
Cohesion: 0.10
Nodes (13): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE, cornerCuts(), curveLine() (+5 more)

### Community 131 - "worldManifest.js"
Cohesion: 0.13
Nodes (16): Sopravvivenza, Destrieri, Combo, dummy(), house(), tent(), bale(), COAT, HAY, stable() (+8 more)

### Community 132 - "visual-biomes.test.js"
Cohesion: 0.23
Nodes (8): all(), APPROVED, drawAirOf(), NEW, plain(), recorder(), view(), withCanvas()

### Community 133 - "HeroPreview.js"
Cohesion: 0.62
Nodes (5): drawClassPreview(), drawHeroPreview(), heroes, animateLobby(), animatePreviews()

### Community 135 - "BuffSystem.js"
Cohesion: 0.07
Nodes (41): applySync(), referenceStat(), syncFor(), knockDown(), cleanse(), dist(), isTaunt(), onPartyCast() (+33 more)

### Community 136 - "getSettings"
Cohesion: 0.10
Nodes (35): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+27 more)

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.17
Nodes (23): OFFLINE, toggleAuto(), cancelSelection(), dodgeDirection(), closeSummary(), bindInputs(), handleKey(), handleWorldClick() (+15 more)

### Community 138 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 139 - "formatNumber"
Cohesion: 0.12
Nodes (26): formatNumber(), formatShort(), UNITS, compare(), listActiveBuffs(), readMeter(), dummyDistance(), findDummy() (+18 more)

### Community 140 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 141 - "SurvivalSystem.js"
Cohesion: 0.40
Nodes (8): SURVIVAL, addSurvival(), gainOf(), gainSurvival(), sanitizeSurvival(), survivalBonuses(), pc(), survivalTooltip()

### Community 142 - "TalentTooltip.js"
Cohesion: 0.43
Nodes (7): TIER_GATES, describe(), pointsBelow(), subline(), block(), buffNames(), talentTooltip()

### Community 143 - "TerrainRenderer.js"
Cohesion: 0.11
Nodes (18): WORLD_SIZE, drawRuinNode(), isLit(), BIOMES, drawVillagePaving(), drawZoneDetails(), floors, pebble() (+10 more)

### Community 144 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 145 - "Panels.js"
Cohesion: 0.16
Nodes (19): ensureBannerEl(), showBanner(), renderCampPanel(), formatDuration(), renderDifficultyBadge(), renderOffline(), renderPanels(), button() (+11 more)

### Community 147 - "BestiaryTab.js"
Cohesion: 0.53
Nodes (5): getStars(), bestiaryHtml(), tintOf(), scopeHtml(), scopeTag()

### Community 148 - "explore-fog.test.js"
Cohesion: 0.40
Nodes (3): foggy(), lit(), total()

### Community 149 - "scene/index.js"
Cohesion: 0.21
Nodes (8): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook()

### Community 150 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

### Community 151 - "gallery-pages.js"
Cohesion: 0.17
Nodes (12): CHAPTERS, DUNGEON_BOSSES, MYTHIC_BOSS, ENEMY_TYPES, showGear(), caption(), landmarksPage(), mob() (+4 more)

### Community 153 - "MINION_ARCHETYPES"
Cohesion: 0.50
Nodes (3): BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES

### Community 154 - "server/index.js"
Cohesion: 0.12
Nodes (13): closeSockets, http, last, loop, rooms, shutdown(), newCode(), CLASS_ROLE (+5 more)

### Community 156 - "vfx/zones.js"
Cohesion: 0.25
Nodes (6): blizzard, mine, opening(), ward, well, ZONES_ART

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `CombatSystem.js`, `SaveTransfer.js`, `Game.js`, `saveGame`, `SaveSystem.js`, `DungeonSystem.js`, `SkillSystem.js`, `BountySystem.js`, `MountSystem.js`, `ManualAutoCast.js`, `CampPanel.js`, `ComboSystem.js`, `TalentSystem.js`, `ExploreSystem.js`, `HeroRenderer.js`, `getClass`, `Game`, `CoopDungeon.js`, `HeroStats.js`, `AutoEquipSystem.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `InventorySystem.js`, `LootSystem.js`, `coop`, `RoleModal.js`, `BatchInventorySystem.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06901960784313725 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `formatNumber` to `render/juice.js`, `ItemCard.js`, `CombatSystem.js`, `Lobby.js`, `DungeonSystem.js`, `DungeonSummaryModal.js`, `$`, `MountSystem.js`, `CampPanel.js`, `TelegraphSystem.js`, `ComboSystem.js`, `BountySystem.js`, `saveGame`, `CoopDungeon.js`, `HeroStats.js`, `AutoEquipSystem.js`, `roomSummary.js`, `InventorySystem.js`, `LootSystem.js`, `RoleModal.js`, `Panels.js`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07662337662337662 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `BountySystem.js` to `ItemCard.js`, `Renderer.js`, `Sound`, `ClassLoot.js`, `DungeonSystem.js`, `CampPanel.js`, `protocol.js`, `DifficultyScenery.js`, `glow.js`, `CoopDungeon.js`, `w2-landscape.test.js`, `LootSystem.js`, `ground.js`, `landscape.js`, `TerrainRenderer.js`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.081010101010101 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04316939890710383 - nodes in this community are weakly interconnected._