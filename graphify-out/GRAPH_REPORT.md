# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 649 files · ~338,084 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4359 nodes · 15914 edges · 151 communities (139 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28bbc89c`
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
- gallery-pages.js
- BuffSystem.js
- Renderer.js
- CombatSystem.js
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
- Lobby.js
- polish-visual.mjs
- balance.js
- DungeonSystem.js
- refreshHeroStats
- DungeonSummaryModal.js
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- step3.test.js
- $
- CampRenderer.js
- MobAttacks.js
- registry.js
- RelicSystem.js
- getRaster
- WorldSystem.js
- DungeonRooms.js
- QuestTracker.js
- CampPanel.js
- TelegraphSystem.js
- ComboSystem.js
- TalentSystem.js
- world-visual.mjs
- tappa2-balance.test.js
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
- gearLooks.js
- Rooms
- config.js
- explore-ai-visual.mjs
- Effects.js
- GameState.js
- Game
- ProjectileSystem.js
- DungeonInteract.js
- HeroRenderer.js
- skillCards.js
- EnhanceTab.js
- bible.js
- ClientSession
- TerrainRenderer.js
- ZoneSystem.js
- BonusSystem.js
- fase2-visual.mjs
- gear-visual.mjs
- HeroImport.js
- TeamBuffs.js
- ClassLoot.js
- InventorySystem.js
- shade
- DungeonLayout.js
- SoundSkills.js
- landscape.js
- novas.js
- Room
- stations.js
- MountSystem.js
- heroManifest.js
- coop-slots.test.js
- ZoneEventSystem.js
- coopMechanics.js
- SKILL_BY_ID
- data/zones.js
- LootSystem.js
- coop
- SpawnSystem.js
- PartyHooks.js
- palette.js
- services
- SurvivalSystem.js
- BiomeMobShapes.js
- dungeonProps.js
- defs.js
- s2-mounts.test.js
- DifficultySystem.js
- Party
- folk.js
- Room.js
- ViewState.js
- getZone
- dragons.js
- BuffAuraRenderer.js
- BasicAttack.js
- getSettings
- Support.js
- RoleModal.js
- CampaignGuide.js
- TeamStash
- dungeonLayouts.js
- dungeon.js
- buildState.js
- WorldMap.js
- EXPEDITION_BY_ID
- skillMastery/index.js
- gear-render.test.js
- Revive.js
- kite-bench.mjs
- OffscreenArrows.js
- LagComp
- worldManifest.js
- DragonRewards.js
- zone.js
- SkillScaling.js
- tactical.js
- SkillVfxRenderer.js
- BatchInventorySystem.js
- fields.js
- mobEntries
- beasts.js
- frost.js
- MINION_ARCHETYPES
- StashPanel.js
- overlays.js
- coop-stash.test.js
- SpatialGrid
- formatNumber
- BountyGuide.js
- step2a.test.js
- dungeonBosses.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 100 edges
3. `getClass()` - 80 edges
4. `formatNumber()` - 74 edges
5. `getZone()` - 74 edges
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
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js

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

## Communities (151 total, 12 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (26): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+18 more)

### Community 1 - "coopController.js"
Cohesion: 0.10
Nodes (32): setDifficulty(), encodeExplored(), legacyHeroUid(), refreshMilestones(), sanitizePortals(), saveGame(), readTrash(), restoreTrash() (+24 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (75): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+67 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (42): setSetting(), toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas (+34 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (19): ENEMY_TYPES, ACCENT, boss, SHAPES, TRAIT_OF, priest(), PRIEST_POINTS, scorpion() (+11 more)

### Community 5 - "render/juice.js"
Cohesion: 0.12
Nodes (22): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+14 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.07
Nodes (55): referenceStat(), syncFor(), endgameScale(), LEVEL_SYNC, DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES (+47 more)

### Community 7 - "LegendaryPowers.js"
Cohesion: 0.10
Nodes (51): startCharge(), updateCharge(), pullMobs(), areaAttack(), sees(), updateDash(), volley(), aim() (+43 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (42): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+34 more)

### Community 9 - "gallery-pages.js"
Cohesion: 0.07
Nodes (41): CHAPTERS, getChapter(), CLASSES, allyAlpha(), drawAllies(), drawDowned(), drawLabel(), proxies (+33 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.17
Nodes (13): buff(), BUFF_CATEGORY_RANK, BUFFS, ageSources(), excessOverOwn(), highest(), settle(), TEAM_CAPPED (+5 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (43): Combattimento nelle spedizioni, drawAmbientWeather(), drawVignette(), drawPings(), drawInteractableLabels(), drawHazards(), drawPillar(), withDungeonClip() (+35 more)

### Community 12 - "CombatSystem.js"
Cohesion: 0.12
Nodes (43): CRIT_MULT, STAGGER, SET_TUNING, OBELISK, emitCombatEvent(), damageMob(), dropGold(), killMob() (+35 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.16
Nodes (31): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), crawl() (+23 more)

### Community 15 - "getSettings"
Cohesion: 0.11
Nodes (37): getClass(), count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+29 more)

### Community 16 - "saveGame"
Cohesion: 0.12
Nodes (38): clean(), INVENTORY_SIZE, ITEM_SLOTS, isValidItem(), normalizeItem(), repairRelic(), savePreset(), sanitizeReforge() (+30 more)

### Community 17 - "bible.js"
Cohesion: 0.24
Nodes (13): SKIN, tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS, HORN (+5 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (45): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+37 more)

### Community 19 - "dropRules.js"
Cohesion: 0.27
Nodes (14): bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick(), DRAG_THRESHOLD (+6 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.06
Nodes (33): STATION_IDS, line(), stone(), quiet, newGame(), resetWorld(), restoreRandom(), sound (+25 more)

### Community 22 - "brush.js"
Cohesion: 0.14
Nodes (29): blend(), chunk(), cracks(), debris(), flash(), FLAT, star(), tongues() (+21 more)

### Community 23 - "Lobby.js"
Cohesion: 0.08
Nodes (44): ROOM_SIZE, NAME_MAX, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE (+36 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "balance.js"
Cohesion: 0.07
Nodes (45): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+37 more)

### Community 26 - "DungeonSystem.js"
Cohesion: 0.12
Nodes (43): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+35 more)

### Community 27 - "refreshHeroStats"
Cohesion: 0.08
Nodes (33): Architettura dei moduli (`src/`), Co-op: avvio e pubblicazione, Co-op: regole, Convenzioni rigorose, graphify, Il gioco, Mosse anti-kite, Obiettivi, Campo Base e Manichino (+25 more)

### Community 28 - "DungeonSummaryModal.js"
Cohesion: 0.20
Nodes (16): findOwnedItem(), holdEntry(), mates(), sendButtons(), sendSignature(), cardHtml(), causeText(), html() (+8 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.05
Nodes (29): dummy(), near(), refill(), run(), castAndRun(), powerGame(), targets(), both() (+21 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.10
Nodes (37): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+29 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 33 - "$"
Cohesion: 0.11
Nodes (50): getCapacity(), updateHud(), ensureBannerEl(), showBanner(), renderBuffHud(), updateSlot(), renderCampPanel(), renderComboHud() (+42 more)

### Community 34 - "CampRenderer.js"
Cohesion: 0.09
Nodes (30): BIOME_SHAPES, ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly() (+22 more)

### Community 35 - "MobAttacks.js"
Cohesion: 0.10
Nodes (27): DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET, RIME (+19 more)

### Community 36 - "registry.js"
Cohesion: 0.08
Nodes (39): streaks(), crescent(), INK, polar(), rim(), seedOf(), TAU, cone (+31 more)

### Community 37 - "RelicSystem.js"
Cohesion: 0.16
Nodes (25): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, refuse(), transmute(), store() (+17 more)

### Community 38 - "getRaster"
Cohesion: 0.05
Nodes (90): doc(), headKey(), HERO_ENTRIES, lookSvg(), buildSvg(), MANIFEST, resOf(), sizeOf() (+82 more)

### Community 39 - "WorldSystem.js"
Cohesion: 0.12
Nodes (28): FIXED_STEP_MS, DODGE, ease(), updateDodge(), lineOfSight(), MAX_ENTITY_PAD, keyAxis(), stepKeys() (+20 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.18
Nodes (23): canFightBoss(), MOVE_KEYS, pickGoal(), afkChest(), guardianDef(), roomById(), roomCircle(), BOSS_SPAWN (+15 more)

### Community 41 - "QuestTracker.js"
Cohesion: 0.23
Nodes (18): pinnedBounty(), chestProgress(), chestsReady(), campaignGuide(), guideLine(), guideNotes(), currentMilestone(), milestoneState() (+10 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.13
Nodes (39): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, STATIONS, TRANSMUTE, WARMTH (+31 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.10
Nodes (46): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, applyBuff(), flushBuffs(), awardPerfectDodge() (+38 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.08
Nodes (59): Classi e combo, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), applyBleed() (+51 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.14
Nodes (42): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+34 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.09
Nodes (20): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+12 more)

### Community 48 - "ink"
Cohesion: 0.20
Nodes (21): AURAS, chevron(), cross(), hexagon(), rising(), ink(), poly(), beam() (+13 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.15
Nodes (22): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), advanceBounties() (+14 more)

### Community 51 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.19
Nodes (21): landing(), STRIKES, teleport(), teleportWait(), buildState(), byId(), DEF_KEYS, defKey() (+13 more)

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
Cohesion: 0.05
Nodes (37): CLASSES, DRAGONS, EXPEDITIONS, mean(), MODES, REGIONS, server, chrome (+29 more)

### Community 57 - "ForgeSystem.js"
Cohesion: 0.29
Nodes (14): GOLD_GROWTH, FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml() (+6 more)

### Community 58 - "gearLooks.js"
Cohesion: 0.11
Nodes (37): Gear visibile e Guardaroba, AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook() (+29 more)

### Community 60 - "config.js"
Cohesion: 0.14
Nodes (25): STASH_SIZE, CHAIN, REFORGE, CLASS_SKILLS, LOADOUT_SIZE, SKILL_BY_ID, isSkillUnlocked(), sanitizeCombos() (+17 more)

### Community 61 - "explore-ai-visual.mjs"
Cohesion: 0.13
Nodes (30): paintMask(), updateFog(), FIELD, frameTimes(), ms(), OVERLAPS, rank(), at() (+22 more)

### Community 62 - "Effects.js"
Cohesion: 0.12
Nodes (21): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+13 more)

### Community 63 - "GameState.js"
Cohesion: 0.13
Nodes (23): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, emptyTransmog(), sanitizeTransmog(), createAutoState(), createBuffState(), createEnhanceState() (+15 more)

### Community 64 - "Game"
Cohesion: 0.12
Nodes (13): clearSlotData(), Game, ensureIndex(), INDEX_KEY, listSlots(), PRE_7A_KEY, readIndex(), removeSlot() (+5 more)

### Community 65 - "ProjectileSystem.js"
Cohesion: 0.17
Nodes (27): Spedizioni: piante, Bauli, ingressi, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+19 more)

### Community 66 - "DungeonInteract.js"
Cohesion: 0.15
Nodes (11): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, CHEST_RANGE (+3 more)

### Community 67 - "HeroRenderer.js"
Cohesion: 0.28
Nodes (21): parseLook(), drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes() (+13 more)

### Community 68 - "skillCards.js"
Cohesion: 0.26
Nodes (16): SPEC_GATES, branchPoints(), getGearSkillBonus(), getSkillEffectiveness(), skillIcon(), comboCard(), comboSectionHtml(), catalogGroup() (+8 more)

### Community 69 - "EnhanceTab.js"
Cohesion: 0.18
Nodes (24): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+16 more)

### Community 70 - "bible.js"
Cohesion: 0.18
Nodes (24): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+16 more)

### Community 71 - "ClientSession"
Cohesion: 0.07
Nodes (7): ClientSession, Interpolation, SECTIONS, Prediction, PROTOCOL, applyDelta(), updateTimers()

### Community 72 - "TerrainRenderer.js"
Cohesion: 0.04
Nodes (70): RNG, WORLD_SIZE, DIFFICULTY_THEMES, LEASH, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps() (+62 more)

### Community 73 - "ZoneSystem.js"
Cohesion: 0.12
Nodes (19): seedRandom(), assert(), duel(), lair(), LAIRS, begin(), eventGame(), fight() (+11 more)

### Community 74 - "BonusSystem.js"
Cohesion: 0.15
Nodes (18): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BONUS_KEYS, collectBonuses(), getAwakeningCount(), getSetCounts() (+10 more)

### Community 75 - "fase2-visual.mjs"
Cohesion: 0.10
Nodes (20): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+12 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "HeroImport.js"
Cohesion: 0.16
Nodes (20): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), clamp(), clampItem() (+12 more)

### Community 78 - "TeamBuffs.js"
Cohesion: 0.24
Nodes (10): alliesOf(), dist(), fromEffect(), receiveAura(), shareCastBuffs(), SHARED, shareVoidHit(), SUPPORT (+2 more)

### Community 79 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.07
Nodes (57): Buff, zaino e Auto-Cast, AUTO_SALVAGE_RARITIES, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets() (+49 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.18
Nodes (21): allPillars(), around(), blocker(), cache, ends(), hops(), inShape(), insideWalls() (+13 more)

### Community 83 - "SoundSkills.js"
Cohesion: 0.21
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 84 - "landscape.js"
Cohesion: 0.18
Nodes (10): DESERTO_LANDSCAPE, landscapeOf(), LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE, drawFallback() (+2 more)

### Community 85 - "novas.js"
Cohesion: 0.18
Nodes (10): brand, force, novaBlood, novaFire, novaHeal, novaHoly, NOVAS, novaShout (+2 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "MountSystem.js"
Cohesion: 0.26
Nodes (13): MOUNT, MOUNT_BY_ID, MOUNTS, dismount(), heroMounts(), nearSegment(), onRoad(), ownedMounts() (+5 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.09
Nodes (28): RARITY_ORDER, lifted(), metal(), ornaments(), centered(), GUARDS, HEADS, mace() (+20 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ZoneEventSystem.js"
Cohesion: 0.15
Nodes (21): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, makeElite() (+13 more)

### Community 92 - "coopMechanics.js"
Cohesion: 0.19
Nodes (17): rescaleParty(), scaleMobs(), COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage(), partyHp() (+9 more)

### Community 93 - "SKILL_BY_ID"
Cohesion: 0.15
Nodes (24): aura(), plates(), clamp(), disc(), easeOut(), ringRim(), smoke(), nova() (+16 more)

### Community 94 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 95 - "LootSystem.js"
Cohesion: 0.13
Nodes (39): Eventi di Zona, bountyGold(), emptySack(), fillSack(), cashSack(), grantRewards(), magicFind(), record() (+31 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (39): BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE (+31 more)

### Community 98 - "PartyHooks.js"
Cohesion: 0.22
Nodes (9): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onPartyEvent(), summaryOf() (+1 more)

### Community 99 - "palette.js"
Cohesion: 0.23
Nodes (9): HEADROOM, RUNE, setColors(), setLight(), CAPES, HELMS, PAULDRONS, setHelm() (+1 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "SurvivalSystem.js"
Cohesion: 0.36
Nodes (9): SURVIVAL, addSurvival(), eliteMult(), gainOf(), gainSurvival(), sanitizeSurvival(), survivalBonuses(), pc() (+1 more)

### Community 102 - "BiomeMobShapes.js"
Cohesion: 0.27
Nodes (16): drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb(), outline() (+8 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.20
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 105 - "s2-mounts.test.js"
Cohesion: 0.11
Nodes (9): foggy(), lit(), total(), rider(), duel(), PARRIES, ATTACKS, defs() (+1 more)

### Community 106 - "DifficultySystem.js"
Cohesion: 0.20
Nodes (10): MAX_HERO_LEVEL, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, canSyncMax(), HARD_DRAGONS (+2 more)

### Community 107 - "Party"
Cohesion: 0.12
Nodes (5): onReward(), applySync(), Party, knockDown(), setApplier()

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "Room.js"
Cohesion: 0.07
Nodes (26): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, InputBuffer, cardOf() (+18 more)

### Community 110 - "ViewState.js"
Cohesion: 0.27
Nodes (15): decodeLook(), layoutFor(), setWorld(), applyState(), chargeOf(), newAlly(), newMob(), parryOf() (+7 more)

### Community 111 - "getZone"
Cohesion: 0.08
Nodes (50): Esplorazione e guida di Campagna, BYTES, CELL, cellOf(), exploreDungeon(), exploreRegion(), GRID, isKnown() (+42 more)

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 113 - "BuffAuraRenderer.js"
Cohesion: 0.25
Nodes (13): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+5 more)

### Community 114 - "BasicAttack.js"
Cohesion: 0.13
Nodes (25): ACTIVE, applyCommand(), HANDLERS, onManualCommand(), DUMMY, createMeter(), isMeasuring(), readMeter() (+17 more)

### Community 115 - "getSettings"
Cohesion: 0.13
Nodes (7): noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 116 - "Support.js"
Cohesion: 0.26
Nodes (10): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus(), CLEANSABLE (+2 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.13
Nodes (29): Regole di bilanciamento (numeri in `data/balance.js`), PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+21 more)

### Community 118 - "CampaignGuide.js"
Cohesion: 0.21
Nodes (17): bossGuide(), entranceZone(), expeditionGuide(), guideFor(), GUIDES, isBoss(), nightBossGuide(), SEEN (+9 more)

### Community 120 - "dungeonLayouts.js"
Cohesion: 0.18
Nodes (10): boss, BOSS_ROOM, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars() (+2 more)

### Community 122 - "buildState.js"
Cohesion: 0.42
Nodes (7): changed(), learnTalent(), refundTalent(), resetTalents(), buildActions(), confirmThen(), buildUi

### Community 123 - "WorldMap.js"
Cohesion: 0.20
Nodes (17): areaLevels(), riskOf(), zoneLevels(), formatLevels(), getTacticalMap(), pointsOfInterest(), PORTALS, bossLine() (+9 more)

### Community 124 - "EXPEDITION_BY_ID"
Cohesion: 0.17
Nodes (9): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS (+1 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 127 - "Revive.js"
Cohesion: 0.38
Nodes (9): campWipe(), channelTime(), chargesFor(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive() (+1 more)

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "OffscreenArrows.js"
Cohesion: 0.31
Nodes (8): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER, smooth(), drawObjectiveArrow()

### Community 131 - "worldManifest.js"
Cohesion: 0.18
Nodes (11): STROKE, dummy(), house(), tent(), waypoint(), framed(), landmarks, make() (+3 more)

### Community 132 - "DragonRewards.js"
Cohesion: 0.39
Nodes (7): Mondo, Portali e Draghi, claimDragon(), dragonClock, dragonWait(), grantDragonSigils(), respawnOf(), TOLERANCE

### Community 133 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 134 - "SkillScaling.js"
Cohesion: 0.39
Nodes (7): SKILL_SCALING, SKILL_MILESTONES, getActiveSkillMilestones(), getAutoRank(), patch(), resolveSkill(), variantOf()

### Community 135 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 136 - "SkillVfxRenderer.js"
Cohesion: 0.09
Nodes (35): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+27 more)

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.13
Nodes (34): OFFLINE, toggleAuto(), cancelSelection(), dodgeDirection(), interactables(), closeSummary(), bindInputs(), handleKey() (+26 more)

### Community 138 - "fields.js"
Cohesion: 0.29
Nodes (5): banner, circle(), floor(), storm, vortex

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

### Community 143 - "StashPanel.js"
Cohesion: 0.46
Nodes (7): button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 147 - "formatNumber"
Cohesion: 0.10
Nodes (38): formatNumber(), formatShort(), UNITS, CP_BANDS, MASTERY, canEnterDungeon(), isCleared(), isUnlocked() (+30 more)

### Community 148 - "BountyGuide.js"
Cohesion: 0.57
Nodes (6): bountyHint(), eventHint(), spawnHint(), towards(), eventSpots(), regionWait()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `coopController.js` to `main.js`, `ItemCard.js`, `CombatSystem.js`, `Game.js`, `getSettings`, `saveGame`, `SaveSystem.js`, `DungeonSystem.js`, `refreshHeroStats`, `SkillSystem.js`, `RelicSystem.js`, `CampPanel.js`, `ComboSystem.js`, `TalentSystem.js`, `BountySystem.js`, `ManualAutoCast.js`, `ForgeSystem.js`, `gearLooks.js`, `config.js`, `Game`, `EnhanceTab.js`, `ZoneSystem.js`, `InventorySystem.js`, `MountSystem.js`, `LootSystem.js`, `coop`, `DifficultySystem.js`, `RoleModal.js`, `buildState.js`, `BatchInventorySystem.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._
- **Why does `Party` connect `Party` to `HeroImport.js`, `TeamBuffs.js`, `PartyHooks.js`, `Support.js`, `LagComp`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `TerrainRenderer.js` to `Renderer.js`, `DungeonSystem.js`, `RelicSystem.js`, `WorldSystem.js`, `BountySystem.js`, `protocol.js`, `ForgeSystem.js`, `GameState.js`, `DungeonInteract.js`, `ClassLoot.js`, `ZoneEventSystem.js`, `SpawnSystem.js`, `DifficultySystem.js`, `getSettings`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07881964667054941 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04066985645933014 - nodes in this community are weakly interconnected._