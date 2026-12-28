# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 649 files · ~338,046 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4361 nodes · 15923 edges · 146 communities (140 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 380 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `36388098`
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
- sprite-gallery.js
- BuffSystem.js
- Renderer.js
- HeroSystem.js
- package.json
- Game.js
- getSettings
- saveGame
- bible.js
- SaveSystem.js
- dropRules.js
- README.md
- helpers3b.js
- brush.js
- ZONES
- polish-visual.mjs
- ClassLoot.js
- DungeonSystem.js
- ThreatSystem.js
- formatNumber
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- config.js
- $
- CampRenderer.js
- MobAttacks.js
- registry.js
- MilestoneSystem.js
- getRaster
- RelicSystem.js
- DungeonRooms.js
- QuestTracker.js
- refreshHeroStats
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- fxRecorder.js
- ink
- BountySystem.js
- icons/README.md
- MapPanel.js
- Snapshot.js
- ManualAutoCast.js
- protocol.js
- skill-visual.mjs
- ref_node_fs
- ForgeSystem.js
- HeroRenderer.js
- Rooms
- getClass
- explore-ai-visual.mjs
- Effects.js
- GameState.js
- Game
- DodgeSystem.js
- DungeonInteract.js
- meteor.js
- skillCards.js
- EnhanceTab.js
- bible.js
- ClientSession
- TerrainRenderer.js
- store
- BonusSystem.js
- fase3a-visual.mjs
- gear-visual.mjs
- HeroImport.js
- Support.js
- InteractionSystem.js
- InventorySystem.js
- shade
- DungeonLayout.js
- SoundSkills.js
- ExploreSystem.js
- novas.js
- Room
- stations.js
- MountSystem.js
- heroManifest.js
- coop-slots.test.js
- ZoneEventSystem.js
- coopMechanics.js
- SKILL_BY_ID
- BuffHud.js
- LootSystem.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- SpawnSystem.js
- world-events.mjs
- VillageRenderer.js
- services
- Revive.js
- BiomeMobShapes.js
- dungeonProps.js
- defs.js
- explore-fog.test.js
- DifficultySystem.js
- Party
- folk.js
- Room.js
- ViewState.js
- getZone
- dragons.js
- AltarPanel.js
- BasicAttack.js
- getSettings
- vfx/zones.js
- RoleModal.js
- CampaignGuide.js
- TeamStash
- dungeonLayouts.js
- dungeon.js
- lobbyActions.js
- WorldMap.js
- OffscreenArrows.js
- skillMastery/index.js
- DungeonProps.js
- DungeonRenderer.js
- kite-bench.mjs
- signatures/warrior.js
- tappa1.test.js
- worldManifest.js
- ComboRules.js
- zone.js
- RuinMobShapes.js
- tactical.js
- skill-signatures.test.js
- BatchInventorySystem.js
- explore-ai-lib.mjs
- mobEntries
- beasts.js
- frost.js
- MINION_ARCHETYPES
- balance.js
- overlays.js
- DungeonPanel.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 100 edges
3. `getClass()` - 80 edges
4. `getZone()` - 74 edges
5. `formatNumber()` - 74 edges
6. `newGame()` - 71 edges
7. `refreshHeroStats()` - 67 edges
8. `addFloatingText()` - 62 edges
9. `resetWorld()` - 62 edges
10. `addRing()` - 61 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Mosse anti-kite` --references--> `kitOf()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/MobMoves.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Combattimento nelle spedizioni` --references--> `damageHero()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Esplorazione e guida di Campagna` --references--> `isKnown()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/ExploreSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`

## Communities (146 total, 6 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (31): STATION_IDS, MOVE_KEYS, wounded(), CLASSES, duel(), FIXTURE, record(), snapshot() (+23 more)

### Community 1 - "coopController.js"
Cohesion: 0.13
Nodes (22): sanitizePortals(), amount(), applyRewards(), takeSummary(), healthUrl(), normalizeServer(), resolveServer(), saveServer() (+14 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (73): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+65 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (35): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop (+27 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.10
Nodes (24): DUNGEON_BOSSES, MYTHIC_BOSS, OBELISK, TACTICAL, VETERANS, VOID, ACCENT, boss (+16 more)

### Community 5 - "render/juice.js"
Cohesion: 0.12
Nodes (24): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+16 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.06
Nodes (74): INVENTORY_SIZE, STASH_SIZE, DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, DROP_LIFE (+66 more)

### Community 7 - "LegendaryPowers.js"
Cohesion: 0.09
Nodes (59): CRIT_MULT, PULL, applyBuff(), startCharge(), updateCharge(), pullMobs(), areaAttack(), addRing() (+51 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (44): onPartyEvent(), summaryOf(), DUO, DUNGEON, lobby(), start(), TRIO, dungeon (+36 more)

### Community 9 - "sprite-gallery.js"
Cohesion: 0.09
Nodes (30): CHAPTERS, getChapter(), HERO, DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE (+22 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.17
Nodes (15): receiveAura(), WARMTH, SET_TUNING, scaledStats(), ageSources(), excessOverOwn(), highest(), settle() (+7 more)

### Community 11 - "Renderer.js"
Cohesion: 0.06
Nodes (67): allyAlpha(), drawAmbientWeather(), drawVignette(), drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor() (+59 more)

### Community 12 - "HeroSystem.js"
Cohesion: 0.11
Nodes (51): Classi e combo, absorbWithShield(), applyStun(), bleedTick(), reflectThorns(), updateShield(), arcAttack(), canStrike() (+43 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.09
Nodes (38): updateFixate(), stepCoop(), stepHero(), stepMobs(), updateSync(), statCap(), contentLevel(), referenceStat() (+30 more)

### Community 15 - "getSettings"
Cohesion: 0.09
Nodes (48): setSetting(), count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), cleanName() (+40 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (36): clean(), TEAM_STASH_SIZE, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done() (+28 more)

### Community 17 - "bible.js"
Cohesion: 0.16
Nodes (20): SKIN, STROKE, tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS (+12 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.08
Nodes (53): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, slotKeys(), STALE, LEGACY_QUEST_IDS (+45 more)

### Community 19 - "dropRules.js"
Cohesion: 0.16
Nodes (24): LOADOUT_SIZE, bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick() (+16 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.06
Nodes (31): line(), stone(), newGame(), resetWorld(), restoreRandom(), field(), click(), el() (+23 more)

### Community 22 - "brush.js"
Cohesion: 0.17
Nodes (23): rising(), chunk(), cracks(), debris(), flash(), FLAT, polar(), smoke() (+15 more)

### Community 23 - "ZONES"
Cohesion: 0.07
Nodes (33): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE (+25 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.10
Nodes (17): Prediction, castAll(), CASTS, chrome, connect(), duo(), errors, http (+9 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.05
Nodes (54): buff(), BUFF_CATEGORY_RANK, BUFFS, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS (+46 more)

### Community 26 - "DungeonSystem.js"
Cohesion: 0.11
Nodes (39): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+31 more)

### Community 27 - "ThreatSystem.js"
Cohesion: 0.16
Nodes (15): ENEMY_TYPES, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL_FROM, THREAT, VETERAN_CHANCE (+7 more)

### Community 28 - "formatNumber"
Cohesion: 0.13
Nodes (28): formatNumber(), formatShort(), UNITS, holdEntry(), balance(), createRow(), label(), renderLootFeed() (+20 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.04
Nodes (52): dummy(), emptyTalents, near(), refill(), run(), seedRandom(), talentState(), castAndRun() (+44 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.15
Nodes (24): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+16 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "config.js"
Cohesion: 0.11
Nodes (18): REFORGE, isDifficultyUnlocked(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), heroes, animateLobby(), deleteRow() (+10 more)

### Community 33 - "$"
Cohesion: 0.08
Nodes (66): STATION_MAX, getDodge(), getCapacity(), updateHud(), ensureBannerEl(), showBanner(), bestiaryHtml(), tintOf() (+58 more)

### Community 34 - "CampRenderer.js"
Cohesion: 0.10
Nodes (29): ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly(), drawKing() (+21 more)

### Community 35 - "MobAttacks.js"
Cohesion: 0.08
Nodes (36): DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET, RIME (+28 more)

### Community 36 - "registry.js"
Cohesion: 0.10
Nodes (25): streaks(), crescent(), rim(), TAU, banner, circle(), floor(), storm (+17 more)

### Community 37 - "MilestoneSystem.js"
Cohesion: 0.28
Nodes (14): refuse(), spareRelics(), transmute(), transmuteBlock(), withFragmentBonus(), convertRelics(), CHECKS, claimMilestone() (+6 more)

### Community 38 - "getRaster"
Cohesion: 0.06
Nodes (71): doc(), headKey(), lookSvg(), buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey() (+63 more)

### Community 39 - "RelicSystem.js"
Cohesion: 0.19
Nodes (16): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, canUpgradeRelic(), dropRelic(), getRelicUpgradeCost() (+8 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.20
Nodes (20): canFightBoss(), pickGoal(), afkChest(), roomById(), roomCircle(), BOSS_SPAWN, heroes(), nextRoom() (+12 more)

### Community 41 - "QuestTracker.js"
Cohesion: 0.23
Nodes (18): pinnedBounty(), chestProgress(), campaignGuide(), guideLine(), guideNotes(), currentMilestone(), milestoneState(), campaignHtml() (+10 more)

### Community 42 - "refreshHeroStats"
Cohesion: 0.29
Nodes (18): updateAccount(), chooseBlessing(), applyWarmth(), canUpgradeStation(), canUseCamp, openStation(), stationLevel(), updateCamp() (+10 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.10
Nodes (34): stackMult(), BOSS_ROOM, ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, callAdds() (+26 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.12
Nodes (40): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), forEachMobInRadius(), applyState(), burst() (+32 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (48): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+40 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.10
Nodes (20): createHttp(), fileFor(), TYPES, WARP, chrome, clashes, closeSockets, connect() (+12 more)

### Community 47 - "fxRecorder.js"
Cohesion: 0.14
Nodes (11): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, RoomSim, BURST_VFX (+3 more)

### Community 48 - "ink"
Cohesion: 0.35
Nodes (15): ink(), poly(), beam(), beatOf(), boltArcane(), boltFire(), boltHoly(), deadshot() (+7 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.15
Nodes (24): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), advanceBounties() (+16 more)

### Community 51 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.23
Nodes (18): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState(), due() (+10 more)

### Community 53 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (9): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub() (+1 more)

### Community 55 - "skill-visual.mjs"
Cohesion: 0.13
Nodes (22): duo(), openDuo(), SPOT, ARENA, errors, openPage(), openStage(), sleep() (+14 more)

### Community 56 - "ref_node_fs"
Cohesion: 0.04
Nodes (50): sound, store, CLASSES, DRAGONS, EXPEDITIONS, mean(), MODES, REGIONS (+42 more)

### Community 57 - "ForgeSystem.js"
Cohesion: 0.32
Nodes (13): FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml(), mirataHtml() (+5 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.06
Nodes (74): AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook(), KNOWN (+66 more)

### Community 60 - "getClass"
Cohesion: 0.20
Nodes (22): Skill, barra e Parata, getClass(), SPEC_GATES, branchPoints(), carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos() (+14 more)

### Community 61 - "explore-ai-visual.mjs"
Cohesion: 0.18
Nodes (24): stage(), at(), born, calm(), caster(), clashes, clock(), dash() (+16 more)

### Community 62 - "Effects.js"
Cohesion: 0.12
Nodes (28): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, vfxLife() (+20 more)

### Community 63 - "GameState.js"
Cohesion: 0.22
Nodes (14): STARTER_ITEM, createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid(), createLootFeed(), createPresets() (+6 more)

### Community 64 - "Game"
Cohesion: 0.10
Nodes (19): SAVE_KEY, SLOT_COUNT, OFFLINE, clearSlotData(), recordUnlocks(), Game, applyOfflineRewards(), computeOfflineRewards() (+11 more)

### Community 65 - "DodgeSystem.js"
Cohesion: 0.15
Nodes (21): FIXED_STEP_MS, DODGE, flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), ease(), isInvulnerable(), updateDodge() (+13 more)

### Community 66 - "DungeonInteract.js"
Cohesion: 0.14
Nodes (13): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, hasBuff() (+5 more)

### Community 67 - "meteor.js"
Cohesion: 0.15
Nodes (16): blend(), seedOf(), feathers(), motes(), along(), BACK, DIST, flame() (+8 more)

### Community 68 - "skillCards.js"
Cohesion: 0.21
Nodes (19): SKILL_SCALING, SKILL_MILESTONES, CLASS_SKILLS, getActiveSkillMilestones(), getAutoRank(), getGearSkillBonus(), getSkillEffectiveness(), patch() (+11 more)

### Community 69 - "EnhanceTab.js"
Cohesion: 0.25
Nodes (16): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance() (+8 more)

### Community 70 - "bible.js"
Cohesion: 0.18
Nodes (25): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+17 more)

### Community 71 - "ClientSession"
Cohesion: 0.08
Nodes (9): ClientSession, Interpolation, SECTIONS, PROTOCOL, applyDelta(), decay(), place(), updateViewFrame() (+1 more)

### Community 72 - "TerrainRenderer.js"
Cohesion: 0.05
Nodes (64): RNG, WORLD_SIZE, setupInteractables(), LEASH, drawDifficultyGround(), drawDifficultyProps(), BIOMES, drawVillagePaving() (+56 more)

### Community 73 - "store"
Cohesion: 0.06
Nodes (17): results(), rewards(), quiet, sound, store, begin(), eventGame(), fight() (+9 more)

### Community 74 - "BonusSystem.js"
Cohesion: 0.24
Nodes (11): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), registerKill(), BONUS_KEYS, collectBonuses() (+3 more)

### Community 75 - "fase3a-visual.mjs"
Cohesion: 0.29
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "HeroImport.js"
Cohesion: 0.11
Nodes (21): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, applyCommand(), CoopGame, assignIds(), createContext(), emptyOutbox(), HERO_FIELDS (+13 more)

### Community 78 - "Support.js"
Cohesion: 0.16
Nodes (17): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus(), alliesOf() (+9 more)

### Community 79 - "InteractionSystem.js"
Cohesion: 0.19
Nodes (18): ACTIVE, HANDLERS, resetMeter(), togglePractice(), interactables(), openChest(), present(), useShrine() (+10 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.09
Nodes (45): applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor() (+37 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.10
Nodes (44): allPillars(), around(), blockedAt(), blocker(), cache, ends(), hops(), inShape() (+36 more)

### Community 83 - "SoundSkills.js"
Cohesion: 0.16
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 84 - "ExploreSystem.js"
Cohesion: 0.18
Nodes (14): Esplorazione e guida di Campagna, BYTES, CELL, cellOf(), encodeExplored(), exploreDungeon(), exploreRegion(), GRID (+6 more)

### Community 85 - "novas.js"
Cohesion: 0.18
Nodes (10): brand, force, novaBlood, novaFire, novaHeal, novaHoly, NOVAS, novaShout (+2 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (7): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor(), collectRewards()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "MountSystem.js"
Cohesion: 0.16
Nodes (22): MOUNT, MOUNT_BY_ID, MOUNTS, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS (+14 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.08
Nodes (30): setColors(), setLight(), CAPES, HELMS, PAULDRONS, setHelm(), gemOf(), metal() (+22 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ZoneEventSystem.js"
Cohesion: 0.17
Nodes (20): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, bountyHint(), eventHint(), spawnHint(), towards() (+12 more)

### Community 92 - "coopMechanics.js"
Cohesion: 0.19
Nodes (15): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+7 more)

### Community 93 - "SKILL_BY_ID"
Cohesion: 0.13
Nodes (27): SKILL_BY_ID, aura(), AURAS, chevron(), cross(), hexagon(), plates(), clamp() (+19 more)

### Community 94 - "BuffHud.js"
Cohesion: 0.25
Nodes (10): compare(), listActiveBuffs(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+2 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.09
Nodes (53): Eventi di Zona, Gear visibile e Guardaroba, Loot per classe e Poteri, CP_BANDS, MASTERY, stampClass(), emptySack(), fillSack() (+45 more)

### Community 96 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.10
Nodes (22): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Combattimento nelle spedizioni, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi (+14 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.13
Nodes (30): ENEMY_LEVEL_GROWTH, ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, getDifficulty(), rollAreaLevel(), scaleMob(), variantRng() (+22 more)

### Community 98 - "world-events.mjs"
Cohesion: 0.53
Nodes (9): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+1 more)

### Community 99 - "VillageRenderer.js"
Cohesion: 0.22
Nodes (12): campStage(), DEFAULT_MAP_THEME, roundedRectPath(), drawRuinNode(), drawTent(), drawArch(), drawGate(), drawHouses() (+4 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "Revive.js"
Cohesion: 0.18
Nodes (18): campWipe(), channelTime(), helpersOf(), isWiped(), respawnAtCamp(), revive(), standUp(), updateRevive() (+10 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.20
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 105 - "explore-fog.test.js"
Cohesion: 0.40
Nodes (3): foggy(), lit(), total()

### Community 106 - "DifficultySystem.js"
Cohesion: 0.18
Nodes (12): ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, canSyncMax(), HARD_DRAGONS (+4 more)

### Community 107 - "Party"
Cohesion: 0.06
Nodes (28): Co-op: regole, addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onReward() (+20 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "Room.js"
Cohesion: 0.12
Nodes (17): InputBuffer, cardOf(), lookOfHero(), newCode(), newToken(), createRecorder(), soundsFor(), CLASS_ROLE (+9 more)

### Community 110 - "ViewState.js"
Cohesion: 0.29
Nodes (14): layoutFor(), setWorld(), applyState(), chargeOf(), newAlly(), newMob(), parryOf(), sync() (+6 more)

### Community 111 - "getZone"
Cohesion: 0.08
Nodes (42): DIFFICULTY_THEMES, landscapeOf(), isKnown(), isPartSeen(), nextUnseenRoom(), dot(), drawCoopMinimap(), difficultyLook() (+34 more)

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 113 - "AltarPanel.js"
Cohesion: 0.24
Nodes (11): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, STATION_COSTS, STATIONS, TRANSMUTE, activeBlessing(), ownedRelics() (+3 more)

### Community 114 - "BasicAttack.js"
Cohesion: 0.21
Nodes (19): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), recordStagger(), touch(), createDummy() (+11 more)

### Community 115 - "getSettings"
Cohesion: 0.09
Nodes (17): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+9 more)

### Community 116 - "vfx/zones.js"
Cohesion: 0.25
Nodes (6): blizzard, mine, opening(), ward, well, ZONES_ART

### Community 117 - "RoleModal.js"
Cohesion: 0.14
Nodes (29): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+21 more)

### Community 118 - "CampaignGuide.js"
Cohesion: 0.18
Nodes (20): bossGuide(), guideFor(), GUIDES, isBoss(), nightBossGuide(), SEEN, toward(), unlockGuide() (+12 more)

### Community 120 - "dungeonLayouts.js"
Cohesion: 0.19
Nodes (9): boss, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars(), span() (+1 more)

### Community 122 - "lobbyActions.js"
Cohesion: 0.27
Nodes (10): setDifficulty(), readTrash(), restoreTrash(), buildUi, resetSignatures(), resetDungeonUi(), lobbyActions(), resetHeroUi() (+2 more)

### Community 123 - "WorldMap.js"
Cohesion: 0.28
Nodes (11): zoneLevels(), bossLine(), follower(), links(), portalButton(), regionCard(), regionState(), RISK_NAMES (+3 more)

### Community 124 - "OffscreenArrows.js"
Cohesion: 0.31
Nodes (8): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER, smooth(), drawObjectiveArrow()

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "DungeonProps.js"
Cohesion: 0.32
Nodes (11): Spedizioni: piante, Bauli, ingressi, chord(), drawChest(), drawEntrances(), drawInteractableLabels(), drawInteractables(), drawLabel(), drawShrine() (+3 more)

### Community 127 - "DungeonRenderer.js"
Cohesion: 0.30
Nodes (11): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+3 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "signatures/warrior.js"
Cohesion: 0.25
Nodes (7): KNIGHT_LANE, bastion, carnage, cavalry, CUTS, merlon(), walls()

### Community 130 - "tappa1.test.js"
Cohesion: 0.25
Nodes (4): bare(), make(), setPiece(), wear()

### Community 131 - "worldManifest.js"
Cohesion: 0.19
Nodes (10): dummy(), house(), tent(), waypoint(), framed(), landmarks, make(), nodes (+2 more)

### Community 132 - "ComboRules.js"
Cohesion: 0.50
Nodes (6): CHAIN, activeData(), comboPreview(), leaves(), synergies(), getVariant()

### Community 133 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 134 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 135 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 136 - "skill-signatures.test.js"
Cohesion: 0.43
Nodes (6): at, fakeCtx(), falling(), landed(), paint(), scene()

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.21
Nodes (20): toggleAuto(), cancelSelection(), dodgeDirection(), closeSummary(), bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS (+12 more)

### Community 138 - "explore-ai-lib.mjs"
Cohesion: 0.47
Nodes (5): FIELD, frameTimes(), ms(), OVERLAPS, rank()

### Community 139 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 140 - "beasts.js"
Cohesion: 0.40
Nodes (4): ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS

### Community 141 - "frost.js"
Cohesion: 0.40
Nodes (4): brute(), BRUTE_POINTS, rime(), RIME_POINTS

### Community 142 - "MINION_ARCHETYPES"
Cohesion: 0.50
Nodes (3): BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES

### Community 143 - "balance.js"
Cohesion: 0.10
Nodes (17): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, GOLD_GROWTH (+9 more)

### Community 147 - "DungeonPanel.js"
Cohesion: 0.18
Nodes (21): BASE_ROLL, entranceZone(), expeditionGuide(), canEnterDungeon(), isCleared(), isUnlocked(), canRaster(), bestOwned() (+13 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `Game` to `tappa3-dungeon-ui.test.js`, `coopController.js`, `main.js`, `ItemCard.js`, `HeroSystem.js`, `Game.js`, `getSettings`, `saveGame`, `SaveSystem.js`, `ZONES`, `DungeonSystem.js`, `SkillSystem.js`, `MilestoneSystem.js`, `RelicSystem.js`, `refreshHeroStats`, `TalentSystem.js`, `BountySystem.js`, `ManualAutoCast.js`, `ForgeSystem.js`, `HeroRenderer.js`, `getClass`, `GameState.js`, `EnhanceTab.js`, `InventorySystem.js`, `ExploreSystem.js`, `MountSystem.js`, `LootSystem.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `DifficultySystem.js`, `Party`, `RoleModal.js`, `lobbyActions.js`, `BatchInventorySystem.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06604324956165984 - nodes in this community are weakly interconnected._
- **Why does `Party` connect `Party` to `ref_node_test`, `BuffSystem.js`, `HeroImport.js`, `Support.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1330049261083744 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `formatNumber` to `render/juice.js`, `ItemCard.js`, `HeroSystem.js`, `ZONES`, `DungeonSystem.js`, `config.js`, `$`, `refreshHeroStats`, `BountySystem.js`, `ForgeSystem.js`, `Effects.js`, `EnhanceTab.js`, `InventorySystem.js`, `BuffHud.js`, `LootSystem.js`, `BasicAttack.js`, `RoleModal.js`, `DungeonPanel.js`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08225108225108226 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041264266900790166 - nodes in this community are weakly interconnected._