# Graph Report - Test_g  (2026-12-29)

## Corpus Check
- 759 files · ~473,976 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 6, .woff2 4)

## Summary
- 5515 nodes · 20066 edges · 155 communities (149 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 465 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `db18dff6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- motifs.js
- main.js
- wardens.js
- vfx-catalog.test.js
- ItemCard.js
- CombatSystem.js
- ref_node_assert
- SaveTransfer.js
- SlotStore.js
- Renderer.js
- art.js
- package.json
- Game.js
- MinimapRenderer.js
- saveGame
- clericArmor.js
- SaveSystem.js
- dropRules.js
- README.md
- store
- brush.js
- lairs.js
- polish-visual.mjs
- ClassLoot.js
- vfx-slice.mjs
- SurvivalSystem.js
- getZone
- helpers3b.js
- SkillSystem.js
- landmarksGreen.js
- step7b.test.js
- $
- EnhanceTab.js
- getSettings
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
- ui-hud-shell.mjs
- fase3a-visual.mjs
- scene/ground.js
- WardrobeSystem.js
- Rooms
- LoadoutSystem.js
- archerArmor.js
- balance.js
- heroManifest.js
- HeroImport.js
- MigrationTappa4.js
- DungeonSystem.js
- Effects.js
- GameState.js
- visual-foes.test.js
- join
- BatchInventorySystem.js
- MobRenderer.js
- coop-slots.test.js
- textures.js
- ManualAutoCast.js
- gear-visual.mjs
- StashSystem.js
- HeroRenderer.js
- getClass
- saveGame
- worldManifest.js
- HeroTrack.js
- CoopGame
- vfx-catalog.test.js
- vfx-fingerprints.test.js
- Room
- join
- visual-foes-bosses.test.js
- weaponsRanged.js
- coopInput.js
- icons.js
- SoundSkills.js
- config.js
- WorldMap.js
- InventorySystem.js
- coop
- SpawnSystem.js
- LootSystem.js
- worker
- services
- foe-visual.mjs
- BiomeMobShapes.js
- dungeonProps.js
- materials.js
- noise
- pacing-visual.mjs
- Party
- taper
- CombatSystem.js
- BuffAuraRenderer.js
- clericArmor.js
- getClass
- Appearance.js
- MilestoneSystem.js
- data/zones.js
- visual-skills.test.js
- RoleModal.js
- SettingsPanel.js
- TeamStash
- HeroRenderer.js
- HeroSystem.js
- tappa5a-sprites.test.js
- dragons.js
- parries.js
- skillMastery/index.js
- landscape.js
- server/index.js
- kite-bench.mjs
- formatNumber
- legwear.js
- MountSystem.js
- rains.js
- fase2-visual.mjs
- RuinMobShapes.js
- BuffSystem.js
- Sound
- InteractionSystem.js
- HeroRenderer.js
- hero-visual.mjs
- ZoneEventSystem.js
- step3.test.js
- visual-dungeons.test.js
- visual-ui-hud.test.js
- step2a.test.js
- skill-visual.mjs
- gearLooks.js
- gear-render.test.js
- Room.js
- zone.js
- OffscreenArrows.js
- DungeonPanel.js
- visual-gear-classes.test.js
- foeManifest.js
- refill

## God Nodes (most connected - your core abstractions)
1. `join()` - 104 edges
2. `$` - 104 edges
3. `saveGame()` - 99 edges
4. `getClass()` - 92 edges
5. `newGame()` - 82 edges
6. `formatNumber()` - 78 edges
7. `getZone()` - 78 edges
8. `taper()` - 72 edges
9. `resetWorld()` - 71 edges
10. `noise()` - 70 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Sopravvivenza, Destrieri, Combo` --references--> `stable()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/camp/stable.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ParagonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`

## Communities (155 total, 6 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.08
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.10
Nodes (25): isValidSaveData(), AUTOSAVE_SECONDS, exploreDungeon(), updateExplore(), legacyHeroUid(), INTERACT_RANGE, healthUrl(), normalizeServer() (+17 more)

### Community 2 - "motifs.js"
Cohesion: 0.09
Nodes (63): CLASS_COLORS, doc(), makeKit(), SKIN, accent(), art(), disc(), dot() (+55 more)

### Community 3 - "main.js"
Cohesion: 0.03
Nodes (36): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, savePreset(), ACTIONS, canvas (+28 more)

### Community 4 - "wardens.js"
Cohesion: 0.16
Nodes (17): bone(), claw(), MARBLE, OLD_GOLD, ossarch(), rock(), shard(), SHROUD (+9 more)

### Community 5 - "vfx-catalog.test.js"
Cohesion: 0.13
Nodes (19): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+11 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.10
Nodes (48): getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), canUpgradeRelic(), getRelicUpgradeCost(), relicDescription(), upgradeRelic() (+40 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.09
Nodes (70): PULL, startCharge(), updateCharge(), applyStun(), pullMobs(), areaAttack(), forEachMobInRadius(), applyState() (+62 more)

### Community 8 - "ref_node_assert"
Cohesion: 0.06
Nodes (47): Co-op: regole, snapshotView(), DUO, DUNGEON, lobby(), start(), TRIO, dungeon (+39 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.11
Nodes (41): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+33 more)

### Community 10 - "SlotStore.js"
Cohesion: 0.13
Nodes (12): clearSlotData(), Game, ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex(), removeSlot(), setActiveSlot() (+4 more)

### Community 11 - "Renderer.js"
Cohesion: 0.06
Nodes (82): Combattimento nelle spedizioni, Spedizioni: piante, Bauli, ingressi, allyAlpha(), drawAmbientWeather(), drawVignette(), drawAllies(), drawDownedSigns(), drawFallen() (+74 more)

### Community 12 - "art.js"
Cohesion: 0.08
Nodes (55): bezel(), BRASS, brass(), dataUri(), divider(), encode(), FORGE_ART, forgeCss() (+47 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.13
Nodes (29): updateFixate(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), syncFor(), crawl() (+21 more)

### Community 15 - "MinimapRenderer.js"
Cohesion: 0.06
Nodes (64): Esplorazione e guida di Campagna, EXPEDITION_BY_ID, ALLY_LIGHT, BYTES, CELL, cellOf(), exploreRegion(), GRID (+56 more)

### Community 16 - "saveGame"
Cohesion: 0.22
Nodes (21): belongs(), disownEscrow(), ESCROW_STALE, full(), holds(), lendItem(), newId(), readEscrow() (+13 more)

### Community 17 - "clericArmor.js"
Cohesion: 0.12
Nodes (16): AMBER, arrow(), FEATHER, GREEN, HEMS, QUIVERS, vial(), SHINS (+8 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (42): classOf(), PRE_SUFFIXES, preKeys(), Save, slotKeys(), STALE, getXpForLevel(), sanitizeBestiary() (+34 more)

### Community 19 - "dropRules.js"
Cohesion: 0.17
Nodes (23): bindDragDrop(), cancel(), finish(), hover(), mark(), start(), tick(), DRAG_THRESHOLD (+15 more)

### Community 21 - "store"
Cohesion: 0.08
Nodes (11): quiet, store, click(), el(), elements, roleGame(), legacySave(), hero() (+3 more)

### Community 22 - "brush.js"
Cohesion: 0.10
Nodes (41): HOT, clamp(), crescent(), INK, TAU, force, novaHoly, volt (+33 more)

### Community 23 - "lairs.js"
Cohesion: 0.09
Nodes (34): LEASH, PAINTERS, spot(), tones(), BORDER, BORDER_ALPHA, drawReach(), ICE (+26 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.15
Nodes (16): castAll(), CASTS, chrome, connect(), duo(), errors, http, last (+8 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.17
Nodes (19): Loot per classe e Poteri, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS, POWER_BY_ID (+11 more)

### Community 26 - "vfx-slice.mjs"
Cohesion: 0.07
Nodes (49): stage(), BROKEN, CLEARS, scene(), SCENES, STATES, TEAM, TRIO (+41 more)

### Community 27 - "SurvivalSystem.js"
Cohesion: 0.40
Nodes (8): SURVIVAL, addSurvival(), gainOf(), gainSurvival(), sanitizeSurvival(), survivalBonuses(), pc(), survivalTooltip()

### Community 28 - "getZone"
Cohesion: 0.12
Nodes (35): ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), updateAutoPilot(), bossGuide(), entranceZone(), expeditionGuide() (+27 more)

### Community 29 - "helpers3b.js"
Cohesion: 0.05
Nodes (40): line(), stone(), foggy(), lit(), total(), near(), newGame(), resetWorld() (+32 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.11
Nodes (31): AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast(), finish() (+23 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "step7b.test.js"
Cohesion: 0.09
Nodes (17): seedRandom(), assert(), duel(), lair(), LAIRS, begin(), eventGame(), fight() (+9 more)

### Community 33 - "$"
Cohesion: 0.10
Nodes (52): readMeter(), dummyDistance(), findDummy(), getCapacity(), findHunter(), getThreat(), updateHud(), ensureBannerEl() (+44 more)

### Community 34 - "EnhanceTab.js"
Cohesion: 0.12
Nodes (33): referenceStat(), endgameScale(), STAT_CAPS, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, AWAKENINGS (+25 more)

### Community 35 - "getSettings"
Cohesion: 0.09
Nodes (34): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+26 more)

### Community 36 - "registry.js"
Cohesion: 0.07
Nodes (44): chevrons(), disc(), polar(), rim(), ringRim(), seedOf(), smoke(), consecrate (+36 more)

### Community 37 - "explore-ai-visual.mjs"
Cohesion: 0.19
Nodes (23): at(), born, calm(), caster(), clashes, clock(), dash(), DUNES (+15 more)

### Community 38 - "ClientSession"
Cohesion: 0.05
Nodes (25): createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), layoutFor(), ClientSession, Interpolation (+17 more)

### Community 39 - "visual-slice-shots.mjs"
Cohesion: 0.10
Nodes (32): FIELD, frameTimes(), ms(), OVERLAPS, rank(), diffFolders(), mean(), ms() (+24 more)

### Community 40 - "DungeonRooms.js"
Cohesion: 0.09
Nodes (47): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+39 more)

### Community 41 - "DungeonLayout.js"
Cohesion: 0.08
Nodes (46): boss, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars(), span() (+38 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (52): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), FACILITIES, FORGE, STATION_COSTS, TRANSMUTE (+44 more)

### Community 43 - "TelegraphSystem.js"
Cohesion: 0.10
Nodes (47): BOSS_ROOM, ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, applyBuff(), flushBuffs(), awardPerfectDodge() (+39 more)

### Community 44 - "ComboSystem.js"
Cohesion: 0.11
Nodes (36): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), removeBuff(), applyBleed() (+28 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.06
Nodes (74): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, MAGE_BASE, MAGE_SPECS (+66 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 48 - "poly"
Cohesion: 0.17
Nodes (38): Skill, barra e Parata, SKILL_BY_ID, drawShards(), at(), crystal(), halo(), PARRY_SHAPES, shield() (+30 more)

### Community 49 - "BountySystem.js"
Cohesion: 0.09
Nodes (47): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), bountyHint() (+39 more)

### Community 51 - "mobKit.js"
Cohesion: 0.08
Nodes (34): SACK, STRAW, bale(), BEAM, HAY, PLANK, stable(), TILE (+26 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.25
Nodes (17): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState(), due(), eventState() (+9 more)

### Community 53 - "HeroSprite.js"
Cohesion: 0.06
Nodes (55): GEM_LIGHT, mannequin(), ALPHA, colorOf(), drawShoulderAura(), drawWeaponAura(), drawWeaponRunes(), glow() (+47 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), PROTOCOL (+2 more)

### Community 55 - "ui-hud-shell.mjs"
Cohesion: 0.08
Nodes (37): COMBOS, dress(), HUD, hudTimes(), MEASURE, PACK, PLACES, put() (+29 more)

### Community 56 - "fase3a-visual.mjs"
Cohesion: 0.08
Nodes (24): server, chrome, connect(), errors, http, last, openPage(), profile (+16 more)

### Community 57 - "scene/ground.js"
Cohesion: 0.05
Nodes (83): RNG, WORLD_SIZE, DIFFICULTY_THEMES, landscapeOf(), difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps() (+75 more)

### Community 58 - "WardrobeSystem.js"
Cohesion: 0.42
Nodes (10): apply(), canRestyle(), keyOf(), missing(), recordLooks(), resetTransmog(), setTransmog(), toggleHelm() (+2 more)

### Community 60 - "LoadoutSystem.js"
Cohesion: 0.29
Nodes (15): LOADOUT_SIZE, carryAutoCast(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout(), syncLoadout(), equipSkill() (+7 more)

### Community 61 - "archerArmor.js"
Cohesion: 0.07
Nodes (29): CAPES, dark(), FUR, helm(), HELMS, look(), RIMS, SET_HELMS (+21 more)

### Community 62 - "balance.js"
Cohesion: 0.10
Nodes (17): ASH_MARK, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+9 more)

### Community 63 - "heroManifest.js"
Cohesion: 0.16
Nodes (15): BARE_HEADS, HAIR, SKIN, heroDoc(), ARMOR, CROP, drawCuirass(), entry() (+7 more)

### Community 64 - "HeroImport.js"
Cohesion: 0.15
Nodes (22): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, assignIds(), createContext(), emptyOutbox(), HERO_FIELDS, pluck(), clamp() (+14 more)

### Community 65 - "MigrationTappa4.js"
Cohesion: 0.30
Nodes (11): LEGACY_QUEST_IDS, MILESTONES, emptyTransmog(), sanitizeTransmog(), decodeExplored(), createHeroExtras(), flags(), isObject() (+3 more)

### Community 66 - "DungeonSystem.js"
Cohesion: 0.07
Nodes (62): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+54 more)

### Community 67 - "Effects.js"
Cohesion: 0.11
Nodes (22): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, BURST_VFX (+14 more)

### Community 68 - "GameState.js"
Cohesion: 0.11
Nodes (21): CHAPTERS, getChapter(), createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid(), createLootFeed() (+13 more)

### Community 69 - "visual-foes.test.js"
Cohesion: 0.10
Nodes (11): at(), mobPose(), RIGS, STIFF, strikeOf(), ARCHETYPES, COMMON, deepFreeze() (+3 more)

### Community 70 - "join"
Cohesion: 0.13
Nodes (48): BODY, body(), quiver(), cape(), PADS, pads(), BODY, body() (+40 more)

### Community 71 - "BatchInventorySystem.js"
Cohesion: 0.16
Nodes (26): OFFLINE, toggleAuto(), autoSelection(), cancelSelection(), findAll(), findInferiorItems(), getSelection(), hasSpecialAffix() (+18 more)

### Community 72 - "MobRenderer.js"
Cohesion: 0.07
Nodes (36): STATIONS, ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, ANIMATE, drawCamp(), DRAWS, drawStation() (+28 more)

### Community 73 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 74 - "textures.js"
Cohesion: 0.06
Nodes (57): Profili visivi: terreno, luce e atmosfera, DUNGEON, bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors (+49 more)

### Community 75 - "ManualAutoCast.js"
Cohesion: 0.11
Nodes (25): AUTO_CAST, SKILL_SCALING, SKILL_MILESTONES, anyWithin(), area(), buff(), BY_AI, CAST_ORDER (+17 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "StashSystem.js"
Cohesion: 0.24
Nodes (17): clean(), SLOT_COUNT, ITEM_SLOTS, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem() (+9 more)

### Community 78 - "HeroRenderer.js"
Cohesion: 0.05
Nodes (65): setSetting(), CLASS_IDS, CLASSES, DUMMY, SET_LOOKS, HERO, powersFor(), drawHero() (+57 more)

### Community 79 - "getClass"
Cohesion: 0.09
Nodes (55): getClass(), listSlots(), readTrash(), formatCode(), animateCoop(), heroChoices(), looks, menuHtml() (+47 more)

### Community 80 - "saveGame"
Cohesion: 0.07
Nodes (51): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn) (+43 more)

### Community 81 - "worldManifest.js"
Cohesion: 0.11
Nodes (24): shade(), STROKE, tint(), dummy(), house(), tent(), basalt(), cactus() (+16 more)

### Community 82 - "HeroTrack.js"
Cohesion: 0.10
Nodes (26): Mosse anti-kite, DARK, DUNGEON_SHOTS, ELITE_KIT, KITING, MOB_MOVES, MOVE_BUDGET, RIME (+18 more)

### Community 83 - "CoopGame"
Cohesion: 0.12
Nodes (9): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, RoomSim, CoopGame (+1 more)

### Community 84 - "vfx-catalog.test.js"
Cohesion: 0.13
Nodes (18): AGES, ALL, at, CALM, draw(), FIELDS, FLYING, GRADIENT (+10 more)

### Community 85 - "vfx-fingerprints.test.js"
Cohesion: 0.10
Nodes (20): AGES, at, FILE, MARKS, paint(), plain(), prints(), recorder() (+12 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "join"
Cohesion: 0.09
Nodes (53): baron(), coin(), DUSTY(), PINK, SACK, VELVET, wings(), eye() (+45 more)

### Community 88 - "visual-foes-bosses.test.js"
Cohesion: 0.15
Nodes (11): drawing(), freeze(), hallBoss(), HALLS, IDS, mobOf(), nameOf(), names (+3 more)

### Community 89 - "weaponsRanged.js"
Cohesion: 0.07
Nodes (42): focus(), weaponOf(), CENSERS, chain(), CLUBS, FLANGES, HAMMERS, KINDS (+34 more)

### Community 90 - "coopInput.js"
Cohesion: 0.32
Nodes (12): dodgeDirection(), closeSummary(), toggleMap(), getSkills(), bindCoopInput(), escape(), keyDown(), LOCAL_SPOTS (+4 more)

### Community 91 - "icons.js"
Cohesion: 0.09
Nodes (39): Grafica (tema dark fantasy), isDifficultyUnlocked(), profileOf(), canEnterDungeon(), isCleared(), isUnlocked(), bestiaryHtml(), tintOf() (+31 more)

### Community 92 - "SoundSkills.js"
Cohesion: 0.21
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 93 - "config.js"
Cohesion: 0.09
Nodes (31): moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, ZONES, clearBuffs (+23 more)

### Community 94 - "WorldMap.js"
Cohesion: 0.27
Nodes (14): zoneLevels(), bossLine(), follower(), found(), links(), portalButton(), portalsOf(), regionCard() (+6 more)

### Community 95 - "InventorySystem.js"
Cohesion: 0.09
Nodes (52): Eroi, gear e icone, Eventi di Zona, Mondo, Portali e Draghi, CP_BANDS, MASTERY, claimDragon(), dragonClock, dragonWait() (+44 more)

### Community 97 - "SpawnSystem.js"
Cohesion: 0.10
Nodes (36): BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE, VETERANS (+28 more)

### Community 98 - "LootSystem.js"
Cohesion: 0.07
Nodes (34): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, GEAR_PRESETS (+26 more)

### Community 99 - "worker"
Cohesion: 0.60
Nodes (6): worker(), bestZone(), income(), road(), spend(), start()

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
Cohesion: 0.06
Nodes (39): BAND_METAL, BAND_WOOD, CLASS_CLOTH, CLASS_LIGHT, finish(), GEMS, HEADROOM, HERO_MATERIALS (+31 more)

### Community 105 - "noise"
Cohesion: 0.11
Nodes (34): blend(), cracks(), debris(), flash(), FLAT, star(), LENGTH, LOOKS (+26 more)

### Community 106 - "pacing-visual.mjs"
Cohesion: 0.21
Nodes (19): beside, call(), chrome, click(), clickAt(), connect(), errors, go() (+11 more)

### Community 107 - "Party"
Cohesion: 0.07
Nodes (16): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onReward(), LagComp (+8 more)

### Community 108 - "taper"
Cohesion: 0.13
Nodes (43): matriarch(), chatelaine(), belt(), DUSK_SKIN, elder(), face(), guard(), nomad() (+35 more)

### Community 109 - "CombatSystem.js"
Cohesion: 0.09
Nodes (55): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, SET_TUNING, OBELISK, vfxLife() (+47 more)

### Community 110 - "BuffAuraRenderer.js"
Cohesion: 0.14
Nodes (20): buff(), BUFF_CATEGORY_RANK, BUFFS, add(), CARVED, drawBuffGround(), drawBuffOver(), drawShieldShell() (+12 more)

### Community 111 - "clericArmor.js"
Cohesion: 0.17
Nodes (9): CAPES, halo(), helm(), HELMS, RIMS, SET_HELMS, SET_PADS, wing() (+1 more)

### Community 112 - "getClass"
Cohesion: 0.17
Nodes (23): CHAIN, CLASS_SKILLS, SPEC_GATES, activeData(), comboPreview(), leaves(), synergies(), branchPoints() (+15 more)

### Community 113 - "Appearance.js"
Cohesion: 0.33
Nodes (8): auraStage(), bandOf(), isLook(), accentOf(), decodeLook(), lookOf(), resolveAppearance(), lookOf()

### Community 114 - "MilestoneSystem.js"
Cohesion: 0.14
Nodes (26): MILESTONE_BY_ID, fine(), pc(), RELIC_DROP, RELIC_GRADES, RELIC_RARITIES, RELICS, withFragmentBonus() (+18 more)

### Community 115 - "data/zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 116 - "visual-skills.test.js"
Cohesion: 0.24
Nodes (9): AGES, at, draw(), everything(), FLAT_GRADIENT, paint(), PILOTS, recorder() (+1 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.15
Nodes (27): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+19 more)

### Community 118 - "SettingsPanel.js"
Cohesion: 0.40
Nodes (9): backupHtml(), choiceRow(), confirmHtml(), heroNames(), panelHtml(), percent(), renderSettings(), toggleRow() (+1 more)

### Community 120 - "HeroRenderer.js"
Cohesion: 0.23
Nodes (11): HIDDEN, parseLook(), build(), options, PARTS, resolved, settled, colorOf() (+3 more)

### Community 121 - "HeroSystem.js"
Cohesion: 0.10
Nodes (41): DODGE, BRAKE, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot() (+33 more)

### Community 122 - "tappa5a-sprites.test.js"
Cohesion: 0.05
Nodes (78): Nemici e Boss (disegno), MINION_ARCHETYPES, HUNTER, INK, buildSvg(), MANIFEST, resOf(), sizeOf() (+70 more)

### Community 123 - "dragons.js"
Cohesion: 0.29
Nodes (17): body(), claws(), CRYSTAL, duneDragon(), fore(), frostDragon(), GLASS, hind() (+9 more)

### Community 124 - "parries.js"
Cohesion: 0.10
Nodes (25): blades(), auraArcane, auraFire, auraHaste, auraHoly, auraIron, AURAS, auraWar (+17 more)

### Community 125 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 126 - "landscape.js"
Cohesion: 0.24
Nodes (6): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE

### Community 127 - "server/index.js"
Cohesion: 0.29
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 128 - "kite-bench.mjs"
Cohesion: 0.24
Nodes (9): arena(), args, done, only, play(), recenter(), rows, SEEDS (+1 more)

### Community 129 - "formatNumber"
Cohesion: 0.14
Nodes (26): formatNumber(), formatShort(), UNITS, findOwnedItem(), holdEntry(), mates(), sendButtons(), sendSignature() (+18 more)

### Community 130 - "legwear.js"
Cohesion: 0.13
Nodes (21): flip(), mirror(), drawWeapon(), BANDS, GEAR_SHAPES, relic(), ring(), SETTINGS (+13 more)

### Community 131 - "MountSystem.js"
Cohesion: 0.17
Nodes (22): Sopravvivenza, Destrieri, Combo, LEGACY_HEROIC, LEGACY_UNLOCKS, MOUNT, MOUNT_BY_ID, MOUNTS, canBuyMount(), dismount() (+14 more)

### Community 132 - "rains.js"
Cohesion: 0.24
Nodes (8): tongue(), arrow(), arrowField(), fireLook, frac(), mireLook, rainFire, rainMire

### Community 133 - "fase2-visual.mjs"
Cohesion: 0.08
Nodes (27): createHttp(), fileFor(), TYPES, chrome, closeSockets, connect(), errors, http (+19 more)

### Community 134 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 135 - "BuffSystem.js"
Cohesion: 0.12
Nodes (20): alliesOf(), dist(), fromEffect(), receiveAura(), shareCastBuffs(), SHARED, shareVoidHit(), ageSources() (+12 more)

### Community 136 - "Sound"
Cohesion: 0.13
Nodes (7): noise, Sound, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel()

### Community 137 - "InteractionSystem.js"
Cohesion: 0.13
Nodes (26): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), teleportWait() (+18 more)

### Community 138 - "HeroRenderer.js"
Cohesion: 0.56
Nodes (12): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+4 more)

### Community 140 - "hero-visual.mjs"
Cohesion: 0.18
Nodes (15): CLASSES, CLIP, compare(), enter(), lineup(), [OUT, MODE = 'scatta', ...ARGS], PACK, PLACES (+7 more)

### Community 141 - "ZoneEventSystem.js"
Cohesion: 0.15
Nodes (23): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, eventHint(), spawnHint(), towards(), makeElite() (+15 more)

### Community 142 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 143 - "visual-dungeons.test.js"
Cohesion: 0.11
Nodes (15): ALLY, BIOME_DUNGEON_LOOKS, HERO, WARM, DUNGEON_LOOKS, SCENE_LOOKS, pick(), inside() (+7 more)

### Community 144 - "visual-ui-hud.test.js"
Cohesion: 0.06
Nodes (34): Design System Forgia (UI), Per il Blocco E2 (modali), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+26 more)

### Community 147 - "skill-visual.mjs"
Cohesion: 0.17
Nodes (14): AHEAD, capture(), classOf(), comma(), field(), framesOf(), match(), MOMENTS (+6 more)

### Community 148 - "gearLooks.js"
Cohesion: 0.17
Nodes (18): AURA_COLORS, AURA_STEPS, BANDS, KNOWN, LOOK_CATALOG, LOOK_SLOT_NAMES, LOOK_SLOTS, lookName() (+10 more)

### Community 150 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 154 - "Room.js"
Cohesion: 0.10
Nodes (20): InputBuffer, cardOf(), lookOfHero(), newToken(), createRecorder(), soundsFor(), collectRewards(), onPartyEvent() (+12 more)

### Community 155 - "zone.js"
Cohesion: 0.10
Nodes (32): fissure(), fist(), greave(), HALL, HEAVY, plateArm(), WORLD, BRAWN (+24 more)

### Community 157 - "OffscreenArrows.js"
Cohesion: 0.31
Nodes (8): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, PIXELS_PER_METER, smooth(), drawObjectiveArrow()

### Community 159 - "DungeonPanel.js"
Cohesion: 0.18
Nodes (17): STASH_SIZE, setDifficulty(), restoreTrash(), resetSignatures(), resetDungeonUi(), lobbyActions(), lobby, resetHeroUi() (+9 more)

### Community 162 - "visual-gear-classes.test.js"
Cohesion: 0.22
Nodes (4): couples, FACES, forms(), outlines()

### Community 168 - "foeManifest.js"
Cohesion: 0.07
Nodes (44): DUNGEON_BOSSES, MYTHIC_BOSS, BOSS_SIGNS, FIRE, hunter(), obelisk(), bossEntries(), HALLS (+36 more)

### Community 171 - "refill"
Cohesion: 0.05
Nodes (30): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), CHAIN (+22 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Prediction` connect `ClientSession` to `HeroSystem.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07716701902748414 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `motifs.js`, `ItemCard.js`, `SaveTransfer.js`, `SlotStore.js`, `Renderer.js`, `Game.js`, `SaveSystem.js`, `ClassLoot.js`, `getZone`, `SkillSystem.js`, `$`, `EnhanceTab.js`, `DungeonLayout.js`, `ComboSystem.js`, `TalentSystem.js`, `BountySystem.js`, `LoadoutSystem.js`, `GameState.js`, `InventorySystem.js`, `LootSystem.js`, `Party`, `CombatSystem.js`, `getClass`, `MilestoneSystem.js`, `HeroSystem.js`, `BuffSystem.js`, `OffscreenArrows.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10338680926916222 - nodes in this community are weakly interconnected._
- **Why does `armorOf()` connect `join` to `clericArmor.js`, `archerArmor.js`, `materials.js`, `clericArmor.js`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `motifs.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0949579831932773 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03496503496503497 - nodes in this community are weakly interconnected._