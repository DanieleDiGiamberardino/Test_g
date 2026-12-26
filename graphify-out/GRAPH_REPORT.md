# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 531 files · ~252,166 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3423 nodes · 12685 edges · 132 communities (117 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 278 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8112ccee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- icons.js
- main.js
- mobManifest.js
- fase3a-visual.mjs
- ItemCard.js
- addRing
- ref_node_test
- SaveTransfer.js
- BuffSystem.js
- Renderer.js
- ComboSystem.js
- package.json
- Game.js
- SettingsPanel.js
- saveGame
- grad
- SaveSystem.js
- SkillSystem.js
- README.md
- ref_node_assert
- icons.js
- CoopLobby.js
- GameState.js
- ClassLoot.js
- DungeonInteract.js
- SpawnSystem.js
- DungeonSummaryModal.js
- tappa1.test.js
- Revive.js
- HeroRenderer.js
- CombatSystem.js
- $
- addFloatingText
- tappa2-balance.test.js
- SlotStore.js
- coopNet.js
- Lobby.js
- step7b.test.js
- EnhanceTab.js
- BountySystem.js
- AltarSystem.js
- DodgeSystem.js
- gallery-pages.js
- TalentSystem.js
- BiomeMobShapes.js
- TeamStash
- balance.js
- getRaster
- icons/README.md
- saveGame
- Snapshot.js
- CampSystem.js
- protocol.js
- DummyPanel.js
- fase2-visual.mjs
- HeroSystem.js
- getClass
- Rooms
- SpriteCache.js
- ManualAutoCast.js
- Effects.js
- DungeonSystem.js
- Game
- step3b.test.js
- LoadoutRules.js
- HeroStats.js
- HeroSprite.js
- MountSystem.js
- bible.js
- ClientSession
- BasicAttack.js
- zombs_reborn_tests_helpers3b_config
- ForgeSystem.js
- coop-visual.mjs
- balance.js
- world-visual.mjs
- Sound
- DungeonLayout.js
- MigrationTappa4.js
- shade
- Rooms.js
- dungeonProps.js
- zones.js
- getZone
- Room
- stations.js
- MapPanel.js
- coopActions.js
- coop-slots.test.js
- ViewState.js
- coop
- AffixSystem.js
- HeroImport.js
- InventorySystem.js
- Support.js
- Prediction
- items.js
- skillMastery/index.js
- services
- CampPanel.js
- CampRenderer.js
- TeamBuffs.js
- skills.js
- isSkillUnlocked
- RNG
- Party
- folk.js
- DungeonRenderer.js
- Interpolation
- PartyHooks.js
- dragons.js
- SpatialGrid
- dungeon.js
- tactical.js
- defs.js
- LagComp
- TacticalMapRenderer.js
- buildActions.js
- talents.js
- ClientSession.js
- dungeonBosses.js
- BuffHud.js
- OffscreenArrows.js
- zone.js
- RuinMobShapes.js
- step3.test.js
- mobEntries
- desert.js
- obsidian.js
- overlays.js

## God Nodes (most connected - your core abstractions)
1. `$` - 98 edges
2. `saveGame()` - 92 edges
3. `getClass()` - 80 edges
4. `formatNumber()` - 70 edges
5. `refreshHeroStats()` - 67 edges
6. `getZone()` - 67 edges
7. `addFloatingText()` - 59 edges
8. `newGame()` - 59 edges
9. `loadGame()` - 57 edges
10. `addRing()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Co-op: regole` --references--> `clearSlotData()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/AccountStore.js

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
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`

## Communities (132 total, 15 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.07
Nodes (24): wounded(), CLASSES, duel(), FIXTURE, record(), snapshot(), createBot(), dist() (+16 more)

### Community 1 - "coopController.js"
Cohesion: 0.12
Nodes (26): INTERACT_RANGE, sanitizePortals(), listSlots(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer() (+18 more)

### Community 2 - "icons.js"
Cohesion: 0.24
Nodes (18): art(), disc(), flat(), glow(), INK, line(), spark(), crest() (+10 more)

### Community 3 - "main.js"
Cohesion: 0.05
Nodes (22): advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop, COOP_LOBBY (+14 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "fase3a-visual.mjs"
Cohesion: 0.10
Nodes (20): createHttp(), fileFor(), TYPES, closeSockets, http, last, loop, rooms (+12 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.14
Nodes (31): INVENTORY_SIZE, STASH_SIZE, RELIC_GRADES, getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), getRecycleValue() (+23 more)

### Community 7 - "addRing"
Cohesion: 0.12
Nodes (37): PULL, pullMobs(), sees(), volley(), aim(), giveShield(), heal(), nearestMob() (+29 more)

### Community 8 - "ref_node_test"
Cohesion: 0.08
Nodes (33): Co-op: regole, DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+25 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.13
Nodes (32): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), readAccount(), sanitizeAccount(), STATION_IDS (+24 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.16
Nodes (15): buff(), BUFF_CATEGORY_RANK, BUFFS, SET_TUNING, ageSources(), excessOverOwn(), highest(), settle() (+7 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (48): TEXT_POP_TIME, TEXT_STYLES, allyAlpha(), drawAmbientWeather(), drawVignette(), drawPings(), drawParry(), drawHazards() (+40 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.11
Nodes (45): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun(), bleedTick(), reflectThorns() (+37 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.15
Nodes (33): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), syncFor() (+25 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.11
Nodes (33): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+25 more)

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (34): clean(), validId(), isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), depositItem(), done() (+26 more)

### Community 17 - "grad"
Cohesion: 0.26
Nodes (24): grad(), shape(), quiver(), arrow(), axe(), banner(), bolt(), bow() (+16 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.09
Nodes (45): classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT, slotKeys() (+37 more)

### Community 19 - "SkillSystem.js"
Cohesion: 0.09
Nodes (40): SKILL_SCALING, SKILL_MILESTONES, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS (+32 more)

### Community 21 - "ref_node_assert"
Cohesion: 0.07
Nodes (31): near(), newGame(), resetWorld(), restoreRandom(), seedRandom(), IDS, LINKS, ready() (+23 more)

### Community 22 - "icons.js"
Cohesion: 0.15
Nodes (19): Grafica (tema dark fantasy), accent(), dot(), svg(), tint(), BEAST_SVGS, crestIcon(), AVAILABLE (+11 more)

### Community 23 - "CoopLobby.js"
Cohesion: 0.34
Nodes (11): ROOM_SIZE, formatCode(), chip(), leaderHtml(), roomHtml(), previewHtml(), activityText(), playersHtml() (+3 more)

### Community 24 - "GameState.js"
Cohesion: 0.17
Nodes (17): ITEM_SLOTS, LOADOUT_SIZE, loadAccount(), createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid() (+9 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.06
Nodes (56): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Loot per classe e Poteri, Obiettivi, Campo Base e Manichino (+48 more)

### Community 26 - "DungeonInteract.js"
Cohesion: 0.09
Nodes (30): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, ELITE (+22 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.12
Nodes (36): ENEMY_TYPES, BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL, TACTICAL_FROM, THREAT, VETERAN_CHANCE (+28 more)

### Community 28 - "DungeonSummaryModal.js"
Cohesion: 0.14
Nodes (26): formatNumber(), formatShort(), UNITS, MASTERY, findOwnedItem(), holdEntry(), mates(), sendButtons() (+18 more)

### Community 29 - "tappa1.test.js"
Cohesion: 0.09
Nodes (24): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+16 more)

### Community 30 - "Revive.js"
Cohesion: 0.19
Nodes (17): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), SURVIVAL (+9 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.21
Nodes (27): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+19 more)

### Community 32 - "CombatSystem.js"
Cohesion: 0.13
Nodes (39): Classi e combo, CRIT_MULT, arcAttack(), areaAttack(), dropGold(), forEachMobInRadius(), hitMob(), killMob() (+31 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (51): getXpProgress(), getCapacity(), findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner(), renderCampPanel() (+43 more)

### Community 34 - "addFloatingText"
Cohesion: 0.18
Nodes (23): STAGGER, emitCombatEvent(), addFloatingText(), addRing(), powerParry(), destroyObelisk(), obeliskNear(), nearestFoe() (+15 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.11
Nodes (19): emptyTalents, talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps() (+11 more)

### Community 36 - "SlotStore.js"
Cohesion: 0.24
Nodes (15): clearSlotData(), ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex(), readTrash(), removeSlot(), restoreTrash() (+7 more)

### Community 37 - "coopNet.js"
Cohesion: 0.12
Nodes (9): InputBuffer, newToken(), CLASS_ROLE, CODE_ALPHABET, CODE_LENGTH, FIXED_STEP_MS, PING_KINDS, TEAM_STASH_SIZE (+1 more)

### Community 38 - "Lobby.js"
Cohesion: 0.19
Nodes (17): isDifficultyUnlocked(), bestiaryHtml(), tintOf(), difficultyHtml(), scopeTag(), drawClassPreview(), drawHeroPreview(), animateLobby() (+9 more)

### Community 39 - "step7b.test.js"
Cohesion: 0.09
Nodes (6): store, hero(), SLOTS, defined, legacySave(), at()

### Community 40 - "EnhanceTab.js"
Cohesion: 0.25
Nodes (16): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), getEnhanceMultiplier(), scaledStats(), canEnhance(), enhanceSlot() (+8 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.10
Nodes (39): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+31 more)

### Community 42 - "AltarSystem.js"
Cohesion: 0.18
Nodes (23): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, STATION_COSTS, TRANSMUTE, activeBlessing(), ownedRelics(), refuse() (+15 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.10
Nodes (46): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge() (+38 more)

### Community 44 - "gallery-pages.js"
Cohesion: 0.13
Nodes (23): HERO, drawAllies(), drawDowned(), drawLabel(), proxies, sceneFor(), drawHero(), rasterStats() (+15 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.14
Nodes (42): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+34 more)

### Community 46 - "BiomeMobShapes.js"
Cohesion: 0.51
Nodes (10): BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest(), drawRime(), drawScorpion(), orb() (+2 more)

### Community 48 - "balance.js"
Cohesion: 0.11
Nodes (16): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENHANCE_COST (+8 more)

### Community 49 - "getRaster"
Cohesion: 0.19
Nodes (20): campStage(), drawChest(), drawEntrances(), drawInteractables(), drawLabel(), drawShrine(), shadow(), DEFAULT_MAP_THEME (+12 more)

### Community 51 - "saveGame"
Cohesion: 0.08
Nodes (48): moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, ZONES, clearBuffs (+40 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.20
Nodes (19): landing(), STRIKES, teleport(), teleportWait(), buildState(), byId(), DEF_KEYS, defKey() (+11 more)

### Community 53 - "CampSystem.js"
Cohesion: 0.22
Nodes (18): Mondo, Portali e Draghi, updateAccount(), chooseBlessing(), applyWarmth(), canUseCamp, openStation(), updateCamp(), upgradeStation() (+10 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), PROTOCOL (+2 more)

### Community 55 - "DummyPanel.js"
Cohesion: 0.31
Nodes (10): DUMMY, isMeasuring(), readMeter(), recordHit(), recordStagger(), touch(), renderDummyPanel(), skeleton() (+2 more)

### Community 56 - "fase2-visual.mjs"
Cohesion: 0.10
Nodes (17): CLASSES, DRAGONS, EXPEDITIONS, MODES, REGIONS, server, chrome, connect() (+9 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.13
Nodes (29): DODGE, absorbWithShield(), ease(), updateDodge(), updateDodgeCharges(), lineOfSight(), keyAxis(), stepKeys() (+21 more)

### Community 58 - "getClass"
Cohesion: 0.18
Nodes (16): referenceStat(), endgameScale(), getClass(), IMPLICIT_LABELS, BASE_ROLL, ITEM_LORE, POWER_BY_ID, bestOwned() (+8 more)

### Community 60 - "SpriteCache.js"
Cohesion: 0.10
Nodes (23): Combattimento nelle spedizioni, STATIONS, MINION_ARCHETYPES, HUNTER, OBELISK, body(), buildSvg(), entry() (+15 more)

### Community 61 - "ManualAutoCast.js"
Cohesion: 0.05
Nodes (73): ACTIVE, HANDLERS, AUTO_CAST, OFFLINE, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor() (+65 more)

### Community 62 - "Effects.js"
Cohesion: 0.17
Nodes (12): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, addDecal(), flushHeal(), MAX_DECALS (+4 more)

### Community 63 - "DungeonSystem.js"
Cohesion: 0.08
Nodes (51): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage() (+43 more)

### Community 65 - "step3b.test.js"
Cohesion: 0.12
Nodes (3): dungeonRun(), classGame(), KINDS

### Community 66 - "LoadoutRules.js"
Cohesion: 0.18
Nodes (23): CHAIN, CLASS_SKILLS, SKILL_BY_ID, SPEC_GATES, comboPreview(), synergies(), branchPoints(), getSkillCooldown() (+15 more)

### Community 67 - "HeroStats.js"
Cohesion: 0.20
Nodes (13): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), WARMTH, AFFIXES, registerKill() (+5 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.09
Nodes (42): stamp(), drawDodgeFx(), BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff(), FEET (+34 more)

### Community 69 - "MountSystem.js"
Cohesion: 0.26
Nodes (13): MOUNT, MOUNT_BY_ID, MOUNTS, dismount(), heroMounts(), nearSegment(), onRoad(), ownedMounts() (+5 more)

### Community 70 - "bible.js"
Cohesion: 0.15
Nodes (21): CLASS_COLORS, doc(), makeKit(), SKIN, STROKE, tint(), body(), bow() (+13 more)

### Community 72 - "BasicAttack.js"
Cohesion: 0.20
Nodes (20): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+12 more)

### Community 73 - "zombs_reborn_tests_helpers3b_config"
Cohesion: 0.18
Nodes (9): assert(), duel(), lair(), LAIRS, click(), el(), elements, roleGame() (+1 more)

### Community 74 - "ForgeSystem.js"
Cohesion: 0.28
Nodes (15): FORGE, GEAR_SLOTS, ITEM_SETS, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets() (+7 more)

### Community 75 - "coop-visual.mjs"
Cohesion: 0.16
Nodes (13): chrome, closeSockets, connect(), errors, http, last, loop, openPage() (+5 more)

### Community 76 - "balance.js"
Cohesion: 0.11
Nodes (31): Regole di bilanciamento (numeri in `data/balance.js`), MAX_HERO_LEVEL, PARAGON_UNLOCK_LEVEL, getXpForLevel(), CP_BANDS, getParagonResetCost(), getParagonXp(), PARAGON_NODES (+23 more)

### Community 77 - "world-visual.mjs"
Cohesion: 0.24
Nodes (11): chrome, connect(), errors, go(), http, key(), profile, run() (+3 more)

### Community 79 - "DungeonLayout.js"
Cohesion: 0.05
Nodes (72): Spedizioni: piante, Bauli, ingressi, rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, PARTY_SCALING (+64 more)

### Community 80 - "MigrationTappa4.js"
Cohesion: 0.27
Nodes (9): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, createHeroExtras(), flags(), isObject(), num(), sanitizeHeroExtras() (+1 more)

### Community 81 - "shade"
Cohesion: 0.10
Nodes (25): INK, shade(), dummy(), house(), tent(), body(), leg(), MOUNT_PARTS (+17 more)

### Community 82 - "Rooms.js"
Cohesion: 0.09
Nodes (19): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf() (+11 more)

### Community 83 - "dungeonProps.js"
Cohesion: 0.20
Nodes (9): box(), chest(), DARK_WOOD, GOLD, IRON, RUNES, STONE, treasure() (+1 more)

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "getZone"
Cohesion: 0.14
Nodes (24): LEVEL_DELTA, WORLD_SIZE, canFightBoss(), MOVE_KEYS, pickGoal(), afkChest(), findKitePoint(), isFree() (+16 more)

### Community 86 - "Room"
Cohesion: 0.17
Nodes (6): Room, applySettings(), defaultSettings(), gameView(), settingsValid(), unlockedFor()

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 89 - "coopActions.js"
Cohesion: 0.18
Nodes (21): canEnterDungeon(), isCleared(), isUnlocked(), normalizeCode(), copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions() (+13 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ViewState.js"
Cohesion: 0.22
Nodes (15): CHAPTERS, getChapter(), createMeter(), layoutFor(), pillarNodes(), setWorld(), applyState(), newAlly() (+7 more)

### Community 93 - "AffixSystem.js"
Cohesion: 0.24
Nodes (14): AFFIX_TIERS, SKILL_AFFIX, affixPool(), baseQualities(), clamp01(), rollAffix(), rollAffixes(), canReforge() (+6 more)

### Community 94 - "HeroImport.js"
Cohesion: 0.18
Nodes (17): pluck(), clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX (+9 more)

### Community 95 - "InventorySystem.js"
Cohesion: 0.07
Nodes (67): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, cashSack(), grantRewards(), magicFind() (+59 more)

### Community 96 - "Support.js"
Cohesion: 0.31
Nodes (9): taunt(), cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), synergyBonus() (+1 more)

### Community 98 - "items.js"
Cohesion: 0.12
Nodes (22): DUNGEON_SET_LORE, DUNGEON_SETS, AUTO_SALVAGE_RARITIES, DROP_LIFE, GEAR_PRESETS, NEVER_SALVAGE_RARITIES, PRECIOUS_DROP_LIFE, PROTECTED_RARITIES (+14 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "CampPanel.js"
Cohesion: 0.36
Nodes (10): canUpgradeStation(), stationLevel(), upgradeCost(), warmthBonus(), BODIES, bonusText(), fireHtml(), NEXT (+2 more)

### Community 102 - "CampRenderer.js"
Cohesion: 0.10
Nodes (28): ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly(), drawKing() (+20 more)

### Community 103 - "TeamBuffs.js"
Cohesion: 0.33
Nodes (8): alliesOf(), dist(), receiveAura(), shareCastBuffs(), SHARED, shareVoidHit(), SUPPORT, receiveBuff()

### Community 104 - "skills.js"
Cohesion: 0.20
Nodes (9): ARCHER_SKILL_ART, ARCHER_EVOLVED_ART, CLERIC_SKILL_ART, CLERIC_EVOLVED_ART, MAGE_SKILL_ART, MAGE_EVOLVED_ART, SKILL_SVGS, WARRIOR_SKILL_ART (+1 more)

### Community 105 - "isSkillUnlocked"
Cohesion: 0.56
Nodes (7): isSkillUnlocked(), sanitizeCombos(), equipSkill(), setCombo(), toggleComboSkill(), loadoutActions(), openSkills()

### Community 106 - "RNG"
Cohesion: 0.08
Nodes (26): RNG, DIFFICULTY_THEMES, setupInteractables(), difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette() (+18 more)

### Community 107 - "Party"
Cohesion: 0.11
Nodes (5): onReward(), applySync(), Party, knockDown(), setApplier()

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "DungeonRenderer.js"
Cohesion: 0.26
Nodes (12): dot(), drawCoopMinimap(), dungeonView(), bounds(), drawBarrier(), drawDungeon(), floorFor(), floors (+4 more)

### Community 111 - "PartyHooks.js"
Cohesion: 0.39
Nodes (6): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), AGGRO

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 115 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 116 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 118 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 119 - "buildActions.js"
Cohesion: 0.39
Nodes (8): Skill, barra e Parata, syncLoadout(), changed(), learnTalent(), refundTalent(), resetTalents(), buildActions(), confirmThen()

### Community 120 - "talents.js"
Cohesion: 0.43
Nodes (4): buffIcon(), MOTIFS, TALENT_MOTIFS, talentIcon()

### Community 121 - "ClientSession.js"
Cohesion: 0.36
Nodes (6): updateLootFeed(), SECTIONS, decay(), place(), playFx(), updateViewFrame()

### Community 123 - "BuffHud.js"
Cohesion: 0.32
Nodes (7): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), updateSlot()

### Community 124 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

### Community 126 - "zone.js"
Cohesion: 0.25
Nodes (7): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk()

### Community 127 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 129 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 133 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 134 - "desert.js"
Cohesion: 0.40
Nodes (4): priest(), PRIEST_POINTS, scorpion(), SCORPION_POINTS

### Community 135 - "obsidian.js"
Cohesion: 0.40
Nodes (4): fury(), FURY_POINTS, golem(), GOLEM_POINTS

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `SaveTransfer.js`, `Game.js`, `saveGame`, `SaveSystem.js`, `SkillSystem.js`, `GameState.js`, `ClassLoot.js`, `CombatSystem.js`, `SlotStore.js`, `EnhanceTab.js`, `BountySystem.js`, `AltarSystem.js`, `TalentSystem.js`, `CampSystem.js`, `HeroSystem.js`, `ManualAutoCast.js`, `DungeonSystem.js`, `Game`, `MountSystem.js`, `ForgeSystem.js`, `balance.js`, `coop`, `AffixSystem.js`, `InventorySystem.js`, `isSkillUnlocked`, `buildActions.js`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07180851063829788 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `coopController.js`, `ItemCard.js`, `SaveTransfer.js`, `BuffSystem.js`, `Game.js`, `SettingsPanel.js`, `SaveSystem.js`, `SkillSystem.js`, `CoopLobby.js`, `GameState.js`, `ClassLoot.js`, `CombatSystem.js`, `$`, `SlotStore.js`, `Lobby.js`, `EnhanceTab.js`, `BountySystem.js`, `gallery-pages.js`, `TalentSystem.js`, `HeroSystem.js`, `LoadoutRules.js`, `HeroStats.js`, `BasicAttack.js`, `getZone`, `HeroImport.js`, `InventorySystem.js`, `Support.js`, `isSkillUnlocked`, `DungeonRenderer.js`, `PartyHooks.js`, `OffscreenArrows.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `DungeonSummaryModal.js` to `ItemCard.js`, `ComboSystem.js`, `CoopLobby.js`, `CombatSystem.js`, `$`, `Lobby.js`, `EnhanceTab.js`, `BountySystem.js`, `DodgeSystem.js`, `DummyPanel.js`, `HeroSystem.js`, `getClass`, `ManualAutoCast.js`, `Effects.js`, `DungeonSystem.js`, `ForgeSystem.js`, `balance.js`, `InventorySystem.js`, `items.js`, `CampPanel.js`, `BuffHud.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04675716440422323 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1422924901185771 - nodes in this community are weakly interconnected._