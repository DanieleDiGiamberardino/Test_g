# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 672 files · ~360,186 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4586 nodes · 16822 edges · 155 communities (147 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 400 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78d4095e`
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
- LegendaryPowers.js
- ref_node_test
- SaveTransfer.js
- config.js
- Renderer.js
- CombatSystem.js
- package.json
- Game.js
- Sound
- saveGame
- bible.js
- SaveSystem.js
- dropRules.js
- README.md
- helpers3b.js
- noise
- Lobby.js
- polish-visual.mjs
- classes.js
- DungeonSystem.js
- ZoneSystem.js
- BasicAttack.js
- newGame
- SkillSystem.js
- landmarksGreen.js
- formatNumber
- $
- RNG
- WorldSystem.js
- registry.js
- RelicSystem.js
- getRaster
- Effects.js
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
- ForgeSystem.js
- HeroRenderer.js
- Rooms
- getClass
- explore-ai-visual.mjs
- DodgeSystem.js
- .render
- Game
- InventorySystem.js
- DungeonInteract.js
- coop-visual.mjs
- skillCards.js
- HeroStats.js
- bible.js
- ClientSession
- w2-landscape.test.js
- zombs_reborn_tests_helpers3b_config
- DungeonRewards.js
- fase2-visual.mjs
- gear-visual.mjs
- brush.js
- MobRenderer.js
- HeroRenderer.js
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
- ZoneEventSystem.js
- coopMechanics.js
- SKILL_BY_ID
- WorldMap.js
- LootSystem.js
- coop
- DifficultySystem.js
- textures.js
- TerrainRenderer.js
- services
- AccountStore.js
- BiomeMobShapes.js
- dungeonProps.js
- defs.js
- HeroSystem.js
- pacing-visual.mjs
- BuffSystem.js
- folk.js
- config.js
- fase2-visual.mjs
- MinimapRenderer.js
- ComboRules.js
- SoundSkills.js
- CoopCommands.js
- data/zones.js
- ViewState.js
- RoleModal.js
- balance.js
- TeamStash
- dungeonLayouts.js
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- BuffAuraRenderer.js
- skillMastery/index.js
- shadows.js
- zone.js
- kite-bench.mjs
- tactical.js
- w2-landscape.test.js
- worldManifest.js
- MapPanel.js
- Lobby.js
- DungeonPanel.js
- ParrySystem.js
- getSettings
- BatchInventorySystem.js
- gear-render.test.js
- BuffHud.js
- mobEntries
- SurvivalSystem.js
- DummyPanel.js
- biomeGround.js
- desert.js
- StashPanel.js
- overlays.js
- SkillHud.js
- Tooltip.js
- scene/index.js
- obsidian.js
- dungeonBosses.js
- server/index.js
- RuinMobShapes.js
- vfx/zones.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 99 edges
3. `getClass()` - 85 edges
4. `formatNumber()` - 78 edges
5. `newGame()` - 77 edges
6. `getZone()` - 76 edges
7. `resetWorld()` - 67 edges
8. `refreshHeroStats()` - 67 edges
9. `addFloatingText()` - 62 edges
10. `restoreRandom()` - 61 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Profili visivi: terreno, luce e atmosfera` --references--> `groundShadow()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/scene/shadows.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/render/TerrainRenderer.js -> zombs-reborn/src/game/render/scene/ground.js -> zombs-reborn/src/game/render/TerrainRenderer.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/data/skillMastery/index.js -> zombs-reborn/src/data/skillMastery/mage.js -> zombs-reborn/src/data/skillMastery/index.js`

## Communities (155 total, 8 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.11
Nodes (29): setDifficulty(), readTrash(), restoreTrash(), createView(), healthUrl(), normalizeServer(), resolveServer(), saveServer() (+21 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (77): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+69 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (34): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, savePreset(), ACTIONS, canvas (+26 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "render/juice.js"
Cohesion: 0.12
Nodes (23): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+15 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.08
Nodes (47): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, GEAR_SLOTS, ITEM_LEVEL_SCALING (+39 more)

### Community 7 - "LegendaryPowers.js"
Cohesion: 0.12
Nodes (43): startCharge(), pullMobs(), areaAttack(), blockedAt(), sees(), volley(), aim(), giveShield() (+35 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (45): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+37 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.11
Nodes (40): setSetting(), count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+32 more)

### Community 10 - "config.js"
Cohesion: 0.17
Nodes (7): AUTO_CAST, buff(), BUFF_CATEGORY_RANK, BUFFS, CHAPTERS, REFORGE, CLASS_SKILLS

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (74): Combattimento nelle spedizioni, Profili visivi: terreno, luce e atmosfera, Spedizioni: piante, Bauli, ingressi, allyAlpha(), drawAllies(), drawDowned(), drawLabel(), proxies (+66 more)

### Community 12 - "CombatSystem.js"
Cohesion: 0.13
Nodes (37): SET_TUNING, emitCombatEvent(), damageMob(), dropGold(), killMob(), zoneCoins(), defenseReduction(), levelPenalty() (+29 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.13
Nodes (28): stepCoop(), stepHero(), updateSync(), contentLevel(), referenceStat(), syncFor(), crawl(), endTeleportGuard() (+20 more)

### Community 15 - "Sound"
Cohesion: 0.15
Nodes (7): noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (36): clean(), INVENTORY_SIZE, TEAM_STASH_SIZE, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem() (+28 more)

### Community 17 - "bible.js"
Cohesion: 0.31
Nodes (12): tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS, HORN, horns() (+4 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (41): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+33 more)

### Community 19 - "dropRules.js"
Cohesion: 0.17
Nodes (23): bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick(), DRAG_THRESHOLD (+15 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.05
Nodes (42): line(), stone(), foggy(), lit(), total(), near(), newGame(), resetWorld() (+34 more)

### Community 22 - "noise"
Cohesion: 0.15
Nodes (24): blend(), chunk(), cracks(), debris(), tongues(), fissures(), seedOf(), hash() (+16 more)

### Community 23 - "Lobby.js"
Cohesion: 0.11
Nodes (32): ROOM_SIZE, NAME_MAX, currentHeroes(), formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml() (+24 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "classes.js"
Cohesion: 0.07
Nodes (47): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+39 more)

### Community 26 - "DungeonSystem.js"
Cohesion: 0.09
Nodes (39): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+31 more)

### Community 27 - "ZoneSystem.js"
Cohesion: 0.08
Nodes (47): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, assignIds(), moveParty(), getChapter(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID (+39 more)

### Community 28 - "BasicAttack.js"
Cohesion: 0.22
Nodes (16): DUMMY, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+8 more)

### Community 29 - "newGame"
Cohesion: 0.05
Nodes (32): dummy(), emptyTalents, refill(), run(), castAndRun(), powerGame(), targets(), both() (+24 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.12
Nodes (28): SKILL_BY_ID, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast() (+20 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "formatNumber"
Cohesion: 0.10
Nodes (41): formatNumber(), UNITS, endgameScale(), GEAR_PRESETS, ITEM_LORE, ITEM_SLOTS, findOwnedItem(), holdEntry() (+33 more)

### Community 33 - "$"
Cohesion: 0.12
Nodes (45): getXpProgress(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner(), renderCampPanel(), renderComboHud() (+37 more)

### Community 34 - "RNG"
Cohesion: 0.13
Nodes (10): RNG, setupInteractables(), drawDifficultyGround(), BIOMES, drawVillagePaving(), drawZoneDetails(), floors, paintFloor() (+2 more)

### Community 35 - "WorldSystem.js"
Cohesion: 0.06
Nodes (62): Mosse anti-kite, landing(), STRIKES, teleport(), WORLD_SIZE, BRAKE, DARK, DUNGEON_SHOTS (+54 more)

### Community 36 - "registry.js"
Cohesion: 0.10
Nodes (25): streaks(), rim(), banner, circle(), floor(), storm, vortex, cone (+17 more)

### Community 37 - "RelicSystem.js"
Cohesion: 0.11
Nodes (38): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, FORGE, STATION_COSTS, TRANSMUTE, fine(), pc() (+30 more)

### Community 38 - "getRaster"
Cohesion: 0.06
Nodes (78): headKey(), campStage(), chord(), drawChest(), drawEntrances(), drawInteractables(), drawLabel(), drawShrine() (+70 more)

### Community 39 - "Effects.js"
Cohesion: 0.12
Nodes (22): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+14 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.15
Nodes (29): stackMult(), BOSS_ADDS, WAVE_ARCHETYPES, callAdds(), cast(), towers(), updateBoss(), guardianDef() (+21 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.14
Nodes (20): SKILL_SCALING, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+12 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (45): FACILITIES, WARMTH, LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, STATION_MAX (+37 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.13
Nodes (37): applyBuff(), sameMods(), checkPerfectDodge(), isInvulnerable(), PILLAR_BLOCK, enrage(), has(), onDungeonKill() (+29 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.10
Nodes (59): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun(), forEachMobInRadius() (+51 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (48): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+40 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.12
Nodes (18): talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp() (+10 more)

### Community 48 - "ink"
Cohesion: 0.31
Nodes (16): ink(), poly(), beam(), beatOf(), boltArcane(), boltHoly(), deadshot(), drawKnight() (+8 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.07
Nodes (55): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), MILESTONE_BY_ID (+47 more)

### Community 51 - "HeroImport.js"
Cohesion: 0.27
Nodes (13): pluck(), clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX (+5 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.23
Nodes (18): teleportWait(), brakePace(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due() (+10 more)

### Community 53 - "ExploreSystem.js"
Cohesion: 0.13
Nodes (23): AUTOSAVE_SECONDS, LEGACY_QUEST_IDS, emptyTransmog(), sanitizeTransmog(), BYTES, CELL, cellOf(), decodeExplored() (+15 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "getZone"
Cohesion: 0.14
Nodes (32): ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), bountyHint(), eventHint(), spawnHint(), towards() (+24 more)

### Community 56 - "ref_node_fs"
Cohesion: 0.09
Nodes (17): CLASSES, DRAGONS, EXPEDITIONS, main(), mean(), MODES, REGIONS, worker() (+9 more)

### Community 57 - "ForgeSystem.js"
Cohesion: 0.35
Nodes (12): forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml(), mirataHtml(), pc() (+4 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.10
Nodes (40): AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook(), KNOWN (+32 more)

### Community 60 - "getClass"
Cohesion: 0.24
Nodes (18): Skill, barra e Parata, getClass(), LOADOUT_SIZE, carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout() (+10 more)

### Community 61 - "explore-ai-visual.mjs"
Cohesion: 0.05
Nodes (71): FIELD, frameTimes(), ms(), OVERLAPS, rank(), at(), born, calm() (+63 more)

### Community 62 - "DodgeSystem.js"
Cohesion: 0.13
Nodes (21): campWipe(), channelTime(), helpersOf(), isWiped(), respawnAtCamp(), revive(), standUp(), updateRevive() (+13 more)

### Community 63 - ".render"
Cohesion: 0.10
Nodes (20): drawAmbientWeather(), drawVignette(), angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER (+12 more)

### Community 64 - "Game"
Cohesion: 0.12
Nodes (13): clearSlotData(), Game, ensureIndex(), INDEX_KEY, listSlots(), PRE_7A_KEY, readIndex(), removeSlot() (+5 more)

### Community 65 - "InventorySystem.js"
Cohesion: 0.09
Nodes (20): Buff, zaino e Auto-Cast, NEVER_SALVAGE_RARITIES, PROTECTED_RARITIES, canAcceptItem(), changed(), getItemPower(), getRecycleValue(), getSalvageValue() (+12 more)

### Community 66 - "DungeonInteract.js"
Cohesion: 0.18
Nodes (15): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, ELITE (+7 more)

### Community 67 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 68 - "skillCards.js"
Cohesion: 0.30
Nodes (13): SPEC_GATES, branchPoints(), getGearSkillBonus(), getSkillEffectiveness(), catalogGroup(), gearBadge(), loadoutBar(), skillDetail() (+5 more)

### Community 69 - "HeroStats.js"
Cohesion: 0.12
Nodes (33): STAT_CAPS, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), AWAKENINGS, ENHANCE (+25 more)

### Community 70 - "bible.js"
Cohesion: 0.14
Nodes (28): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+20 more)

### Community 71 - "ClientSession"
Cohesion: 0.06
Nodes (10): ClientSession, Interpolation, SECTIONS, Prediction, PROTOCOL, applyDelta(), decay(), place() (+2 more)

### Community 72 - "w2-landscape.test.js"
Cohesion: 0.12
Nodes (28): LEASH, BORDER, BORDER_ALPHA, drawReach(), ICE, PAINTERS, shard(), solid() (+20 more)

### Community 73 - "zombs_reborn_tests_helpers3b_config"
Cohesion: 0.15
Nodes (8): onPartyEvent(), summaryOf(), assert(), duel(), lair(), LAIRS, DRAGONS, defined

### Community 74 - "DungeonRewards.js"
Cohesion: 0.18
Nodes (22): CP_BANDS, MASTERY, cashSack(), defeatSummary(), freeze(), grantRewards(), magicFind(), record() (+14 more)

### Community 75 - "fase2-visual.mjs"
Cohesion: 0.21
Nodes (11): chrome, connect(), errors, http, last, openPage(), profile, rooms (+3 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "brush.js"
Cohesion: 0.13
Nodes (19): crescent(), flash(), FLAT, INK, star(), TAU, KNIGHT_LANE, bolt() (+11 more)

### Community 78 - "MobRenderer.js"
Cohesion: 0.09
Nodes (32): ANIMATE, drawCamp(), DRAWS, drawStation(), flame(), DRAGON_SHAPES, drawDragon(), poly() (+24 more)

### Community 79 - "HeroRenderer.js"
Cohesion: 0.43
Nodes (15): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+7 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.10
Nodes (40): AUTO_SALVAGE_RARITIES, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+32 more)

### Community 81 - "shade"
Cohesion: 0.14
Nodes (17): INK, shade(), SKIN, body(), leg(), MOUNT_PARTS, mountEntries(), basalt() (+9 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.22
Nodes (19): allPillars(), around(), blocker(), cache, ends(), hops(), inShape(), insideWalls() (+11 more)

### Community 83 - "DungeonRenderer.js"
Cohesion: 0.22
Nodes (17): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+9 more)

### Community 84 - "dungeonLights.js"
Cohesion: 0.27
Nodes (16): EXPEDITION_BY_ID, isKnown(), isPartSeen(), nextUnseenRoom(), drawDungeonPlan(), drawTorches(), accent(), collectLights() (+8 more)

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
Cohesion: 0.32
Nodes (16): cobble(), drawPool(), inBed(), island(), palm(), river(), tuft(), wadi() (+8 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.09
Nodes (31): lifted(), setColors(), setLight(), setHelm(), gemOf(), metal(), ornaments(), centered() (+23 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ZoneEventSystem.js"
Cohesion: 0.12
Nodes (30): campSpots(), EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, interactables(), openChest(), present() (+22 more)

### Community 92 - "coopMechanics.js"
Cohesion: 0.19
Nodes (15): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+7 more)

### Community 93 - "SKILL_BY_ID"
Cohesion: 0.16
Nodes (22): aura(), AURAS, chevron(), cross(), hexagon(), plates(), rising(), clamp() (+14 more)

### Community 94 - "WorldMap.js"
Cohesion: 0.27
Nodes (14): zoneLevels(), bossLine(), follower(), found(), links(), portalButton(), portalsOf(), regionCard() (+6 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.08
Nodes (48): Architettura dei moduli (`src/`), Co-op: avvio e pubblicazione, Convenzioni rigorose, Esplorazione e guida di Campagna, Eventi di Zona, Gear visibile e Guardaroba, graphify, Il gioco (+40 more)

### Community 97 - "DifficultySystem.js"
Cohesion: 0.10
Nodes (37): BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL_FROM, THREAT, VETERAN_CHANCE, VOID, HANDLERS (+29 more)

### Community 98 - "textures.js"
Cohesion: 0.24
Nodes (16): axis(), canvasOf(), cloudTile(), detailTile(), field(), grainAt(), gritTile(), KINDS (+8 more)

### Community 99 - "TerrainRenderer.js"
Cohesion: 0.14
Nodes (29): landscapeOf(), drawDifficultyProps(), drawRuinNode(), drawStream(), sprites, water, waterPoints(), fillPattern() (+21 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "AccountStore.js"
Cohesion: 0.06
Nodes (22): STATION_IDS, quiet, seedRandom(), store, begin(), eventGame(), fight(), slay() (+14 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.16
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 105 - "HeroSystem.js"
Cohesion: 0.20
Nodes (14): updateCharge(), absorbWithShield(), bleedTick(), reflectThorns(), updateShield(), updateComboTimers(), updateDash(), updateTimers() (+6 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.14
Nodes (22): createHttp(), fileFor(), TYPES, beside, call(), chrome, click(), clickAt() (+14 more)

### Community 107 - "BuffSystem.js"
Cohesion: 0.04
Nodes (45): Co-op: regole, addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), updateFixate() (+37 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "config.js"
Cohesion: 0.07
Nodes (25): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, InputBuffer, cardOf() (+17 more)

### Community 110 - "fase2-visual.mjs"
Cohesion: 0.10
Nodes (23): chrome, connect(), errors, http, last, openPage(), profile, rooms (+15 more)

### Community 111 - "MinimapRenderer.js"
Cohesion: 0.09
Nodes (35): DIFFICULTY_THEMES, GRID, difficultyLook(), drawDifficultyMotes(), drawDifficultyVignette(), PROPS, sceneTheme(), stamp() (+27 more)

### Community 112 - "ComboRules.js"
Cohesion: 0.28
Nodes (10): CHAIN, activeData(), comboPreview(), leaves(), synergies(), getSkillCooldown(), getVariant(), buildUi (+2 more)

### Community 113 - "SoundSkills.js"
Cohesion: 0.21
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 114 - "CoopCommands.js"
Cohesion: 0.23
Nodes (13): ACTIVE, applyCommand(), HANDLERS, onManualCommand(), createMeter(), createDummy(), practice(), removeDummies() (+5 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "ViewState.js"
Cohesion: 0.30
Nodes (13): layoutFor(), applyState(), chargeOf(), newAlly(), newMob(), parryOf(), sync(), updateAlly() (+5 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.15
Nodes (27): PARAGON_SHARE, PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+19 more)

### Community 118 - "balance.js"
Cohesion: 0.10
Nodes (19): ASH_MARK, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+11 more)

### Community 120 - "dungeonLayouts.js"
Cohesion: 0.10
Nodes (21): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+13 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.05
Nodes (54): STATIONS, EXPEDITIONS, HERO, DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE (+46 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "BuffAuraRenderer.js"
Cohesion: 0.25
Nodes (13): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+5 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "shadows.js"
Cohesion: 0.26
Nodes (12): paintShadows(), blob(), blobs, canvasOf(), castShape(), contact(), isLit(), offsetShape() (+4 more)

### Community 127 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 130 - "w2-landscape.test.js"
Cohesion: 0.21
Nodes (7): cornerCuts(), curveLine(), ROAD_DRIFT, segment(), NODES, SEEDS, worldOf()

### Community 131 - "worldManifest.js"
Cohesion: 0.12
Nodes (17): Sopravvivenza, Destrieri, Combo, STROKE, dummy(), house(), tent(), bale(), COAT, HAY (+9 more)

### Community 132 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 133 - "Lobby.js"
Cohesion: 0.24
Nodes (14): isDifficultyUnlocked(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), heroes, animateLobby(), deleteRow(), difficultyRow() (+6 more)

### Community 134 - "DungeonPanel.js"
Cohesion: 0.30
Nodes (13): entranceZone(), expeditionGuide(), canEnterDungeon(), isCleared(), isUnlocked(), detailHtml(), partyHtml(), defaultSelection() (+5 more)

### Community 135 - "ParrySystem.js"
Cohesion: 0.32
Nodes (10): powerParry(), nearestFoe(), resolveParry(), startParry(), applySelf(), castData(), healOver(), SHAPES (+2 more)

### Community 136 - "getSettings"
Cohesion: 0.12
Nodes (22): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+14 more)

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.18
Nodes (23): toggleAuto(), cancelSelection(), pushCommand(), dodgeDirection(), closeSummary(), bindInputs(), handleKey(), handleWorldClick() (+15 more)

### Community 138 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 139 - "BuffHud.js"
Cohesion: 0.27
Nodes (9): compare(), listActiveBuffs(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+1 more)

### Community 140 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 141 - "SurvivalSystem.js"
Cohesion: 0.39
Nodes (7): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), reviveSurvival(), sanitizeSurvival()

### Community 142 - "DummyPanel.js"
Cohesion: 0.43
Nodes (7): readMeter(), dummyDistance(), findDummy(), renderDummyPanel(), skeleton(), sourceName(), SOURCES

### Community 143 - "biomeGround.js"
Cohesion: 0.29
Nodes (4): drawBiomeGround(), PAINTERS, spot(), tones()

### Community 144 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

### Community 145 - "StashPanel.js"
Cohesion: 0.46
Nodes (7): button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 147 - "SkillHud.js"
Cohesion: 0.44
Nodes (8): formatShort(), emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid(), slotHtml()

### Community 148 - "Tooltip.js"
Cohesion: 0.46
Nodes (7): bindTooltips(), hide(), place(), providers, refreshTooltip(), registerTooltip(), show()

### Community 149 - "scene/index.js"
Cohesion: 0.43
Nodes (4): DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook()

### Community 150 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

### Community 154 - "server/index.js"
Cohesion: 0.29
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 155 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 156 - "vfx/zones.js"
Cohesion: 0.14
Nodes (14): polar(), seedOf(), smoke(), mesh(), feathers(), motes(), crown(), runeCircle() (+6 more)

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `damageHero()` connect `TelegraphSystem.js` to `Renderer.js`, `CombatSystem.js`, `DungeonSystem.js`, `ZoneSystem.js`, `newGame`, `formatNumber`, `WorldSystem.js`, `DungeonRooms.js`, `ComboSystem.js`, `DodgeSystem.js`, `HeroSystem.js`, `BuffSystem.js`, `ParrySystem.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0730804810360777 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `formatNumber` to `render/juice.js`, `ItemCard.js`, `CombatSystem.js`, `Lobby.js`, `DungeonSystem.js`, `$`, `Effects.js`, `CampPanel.js`, `TelegraphSystem.js`, `BountySystem.js`, `ForgeSystem.js`, `HeroStats.js`, `InventorySystem.js`, `LootSystem.js`, `HeroSystem.js`, `RoleModal.js`, `Lobby.js`, `BuffHud.js`, `DummyPanel.js`, `SkillHud.js`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10668563300142248 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `Rooms`, `config.js`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07766990291262135 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03950834064969271 - nodes in this community are weakly interconnected._