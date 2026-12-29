# Graph Report - Test_g  (2026-12-29)

## Corpus Check
- 717 files · ~423,033 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 5072 nodes · 18473 edges · 175 communities (162 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 430 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `33d07914`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- motifs.js
- main.js
- mobManifest.js
- Renderer.js
- ItemCard.js
- CombatSystem.js
- ref_node_assert
- SaveTransfer.js
- Game.js
- Renderer.js
- DummySystem.js
- package.json
- Game.js
- MinimapRenderer.js
- saveGame
- heroManifest.js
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
- helpers3b.js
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
- dungeonLayouts.js
- CampPanel.js
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
- poly
- BountySystem.js
- icons/README.md
- RNG
- Snapshot.js
- HeroSprite.js
- protocol.js
- getZone
- balance-bench.mjs
- lairs.js
- gearLooks.js
- Rooms
- getClass
- archerArmor.js
- clamp
- heroManifest.js
- HeroImport.js
- GameState.js
- DungeonSystem.js
- Effects.js
- HeroSystem.js
- vfx-catalog.test.js
- join
- BuffSystem.js
- MobRenderer.js
- ref_node_test
- glow.js
- classes.js
- gear-visual.mjs
- coopActions.js
- HeroRenderer.js
- roomSummary.js
- AutoEquipSystem.js
- shade
- HeroTrack.js
- textures.js
- coop-visual.mjs
- vfx-fingerprints.test.js
- Room
- stations.js
- scene/ground.js
- weaponsRanged.js
- skills/index.js
- MapPanel.js
- icons.js
- ExploreSystem.js
- WorldMap.js
- ZoneEventRewards.js
- coop
- SpawnSystem.js
- config.js
- progress-bench.mjs
- services
- MountSystem.js
- BiomeMobShapes.js
- dungeonProps.js
- itemIcon.js
- noise
- pacing-visual.mjs
- Party
- folk.js
- CombatSystem.js
- BuffAuraRenderer.js
- dungeonLights.js
- getClass
- auras.js
- MilestoneSystem.js
- data/zones.js
- QuestHud.js
- RoleModal.js
- archerArmor.js
- TeamStash
- Sound
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- parries.js
- SkillHud.js
- landscape.js
- DungeonInteract.js
- kite-bench.mjs
- coopMechanics.js
- legwear.js
- worldManifest.js
- DungeonRewards.js
- fase2-visual.mjs
- dungeons.js
- ZoneSystem.js
- getSettings
- InteractionSystem.js
- HeroRenderer.js
- saveGame
- hero-visual.mjs
- ZoneEventSystem.js
- visual-slice-lib.mjs
- visual-biomes.test.js
- BuffHud.js
- ViewState.js
- vfx-catalog.mjs
- skill-visual.mjs
- GearAuraRenderer.js
- TerrainRenderer.js
- gear-render.test.js
- CoopGame
- fase3a-visual.mjs
- MountRenderer.js
- Room.js
- zone.js
- SettingsPanel.js
- scene/ground.js
- visual-dungeons.test.js
- StashPanel.js
- tactical.js
- Prediction
- visual-gear-classes.test.js
- visual-dark.test.js
- getRaster
- dungeonFloor.js
- obsidian.js
- dungeonBosses.js
- overlays.js
- showBanner
- step3b.test.js
- step2b.test.js
- mobEntries
- desert.js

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
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Co-op: regole` --references--> `clearSlotData()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/AccountStore.js
- `Eroi, gear e icone` --references--> `resolveAppearance()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Appearance.js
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

## Communities (175 total, 13 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.12
Nodes (24): Co-op: regole, legacyHeroUid(), sanitizePortals(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer() (+16 more)

### Community 2 - "motifs.js"
Cohesion: 0.10
Nodes (59): makeKit(), accent(), art(), disc(), dot(), flat(), glow(), grad() (+51 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (25): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop (+17 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "Renderer.js"
Cohesion: 0.07
Nodes (45): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, drawAmbientWeather(), drawVignette() (+37 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.13
Nodes (32): INVENTORY_SIZE, GEAR_PRESETS, ITEM_SLOTS, RELIC_GRADES, scaledStats(), getItemPower(), getRecycleValue(), applyPreset() (+24 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.07
Nodes (58): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, vfxLife(), startCharge(), updateCharge() (+50 more)

### Community 8 - "ref_node_assert"
Cohesion: 0.07
Nodes (27): onPartyEvent(), summaryOf(), snapshotView(), as(), banner(), cast(), squad(), temp() (+19 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.16
Nodes (25): SCHEMA_T3B, allKeys(), BACKUP_KEY, exportSave(), fail(), heroList(), importSave(), isHeroSave() (+17 more)

### Community 10 - "Game.js"
Cohesion: 0.12
Nodes (16): clearSlotData(), Game, cleanName(), ensureIndex(), INDEX_KEY, listSlots(), PRE_7A_KEY, readIndex() (+8 more)

### Community 11 - "Renderer.js"
Cohesion: 0.12
Nodes (44): Combattimento nelle spedizioni, drawDodgeFx(), drawInteractables(), drawHazards(), drawPillar(), withDungeonClip(), BEAMS, drawAim() (+36 more)

### Community 12 - "DummySystem.js"
Cohesion: 0.18
Nodes (21): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), recordStagger(), touch(), createDummy() (+13 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.10
Nodes (40): dist(), pickTarget(), updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync() (+32 more)

### Community 15 - "MinimapRenderer.js"
Cohesion: 0.14
Nodes (28): GRID, difficultyLook(), sceneTheme(), drawFog(), FOG, paintMask(), paintVeil(), trace() (+20 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (36): clean(), SLOT_COUNT, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done() (+28 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.08
Nodes (29): AMBER, arrow(), FEATHER, GREEN, HEMS, QUIVERS, vial(), HAIR (+21 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (40): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, slotKeys(), STALE, sanitizeBestiary() (+32 more)

### Community 19 - "dropRules.js"
Cohesion: 0.16
Nodes (24): STASH_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.05
Nodes (38): line(), stone(), newGame(), resetWorld(), restoreRandom(), click(), el(), elements (+30 more)

### Community 22 - "brush.js"
Cohesion: 0.10
Nodes (37): HOT, clamp(), INK, TAU, force, novaHoly, volt, GLYPHS (+29 more)

### Community 23 - "Lobby.js"
Cohesion: 0.13
Nodes (23): isDifficultyUnlocked(), recordUnlocks(), setDifficulty(), NAME_MAX, difficultyHtml(), resetSignatures(), drawClassPreview(), drawHeroPreview() (+15 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.10
Nodes (31): Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Loot per classe e Poteri, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+23 more)

### Community 26 - "vfx-slice.mjs"
Cohesion: 0.13
Nodes (27): shots(), trio(), duo(), openDuo(), SPOT, errors, openPage(), openStage() (+19 more)

### Community 27 - "SurvivalSystem.js"
Cohesion: 0.39
Nodes (7): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), reviveSurvival(), sanitizeSurvival()

### Community 28 - "CampaignGuide.js"
Cohesion: 0.15
Nodes (26): pinnedBounty(), chestProgress(), bossGuide(), campaignGuide(), entranceZone(), expeditionGuide(), guideFor(), guideLine() (+18 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.07
Nodes (27): dummy(), near(), refill(), run(), castAndRun(), powerGame(), targets(), both() (+19 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.12
Nodes (27): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+19 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "step7b.test.js"
Cohesion: 0.09
Nodes (20): seedRandom(), assert(), duel(), lair(), LAIRS, begin(), eventGame(), fight() (+12 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (51): getCapacity(), findHunter(), getThreat(), updateHud(), renderCampPanel(), renderComboHud(), card(), renderAllyCards() (+43 more)

### Community 34 - "EnhanceTab.js"
Cohesion: 0.13
Nodes (28): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BLESSING_BY_ID, blessingValue(), AWAKENINGS, ENHANCE (+20 more)

### Community 35 - "AllyRenderer.js"
Cohesion: 0.14
Nodes (26): allyAlpha(), drawAllies(), drawDownedSigns(), drawFallen(), drawLabel(), proxies, sceneFor(), drawGroundVfx() (+18 more)

### Community 36 - "registry.js"
Cohesion: 0.08
Nodes (31): rim(), consecrate, cone, crack, NOVAS, arrow(), arrowField(), fireLook (+23 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.19
Nodes (23): at(), born, calm(), caster(), clashes, clock(), dash(), DUNES (+15 more)

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.16
Nodes (20): args, at(), crypt(), danger(), DANGER, dungeon(), duoIn(), fight() (+12 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.15
Nodes (30): stackMult(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, callAdds(), cast(), towers(), updateBoss() (+22 more)

### Community 41 - "dungeonLayouts.js"
Cohesion: 0.10
Nodes (20): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+12 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.11
Nodes (50): BLESSING_FROM, BLESSINGS, FACILITIES, FORGE, STATION_COSTS, STATIONS, TRANSMUTE, WARMTH (+42 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.12
Nodes (40): updateCoopDungeon(), DUNGEON_MODIFIERS, applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), getDodge(), isInvulnerable() (+32 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.09
Nodes (72): Classi e combo, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun() (+64 more)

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
Cohesion: 0.17
Nodes (38): Skill, barra e Parata, at(), blades(), crystal(), halo(), PARRY_SHAPES, shield(), arrow() (+30 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.14
Nodes (25): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), advanceBounties() (+17 more)

### Community 51 - "RNG"
Cohesion: 0.15
Nodes (10): cornerCuts(), curveLine(), ROAD_DRIFT, segment(), distToSegment(), generateWorld(), isReserved(), NODES (+2 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.22
Nodes (19): teleportWait(), brakePace(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState() (+11 more)

### Community 53 - "HeroSprite.js"
Cohesion: 0.09
Nodes (43): GEM_LIGHT, BOW_TIPS, mannequin(), stamp(), heroLayers(), lookFor(), spriteOptions(), CLASSES (+35 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "getZone"
Cohesion: 0.21
Nodes (21): contentLevel(), ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), riskOf(), rollAreaLevel() (+13 more)

### Community 56 - "balance-bench.mjs"
Cohesion: 0.10
Nodes (15): CLASSES, DRAGONS, EXPEDITIONS, main(), mean(), MODES, REGIONS, worker() (+7 more)

### Community 57 - "lairs.js"
Cohesion: 0.09
Nodes (35): LEASH, PAINTERS, spot(), tones(), BORDER, BORDER_ALPHA, drawLair(), drawReach() (+27 more)

### Community 58 - "gearLooks.js"
Cohesion: 0.09
Nodes (45): lookOfHero(), AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook(), KNOWN (+37 more)

### Community 60 - "getClass"
Cohesion: 0.24
Nodes (18): referenceStat(), getClass(), CHAIN, CLASS_SKILLS, carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos() (+10 more)

### Community 61 - "archerArmor.js"
Cohesion: 0.07
Nodes (33): helm(), CAPES, halo(), helm(), HELMS, RIMS, SET_HELMS, SET_PADS (+25 more)

### Community 62 - "clamp"
Cohesion: 0.20
Nodes (11): LENGTH, LOOKS, memory, track(), trail(), bolt(), ribbon(), spine() (+3 more)

### Community 63 - "heroManifest.js"
Cohesion: 0.14
Nodes (21): Eroi, gear e icone, fore(), shin(), thigh(), upper(), HEADROOM, lifted(), heroDoc() (+13 more)

### Community 64 - "HeroImport.js"
Cohesion: 0.19
Nodes (17): createContext(), emptyOutbox(), HERO_FIELDS, pluck(), clamp(), clampItem(), cleanSave(), finite() (+9 more)

### Community 65 - "GameState.js"
Cohesion: 0.16
Nodes (21): STARTER_ITEM, emptyTransmog(), sanitizeTransmog(), createAutoState(), createBuffState(), createEnhanceState(), decodeExplored(), initState() (+13 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.14
Nodes (29): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), win(), chargesFor() (+21 more)

### Community 67 - "Effects.js"
Cohesion: 0.12
Nodes (21): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, flushHeal() (+13 more)

### Community 68 - "HeroSystem.js"
Cohesion: 0.07
Nodes (68): Mosse anti-kite, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+60 more)

### Community 69 - "vfx-catalog.test.js"
Cohesion: 0.13
Nodes (18): AGES, ALL, at, CALM, draw(), FIELDS, FLYING, GRADIENT (+10 more)

### Community 70 - "join"
Cohesion: 0.14
Nodes (44): BODY, body(), quiver(), cape(), PADS, pads(), BODY, body() (+36 more)

### Community 71 - "BuffSystem.js"
Cohesion: 0.09
Nodes (32): Architettura dei moduli (`src/`), taunt(), cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield() (+24 more)

### Community 72 - "MobRenderer.js"
Cohesion: 0.08
Nodes (38): ANIMATE, drawCamp(), DRAWS, drawStation(), flame(), DRAGON_SHAPES, drawDragon(), poly() (+30 more)

### Community 73 - "ref_node_test"
Cohesion: 0.05
Nodes (35): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), body (+27 more)

### Community 74 - "glow.js"
Cohesion: 0.16
Nodes (17): Profili visivi: terreno, luce e atmosfera, calm(), drawAir(), drawClouds(), drawMotes(), swayOf(), calm(), drawDrift() (+9 more)

### Community 75 - "classes.js"
Cohesion: 0.24
Nodes (16): MAGE_BASE, WARRIOR_BASE, ARCHER_TREE, CLERIC_TREE, branch(), BRANCH_MAX_POINTS, buildTree(), choice() (+8 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "coopActions.js"
Cohesion: 0.20
Nodes (18): setSetting(), copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions(), PROFILE_ACTIONS, selectDungeonMode(), selectExpedition() (+10 more)

### Community 78 - "HeroRenderer.js"
Cohesion: 0.08
Nodes (48): CHAPTERS, getChapter(), CLASS_IDS, CLASSES, SET_LOOKS, HERO, drawHero(), drawParry() (+40 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.21
Nodes (18): ROOM_SIZE, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE, chip() (+10 more)

### Community 80 - "AutoEquipSystem.js"
Cohesion: 0.09
Nodes (39): formatNumber(), UNITS, AUTO_SALVAGE_RARITIES, RARITIES, ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS (+31 more)

### Community 81 - "shade"
Cohesion: 0.12
Nodes (22): Sprite (mondo di gioco), CLASS_COLORS, doc(), INK, shade(), SKIN, STROKE, tint() (+14 more)

### Community 82 - "HeroTrack.js"
Cohesion: 0.09
Nodes (31): BRAKE, DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET (+23 more)

### Community 83 - "textures.js"
Cohesion: 0.17
Nodes (19): fillPattern(), paintBase(), axis(), canvasOf(), clouds, cloudTile(), detailTile(), DIRT (+11 more)

### Community 84 - "coop-visual.mjs"
Cohesion: 0.09
Nodes (22): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+14 more)

### Community 85 - "vfx-fingerprints.test.js"
Cohesion: 0.20
Nodes (11): AGES, at, FILE, MARKS, paint(), plain(), prints(), recorder() (+3 more)

### Community 86 - "Room"
Cohesion: 0.19
Nodes (4): Room, defaultSettings(), settingsValid(), collectRewards()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "scene/ground.js"
Cohesion: 0.25
Nodes (19): cobble(), drawPool(), inBed(), island(), palm(), river(), STREAMS, tuft() (+11 more)

### Community 89 - "weaponsRanged.js"
Cohesion: 0.07
Nodes (41): weaponOf(), WOOD, CENSERS, chain(), CLUBS, FLANGES, HAMMERS, KINDS (+33 more)

### Community 90 - "skills/index.js"
Cohesion: 0.22
Nodes (12): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, LOADOUT_SIZE, SPEC_GATES (+4 more)

### Community 91 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 92 - "icons.js"
Cohesion: 0.14
Nodes (25): Grafica (tema dark fantasy), ITEM_LORE, ITEM_SETS, canRaster(), bestOwned(), cpHtml(), detailHtml(), drawBossPreview() (+17 more)

### Community 93 - "ExploreSystem.js"
Cohesion: 0.19
Nodes (14): Esplorazione e guida di Campagna, AUTOSAVE_SECONDS, BYTES, CELL, cellOf(), encodeExplored(), exploreDungeon(), exploreRegion() (+6 more)

### Community 94 - "WorldMap.js"
Cohesion: 0.29
Nodes (13): bossLine(), follower(), found(), links(), portalButton(), portalsOf(), regionCard(), regionState() (+5 more)

### Community 95 - "ZoneEventRewards.js"
Cohesion: 0.11
Nodes (37): Eventi di Zona, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+29 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (37): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM (+29 more)

### Community 98 - "config.js"
Cohesion: 0.07
Nodes (36): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, GEAR_SLOTS (+28 more)

### Community 99 - "progress-bench.mjs"
Cohesion: 0.23
Nodes (12): BANDS, CLASSES, main(), MARKS, mean(), round1(), worker(), bestZone() (+4 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "MountSystem.js"
Cohesion: 0.18
Nodes (21): LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, canBuyMount(), dismount(), heroMounts() (+13 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.16
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "itemIcon.js"
Cohesion: 0.08
Nodes (25): HERO_MATERIALS, EMBLEMS, HANGS, HEMS, weaponSize(), BACKGROUNDS, HALOS, ICON_DEFS (+17 more)

### Community 105 - "noise"
Cohesion: 0.10
Nodes (45): chevrons(), blend(), cracks(), crescent(), debris(), disc(), flash(), FLAT (+37 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.19
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "Party"
Cohesion: 0.05
Nodes (31): addThreat(), healThreat(), roleFactor(), onReward(), LagComp, rewindTicks(), applySync(), Party (+23 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "CombatSystem.js"
Cohesion: 0.11
Nodes (39): CRIT_MULT, STAGGER, OBELISK, registerKill(), emitCombatEvent(), dropGold(), killMob(), zoneCoins() (+31 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.14
Nodes (20): buff(), BUFF_CATEGORY_RANK, BUFFS, add(), CARVED, drawBuffGround(), drawBuffOver(), drawShieldShell() (+12 more)

### Community 111 - "dungeonLights.js"
Cohesion: 0.09
Nodes (37): EXPEDITION_BY_ID, ALLY_LIGHT, BURST_VFX, CLASSIC_VFX, VFX_LIFE, allPillars(), pillarNodes(), isUnlocked() (+29 more)

### Community 112 - "getClass"
Cohesion: 0.23
Nodes (20): activeData(), comboPreview(), leaves(), synergies(), branchPoints(), getSkillCooldown(), getSkillCost(), getVariant() (+12 more)

### Community 113 - "auras.js"
Cohesion: 0.14
Nodes (17): auraArcane, auraFire, auraHaste, auraHoly, auraIron, AURAS, auraWar, flat() (+9 more)

### Community 114 - "MilestoneSystem.js"
Cohesion: 0.13
Nodes (32): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, addItem(), weakestFirst(), withFragmentBonus() (+24 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "QuestHud.js"
Cohesion: 0.18
Nodes (13): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, getStars(), bestiaryHtml(), tintOf(), bountySig(), scopeHtml() (+5 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.08
Nodes (38): ASH_MARK, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, GOLD_GROWTH, LEVEL_DELTA (+30 more)

### Community 118 - "archerArmor.js"
Cohesion: 0.15
Nodes (8): CAPES, dark(), FUR, HELMS, look(), RIMS, SET_HELMS, SET_PADS

### Community 120 - "Sound"
Cohesion: 0.11
Nodes (7): noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.07
Nodes (29): HERO_ENTRIES, buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey(), drawMobSprite(), MOB_FLASH (+21 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "parries.js"
Cohesion: 0.31
Nodes (6): burstOf(), clang(), isParryRing(), LOOKS, MARKS, PARRIES

### Community 125 - "SkillHud.js"
Cohesion: 0.13
Nodes (22): formatShort(), SKILL_SCALING, ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES (+14 more)

### Community 126 - "landscape.js"
Cohesion: 0.24
Nodes (6): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE

### Community 127 - "DungeonInteract.js"
Cohesion: 0.16
Nodes (17): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, ELITE (+9 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "coopMechanics.js"
Cohesion: 0.18
Nodes (15): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+7 more)

### Community 130 - "legwear.js"
Cohesion: 0.14
Nodes (19): LEATHER, drawWeapon(), BANDS, relic(), ring(), SETTINGS, weaponShape(), BELTS (+11 more)

### Community 131 - "worldManifest.js"
Cohesion: 0.17
Nodes (16): Sopravvivenza, Destrieri, Combo, dummy(), house(), tent(), bale(), COAT, HAY, stable() (+8 more)

### Community 132 - "DungeonRewards.js"
Cohesion: 0.20
Nodes (20): CP_BANDS, MASTERY, cashSack(), defeatSummary(), freeze(), grantRewards(), magicFind(), record() (+12 more)

### Community 133 - "fase2-visual.mjs"
Cohesion: 0.21
Nodes (11): chrome, connect(), errors, http, last, openPage(), profile, rooms (+3 more)

### Community 134 - "dungeons.js"
Cohesion: 0.22
Nodes (6): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_MODES, PARTY

### Community 135 - "ZoneSystem.js"
Cohesion: 0.11
Nodes (26): applySettings(), gameView(), unlockedFor(), BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID (+18 more)

### Community 136 - "getSettings"
Cohesion: 0.10
Nodes (26): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+18 more)

### Community 137 - "InteractionSystem.js"
Cohesion: 0.06
Nodes (66): ACTIVE, HANDLERS, AUTO_CAST, OFFLINE, campSpots(), toggleAuto(), autoSelection(), cancelSelection() (+58 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.39
Nodes (16): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+8 more)

### Community 139 - "saveGame"
Cohesion: 0.16
Nodes (27): applyAutoEquip(), executeBatchRecycle(), previewBatch(), removable(), repeatFromSummary(), canAcceptItem(), changed(), equipItem() (+19 more)

### Community 140 - "hero-visual.mjs"
Cohesion: 0.18
Nodes (15): CLASSES, CLIP, compare(), enter(), lineup(), [OUT, MODE = 'scatta', ...ARGS], PACK, PLACES (+7 more)

### Community 141 - "ZoneEventSystem.js"
Cohesion: 0.15
Nodes (23): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, bountyHint(), eventHint(), spawnHint(), towards() (+15 more)

### Community 142 - "visual-slice-lib.mjs"
Cohesion: 0.21
Nodes (12): FIELD, frameTimes(), ms(), OVERLAPS, rank(), diffFolders(), mean(), ms() (+4 more)

### Community 143 - "visual-biomes.test.js"
Cohesion: 0.11
Nodes (16): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook() (+8 more)

### Community 144 - "BuffHud.js"
Cohesion: 0.24
Nodes (13): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), secondsLabel(), secondsLeft() (+5 more)

### Community 145 - "ViewState.js"
Cohesion: 0.11
Nodes (20): layoutFor(), setWorld(), Interpolation, SECTIONS, PROTOCOL, applyDelta(), applyState(), chargeOf() (+12 more)

### Community 146 - "vfx-catalog.mjs"
Cohesion: 0.18
Nodes (13): ARENA, cell(), CLIP, compare(), CRYPT, FAR, NEAR, [OUT, MODE, ...ARGS] (+5 more)

### Community 147 - "skill-visual.mjs"
Cohesion: 0.17
Nodes (14): AHEAD, capture(), classOf(), comma(), field(), framesOf(), match(), MOMENTS (+6 more)

### Community 148 - "GearAuraRenderer.js"
Cohesion: 0.28
Nodes (12): AURA_COLORS, ALPHA, colorOf(), drawShoulderAura(), drawWeaponAura(), drawWeaponRunes(), glow(), halo() (+4 more)

### Community 149 - "TerrainRenderer.js"
Cohesion: 0.09
Nodes (30): RNG, WORLD_SIZE, DIFFICULTY_THEMES, landscapeOf(), setupInteractables(), drawDifficultyGround(), drawDifficultyProps(), PROPS (+22 more)

### Community 150 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 151 - "CoopGame"
Cohesion: 0.23
Nodes (3): RoomSim, applyCommand(), CoopGame

### Community 152 - "fase3a-visual.mjs"
Cohesion: 0.21
Nodes (11): chrome, connect(), errors, http, last, openPage(), profile, rooms (+3 more)

### Community 153 - "MountRenderer.js"
Cohesion: 0.29
Nodes (10): drawMounted(), FAR, gallop(), layer(), memory, NEAR, place(), rasters() (+2 more)

### Community 154 - "Room.js"
Cohesion: 0.08
Nodes (22): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, InputBuffer, cardOf() (+14 more)

### Community 155 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 156 - "SettingsPanel.js"
Cohesion: 0.40
Nodes (9): currentHeroes(), backupHtml(), choiceRow(), confirmHtml(), heroNames(), panelHtml(), percent(), toggleRow() (+1 more)

### Community 157 - "scene/ground.js"
Cohesion: 0.14
Nodes (28): drawStream(), FLAT, paintCracks(), paintDifficulty(), paintDunes(), paintGround(), paintPlants(), paintRoads() (+20 more)

### Community 158 - "visual-dungeons.test.js"
Cohesion: 0.28
Nodes (5): inside(), recorder(), rgb(), unlit(), withCanvas()

### Community 159 - "StashPanel.js"
Cohesion: 0.46
Nodes (7): button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 160 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 162 - "visual-gear-classes.test.js"
Cohesion: 0.22
Nodes (4): couples, FACES, forms(), outlines()

### Community 163 - "visual-dark.test.js"
Cohesion: 0.25
Nodes (4): CASTS, crypt(), env, MARKS

### Community 165 - "getRaster"
Cohesion: 0.12
Nodes (29): Spedizioni: piante, Bauli, ingressi, campStage(), chord(), drawChest(), drawEntrances(), drawInteractableLabels(), drawLabel(), drawShrine() (+21 more)

### Community 166 - "dungeonFloor.js"
Cohesion: 0.21
Nodes (17): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+9 more)

### Community 167 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

### Community 171 - "step3b.test.js"
Cohesion: 0.08
Nodes (8): foggy(), lit(), total(), CHAIN, range(), dungeonRun(), classGame(), KINDS

### Community 175 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 176 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Party` connect `Party` to `ref_node_assert`, `HeroImport.js`, `BuffSystem.js`, `ZoneSystem.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07180851063829788 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `AutoEquipSystem.js` to `Renderer.js`, `ItemCard.js`, `DummySystem.js`, `Lobby.js`, `$`, `EnhanceTab.js`, `CampPanel.js`, `TelegraphSystem.js`, `ComboSystem.js`, `BountySystem.js`, `DungeonSystem.js`, `Effects.js`, `HeroSystem.js`, `roomSummary.js`, `icons.js`, `ZoneEventRewards.js`, `config.js`, `MountSystem.js`, `CombatSystem.js`, `QuestHud.js`, `RoleModal.js`, `SkillHud.js`, `saveGame`, `BuffHud.js`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11742424242424243 - nodes in this community are weakly interconnected._
- **Why does `Sound` connect `Sound` to `main.js`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Should `motifs.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10353781239857189 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04295220810647308 - nodes in this community are weakly interconnected._