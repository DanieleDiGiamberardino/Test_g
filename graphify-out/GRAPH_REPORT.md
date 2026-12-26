# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 531 files · ~252,166 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3433 nodes · 12691 edges · 129 communities (119 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 273 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `19a4b533`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- icons.js
- main.js
- mobManifest.js
- BestiaryTab.js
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
- AutoCast.js
- README.md
- ref_node_assert
- s3-mobs.test.js
- CoopLobby.js
- GameState.js
- ClassLoot.js
- DungeonInteract.js
- SpawnSystem.js
- DungeonSummaryModal.js
- tappa1.test.js
- DungeonRewards.js
- HeroRenderer.js
- ProjectileSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- coopController.js
- server/index.js
- Lobby.js
- ZoneSystem.js
- config.js
- BountySystem.js
- HeroStats.js
- DodgeSystem.js
- sprite-gallery.js
- TalentSystem.js
- MobRenderer.js
- TeamStash
- balance.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- icons/README.md
- DifficultySystem.js
- Snapshot.js
- BatchInventorySystem.js
- protocol.js
- DummySystem.js
- coop-visual.mjs
- HeroSystem.js
- skills/index.js
- Rooms
- SpriteCache.js
- InteractionSystem.js
- DungeonLayout.js
- DungeonSystem.js
- Game
- step3b.test.js
- skillCards.js
- ManualAutoCast.js
- HeroSprite.js
- WorldMap.js
- bible.js
- ClientSession
- BasicAttack.js
- CoopGame.js
- ForgeSystem.js
- ThreatSystem.js
- balance.js
- world-visual.mjs
- dungeonLayouts.js
- coopMechanics.js
- MobAI.js
- shade
- Rooms.js
- SkillHud.js
- zones.js
- getZone
- Room
- stations.js
- MapPanel.js
- DungeonPanel.js
- coop-slots.test.js
- ViewState.js
- coop
- AffixSystem.js
- HeroImport.js
- RelicSystem.js
- MountRenderer.js
- Prediction
- formatNumber
- skillMastery/index.js
- services
- Revive.js
- CampRenderer.js
- DungeonRooms.js
- skills.js
- getClass
- RNG
- Party
- folk.js
- DungeonRenderer.js
- dungeons.js
- StashPanel.js
- dragons.js
- SpatialGrid
- dungeon.js
- tactical.js
- defs.js
- DummyPanel.js
- TacticalMapRenderer.js
- buildActions.js
- talents.js
- dungeonBosses.js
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
7. `newGame()` - 59 edges
8. `addFloatingText()` - 59 edges
9. `loadGame()` - 57 edges
10. `addRing()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Mondo, Portali e Draghi` --references--> `dragonWait()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/DragonRewards.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BossDirector.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/BossDirector.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonInteract.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonInteract.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonRooms.js -> zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/DungeonRooms.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TeamEscrow.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MountSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MountSystem.js`

## Communities (129 total, 10 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.08
Nodes (21): wounded(), CLASSES, duel(), createBot(), dist(), DT, escape(), playDungeon() (+13 more)

### Community 1 - "coopController.js"
Cohesion: 0.20
Nodes (12): healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer(), createCoop(), bind(), connect() (+4 more)

### Community 2 - "icons.js"
Cohesion: 0.13
Nodes (32): Grafica (tema dark fantasy), accent(), art(), disc(), dot(), flat(), glow(), INK (+24 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (27): advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop, COOP_LOBBY (+19 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.14
Nodes (18): ACCENT, boss, SHAPES, TRAIT_OF, ratkin(), RATKIN_POINTS, wolf(), WOLF_POINTS (+10 more)

### Community 5 - "BestiaryTab.js"
Cohesion: 0.47
Nodes (3): bestiaryHtml(), tintOf(), scopeTag()

### Community 6 - "ItemCard.js"
Cohesion: 0.12
Nodes (35): INVENTORY_SIZE, GEAR_PRESETS, ITEM_SLOTS, RELIC_GRADES, affixPool(), getAffixQuality(), getAffixTier(), getItemQuality() (+27 more)

### Community 7 - "addRing"
Cohesion: 0.08
Nodes (51): cancelIframes(), sees(), ARCHER_EFFECTS, volley(), CLERIC_EFFECTS, aim(), giveShield(), heal() (+43 more)

### Community 8 - "ref_node_test"
Cohesion: 0.07
Nodes (33): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+25 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.12
Nodes (31): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+23 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.12
Nodes (22): alliesOf(), dist(), receiveAura(), shareCastBuffs(), SHARED, shareVoidHit(), buff(), BUFF_CATEGORY_RANK (+14 more)

### Community 11 - "Renderer.js"
Cohesion: 0.06
Nodes (56): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, allyAlpha() (+48 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.11
Nodes (55): Classi e combo, CRIT_MULT, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), applyBleed() (+47 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.14
Nodes (32): updateFixate(), assignIds(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), syncFor() (+24 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.06
Nodes (46): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+38 more)

### Community 16 - "saveGame"
Cohesion: 0.14
Nodes (34): isValidItem(), normalizeItem(), repairRelic(), depositItem(), done(), readStash(), reconcileWithStash(), refuse() (+26 more)

### Community 17 - "grad"
Cohesion: 0.24
Nodes (27): grad(), line(), shape(), arrow(), quiver(), shape8(), arrow(), axe() (+19 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.11
Nodes (36): getXpForLevel(), sanitizeBestiary(), sanitizeEnhance(), legacyHeroUid(), backup3b(), computeSkillRefund(), legacyCost(), migrate3b() (+28 more)

### Community 19 - "AutoCast.js"
Cohesion: 0.15
Nodes (18): CHAIN, AFK_HEAL, AIMED, autoCast(), CAST_ORDER, rationed(), WANTS, warriorCast() (+10 more)

### Community 21 - "ref_node_assert"
Cohesion: 0.07
Nodes (27): newGame(), restoreRandom(), store, click(), el(), elements, roleGame(), IDS (+19 more)

### Community 22 - "s3-mobs.test.js"
Cohesion: 0.40
Nodes (3): duel(), IDS, NEW

### Community 23 - "CoopLobby.js"
Cohesion: 0.20
Nodes (19): ROOM_SIZE, ZONES, formatCode(), heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE (+11 more)

### Community 24 - "GameState.js"
Cohesion: 0.14
Nodes (21): getChapter(), STARTER_ITEM, LEGACY_QUEST_IDS, createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid() (+13 more)

### Community 25 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 26 - "DungeonInteract.js"
Cohesion: 0.20
Nodes (17): CHESTS, GUARDIAN, SACK_NOTICE, SHRINE_DURATION, SHRINE_IDS, shrineBuff(), SHRINES, hasBuff() (+9 more)

### Community 27 - "SpawnSystem.js"
Cohesion: 0.12
Nodes (33): Mondo, Portali e Draghi, BOSS_EXTRA, TACTICAL_FROM, VETERAN_CHANCE, getDifficulty(), ramp(), rollAreaLevel(), scaleMob() (+25 more)

### Community 28 - "DungeonSummaryModal.js"
Cohesion: 0.14
Nodes (28): repeatFromSummary(), canAcceptItem(), changed(), equipItem(), findOwnedItem(), isKept(), isProtected(), recycleItem() (+20 more)

### Community 29 - "tappa1.test.js"
Cohesion: 0.09
Nodes (24): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+16 more)

### Community 30 - "DungeonRewards.js"
Cohesion: 0.12
Nodes (33): DUNGEON_REWARDS, CP_BANDS, MASTERY, SURVIVAL, cashSack(), grantRewards(), magicFind(), record() (+25 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.43
Nodes (15): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+7 more)

### Community 32 - "ProjectileSystem.js"
Cohesion: 0.42
Nodes (10): areaAttack(), advance(), explode(), finish(), inside(), moveProjectile(), springTrap(), stepArea() (+2 more)

### Community 33 - "$"
Cohesion: 0.12
Nodes (46): getXpProgress(), updateHud(), ensureBannerEl(), showBanner(), renderBuffHud(), renderCampPanel(), renderComboHud(), card() (+38 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.11
Nodes (38): emitCombatEvent(), dropGold(), killMob(), zoneCoins(), addDecal(), addFloatingText(), addRing(), flushHeal() (+30 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.10
Nodes (20): emptyTalents, near(), talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun() (+12 more)

### Community 36 - "coopController.js"
Cohesion: 0.13
Nodes (25): Co-op: regole, classOf(), isValidSaveData(), PRE_SUFFIXES, preKeys(), Save, SAVE_KEY, SLOT_COUNT (+17 more)

### Community 37 - "server/index.js"
Cohesion: 0.13
Nodes (12): closeSockets, http, last, loop, rooms, shutdown(), CLASS_ROLE, CODE_ALPHABET (+4 more)

### Community 38 - "Lobby.js"
Cohesion: 0.13
Nodes (25): isDifficultyUnlocked(), setDifficulty(), NAME_MAX, readTrash(), restoreTrash(), difficultyHtml(), resetSignatures(), drawClassPreview() (+17 more)

### Community 39 - "ZoneSystem.js"
Cohesion: 0.09
Nodes (18): FIXTURE, record(), snapshot(), resetWorld(), seedRandom(), assert(), duel(), lair() (+10 more)

### Community 40 - "config.js"
Cohesion: 0.12
Nodes (26): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), REFORGE, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+18 more)

### Community 41 - "BountySystem.js"
Cohesion: 0.09
Nodes (40): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, MILESTONE_BY_ID, MILESTONES, advanceBounties() (+32 more)

### Community 42 - "HeroStats.js"
Cohesion: 0.06
Nodes (69): STAT_CAPS, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BLESSING_BY_ID, BLESSING_FROM, BLESSINGS (+61 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.10
Nodes (47): BOSS_ROOM, ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, applyBuff(), flushBuffs() (+39 more)

### Community 44 - "sprite-gallery.js"
Cohesion: 0.10
Nodes (28): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+20 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.13
Nodes (43): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+35 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.12
Nodes (29): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, BIOME_SHAPES, drawBrute(), drawFury(), drawGolem(), drawPriest() (+21 more)

### Community 47 - "TeamStash"
Cohesion: 0.25
Nodes (4): clean(), TeamStash, validId(), TEAM_STASH_SIZE

### Community 48 - "balance.js"
Cohesion: 0.08
Nodes (32): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+24 more)

### Community 49 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.10
Nodes (19): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn) (+11 more)

### Community 51 - "DifficultySystem.js"
Cohesion: 0.15
Nodes (22): moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, clearBuffs, canSyncMax() (+14 more)

### Community 52 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): teleportWait(), buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), FLAT (+8 more)

### Community 53 - "BatchInventorySystem.js"
Cohesion: 0.16
Nodes (23): ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor(), wearable() (+15 more)

### Community 54 - "protocol.js"
Cohesion: 0.11
Nodes (10): attachSockets(), MemoryNetwork, MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), ERRORS (+2 more)

### Community 55 - "DummySystem.js"
Cohesion: 0.24
Nodes (14): DUMMY, createMeter(), isMeasuring(), recordHit(), recordStagger(), touch(), createDummy(), practice() (+6 more)

### Community 56 - "coop-visual.mjs"
Cohesion: 0.05
Nodes (46): createHttp(), fileFor(), TYPES, CLASSES, DRAGONS, EXPEDITIONS, main(), mean() (+38 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.13
Nodes (26): PULL, DODGE, pullMobs(), ease(), updateDodge(), keyAxis(), stepKeys(), moveHero() (+18 more)

### Community 58 - "skills/index.js"
Cohesion: 0.20
Nodes (14): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, LOADOUT_SIZE, SPEC_GATES (+6 more)

### Community 60 - "SpriteCache.js"
Cohesion: 0.07
Nodes (36): Combattimento nelle spedizioni, CHAPTERS, EXPEDITIONS, MINION_ARCHETYPES, HUNTER, OBELISK, TACTICAL, VETERANS (+28 more)

### Community 61 - "InteractionSystem.js"
Cohesion: 0.10
Nodes (45): ACTIVE, HANDLERS, endTeleportGuard(), landing(), onManualCommand(), STRIKES, teleport(), applyAutoEquip() (+37 more)

### Community 62 - "DungeonLayout.js"
Cohesion: 0.18
Nodes (22): Spedizioni: piante, Bauli, ingressi, allPillars(), around(), blockedAt(), blocker(), cache, ends(), hops() (+14 more)

### Community 63 - "DungeonSystem.js"
Cohesion: 0.14
Nodes (35): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+27 more)

### Community 65 - "step3b.test.js"
Cohesion: 0.12
Nodes (3): dungeonRun(), classGame(), KINDS

### Community 66 - "skillCards.js"
Cohesion: 0.20
Nodes (19): SKILL_SCALING, CLASS_SKILLS, getActiveSkillMilestones(), getAutoRank(), getGearSkillBonus(), getSkillEffectiveness(), patch(), resolveSkill() (+11 more)

### Community 67 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.10
Nodes (46): campStage(), drawDodgeFx(), drawChest(), drawEntrances(), drawInteractables(), drawLabel(), drawShrine(), shadow() (+38 more)

### Community 69 - "WorldMap.js"
Cohesion: 0.19
Nodes (15): riskOf(), zoneLevels(), HOME_PORTAL, PORTAL_BY_ID, PORTALS, bossLine(), follower(), links() (+7 more)

### Community 70 - "bible.js"
Cohesion: 0.16
Nodes (19): CLASS_COLORS, doc(), makeKit(), SKIN, STROKE, tint(), body(), bow() (+11 more)

### Community 71 - "ClientSession"
Cohesion: 0.09
Nodes (7): ClientSession, Interpolation, SECTIONS, normalizeCode(), PROTOCOL, applyDelta(), updateTimers()

### Community 72 - "BasicAttack.js"
Cohesion: 0.30
Nodes (14): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+6 more)

### Community 73 - "CoopGame.js"
Cohesion: 0.24
Nodes (10): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, createContext(), emptyOutbox(), HERO_FIELDS, pluck(), activeRatio(), createRunMetrics() (+2 more)

### Community 74 - "ForgeSystem.js"
Cohesion: 0.28
Nodes (15): FORGE, GEAR_SLOTS, ITEM_SETS, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets() (+7 more)

### Community 75 - "ThreatSystem.js"
Cohesion: 0.24
Nodes (11): HUNTER_SET_CHANCE, HUNTER_SETS, THREAT, HANDLERS, HARD, addThreat(), findHunter(), getThreat() (+3 more)

### Community 76 - "balance.js"
Cohesion: 0.15
Nodes (26): PARAGON_SHARE, PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+18 more)

### Community 77 - "world-visual.mjs"
Cohesion: 0.24
Nodes (11): chrome, connect(), errors, go(), http, key(), profile, run() (+3 more)

### Community 78 - "dungeonLayouts.js"
Cohesion: 0.19
Nodes (9): boss, corners(), CORRIDOR_WIDTH, DUNGEON_LAYOUTS, flat(), PILLAR_RADIUS, pillars(), span() (+1 more)

### Community 79 - "coopMechanics.js"
Cohesion: 0.14
Nodes (24): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+16 more)

### Community 80 - "MobAI.js"
Cohesion: 0.28
Nodes (13): lineOfSight(), onMobStunned(), updateDungeonMob(), isHeroSafe(), keepOutOfVillage(), provokePack(), separate(), updateMob() (+5 more)

### Community 81 - "shade"
Cohesion: 0.10
Nodes (25): INK, shade(), dummy(), house(), tent(), body(), leg(), MOUNT_PARTS (+17 more)

### Community 82 - "Rooms.js"
Cohesion: 0.12
Nodes (12): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, RoomSim (+4 more)

### Community 83 - "SkillHud.js"
Cohesion: 0.44
Nodes (8): formatShort(), emptySlot(), flashReady(), ratio(), renderOrbs(), renderSkillHud(), setLiquid(), slotHtml()

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "getZone"
Cohesion: 0.21
Nodes (24): LEVEL_DELTA, ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), afkChest(), formatLevels() (+16 more)

### Community 86 - "Room"
Cohesion: 0.11
Nodes (11): InputBuffer, cardOf(), gearOf(), Room, newToken(), applySettings(), defaultSettings(), gameView() (+3 more)

### Community 87 - "stations.js"
Cohesion: 0.10
Nodes (19): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+11 more)

### Community 88 - "MapPanel.js"
Cohesion: 0.25
Nodes (13): profileOf(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels() (+5 more)

### Community 89 - "DungeonPanel.js"
Cohesion: 0.35
Nodes (12): canEnterDungeon(), isCleared(), isUnlocked(), detailHtml(), drawBossPreview(), partyHtml(), defaultSelection(), expeditionState() (+4 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "ViewState.js"
Cohesion: 0.33
Nodes (11): layoutFor(), setWorld(), applyState(), newAlly(), newMob(), sync(), updateAlly(), updateDummyState() (+3 more)

### Community 93 - "AffixSystem.js"
Cohesion: 0.12
Nodes (25): referenceStat(), endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE (+17 more)

### Community 94 - "HeroImport.js"
Cohesion: 0.28
Nodes (12): clamp(), clampItem(), cleanSave(), finite(), importHero(), isObject(), NAME_MAX, statCap() (+4 more)

### Community 95 - "RelicSystem.js"
Cohesion: 0.17
Nodes (24): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, store(), addItem(), weakestFirst() (+16 more)

### Community 96 - "MountRenderer.js"
Cohesion: 0.29
Nodes (10): drawMounted(), FAR, gallop(), layer(), memory, NEAR, place(), rasters() (+2 more)

### Community 98 - "formatNumber"
Cohesion: 0.15
Nodes (26): formatNumber(), UNITS, AFFIXES, RARITIES, getSelection(), bestOwned(), cpHtml(), lootHtml() (+18 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "Revive.js"
Cohesion: 0.38
Nodes (9): campWipe(), channelTime(), crawl(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive() (+1 more)

### Community 102 - "CampRenderer.js"
Cohesion: 0.17
Nodes (13): ANIMATE, drawCamp(), DRAWS, drawStation(), getSprite(), registerSprite(), registerSprites(), sprites (+5 more)

### Community 103 - "DungeonRooms.js"
Cohesion: 0.19
Nodes (20): BOSS_ADDS, WAVE_ARCHETYPES, guardianDef(), roomById(), roomCircle(), BOSS_SPAWN, heroes(), nextRoom() (+12 more)

### Community 104 - "skills.js"
Cohesion: 0.20
Nodes (9): ARCHER_SKILL_ART, ARCHER_EVOLVED_ART, CLERIC_SKILL_ART, CLERIC_EVOLVED_ART, MAGE_SKILL_ART, MAGE_EVOLVED_ART, SKILL_SVGS, WARRIOR_SKILL_ART (+1 more)

### Community 105 - "getClass"
Cohesion: 0.24
Nodes (17): getClass(), hasParry(), branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeCombos(), sanitizeLoadout(), syncLoadout() (+9 more)

### Community 106 - "RNG"
Cohesion: 0.07
Nodes (27): RNG, WORLD_SIZE, DIFFICULTY_THEMES, setupInteractables(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette() (+19 more)

### Community 107 - "Party"
Cohesion: 0.06
Nodes (26): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), onPartyEvent(), onReward() (+18 more)

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "DungeonRenderer.js"
Cohesion: 0.29
Nodes (11): bounds(), drawBarrier(), drawDungeon(), drawHazards(), drawPillar(), floorFor(), floors, layoutBounds() (+3 more)

### Community 110 - "dungeons.js"
Cohesion: 0.16
Nodes (10): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, EXPEDITION_BY_ID, EXPEDITION_MODES, PARTY, dot() (+2 more)

### Community 111 - "StashPanel.js"
Cohesion: 0.39
Nodes (8): STASH_SIZE, button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 112 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 115 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 116 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 117 - "DummyPanel.js"
Cohesion: 0.48
Nodes (6): readMeter(), dummyDistance(), renderDummyPanel(), skeleton(), sourceName(), SOURCES

### Community 118 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 119 - "buildActions.js"
Cohesion: 0.57
Nodes (6): changed(), learnTalent(), refundTalent(), resetTalents(), buildActions(), confirmThen()

### Community 120 - "talents.js"
Cohesion: 0.43
Nodes (4): buffIcon(), MOTIFS, TALENT_MOTIFS, talentIcon()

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
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `$` connect `$` to `main.js`, `BestiaryTab.js`, `SettingsPanel.js`, `AutoCast.js`, `ref_node_assert`, `CoopLobby.js`, `DungeonSummaryModal.js`, `DungeonRewards.js`, `coopController.js`, `Lobby.js`, `BountySystem.js`, `HeroStats.js`, `WorldMap.js`, `balance.js`, `SkillHud.js`, `MapPanel.js`, `DungeonPanel.js`, `coop-slots.test.js`, `StashPanel.js`, `DummyPanel.js`, `buildActions.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07897793263646923 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `Progetto — Idle Action-RPG top-down (ex zombs-reborn)` to `coopController.js`, `main.js`, `ItemCard.js`, `addRing`, `SaveTransfer.js`, `Game.js`, `saveGame`, `SaveSystem.js`, `DungeonSummaryModal.js`, `DungeonRewards.js`, `CombatSystem.js`, `coopController.js`, `Lobby.js`, `ZoneSystem.js`, `config.js`, `BountySystem.js`, `HeroStats.js`, `TalentSystem.js`, `DifficultySystem.js`, `BatchInventorySystem.js`, `HeroSystem.js`, `InteractionSystem.js`, `DungeonSystem.js`, `Game`, `ManualAutoCast.js`, `ForgeSystem.js`, `balance.js`, `MapPanel.js`, `coop`, `RelicSystem.js`, `getClass`, `buildActions.js`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13120567375886524 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `RNG` to `Renderer.js`, `SettingsPanel.js`, `GameState.js`, `ClassLoot.js`, `DungeonInteract.js`, `SpawnSystem.js`, `BountySystem.js`, `DifficultySystem.js`, `protocol.js`, `HeroSystem.js`, `DungeonSystem.js`, `ForgeSystem.js`, `RelicSystem.js`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04234724742891712 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1422924901185771 - nodes in this community are weakly interconnected._