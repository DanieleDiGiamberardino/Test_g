# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 468 files · ~212,373 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3011 nodes · 11109 edges · 114 communities (102 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 214 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e44b0993`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- grad
- main.js
- mobManifest.js
- dungeonBosses.js
- ItemCard.js
- addRing
- ref_node_test
- SaveTransfer.js
- EnhanceTab.js
- Renderer.js
- ComboSystem.js
- package.json
- Game.js
- SettingsPanel.js
- StashSystem.js
- getZone
- SaveSystem.js
- MinionSystem.js
- README.md
- helpers3b.js
- refill
- Lobby.js
- RelicSystem.js
- Party
- BuffSystem.js
- SkillSystem.js
- ProjectileRenderer.js
- step3b.test.js
- InventorySystem.js
- HeroRenderer.js
- ProjectileSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- Game
- CoopGame.js
- ClassLoot.js
- getClass
- bible.js
- HeroSystem.js
- refreshHeroStats
- addRing
- tappa5a-sprites.test.js
- TalentSystem.js
- MobRenderer.js
- CoopCommands.js
- balance.js
- AutoPilot.js
- icons/README.md
- step3.test.js
- BountySystem.js
- formatNumber
- protocol.js
- DummySystem.js
- coop-visual.mjs
- BasicAttack.js
- BonusSystem.js
- DifficultySystem.js
- TeamStash
- InputSystem.js
- WorldSystem.js
- AltarSystem.js
- base.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- getClass
- ManualAutoCast.js
- HeroSprite.js
- getRaster
- icons.js
- Effects.js
- BatchInventorySystem.js
- RuinMobShapes.js
- ForgeSystem.js
- ClientSession
- balance.js
- Room.js
- gallery-pages.js
- RoleModal.js
- worldManifest.js
- stations.js
- RoomSim.js
- server/index.js
- SpatialGrid
- config.js
- Room
- dungeon.js
- Snapshot.js
- DungeonSystem.js
- coop-slots.test.js
- skillCards.js
- coop
- SkillScaling.js
- CoopCommands.js
- HeroImport.js
- Rooms
- skillMastery/index.js
- skills.js
- SkillHud.js
- Aggro.js
- tactical.js
- TacticalMapRenderer.js
- mobEntries
- DungeonPanel.js
- InputBuffer
- Support.js
- Revive.js
- defs.js
- Tooltip.js
- ClientSession.js
- folk.js
- talents.js

## God Nodes (most connected - your core abstractions)
1. `$` - 88 edges
2. `saveGame()` - 87 edges
3. `getClass()` - 75 edges
4. `formatNumber()` - 68 edges
5. `refreshHeroStats()` - 67 edges
6. `getZone()` - 60 edges
7. `addRing()` - 56 edges
8. `loadGame()` - 55 edges
9. `refill()` - 50 edges
10. `addFloatingText()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Co-op: regole` --references--> `receiveBuff()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/BuffSystem.js
- `Classi e combo` --references--> `hitMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`

## Communities (114 total, 12 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.12
Nodes (20): FIXTURE, record(), snapshot(), seedRandom(), createBot(), dist(), DT, escape() (+12 more)

### Community 1 - "coopController.js"
Cohesion: 0.16
Nodes (19): importHero(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop(), bind() (+11 more)

### Community 2 - "grad"
Cohesion: 0.26
Nodes (24): grad(), shape(), quiver(), arrow(), axe(), banner(), bolt(), bow() (+16 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (38): applyAutoEquip(), repeatFromSummary(), toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, changed() (+30 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.12
Nodes (23): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), ACCENT (+15 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.11
Nodes (41): endgameScale(), AFFIX_TIERS, ITEM_LORE, SKILL_AFFIX, affixPool(), baseQualities(), clamp01(), getAffixQuality() (+33 more)

### Community 7 - "addRing"
Cohesion: 0.11
Nodes (46): pullMobs(), applyState(), hasState(), addRing(), healHero(), volley(), aim(), giveShield() (+38 more)

### Community 8 - "ref_node_test"
Cohesion: 0.09
Nodes (28): Co-op: regole, DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+20 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.15
Nodes (27): count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount(), STATION_IDS (+19 more)

### Community 10 - "EnhanceTab.js"
Cohesion: 0.27
Nodes (15): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+7 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (40): PING_KINDS, drawAmbientWeather(), drawVignette(), angles, drawOffscreenArrows(), edgePoint(), ICON, INSET (+32 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.09
Nodes (42): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), bleedTick(), reflectThorns() (+34 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.23
Nodes (23): assignIds(), stepCoop(), stepHero(), updateSync(), syncFor(), crawl(), holdAuto(), updateAutoPilot() (+15 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.08
Nodes (30): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+22 more)

### Community 16 - "StashSystem.js"
Cohesion: 0.14
Nodes (33): clean(), TEAM_STASH_SIZE, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done() (+25 more)

### Community 17 - "getZone"
Cohesion: 0.10
Nodes (43): contentLevel(), ENEMY_TYPES, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, OBELISK, TACTICAL (+35 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.08
Nodes (48): classOf(), isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), LEGACY_QUEST_IDS, MILESTONE_BY_ID (+40 more)

### Community 19 - "MinionSystem.js"
Cohesion: 0.11
Nodes (30): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING, partyDamage() (+22 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.07
Nodes (30): near(), newGame(), resetWorld(), restoreRandom(), click(), el(), elements, roleGame() (+22 more)

### Community 22 - "refill"
Cohesion: 0.08
Nodes (23): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+15 more)

### Community 23 - "Lobby.js"
Cohesion: 0.15
Nodes (21): CLASSES, NAME_MAX, card(), renderAllyCards(), stateText(), drawClassPreview(), drawHeroPreview(), BARS (+13 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.16
Nodes (22): fine(), pc(), RELIC_DROP, RELIC_GRADES, RELIC_RARITIES, RELICS, withFragmentBonus(), dropItem() (+14 more)

### Community 25 - "Party"
Cohesion: 0.07
Nodes (15): addThreat(), healThreat(), roleFactor(), onPartyEvent(), onReward(), summaryOf(), LagComp, rewindTicks() (+7 more)

### Community 26 - "BuffSystem.js"
Cohesion: 0.15
Nodes (16): buff(), BUFF_CATEGORY_RANK, BUFFS, WARMTH, SET_TUNING, SKILL_BY_ID, ageSources(), excessOverOwn() (+8 more)

### Community 27 - "SkillSystem.js"
Cohesion: 0.15
Nodes (20): autoCast(), CAST_ORDER, WANTS, warriorCast(), cancelIframes(), ARCHER_EFFECTS, CLERIC_EFFECTS, MAGE_EFFECTS (+12 more)

### Community 28 - "ProjectileRenderer.js"
Cohesion: 0.17
Nodes (15): TEXT_POP_TIME, TEXT_STYLES, allyAlpha(), circle(), drawFloatingTexts(), drawFx(), drawPillar(), drawSparks() (+7 more)

### Community 29 - "step3b.test.js"
Cohesion: 0.07
Nodes (7): sound, store, dungeonRun(), classGame(), KINDS, defined, server

### Community 30 - "InventorySystem.js"
Cohesion: 0.08
Nodes (50): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIXES, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING, ITEM_NAMES, ITEM_SETS (+42 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.20
Nodes (27): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+19 more)

### Community 32 - "ProjectileSystem.js"
Cohesion: 0.21
Nodes (23): PULL, applyStun(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain(), rollHit() (+15 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (46): readMeter(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner(), renderCampPanel(), quality() (+38 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.16
Nodes (29): registerKill(), emitCombatEvent(), dropGold(), killMob(), zoneCoins(), addDecal(), addFloatingText(), spawnParticles() (+21 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+10 more)

### Community 36 - "Game"
Cohesion: 0.14
Nodes (12): clearBlessing(), Game, saveGame(), ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex(), removeSlot() (+4 more)

### Community 37 - "CoopGame.js"
Cohesion: 0.16
Nodes (13): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), createStorage(), withStorage() (+5 more)

### Community 38 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 39 - "getClass"
Cohesion: 0.23
Nodes (17): ROOM_SIZE, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE, chip() (+9 more)

### Community 40 - "bible.js"
Cohesion: 0.16
Nodes (19): CLASS_COLORS, doc(), INK, makeKit(), SKIN, tint(), body(), bow() (+11 more)

### Community 41 - "HeroSystem.js"
Cohesion: 0.14
Nodes (23): CRIT_MULT, DODGE, defenseReduction(), levelPenalty(), ease(), getDodge(), startDodge(), updateDodge() (+15 more)

### Community 42 - "refreshHeroStats"
Cohesion: 0.22
Nodes (22): STATION_MAX, updateAccount(), chooseBlessing(), applyWarmth(), canUpgradeStation(), canUseCamp, openStation(), stationLevel() (+14 more)

### Community 43 - "addRing"
Cohesion: 0.10
Nodes (45): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, applyBuff(), flushBuffs(), absorbWithShield(), awardPerfectDodge() (+37 more)

### Community 44 - "tappa5a-sprites.test.js"
Cohesion: 0.16
Nodes (17): body(), buildSvg(), entry(), MANIFEST, resOf(), sizeOf(), variantKey(), SWING (+9 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.10
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.16
Nodes (22): drawKing(), drawMob(), drawRatkin(), drawVectorMob(), drawWolf(), ellipse(), hitOffset(), mobTop() (+14 more)

### Community 47 - "CoopCommands.js"
Cohesion: 0.24
Nodes (11): autoSelection(), startSelection(), togglePin(), toggleProtectSpecial(), BUFFER_MS, HANDLERS, LOCAL_HERO, pushCommand() (+3 more)

### Community 48 - "balance.js"
Cohesion: 0.07
Nodes (45): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENHANCE_COST (+37 more)

### Community 49 - "AutoPilot.js"
Cohesion: 0.24
Nodes (16): LEVEL_DELTA, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), findKitePoint(), isFree(), TURNS (+8 more)

### Community 51 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 52 - "BountySystem.js"
Cohesion: 0.10
Nodes (39): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+31 more)

### Community 53 - "formatNumber"
Cohesion: 0.13
Nodes (26): formatNumber(), UNITS, MASTERY, findOwnedItem(), holdEntry(), active, bonusLines(), buffTooltip() (+18 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), PROTOCOL (+2 more)

### Community 55 - "DummySystem.js"
Cohesion: 0.22
Nodes (15): DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy(), dummyDistance() (+7 more)

### Community 56 - "coop-visual.mjs"
Cohesion: 0.11
Nodes (16): createHttp(), fileFor(), TYPES, chrome, closeSockets, connect(), errors, http (+8 more)

### Community 57 - "BasicAttack.js"
Cohesion: 0.18
Nodes (22): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+14 more)

### Community 58 - "BonusSystem.js"
Cohesion: 0.13
Nodes (13): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BONUS_KEYS, collectBonuses(), getAwakeningCount(), getSetCounts() (+5 more)

### Community 59 - "DifficultySystem.js"
Cohesion: 0.09
Nodes (36): moveParty(), ENEMY_LEVEL_GROWTH, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, clearBuffs (+28 more)

### Community 61 - "InputSystem.js"
Cohesion: 0.15
Nodes (30): toggleAuto(), cancelSelection(), dodgeDirection(), closeSummary(), bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS (+22 more)

### Community 62 - "WorldSystem.js"
Cohesion: 0.08
Nodes (25): Combattimento nelle spedizioni, RNG, WORLD_SIZE, DIFFICULTY_THEMES, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps() (+17 more)

### Community 63 - "AltarSystem.js"
Cohesion: 0.18
Nodes (24): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, TRANSMUTE, activeBlessing(), ownedRelics() (+16 more)

### Community 64 - "base.js"
Cohesion: 0.23
Nodes (19): art(), disc(), flat(), glow(), INK, line(), spark(), GEAR_SHAPES (+11 more)

### Community 65 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.15
Nodes (12): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn) (+4 more)

### Community 66 - "getClass"
Cohesion: 0.13
Nodes (25): referenceStat(), INVENTORY_SIZE, getClass(), ITEM_SLOTS, CLASS_SKILLS, LOADOUT_SIZE, createAutoState(), createBuffState() (+17 more)

### Community 67 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.14
Nodes (26): drawDodgeFx(), BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff(), FEET, halo() (+18 more)

### Community 69 - "getRaster"
Cohesion: 0.14
Nodes (22): STATIONS, ANIMATE, drawCamp(), DRAWS, drawStation(), campStage(), stamp(), glow() (+14 more)

### Community 70 - "icons.js"
Cohesion: 0.16
Nodes (18): Grafica (tema dark fantasy), accent(), dot(), svg(), tint(), BEAST_SVGS, crestIcon(), crest() (+10 more)

### Community 71 - "Effects.js"
Cohesion: 0.18
Nodes (11): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, flushHeal(), MAX_DECALS, MAX_ENTITY_PAD (+3 more)

### Community 72 - "BatchInventorySystem.js"
Cohesion: 0.08
Nodes (45): AUTO_SALVAGE_RARITIES, GEAR_PRESETS, ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+37 more)

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "ForgeSystem.js"
Cohesion: 0.29
Nodes (14): GOLD_GROWTH, FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml() (+6 more)

### Community 75 - "ClientSession"
Cohesion: 0.06
Nodes (16): ClientSession, setWorld(), Interpolation, SECTIONS, Prediction, applyDelta(), applyState(), newAlly() (+8 more)

### Community 76 - "balance.js"
Cohesion: 0.17
Nodes (25): MAX_HERO_LEVEL, PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+17 more)

### Community 77 - "Room.js"
Cohesion: 0.11
Nodes (22): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf() (+14 more)

### Community 78 - "gallery-pages.js"
Cohesion: 0.11
Nodes (26): CHAPTERS, getChapter(), drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor(), drawParry() (+18 more)

### Community 79 - "RoleModal.js"
Cohesion: 0.19
Nodes (12): equipSkill(), UI_SVGS, loadoutActions(), lobbyActions(), TABS, buildSignature(), renderRoleModal(), selectTab() (+4 more)

### Community 80 - "worldManifest.js"
Cohesion: 0.24
Nodes (13): shade(), STROKE, dummy(), house(), tent(), column(), rubble(), stone() (+5 more)

### Community 81 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 83 - "server/index.js"
Cohesion: 0.25
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 85 - "config.js"
Cohesion: 0.23
Nodes (7): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, REFORGE, makeElite(), pickAffixes(), rollElite()

### Community 88 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), FLAT (+8 more)

### Community 89 - "DungeonSystem.js"
Cohesion: 0.14
Nodes (34): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+26 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "skillCards.js"
Cohesion: 0.38
Nodes (12): getSkillCooldown(), getSkillCost(), skillIcon(), catalogGroup(), gearBadge(), loadoutBar(), skillDetail(), skillTabHtml() (+4 more)

### Community 93 - "SkillScaling.js"
Cohesion: 0.29
Nodes (9): SKILL_SCALING, SKILL_MILESTONES, getActiveSkillMilestones(), getAutoRank(), getGearSkillBonus(), getSkillEffectiveness(), patch(), resolveSkill() (+1 more)

### Community 94 - "CoopCommands.js"
Cohesion: 0.31
Nodes (7): applyCommand(), HANDLERS, endTeleportGuard(), landing(), onManualCommand(), STRIKES, teleport()

### Community 95 - "HeroImport.js"
Cohesion: 0.40
Nodes (9): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), CAMP_KEY (+1 more)

### Community 97 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 98 - "skills.js"
Cohesion: 0.20
Nodes (9): ARCHER_SKILL_ART, ARCHER_EVOLVED_ART, CLERIC_SKILL_ART, CLERIC_EVOLVED_ART, MAGE_SKILL_ART, MAGE_EVOLVED_ART, SKILL_SVGS, WARRIOR_SKILL_ART (+1 more)

### Community 99 - "SkillHud.js"
Cohesion: 0.44
Nodes (8): formatShort(), emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid(), slotHtml()

### Community 100 - "Aggro.js"
Cohesion: 0.43
Nodes (6): dist(), pickTarget(), taunt(), updateFixate(), stepMobs(), AGGRO

### Community 101 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 102 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 103 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 104 - "DungeonPanel.js"
Cohesion: 0.14
Nodes (19): applySettings(), gameView(), unlockedFor(), DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS (+11 more)

### Community 107 - "Support.js"
Cohesion: 0.20
Nodes (14): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), alliesOf(), dist() (+6 more)

### Community 108 - "Revive.js"
Cohesion: 0.44
Nodes (8): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), createDodgeState()

### Community 110 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 111 - "Tooltip.js"
Cohesion: 0.46
Nodes (7): bindTooltips(), hide(), place(), providers, refreshTooltip(), registerTooltip(), show()

### Community 112 - "ClientSession.js"
Cohesion: 0.70
Nodes (4): updateLootFeed(), decay(), place(), updateViewFrame()

### Community 113 - "folk.js"
Cohesion: 0.71
Nodes (6): boots(), elder(), eyes(), face(), guard(), scout()

### Community 115 - "talents.js"
Cohesion: 0.43
Nodes (4): buffIcon(), MOTIFS, TALENT_MOTIFS, talentIcon()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Party` connect `Party` to `CoopGame.js`, `Support.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `coopController.js`, `main.js`, `Game.js`, `CoopGame.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `RoomSim.js`, `HeroImport.js`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.043898156277436345 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `Game` to `coopController.js`, `main.js`, `ItemCard.js`, `SaveTransfer.js`, `EnhanceTab.js`, `Game.js`, `StashSystem.js`, `getZone`, `SaveSystem.js`, `RelicSystem.js`, `SkillSystem.js`, `InventorySystem.js`, `CombatSystem.js`, `HeroSystem.js`, `refreshHeroStats`, `TalentSystem.js`, `BountySystem.js`, `DifficultySystem.js`, `InputSystem.js`, `AltarSystem.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`, `getClass`, `ManualAutoCast.js`, `BatchInventorySystem.js`, `ForgeSystem.js`, `balance.js`, `RoleModal.js`, `DungeonSystem.js`, `coop`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11576354679802955 - nodes in this community are weakly interconnected._
- **Should `ItemCard.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1091581868640148 - nodes in this community are weakly interconnected._