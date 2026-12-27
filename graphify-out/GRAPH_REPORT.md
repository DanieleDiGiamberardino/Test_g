# Graph Report - Test_g  (2026-12-27)

## Corpus Check
- 634 files · ~325,483 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 4224 nodes · 15480 edges · 137 communities (127 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 358 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `33c61f1d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- icons.js
- main.js
- mobManifest.js
- render/juice.js
- LootSystem.js
- LegendaryPowers.js
- ref_node_test
- sprite-gallery.js
- Support.js
- Renderer.js
- ComboSystem.js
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
- CoopLobby.js
- polish-visual.mjs
- ClassLoot.js
- DungeonInteract.js
- DifficultySystem.js
- formatNumber
- refill
- SkillSystem.js
- landmarksGreen.js
- CombatSystem.js
- $
- saveGame
- tappa2-balance.test.js
- registry.js
- ProjectileSystem.js
- Lobby.js
- InventorySystem.js
- DungeonSystem.js
- BountySystem.js
- CampPanel.js
- DodgeSystem.js
- ViewState.js
- TalentSystem.js
- world-visual.mjs
- InteractionSystem.js
- ink
- gearLooks.js
- icons/README.md
- MapPanel.js
- Snapshot.js
- ManualAutoCast.js
- protocol.js
- skill-visual.mjs
- fase2-visual.mjs
- settingsActions.js
- HeroRenderer.js
- Rooms
- coop
- AutoEquipSystem.js
- Effects.js
- CoopDungeon.js
- Game
- SoundSkills.js
- getRaster
- meteor.js
- drawSprite
- EnhanceTab.js
- bible.js
- ClientSession
- TerrainRenderer.js
- ref_node_assert
- BonusSystem.js
- fase3a-visual.mjs
- gear-visual.mjs
- HeroImport.js
- WardrobeSystem.js
- telegraphShapes.js
- DungeonLayout.js
- shade
- Room.js
- BuffSystem.js
- zones.js
- AutoPilot.js
- Room
- stations.js
- MountSystem.js
- heroManifest.js
- store
- ZoneEventSystem.js
- coop-visual.mjs
- clamp
- SaveTransfer.js
- DungeonRewards.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- ZoneSystem.js
- CoopGame
- palette.js
- services
- novas.js
- MobRenderer.js
- dungeonProps.js
- BuffAuraRenderer.js
- gear-render.test.js
- DungeonRenderer.js
- Party
- folk.js
- fxRecorder.js
- w2-events.test.js
- BuffHud.js
- dragons.js
- fields.js
- vfx/zones.js
- zone.js
- BiomeMobShapes.js
- RoleModal.js
- DifficultyScenery.js
- TeamStash
- Tooltip.js
- dungeon.js
- InputBuffer
- tactical.js
- OffscreenArrows.js
- gallery-gear.js
- mobEntries
- desert.js
- obsidian.js
- dungeonBosses.js
- overlays.js
- worldManifest.js
- landscape.js
- BatchInventorySystem.js
- config.js
- defs.js
- DungeonPanel.js

## God Nodes (most connected - your core abstractions)
1. `$` - 101 edges
2. `saveGame()` - 97 edges
3. `getClass()` - 80 edges
4. `formatNumber()` - 74 edges
5. `getZone()` - 72 edges
6. `refreshHeroStats()` - 67 edges
7. `newGame()` - 66 edges
8. `addFloatingText()` - 62 edges
9. `addRing()` - 61 edges
10. `refill()` - 59 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Combattimento nelle spedizioni` --references--> `damageHero()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Eventi di Zona` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Co-op: regole` --references--> `WsTransport`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/net/WsTransport.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/WardrobeSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/ProjectileSystem.js -> zombs-reborn/src/game/skills/shapes.js -> zombs-reborn/src/game/ProjectileSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`

## Communities (137 total, 10 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.06
Nodes (30): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), assert(), duel() (+22 more)

### Community 1 - "coopController.js"
Cohesion: 0.14
Nodes (20): legacyHeroUid(), createView(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop() (+12 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (75): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+67 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (34): applyAutoEquip(), repeatFromSummary(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, changed(), equipItem() (+26 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "render/juice.js"
Cohesion: 0.14
Nodes (22): parseNumber(), HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS, circle(), drawFloatingTexts() (+14 more)

### Community 6 - "LootSystem.js"
Cohesion: 0.06
Nodes (65): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING (+57 more)

### Community 7 - "LegendaryPowers.js"
Cohesion: 0.11
Nodes (43): fromEffect(), vfxLife(), startCharge(), blockedAt(), volley(), aim(), giveShield(), heal() (+35 more)

### Community 8 - "ref_node_test"
Cohesion: 0.07
Nodes (33): onPartyEvent(), summaryOf(), as(), banner(), cast(), squad(), temp(), downed() (+25 more)

### Community 9 - "sprite-gallery.js"
Cohesion: 0.09
Nodes (27): CHAPTERS, CLASSES, isInvulnerable(), drawDodgeFx(), drawHero(), jumpLift(), drawParry(), PARRY_SHAPES (+19 more)

### Community 10 - "Support.js"
Cohesion: 0.17
Nodes (14): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus(), alliesOf() (+6 more)

### Community 11 - "Renderer.js"
Cohesion: 0.07
Nodes (61): allyAlpha(), drawAmbientWeather(), drawVignette(), drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor() (+53 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.09
Nodes (56): PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, updateCharge(), absorbWithShield(), applyBleed() (+48 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.09
Nodes (46): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), crawl() (+38 more)

### Community 15 - "getSettings"
Cohesion: 0.20
Nodes (18): clean(), getSettings(), read(), reloadSettings(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS, SETTINGS_KEY (+10 more)

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (35): clean(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done(), readStash() (+27 more)

### Community 17 - "bible.js"
Cohesion: 0.24
Nodes (13): SKIN, tint(), BARE_HEADS, archer(), cleric(), halo(), HELMS, HORN (+5 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (40): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+32 more)

### Community 19 - "dropRules.js"
Cohesion: 0.06
Nodes (63): SKILL_SCALING, STASH_SIZE, CHAIN, ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES (+55 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.07
Nodes (29): near(), newGame(), resetWorld(), restoreRandom(), seedRandom(), ready(), IDS, LINKS (+21 more)

### Community 22 - "brush.js"
Cohesion: 0.17
Nodes (24): rising(), chunk(), cracks(), debris(), flash(), FLAT, polar(), smoke() (+16 more)

### Community 23 - "CoopLobby.js"
Cohesion: 0.23
Nodes (17): ROOM_SIZE, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE, chip() (+9 more)

### Community 24 - "polish-visual.mjs"
Cohesion: 0.10
Nodes (17): Prediction, castAll(), CASTS, chrome, connect(), duo(), errors, http (+9 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 26 - "DungeonInteract.js"
Cohesion: 0.10
Nodes (21): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, ELITE (+13 more)

### Community 27 - "DifficultySystem.js"
Cohesion: 0.08
Nodes (47): ENEMY_LEVEL_GROWTH, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, ENEMY_TYPES, REGION_BANDS, RISK, BOSS_EXTRA (+39 more)

### Community 28 - "formatNumber"
Cohesion: 0.14
Nodes (27): formatNumber(), formatShort(), UNITS, findOwnedItem(), holdEntry(), mates(), sendButtons(), sendSignature() (+19 more)

### Community 29 - "refill"
Cohesion: 0.06
Nodes (27): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), dungeonRun() (+19 more)

### Community 30 - "SkillSystem.js"
Cohesion: 0.15
Nodes (24): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+16 more)

### Community 31 - "landmarksGreen.js"
Cohesion: 0.13
Nodes (31): BASALT, beam(), BONE, BURNT, DARK, ICE, rubble(), SAND (+23 more)

### Community 32 - "CombatSystem.js"
Cohesion: 0.11
Nodes (48): Classi e combo, CRIT_MULT, STAGGER, OBELISK, emitCombatEvent(), arcAttack(), canStrike(), damageMob() (+40 more)

### Community 33 - "$"
Cohesion: 0.09
Nodes (57): DAMAGE_ROLL, readMeter(), getXpProgress(), getCapacity(), findHunter(), getThreat(), updateHud(), ensureBannerEl() (+49 more)

### Community 34 - "saveGame"
Cohesion: 0.15
Nodes (27): Co-op: regole, Skill, barra e Parata, INVENTORY_SIZE, getClass(), ITEM_SLOTS, LOADOUT_SIZE, recordUnlocks(), toggleAutoSalvage() (+19 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.11
Nodes (21): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+13 more)

### Community 36 - "registry.js"
Cohesion: 0.11
Nodes (28): streaks(), crescent(), INK, rim(), TAU, ARCHETYPES, KNIGHT_LANE, deadshot (+20 more)

### Community 37 - "ProjectileSystem.js"
Cohesion: 0.21
Nodes (23): applyStun(), pullMobs(), areaAttack(), forEachMobInRadius(), teslaChain(), addImpact(), skillImpact(), powerSpinMult() (+15 more)

### Community 38 - "Lobby.js"
Cohesion: 0.19
Nodes (18): drawClassPreview(), drawHeroPreview(), heroes, BARS, classButton(), createHtml(), animateLobby(), deleteRow() (+10 more)

### Community 39 - "InventorySystem.js"
Cohesion: 0.10
Nodes (36): NEVER_SALVAGE_RARITIES, PROTECTED_RARITIES, fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, emptySack() (+28 more)

### Community 40 - "DungeonSystem.js"
Cohesion: 0.06
Nodes (67): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+59 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.09
Nodes (45): BOUNTIES, bounty(), BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, hunt(), bountyHint() (+37 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (51): GOLD_GROWTH, BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), FORGE, STATION_COSTS, STATIONS (+43 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.12
Nodes (42): updateCoopDungeon(), isWiped(), applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), PILLAR_BLOCK, enrage() (+34 more)

### Community 44 - "ViewState.js"
Cohesion: 0.12
Nodes (30): DUMMY, decodeLook(), createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy() (+22 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.06
Nodes (75): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, SPEC_GATES, MAGE_BASE (+67 more)

### Community 46 - "world-visual.mjs"
Cohesion: 0.13
Nodes (26): bountyScene(), duoEvents(), saveAt(), seedFor(), sleep(), soloEvent(), soloEvents(), spotIn() (+18 more)

### Community 47 - "InteractionSystem.js"
Cohesion: 0.17
Nodes (20): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), openStation() (+12 more)

### Community 48 - "ink"
Cohesion: 0.17
Nodes (25): AURAS, chevron(), cross(), hexagon(), plates(), disc(), ink(), poly() (+17 more)

### Community 49 - "gearLooks.js"
Cohesion: 0.12
Nodes (26): Sprite (mondo di gioco), AURA_COLORS, AURA_STEPS, BANDS, HIDDEN, KNOWN, LOOK_CATALOG, LOOK_SLOT_NAMES (+18 more)

### Community 51 - "MapPanel.js"
Cohesion: 0.13
Nodes (23): canSyncMax(), profileOf(), toggleSyncMax(), difficultyHtml(), scopeTag(), UI_SVGS, boxesOverlap(), candidates() (+15 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.25
Nodes (17): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), eventState() (+9 more)

### Community 53 - "ManualAutoCast.js"
Cohesion: 0.10
Nodes (24): AUTO_CAST, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast() (+16 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), ERRORS (+2 more)

### Community 55 - "skill-visual.mjs"
Cohesion: 0.14
Nodes (21): duo(), SPOT, ARENA, errors, openPage(), openStage(), sleep(), AHEAD (+13 more)

### Community 56 - "fase2-visual.mjs"
Cohesion: 0.07
Nodes (24): CLASSES, DRAGONS, EXPEDITIONS, mean(), MODES, REGIONS, server, chrome (+16 more)

### Community 57 - "settingsActions.js"
Cohesion: 0.21
Nodes (13): setSetting(), noise, SoundFx, applyVolumes(), musicLevel(), SFX_BASE_GAIN, sfxLevel(), applyGraphics() (+5 more)

### Community 58 - "HeroRenderer.js"
Cohesion: 0.47
Nodes (14): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+6 more)

### Community 59 - "Rooms"
Cohesion: 0.19
Nodes (4): newCode(), Rooms, CODE_ALPHABET, CODE_LENGTH

### Community 61 - "AutoEquipSystem.js"
Cohesion: 0.14
Nodes (24): AUTO_SALVAGE_RARITIES, GEAR_PRESETS, ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+16 more)

### Community 62 - "Effects.js"
Cohesion: 0.10
Nodes (22): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, IMPACT, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_STYLES, SKILL_BY_ID (+14 more)

### Community 63 - "CoopDungeon.js"
Cohesion: 0.19
Nodes (19): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage() (+11 more)

### Community 64 - "Game"
Cohesion: 0.12
Nodes (14): clearSlotData(), Game, ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex(), readTrash(), removeSlot() (+6 more)

### Community 65 - "SoundSkills.js"
Cohesion: 0.15
Nodes (10): PARRY_SOUNDS, SKILL_SOUNDS, THEME_SOUNDS, VOICE_CAP, VOICES, pickVictim(), playVoice(), skillVoice() (+2 more)

### Community 66 - "getRaster"
Cohesion: 0.07
Nodes (50): Spedizioni: piante, Bauli, ingressi, campStage(), stamp(), chord(), drawChest(), drawEntrances(), drawInteractableLabels(), drawInteractables() (+42 more)

### Community 67 - "meteor.js"
Cohesion: 0.15
Nodes (16): blend(), seedOf(), feathers(), motes(), along(), BACK, DIST, flame() (+8 more)

### Community 68 - "drawSprite"
Cohesion: 0.06
Nodes (56): HUNTER, headKey(), HERO_ENTRIES, buildSvg(), MANIFEST, resOf(), sizeOf(), variantKey() (+48 more)

### Community 69 - "EnhanceTab.js"
Cohesion: 0.12
Nodes (28): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), getEnhanceMultiplier(), canEnhance(), createEnhanceState(), enhanceSlot() (+20 more)

### Community 70 - "bible.js"
Cohesion: 0.18
Nodes (24): CLASS_COLORS, body(), cape(), quiver(), bandCape(), LEATHER, pauldrons(), STEEL (+16 more)

### Community 71 - "ClientSession"
Cohesion: 0.09
Nodes (6): ClientSession, Interpolation, normalizeCode(), PROTOCOL, applyDelta(), updateTimers()

### Community 72 - "TerrainRenderer.js"
Cohesion: 0.06
Nodes (55): RNG, bountyRng(), setupInteractables(), drawDifficultyGround(), drawDifficultyProps(), drawRuinNode(), NATURAL, rebuildTerrainCache() (+47 more)

### Community 73 - "ref_node_assert"
Cohesion: 0.06
Nodes (13): quiet, sound, click(), el(), elements, roleGame(), hero(), SLOTS (+5 more)

### Community 74 - "BonusSystem.js"
Cohesion: 0.22
Nodes (12): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, registerKill(), BONUS_KEYS, collectBonuses(), getAwakeningCount() (+4 more)

### Community 75 - "fase3a-visual.mjs"
Cohesion: 0.10
Nodes (20): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+12 more)

### Community 76 - "gear-visual.mjs"
Cohesion: 0.18
Nodes (16): check(), chrome, connect(), dressed(), duo(), errors, http, last (+8 more)

### Community 77 - "HeroImport.js"
Cohesion: 0.25
Nodes (13): pluck(), clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX (+5 more)

### Community 78 - "WardrobeSystem.js"
Cohesion: 0.13
Nodes (28): auraStage(), bandOf(), isLook(), LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, accentOf(), emptyTransmog() (+20 more)

### Community 79 - "telegraphShapes.js"
Cohesion: 0.24
Nodes (10): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, arenaCoverage(), arenaPoints(), coversSafeCenter(), fitsArena() (+2 more)

### Community 80 - "DungeonLayout.js"
Cohesion: 0.11
Nodes (31): boss, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars(), span() (+23 more)

### Community 81 - "shade"
Cohesion: 0.16
Nodes (16): INK, shade(), body(), leg(), MOUNT_PARTS, mountEntries(), basalt(), cactus() (+8 more)

### Community 82 - "Room.js"
Cohesion: 0.23
Nodes (10): cardOf(), lookOfHero(), newToken(), applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor() (+2 more)

### Community 83 - "BuffSystem.js"
Cohesion: 0.18
Nodes (13): buff(), BUFF_CATEGORY_RANK, BUFFS, SET_TUNING, HERO, ageSources(), excessOverOwn(), highest() (+5 more)

### Community 84 - "zones.js"
Cohesion: 0.25
Nodes (7): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, ZONE

### Community 85 - "AutoPilot.js"
Cohesion: 0.16
Nodes (22): LEVEL_DELTA, WORLD_NAME, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), afkChest(), nextRoom() (+14 more)

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "MountSystem.js"
Cohesion: 0.26
Nodes (13): MOUNT, MOUNT_BY_ID, MOUNTS, dismount(), heroMounts(), nearSegment(), onRoad(), ownedMounts() (+5 more)

### Community 89 - "heroManifest.js"
Cohesion: 0.09
Nodes (28): RARITY_ORDER, lifted(), metal(), ornaments(), centered(), GUARDS, HEADS, mace() (+20 more)

### Community 90 - "store"
Cohesion: 0.07
Nodes (23): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), body (+15 more)

### Community 91 - "ZoneEventSystem.js"
Cohesion: 0.13
Nodes (29): EVENT_FOES, EVENT_REWARDS, EVENT_RULES, ZONE_EVENTS, bountyGold(), claimDragon(), dragonClock, dragonWait() (+21 more)

### Community 92 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 93 - "clamp"
Cohesion: 0.27
Nodes (14): aura(), clamp(), easeOut(), ringRim(), nova(), novaFrost, arrow(), arrowField() (+6 more)

### Community 94 - "SaveTransfer.js"
Cohesion: 0.13
Nodes (34): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+26 more)

### Community 95 - "DungeonRewards.js"
Cohesion: 0.09
Nodes (46): Eventi di Zona, CP_BANDS, MASTERY, SURVIVAL, cashSack(), defeatSummary(), freeze(), grantRewards() (+38 more)

### Community 96 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.13
Nodes (14): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Combattimento nelle spedizioni, Convenzioni rigorose, Gear visibile e Guardaroba, graphify, Il gioco (+6 more)

### Community 97 - "ZoneSystem.js"
Cohesion: 0.12
Nodes (35): moveParty(), getChapter(), ZONES, createAutoState(), clearBuffs, createBuffState(), regenerate(), initState() (+27 more)

### Community 99 - "palette.js"
Cohesion: 0.23
Nodes (9): HEADROOM, RUNE, setColors(), setLight(), CAPES, HELMS, PAULDRONS, setHelm() (+1 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "novas.js"
Cohesion: 0.18
Nodes (10): brand, force, novaBlood, novaFire, novaHeal, novaHoly, NOVAS, novaShout (+2 more)

### Community 102 - "MobRenderer.js"
Cohesion: 0.08
Nodes (36): ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly(), drawKing() (+28 more)

### Community 103 - "dungeonProps.js"
Cohesion: 0.20
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 104 - "BuffAuraRenderer.js"
Cohesion: 0.25
Nodes (13): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+5 more)

### Community 105 - "gear-render.test.js"
Cohesion: 0.24
Nodes (5): count(), gear(), isHalo(), recorder(), scene()

### Community 106 - "DungeonRenderer.js"
Cohesion: 0.07
Nodes (20): bounds(), clipDungeon(), drawBarrier(), drawDungeon(), floorFor(), floors, layoutBounds(), paint() (+12 more)

### Community 107 - "Party"
Cohesion: 0.09
Nodes (5): roleFactor(), onReward(), LagComp, Party, setApplier()

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "fxRecorder.js"
Cohesion: 0.19
Nodes (11): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, createRecorder(), soundsFor() (+3 more)

### Community 110 - "w2-events.test.js"
Cohesion: 0.23
Nodes (8): begin(), eventGame(), fight(), slay(), spotOf(), CART, RITUAL, STONE

### Community 111 - "BuffHud.js"
Cohesion: 0.27
Nodes (9): compare(), listActiveBuffs(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud() (+1 more)

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 113 - "fields.js"
Cohesion: 0.29
Nodes (5): banner, circle(), floor(), storm, vortex

### Community 114 - "vfx/zones.js"
Cohesion: 0.25
Nodes (6): blizzard, mine, opening(), ward, well, ZONES_ART

### Community 115 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 116 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 117 - "RoleModal.js"
Cohesion: 0.08
Nodes (41): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DEFENSE, ENDGAME, ENHANCE_COST, MAX_HERO_LEVEL (+33 more)

### Community 118 - "DifficultyScenery.js"
Cohesion: 0.10
Nodes (31): WORLD_SIZE, DIFFICULTY_THEMES, landscapeOf(), riskOf(), formatLevels(), getTacticalMap(), pointsOfInterest(), dot() (+23 more)

### Community 120 - "Tooltip.js"
Cohesion: 0.46
Nodes (7): bindTooltips(), hide(), place(), providers, refreshTooltip(), registerTooltip(), show()

### Community 123 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 124 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

### Community 125 - "gallery-gear.js"
Cohesion: 0.52
Nodes (6): cell(), gear(), plus(), rows, sets, SLOTS

### Community 126 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 127 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

### Community 128 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

### Community 131 - "worldManifest.js"
Cohesion: 0.18
Nodes (11): STROKE, dummy(), house(), tent(), waypoint(), framed(), landmarks, make() (+3 more)

### Community 134 - "landscape.js"
Cohesion: 0.24
Nodes (6): DESERTO_LANDSCAPE, LANDSCAPES, LIGHTSHIRE_LANDSCAPE, OSSIDIANA_LANDSCAPE, TUNDRA_LANDSCAPE, VALSCURA_LANDSCAPE

### Community 137 - "BatchInventorySystem.js"
Cohesion: 0.10
Nodes (41): OFFLINE, toggleAuto(), autoSelection(), cancelSelection(), executeBatchRecycle(), findAll(), findInferiorItems(), getSelection() (+33 more)

### Community 143 - "config.js"
Cohesion: 0.07
Nodes (40): addThreat(), dist(), healThreat(), pickTarget(), taunt(), rewindTicks(), applySync(), referenceStat() (+32 more)

### Community 145 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 147 - "DungeonPanel.js"
Cohesion: 0.21
Nodes (17): setDifficulty(), canEnterDungeon(), isCleared(), isUnlocked(), resetSignatures(), drawBossPreview(), defaultSelection(), expeditionState() (+9 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `LootSystem.js`, `ComboSystem.js`, `Game.js`, `saveGame`, `SaveSystem.js`, `DifficultySystem.js`, `SkillSystem.js`, `CombatSystem.js`, `InventorySystem.js`, `DungeonSystem.js`, `BountySystem.js`, `CampPanel.js`, `TalentSystem.js`, `MapPanel.js`, `ManualAutoCast.js`, `coop`, `AutoEquipSystem.js`, `CoopDungeon.js`, `Game`, `EnhanceTab.js`, `WardrobeSystem.js`, `MountSystem.js`, `ZoneEventSystem.js`, `SaveTransfer.js`, `DungeonRewards.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `ZoneSystem.js`, `RoleModal.js`, `BatchInventorySystem.js`, `DungeonPanel.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06253652834599649 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `saveGame` to `LootSystem.js`, `Support.js`, `Renderer.js`, `ComboSystem.js`, `SaveSystem.js`, `dropRules.js`, `CoopLobby.js`, `ClassLoot.js`, `SkillSystem.js`, `CombatSystem.js`, `$`, `Lobby.js`, `InventorySystem.js`, `BountySystem.js`, `TalentSystem.js`, `AutoEquipSystem.js`, `Game`, `BonusSystem.js`, `DungeonLayout.js`, `BuffSystem.js`, `SaveTransfer.js`, `DungeonRewards.js`, `ZoneSystem.js`, `Party`, `DifficultyScenery.js`, `OffscreenArrows.js`, `config.js`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Party` connect `Party` to `ref_node_test`, `Support.js`, `CoopDungeon.js`, `HeroImport.js`, `config.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0796039603960396 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0438715513342379 - nodes in this community are weakly interconnected._