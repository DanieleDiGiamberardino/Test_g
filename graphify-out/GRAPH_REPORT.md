# Graph Report - Test_g  (2026-12-28)

## Corpus Check
- 688 files · ~375,211 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4718 nodes · 17257 edges · 146 communities (137 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 419 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc67e103`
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
- InteractionSystem.js
- package.json
- CoopStep.js
- coopActions.js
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
- skill-visual.mjs
- SpawnSystem.js
- BasicAttack.js
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- DungeonSummaryModal.js
- $
- BountySystem.js
- MobMoves.js
- signatures/cleric.js
- explore-ai-visual.mjs
- ClientSession
- visual-slice-shots.mjs
- TelegraphSystem.js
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
- HeroImport.js
- Snapshot.js
- MigrationTappa4.js
- protocol.js
- getZone
- AccountStore.js
- StashSystem.js
- HeroRenderer.js
- Rooms
- getClass
- dungeons.js
- registry.js
- OffscreenArrows.js
- Game.js
- saveGame
- DungeonSystem.js
- TalentTab.js
- classes.js
- HeroStats.js
- bible.js
- ViewState.js
- TerrainRenderer.js
- store
- AutoEquipSystem.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- gear-visual.mjs
- HeroStats.js
- MobRenderer.js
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
- ThreatSystem.js
- rains.js
- WorldMap.js
- LootSystem.js
- coop
- gallery-pages.js
- visual-biomes.test.js
- BagSection.js
- services
- relic-card.test.js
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
- clamp
- dungeon.js
- tappa5a-sprites.test.js
- dragons.js
- settingsActions.js
- skillMastery/index.js
- SettingsPanel.js
- step2b.test.js
- kite-bench.mjs
- ForgePanel.js
- Prediction
- worldManifest.js
- light.js
- visual-dungeons.test.js
- DragonRewards.js
- DungeonDetail.js
- getSettings
- BatchInventorySystem.js
- HeroRenderer.js
- formatNumber
- buildActions.js
- pacing-economy.test.js
- StashPanel.js
- QuestHud.js
- scene/index.js
- config.js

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
10. `noise()` - 62 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Skill, barra e Parata` --references--> `hot()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/vfx/kit/light.js
- `Skill, barra e Parata` --references--> `boltFire()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/vfx/shots.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/LegendaryPowers.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/game/render/TerrainRenderer.js -> zombs-reborn/src/game/render/scene/ground.js -> zombs-reborn/src/game/render/TerrainRenderer.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`

## Communities (146 total, 9 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (26): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+18 more)

### Community 1 - "coopController.js"
Cohesion: 0.13
Nodes (22): AUTOSAVE_SECONDS, exploreDungeon(), updateExplore(), legacyHeroUid(), normalizeCode(), healthUrl(), normalizeServer(), resolveServer() (+14 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (75): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+67 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (24): SURVIVAL, advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop (+16 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.06
Nodes (49): DUNGEON_BOSSES, MYTHIC_BOSS, ENEMY_TYPES, ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS (+41 more)

### Community 5 - "render/juice.js"
Cohesion: 0.05
Nodes (34): parseNumber(), DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES (+26 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.13
Nodes (37): RARITIES, REFORGE, RELIC_GRADES, affixPool(), baseQualities(), clamp01(), getAffixQuality(), getAffixTier() (+29 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.06
Nodes (86): STAGGER, PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, startCharge(), updateCharge() (+78 more)

### Community 8 - "ref_node_test"
Cohesion: 0.06
Nodes (37): PRE_SUFFIXES, DUO, as(), banner(), cast(), squad(), temp(), downed() (+29 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.15
Nodes (24): SLOT_COUNT, CAMP_KEY, SCHEMA_T3B, allKeys(), BACKUP_KEY, fail(), importSave(), isHeroSave() (+16 more)

### Community 10 - "GameState.js"
Cohesion: 0.14
Nodes (21): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, createContext(), getChapter(), ZONES, createAutoState(), createBuffState(), createDodgeState() (+13 more)

### Community 11 - "Renderer.js"
Cohesion: 0.05
Nodes (89): Combattimento nelle spedizioni, CLASSES, allyAlpha(), drawAmbientWeather(), drawVignette(), drawAllies(), drawDowned(), drawLabel() (+81 more)

### Community 12 - "InteractionSystem.js"
Cohesion: 0.16
Nodes (21): ACTIVE, applyCommand(), HANDLERS, onManualCommand(), campSpots(), PING_KINDS, resetMeter(), togglePractice() (+13 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "CoopStep.js"
Cohesion: 0.09
Nodes (43): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), syncFor() (+35 more)

### Community 15 - "coopActions.js"
Cohesion: 0.18
Nodes (21): canEnterDungeon(), isCleared(), isUnlocked(), copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions(), PROFILE_ACTIONS (+13 more)

### Community 16 - "saveGame"
Cohesion: 0.21
Nodes (22): belongs(), disownEscrow(), ESCROW_STALE, full(), holds(), lendItem(), newId(), readEscrow() (+14 more)

### Community 17 - "heroManifest.js"
Cohesion: 0.17
Nodes (20): doc(), SKIN, STROKE, tint(), BARE_HEADS, archer(), cleric(), halo() (+12 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.08
Nodes (42): classOf(), isValidSaveData(), preKeys(), Save, slotKeys(), STALE, AUTO_SALVAGE_RARITIES, WARRIOR_BASE (+34 more)

### Community 19 - "dropRules.js"
Cohesion: 0.15
Nodes (25): TEAM_STASH_SIZE, canOpenStash(), bindDragDrop(), cancel(), finish(), hover(), mark(), start() (+17 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.05
Nodes (41): line(), stone(), foggy(), lit(), total(), newGame(), resetWorld(), restoreRandom() (+33 more)

### Community 22 - "brush.js"
Cohesion: 0.16
Nodes (14): flash(), FLAT, INK, star(), bolt(), glacial, ionstorm, shard() (+6 more)

### Community 23 - "Lobby.js"
Cohesion: 0.16
Nodes (20): NAME_MAX, readTrash(), serverHtml(), drawClassPreview(), drawHeroPreview(), heroes, BARS, classButton() (+12 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.11
Nodes (19): createHttp(), fileFor(), TYPES, castAll(), CASTS, chrome, connect(), duo() (+11 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.17
Nodes (15): CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS, POWER_BY_ID, POWER_TUNING (+7 more)

### Community 26 - "skill-visual.mjs"
Cohesion: 0.09
Nodes (35): duo(), openDuo(), SPOT, ARENA, errors, openPage(), openStage(), sleep() (+27 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.13
Nodes (30): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, getDifficulty() (+22 more)

### Community 28 - "BasicAttack.js"
Cohesion: 0.15
Nodes (27): DUMMY, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy() (+19 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.05
Nodes (36): dummy(), near(), refill(), run(), talentState(), castAndRun(), powerGame(), targets() (+28 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.11
Nodes (31): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+23 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "DungeonSummaryModal.js"
Cohesion: 0.21
Nodes (17): MASTERY, applyAutoEquip(), repeatFromSummary(), equipItem(), findOwnedItem(), toggleLock(), mates(), sendButtons() (+9 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (47): updateHud(), ensureBannerEl(), showBanner(), renderBuffHud(), updateSlot(), renderCampPanel(), renderComboHud(), card() (+39 more)

### Community 34 - "BountySystem.js"
Cohesion: 0.07
Nodes (51): RNG, GOLD_GROWTH, INVENTORY_SIZE, classWeights(), GEAR_SLOTS, ITEM_NAMES, powersFor(), fine() (+43 more)

### Community 35 - "MobMoves.js"
Cohesion: 0.09
Nodes (29): DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, LEAD, MOB_MOVES, MOVE_BUDGET, RIME (+21 more)

### Community 36 - "signatures/cleric.js"
Cohesion: 0.15
Nodes (18): aura(), disc(), rim(), ringRim(), nova(), rain(), weights(), blessed (+10 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.18
Nodes (24): stage(), at(), born, calm(), caster(), clashes, clock(), dash() (+16 more)

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.16
Nodes (20): args, at(), crypt(), danger(), DANGER, dungeon(), duoIn(), fight() (+12 more)

### Community 40 - "TelegraphSystem.js"
Cohesion: 0.05
Nodes (71): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+63 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.12
Nodes (22): AUTO_CAST, SKILL_SCALING, SKILL_MILESTONES, anyWithin(), area(), buff(), BY_AI, CAST_ORDER (+14 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.13
Nodes (34): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), FACILITIES, FORGE, STATION_COSTS, STATIONS (+26 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.08
Nodes (56): BRAKE, absorbWithShield(), reflectThorns(), awardPerfectDodge(), checkPerfectDodge(), ease(), getDodge(), isInvulnerable() (+48 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.11
Nodes (49): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), updateShield(), arcAttack() (+41 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.18
Nodes (22): HYBRID_MIN_POINTS, TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+14 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.16
Nodes (15): emptyTalents, arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp() (+7 more)

### Community 48 - "poly"
Cohesion: 0.14
Nodes (28): chevron(), cross(), hexagon(), chunk(), crescent(), debris(), ink(), poly() (+20 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.13
Nodes (28): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), bountyHint() (+20 more)

### Community 51 - "HeroImport.js"
Cohesion: 0.16
Nodes (18): onPartyEvent(), summaryOf(), emptyOutbox(), HERO_FIELDS, pluck(), clamp(), clampItem(), cleanSave() (+10 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.25
Nodes (17): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState(), due(), eventState() (+9 more)

### Community 53 - "MigrationTappa4.js"
Cohesion: 0.17
Nodes (18): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, emptyTransmog(), sanitizeTransmog(), decodeExplored(), createHeroExtras(), flags() (+10 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (11): Co-op: regole, attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode() (+3 more)

### Community 55 - "getZone"
Cohesion: 0.16
Nodes (30): canFightBoss(), MOVE_KEYS, pickGoal(), bossGuide(), campaignGuide(), entranceZone(), expeditionGuide(), guideFor() (+22 more)

### Community 56 - "AccountStore.js"
Cohesion: 0.04
Nodes (58): STATION_IDS, classGame(), KINDS, CLASSES, DRAGONS, EXPEDITIONS, main(), mean() (+50 more)

### Community 57 - "StashSystem.js"
Cohesion: 0.30
Nodes (14): clean(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done(), readStash() (+6 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.06
Nodes (64): AURA_COLORS, AURA_STEPS, auraStage(), bandOf(), BANDS, HIDDEN, isLook(), KNOWN (+56 more)

### Community 60 - "getClass"
Cohesion: 0.12
Nodes (21): CHAIN, ITEM_SLOTS, CLASS_SKILLS, LOADOUT_SIZE, carryAutoCast(), createLoadout(), sanitizeCombos(), sanitizeLoadout() (+13 more)

### Community 61 - "dungeons.js"
Cohesion: 0.12
Nodes (17): DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, PARTY, FIELD, frameTimes(), ms() (+9 more)

### Community 62 - "registry.js"
Cohesion: 0.16
Nodes (13): banner, circle(), floor(), storm, vortex, cone, crack, ARCHETYPES (+5 more)

### Community 63 - "OffscreenArrows.js"
Cohesion: 0.31
Nodes (8): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER, smooth(), drawObjectiveArrow()

### Community 64 - "Game.js"
Cohesion: 0.07
Nodes (26): SAVE_KEY, SpatialGrid, OFFLINE, clearSlotData(), count(), emptyAccount(), isObject(), isValidAccount() (+18 more)

### Community 65 - "saveGame"
Cohesion: 0.10
Nodes (33): moveParty(), ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, MAX_HERO_LEVEL, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, DUNGEON_DEFENSE_PER_LEVEL (+25 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.09
Nodes (51): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+43 more)

### Community 67 - "TalentTab.js"
Cohesion: 0.25
Nodes (21): getTalentPointsForLevel(), canLearn(), canRefund(), canResetTalents(), getBranchPoints(), getBuildName(), getFreePoints(), getNodeState() (+13 more)

### Community 68 - "classes.js"
Cohesion: 0.18
Nodes (14): buff(), BUFF_CATEGORY_RANK, BUFFS, ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE (+6 more)

### Community 69 - "HeroStats.js"
Cohesion: 0.20
Nodes (23): AWAKENINGS, ENHANCE, enhanceCap(), getEnhanceCost(), isAwakeningStep(), nextEnhanceCap(), canEnhance(), enhanceSlot() (+15 more)

### Community 70 - "bible.js"
Cohesion: 0.14
Nodes (30): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+22 more)

### Community 71 - "ViewState.js"
Cohesion: 0.13
Nodes (17): layoutFor(), setWorld(), Interpolation, applyDelta(), applyState(), chargeOf(), newAlly(), newMob() (+9 more)

### Community 72 - "TerrainRenderer.js"
Cohesion: 0.05
Nodes (72): WORLD_SIZE, DUNGEON, LANDSCAPES, LEASH, drawDifficultyGround(), drawDifficultyProps(), drawRuinNode(), drawTent() (+64 more)

### Community 73 - "store"
Cohesion: 0.12
Nodes (16): seedRandom(), store, assert(), duel(), lair(), LAIRS, begin(), eventGame() (+8 more)

### Community 74 - "AutoEquipSystem.js"
Cohesion: 0.23
Nodes (15): ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor(), wearable() (+7 more)

### Community 75 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.17
Nodes (11): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn) (+3 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "HeroStats.js"
Cohesion: 0.20
Nodes (14): STAT_CAPS, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, AFFIXES, BONUS_KEYS, collectBonuses() (+6 more)

### Community 78 - "MobRenderer.js"
Cohesion: 0.09
Nodes (30): ANIMATE, drawCamp(), DRAWS, drawStation(), flame(), DRAGON_SHAPES, drawDragon(), poly() (+22 more)

### Community 79 - "roomSummary.js"
Cohesion: 0.25
Nodes (16): listSlots(), formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE, chip() (+8 more)

### Community 80 - "InventorySystem.js"
Cohesion: 0.25
Nodes (16): autoSelection(), executeBatchRecycle(), findAll(), findInferiorItems(), hasSpecialAffix(), includesRare(), isRare(), presetUids() (+8 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "DungeonLayout.js"
Cohesion: 0.15
Nodes (27): Mosse anti-kite, allPillars(), around(), blockedAt(), blocker(), cache, ends(), hops() (+19 more)

### Community 83 - "DungeonRenderer.js"
Cohesion: 0.26
Nodes (13): bounds(), floorFor(), layoutBounds(), paint(), trace(), baked, canvasOf(), darkFloor() (+5 more)

### Community 84 - "ExploreSystem.js"
Cohesion: 0.11
Nodes (36): Esplorazione e guida di Campagna, EXPEDITION_BY_ID, ALLY_LIGHT, BYTES, CELL, cellOf(), exploreRegion(), GRID (+28 more)

### Community 85 - "novas.js"
Cohesion: 0.12
Nodes (21): TAU, consecrate, GLYPHS, isConsecrateRing(), passedOf(), strength(), blot(), front() (+13 more)

### Community 86 - "Room"
Cohesion: 0.20
Nodes (3): Room, settingsValid(), collectRewards()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "scene/ground.js"
Cohesion: 0.10
Nodes (48): cobble(), drawPool(), drawStream(), inBed(), island(), palm(), river(), STREAMS (+40 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.10
Nodes (25): setColors(), gemOf(), metal(), ornaments(), centered(), GUARDS, HEADS, mace() (+17 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.08
Nodes (21): DUNGEON, lobby(), start(), TRIO, dungeon, squad(), body, content() (+13 more)

### Community 91 - "MapPanel.js"
Cohesion: 0.22
Nodes (14): difficultyHtml(), UI_SVGS, boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels() (+6 more)

### Community 92 - "ThreatSystem.js"
Cohesion: 0.20
Nodes (12): HUNTER_SET_CHANCE, HUNTER_SETS, THREAT, advanceBounties(), HANDLERS, HARD, addThreat(), findHunter() (+4 more)

### Community 93 - "rains.js"
Cohesion: 0.23
Nodes (11): Skill, barra e Parata, flameTail(), streak(), tongue(), arrow(), arrowField(), fireLook, frac() (+3 more)

### Community 94 - "WorldMap.js"
Cohesion: 0.24
Nodes (15): zoneLevels(), PORTALS, bossLine(), follower(), found(), links(), portalButton(), portalsOf() (+7 more)

### Community 95 - "LootSystem.js"
Cohesion: 0.10
Nodes (57): Eventi di Zona, Gear visibile e Guardaroba, Loot per classe e Poteri, RARITY_ORDER, stampClass(), cashSack(), grantRewards(), magicFind() (+49 more)

### Community 97 - "gallery-pages.js"
Cohesion: 0.09
Nodes (33): CHAPTERS, BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, BOSS_EXTRA, HUNTER, OBELISK, TACTICAL (+25 more)

### Community 98 - "visual-biomes.test.js"
Cohesion: 0.07
Nodes (43): Profili visivi: terreno, luce e atmosfera, calm(), drawAir(), drawClouds(), drawMotes(), calm(), drawDrift(), drawMist() (+35 more)

### Community 99 - "BagSection.js"
Cohesion: 0.27
Nodes (13): getSelection(), bagHtml(), batchHtml(), salvageFilters(), toggle(), toolsHtml(), dollColumn(), inventoryTabHtml() (+5 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "relic-card.test.js"
Cohesion: 0.33
Nodes (4): click(), el(), elements, roleGame()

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
Cohesion: 0.13
Nodes (26): blend(), cracks(), seedOf(), tongues(), fissures(), seedOf(), fissures(), hash() (+18 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.21
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "BuffSystem.js"
Cohesion: 0.04
Nodes (43): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onReward(), LagComp (+35 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "CombatSystem.js"
Cohesion: 0.09
Nodes (47): SET_TUNING, BURST_VFX, CLASSIC_VFX, VFX_LIFE, vfxLife(), emitCombatEvent(), damageMob(), dropGold() (+39 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.25
Nodes (13): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+5 more)

### Community 111 - "MinimapRenderer.js"
Cohesion: 0.09
Nodes (35): DESERTO_LANDSCAPE, landscapeOf(), LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE, difficultyLook(), sceneTheme() (+27 more)

### Community 112 - "getClass"
Cohesion: 0.18
Nodes (26): getClass(), SKILL_BY_ID, hasParry(), activeData(), comboPreview(), leaves(), synergies(), branchPoints() (+18 more)

### Community 113 - "strikes.js"
Cohesion: 0.21
Nodes (11): easeOut(), blade(), bladePath(), CLANG, clang(), headAt(), MARKS, PARRIES (+3 more)

### Community 114 - "talents/index.js"
Cohesion: 0.23
Nodes (16): XP_CURVE, HERO, MAGE_BASE, ARCHER_TREE, CLERIC_TREE, branch(), BRANCH_MAX_POINTS, buildTree() (+8 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "CoopGame"
Cohesion: 0.12
Nodes (9): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, RoomSim, CoopGame (+1 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.14
Nodes (28): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+20 more)

### Community 118 - "balance.js"
Cohesion: 0.14
Nodes (14): ASH_MARK, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, LEVEL_DELTA (+6 more)

### Community 120 - "clamp"
Cohesion: 0.23
Nodes (11): AURAS, plates(), rising(), streaks(), clamp(), polar(), smoke(), glyph() (+3 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.04
Nodes (93): Spedizioni: piante, Bauli, ingressi, DIFFICULTY_THEMES, headKey(), HERO_ENTRIES, buildSvg(), MANIFEST, resOf(), sizeOf() (+85 more)

### Community 123 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 124 - "settingsActions.js"
Cohesion: 0.32
Nodes (10): setSetting(), exportSave(), readCamp(), readStashRaw(), applyGraphics(), bindFields(), download(), settingsActions() (+2 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "SettingsPanel.js"
Cohesion: 0.33
Nodes (11): currentHeroes(), heroList(), readBackup(), backupHtml(), choiceRow(), confirmHtml(), heroNames(), panelHtml() (+3 more)

### Community 127 - "step2b.test.js"
Cohesion: 0.20
Nodes (4): registerKill(), getStars(), sound, store

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "ForgePanel.js"
Cohesion: 0.36
Nodes (10): forgeBlock(), forgeCost(), forgeOdds(), forgeSets(), forgeHtml(), mirataHtml(), pc(), slotRow() (+2 more)

### Community 131 - "worldManifest.js"
Cohesion: 0.13
Nodes (16): Sopravvivenza, Destrieri, Combo, dummy(), house(), tent(), bale(), COAT, HAY, stable() (+8 more)

### Community 132 - "light.js"
Cohesion: 0.38
Nodes (8): HOT, bolt(), ribbon(), spine(), add(), glow(), hot(), shade()

### Community 133 - "visual-dungeons.test.js"
Cohesion: 0.28
Nodes (5): inside(), recorder(), rgb(), unlit(), withCanvas()

### Community 134 - "DragonRewards.js"
Cohesion: 0.39
Nodes (7): Mondo, Portali e Draghi, claimDragon(), dragonClock, dragonWait(), grantDragonSigils(), respawnOf(), TOLERANCE

### Community 135 - "DungeonDetail.js"
Cohesion: 0.10
Nodes (25): referenceStat(), endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, BASE_ROLL, DROP_LIFE, GEAR_PRESETS (+17 more)

### Community 136 - "getSettings"
Cohesion: 0.08
Nodes (39): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+31 more)

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.19
Nodes (22): REVIVE, toggleAuto(), cancelSelection(), pushCommand(), dodgeDirection(), closeSummary(), bindInputs(), handleKey() (+14 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.16
Nodes (26): parseLook(), drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes() (+18 more)

### Community 139 - "formatNumber"
Cohesion: 0.12
Nodes (26): formatNumber(), formatShort(), UNITS, readMeter(), holdEntry(), active, bonusLines(), buffTooltip() (+18 more)

### Community 140 - "buildActions.js"
Cohesion: 0.60
Nodes (5): learnTalent(), refundTalent(), resetTalents(), buildActions(), confirmThen()

### Community 145 - "StashPanel.js"
Cohesion: 0.20
Nodes (15): STASH_SIZE, restoreTrash(), resetSignatures(), resetDungeonUi(), lobbyActions(), resetHeroUi(), selectTab(), button() (+7 more)

### Community 147 - "QuestHud.js"
Cohesion: 0.20
Nodes (14): milestoneXp(), bestiaryHtml(), tintOf(), bountiesHtml(), bountySig(), chestHtml(), row(), boardHtml() (+6 more)

### Community 149 - "scene/index.js"
Cohesion: 0.21
Nodes (8): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), sceneLook()

### Community 154 - "config.js"
Cohesion: 0.08
Nodes (27): closeSockets, http, last, loop, rooms, shutdown(), InputBuffer, cardOf() (+19 more)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getClass()` connect `getClass` to `ItemCard.js`, `SaveTransfer.js`, `GameState.js`, `Renderer.js`, `SaveSystem.js`, `Lobby.js`, `ClassLoot.js`, `BasicAttack.js`, `SkillSystem.js`, `$`, `BountySystem.js`, `TelegraphSystem.js`, `ComboSystem.js`, `TalentSystem.js`, `getClass`, `OffscreenArrows.js`, `Game.js`, `TalentTab.js`, `HeroStats.js`, `roomSummary.js`, `DungeonLayout.js`, `LootSystem.js`, `BuffSystem.js`, `CombatSystem.js`, `talents/index.js`, `SettingsPanel.js`, `DungeonDetail.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06980392156862746 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `formatNumber` to `render/juice.js`, `ItemCard.js`, `Lobby.js`, `DungeonSummaryModal.js`, `$`, `CampPanel.js`, `TelegraphSystem.js`, `ComboSystem.js`, `HeroRenderer.js`, `DungeonSystem.js`, `HeroStats.js`, `AutoEquipSystem.js`, `roomSummary.js`, `LootSystem.js`, `BagSection.js`, `CombatSystem.js`, `RoleModal.js`, `ForgePanel.js`, `DungeonDetail.js`, `QuestHud.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12643678160919541 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `SaveTransfer.js`, `CoopStep.js`, `saveGame`, `SaveSystem.js`, `ZoneSystem.js`, `SkillSystem.js`, `DungeonSummaryModal.js`, `BountySystem.js`, `ManualAutoCast.js`, `CampPanel.js`, `TelegraphSystem.js`, `TalentSystem.js`, `StashSystem.js`, `HeroRenderer.js`, `getClass`, `Game.js`, `DungeonSystem.js`, `HeroStats.js`, `AutoEquipSystem.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `InventorySystem.js`, `LootSystem.js`, `coop`, `CombatSystem.js`, `RoleModal.js`, `settingsActions.js`, `BatchInventorySystem.js`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0796039603960396 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04295220810647308 - nodes in this community are weakly interconnected._