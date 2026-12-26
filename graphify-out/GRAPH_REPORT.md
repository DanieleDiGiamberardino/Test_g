# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 488 files · ~222,068 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3104 nodes · 11373 edges · 137 communities (117 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 225 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `af3d1a16`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- grad
- main.js
- mobManifest.js
- ParrySystem.js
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
- saveGame
- variants.js
- SaveSystem.js
- MINION_ARCHETYPES
- README.md
- helpers3b.js
- refill
- Lobby.js
- RelicSystem.js
- Party
- balance.js
- AutoCast.js
- fx.js
- step3b.test.js
- InventorySystem.js
- HeroRenderer.js
- ProjectileSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- SlotStore.js
- CoopGame.js
- ClassLoot.js
- getClass
- bible.js
- Revive.js
- refreshHeroStats
- addRing
- tappa5a-sprites.test.js
- TalentSystem.js
- MobRenderer.js
- BatchInventorySystem.js
- balance.js
- getZone
- icons/README.md
- CoopCommands.js
- BountySystem.js
- BuffHud.js
- protocol.js
- DummySystem.js
- coop-visual.mjs
- HeroSystem.js
- step2b.test.js
- DifficultySystem.js
- TeamStash
- InputSystem.js
- WorldSystem.js
- DungeonSystem.js
- base.js
- .next
- getClass
- ManualAutoCast.js
- HeroSprite.js
- getRaster
- coopMechanics.js
- ClientSession
- BatchInventorySystem.js
- RuinMobShapes.js
- ForgeSystem.js
- ViewState.js
- balance.js
- config.js
- sprite-gallery.js
- TalentSystem.js
- worldManifest.js
- stations.js
- RoomSim.js
- DungeonSummaryModal.js
- WorldMap.js
- SpawnSystem.js
- Room
- dungeon.js
- Snapshot.js
- DungeonPanel.js
- coop-slots.test.js
- SkillHud.js
- coop
- DungeonDetail.js
- MinionSystem.js
- skills/index.js
- Rooms
- skillMastery/index.js
- skills.js
- MapPanel.js
- services
- zones.js
- TacticalMapRenderer.js
- helpers3b.js
- GameState.js
- lobbyActions.js
- emitCombatEvent
- Support.js
- Prediction
- StashPanel.js
- PartyHooks.js
- WorldSystem.js
- shade
- folk.js
- ProjectileRenderer.js
- talents.js
- OffscreenArrows.js
- CoopDungeon.js
- telegraphShapes.js
- Interpolation
- .current
- LagComp
- CampRenderer.js
- server/index.js
- dragons.js
- MemoryNetwork
- base.js
- s1-dragons.test.js
- InputBuffer
- SpatialGrid
- step2a.test.js
- viewFrame.js
- mobEntries
- data/buffs.js
- dungeonBosses.js
- onPartyEvent

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 89 edges
2. `$` - 88 edges
3. `getClass()` - 75 edges
4. `formatNumber()` - 68 edges
5. `refreshHeroStats()` - 67 edges
6. `getZone()` - 65 edges
7. `loadGame()` - 56 edges
8. `addRing()` - 56 edges
9. `refill()` - 52 edges
10. `addFloatingText()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Classi e combo` --references--> `hitMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Architettura dei moduli (`src/`)` --references--> `saveGame()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/SaveSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ObeliskSystem.js -> zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ObeliskSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/LegendaryPowers.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`

## Communities (137 total, 20 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.14
Nodes (17): FIXTURE, record(), snapshot(), createBot(), dist(), DT, escape(), playDungeon() (+9 more)

### Community 1 - "coopController.js"
Cohesion: 0.14
Nodes (20): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, legacyHeroUid(), createView(), healthUrl(), normalizeServer(), resolveServer(), saveServer() (+12 more)

### Community 2 - "grad"
Cohesion: 0.22
Nodes (32): disc(), flat(), glow(), grad(), line(), shape(), spark(), arrow() (+24 more)

### Community 3 - "main.js"
Cohesion: 0.04
Nodes (34): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, toggleAutoSalvage(), ACTIONS, canvas (+26 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.10
Nodes (29): ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS, obelisk(), ACCENT (+21 more)

### Community 5 - "ParrySystem.js"
Cohesion: 0.20
Nodes (19): recordStagger(), healHero(), giveShield(), obeliskNear(), nearestFoe(), resolveParry(), startParry(), applySelf() (+11 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.10
Nodes (43): AFFIXES, ITEM_SETS, RELIC_GRADES, affixPool(), baseQualities(), clamp01(), getAffixQuality(), getAffixTier() (+35 more)

### Community 7 - "addRing"
Cohesion: 0.10
Nodes (42): cancelIframes(), ARCHER_EFFECTS, volley(), CLERIC_EFFECTS, aim(), heal(), nearestMob(), slotHit() (+34 more)

### Community 8 - "ref_node_test"
Cohesion: 0.09
Nodes (28): Co-op: regole, DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad() (+20 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.13
Nodes (29): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+21 more)

### Community 10 - "EnhanceTab.js"
Cohesion: 0.12
Nodes (30): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep() (+22 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (42): Combattimento nelle spedizioni, PING_KINDS, DAMAGE_TEXT_KINDS, REDUCED_PARTICLE_SIZE, allyAlpha(), drawAmbientWeather(), drawVignette(), dot() (+34 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.11
Nodes (46): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), bleedTick(), reflectThorns() (+38 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (25): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+17 more)

### Community 14 - "Game.js"
Cohesion: 0.20
Nodes (26): updateFixate(), stepCoop(), stepHero(), stepMobs(), updateSync(), syncFor(), crawl(), endTeleportGuard() (+18 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.12
Nodes (29): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+21 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (38): clean(), INVENTORY_SIZE, TEAM_STASH_SIZE, ITEM_SLOTS, isValidItem(), normalizeItem(), repairRelic(), applyPreset() (+30 more)

### Community 17 - "variants.js"
Cohesion: 0.11
Nodes (29): MINION_ARCHETYPES, BOSS_EXTRA, HUNTER, HUNTER_SET_CHANCE, HUNTER_SETS, OBELISK, TACTICAL, TACTICAL_FROM (+21 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (39): slotKeys(), LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, sanitizeBestiary(), sanitizeEnhance(), backup3b(), computeSkillRefund() (+31 more)

### Community 21 - "helpers3b.js"
Cohesion: 0.07
Nodes (13): store, click(), el(), elements, roleGame(), at(), { ZONES, ENEMY_TYPES, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES }, defined (+5 more)

### Community 22 - "refill"
Cohesion: 0.07
Nodes (35): dummy(), newGame(), refill(), resetWorld(), seedRandom(), sound, duel(), ruins() (+27 more)

### Community 23 - "Lobby.js"
Cohesion: 0.24
Nodes (14): isDifficultyUnlocked(), recordUnlocks(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), animateLobby(), deleteRow(), difficultyRow() (+6 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.13
Nodes (31): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, withFragmentBonus(), dropItem(), pushDrop() (+23 more)

### Community 26 - "balance.js"
Cohesion: 0.09
Nodes (19): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+11 more)

### Community 27 - "AutoCast.js"
Cohesion: 0.39
Nodes (6): autoCast(), CAST_ORDER, WANTS, warriorCast(), getWhirlwindRadius(), isSkillReady()

### Community 28 - "fx.js"
Cohesion: 0.23
Nodes (11): FX, HEAL_TEXT_INTERVAL, MAX_FX, TEXT_POP_TIME, TEXT_STYLES, circle(), drawFx(), drawPillar() (+3 more)

### Community 29 - "step3b.test.js"
Cohesion: 0.09
Nodes (12): emptyTalents, run(), castAndRun(), powerGame(), targets(), both(), dungeonRun(), classGame() (+4 more)

### Community 30 - "InventorySystem.js"
Cohesion: 0.12
Nodes (41): ITEM_LEVEL_SCALING, RARITIES, RARITY_ORDER, grantRewards(), record(), rollItem(), rollRewardRarity(), runStats() (+33 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.16
Nodes (33): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+25 more)

### Community 32 - "ProjectileSystem.js"
Cohesion: 0.19
Nodes (25): PULL, applyStun(), pullMobs(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain() (+17 more)

### Community 33 - "$"
Cohesion: 0.14
Nodes (39): findHunter(), getThreat(), updateHud(), ensureBannerEl(), showBanner(), renderCampPanel(), quality(), renderBossTarget() (+31 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.19
Nodes (20): dropGold(), killMob(), zoneCoins(), grantDragonSigils(), addDecal(), addFloatingText(), addShake(), flushHeal() (+12 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.15
Nodes (17): talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp() (+9 more)

### Community 36 - "SlotStore.js"
Cohesion: 0.10
Nodes (16): classOf(), isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, clearBlessing(), Game, ensureIndex() (+8 more)

### Community 37 - "CoopGame.js"
Cohesion: 0.20
Nodes (17): assignIds(), createContext(), emptyOutbox(), HERO_FIELDS, pluck(), clamp(), clampItem(), cleanSave() (+9 more)

### Community 38 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 39 - "getClass"
Cohesion: 0.12
Nodes (26): ROOM_SIZE, BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, NAME_MAX, formatCode(), heroChoices(), menuHtml() (+18 more)

### Community 40 - "bible.js"
Cohesion: 0.16
Nodes (19): CLASS_COLORS, doc(), INK, makeKit(), SKIN, tint(), body(), bow() (+11 more)

### Community 41 - "Revive.js"
Cohesion: 0.38
Nodes (9): campWipe(), channelTime(), chargesFor(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive() (+1 more)

### Community 42 - "refreshHeroStats"
Cohesion: 0.14
Nodes (39): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, STATIONS, TRANSMUTE, WARMTH (+31 more)

### Community 43 - "addRing"
Cohesion: 0.13
Nodes (34): absorbWithShield(), awardPerfectDodge(), checkPerfectDodge(), getDodge(), isInvulnerable(), startDodge(), updateDodgeCharges(), enrage() (+26 more)

### Community 44 - "tappa5a-sprites.test.js"
Cohesion: 0.14
Nodes (19): body(), buildSvg(), entry(), MANIFEST, resOf(), sizeOf(), variantKey(), SWING (+11 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.19
Nodes (27): getTalentPointsForLevel(), TIER_GATES, describe(), pointsBelow(), canLearn(), canResetTalents(), getBranchPoints(), getBuildName() (+19 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.11
Nodes (30): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, DRAGON_SHAPES, drawDragon(), poly(), drawKing(), drawMob() (+22 more)

### Community 47 - "BatchInventorySystem.js"
Cohesion: 0.15
Nodes (27): applyAutoEquip(), autoSelection(), cancelSelection(), executeBatchRecycle(), findAll(), findInferiorItems(), getSelection(), hasSpecialAffix() (+19 more)

### Community 48 - "balance.js"
Cohesion: 0.24
Nodes (16): MAGE_BASE, WARRIOR_BASE, ARCHER_TREE, CLERIC_TREE, branch(), BRANCH_MAX_POINTS, buildTree(), choice() (+8 more)

### Community 49 - "getZone"
Cohesion: 0.27
Nodes (18): contentLevel(), LEVEL_DELTA, ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), formatLevels() (+10 more)

### Community 51 - "CoopCommands.js"
Cohesion: 0.14
Nodes (15): applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), teleportWait(), toggleAuto() (+7 more)

### Community 52 - "BountySystem.js"
Cohesion: 0.10
Nodes (40): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+32 more)

### Community 53 - "BuffHud.js"
Cohesion: 0.31
Nodes (8): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), updateSlot(), buffIcon()

### Community 54 - "protocol.js"
Cohesion: 0.15
Nodes (9): attachSockets(), MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), PROTOCOL, scrub() (+1 more)

### Community 55 - "DummySystem.js"
Cohesion: 0.21
Nodes (19): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), touch(), createDummy(), dummyDistance() (+11 more)

### Community 56 - "coop-visual.mjs"
Cohesion: 0.07
Nodes (28): createHttp(), fileFor(), TYPES, server, chrome, closeSockets, connect(), errors (+20 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.09
Nodes (38): CRIT_MULT, DODGE, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot() (+30 more)

### Community 59 - "DifficultySystem.js"
Cohesion: 0.18
Nodes (19): moveParty(), REGION_BANDS, RISK, clearBuffs, canSyncMax(), HARD_DRAGONS, isSynced(), ramp() (+11 more)

### Community 61 - "InputSystem.js"
Cohesion: 0.14
Nodes (30): OFFLINE, REVIVE, dodgeDirection(), closeSummary(), bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS (+22 more)

### Community 62 - "WorldSystem.js"
Cohesion: 0.17
Nodes (15): WORLD_SIZE, DIFFICULTY_THEMES, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette(), PROPS (+7 more)

### Community 63 - "DungeonSystem.js"
Cohesion: 0.23
Nodes (17): enterCoopDungeon(), clearCommands(), abandonDungeon(), enterDungeon(), fail(), leaveDungeon(), MOVE_KEYS, pauseIfFull() (+9 more)

### Community 64 - "base.js"
Cohesion: 0.16
Nodes (22): Grafica (tema dark fantasy), art(), crestIcon(), crest(), CREST_SVGS, DIFFICULTY_SVGS, DIFFICULTY_SYMBOLS, SYMBOLS (+14 more)

### Community 65 - ".next"
Cohesion: 0.10
Nodes (8): RNG, BIOMES, drawVillagePaving(), drawZoneDetails(), floors, paintFloor(), pebble(), Sound

### Community 66 - "getClass"
Cohesion: 0.37
Nodes (10): getClass(), CLASS_SKILLS, LOADOUT_SIZE, branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeLoadout(), syncLoadout() (+2 more)

### Community 67 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.13
Nodes (30): stamp(), drawDodgeFx(), drawParry(), BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff() (+22 more)

### Community 69 - "getRaster"
Cohesion: 0.16
Nodes (21): campStage(), roundedRectPath(), drawRuinNode(), drawTent(), canRaster(), getRaster(), drawDecals(), drawNode() (+13 more)

### Community 70 - "coopMechanics.js"
Cohesion: 0.17
Nodes (17): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+9 more)

### Community 72 - "BatchInventorySystem.js"
Cohesion: 0.14
Nodes (22): AUTO_SALVAGE_RARITIES, GEAR_PRESETS, ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+14 more)

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "ForgeSystem.js"
Cohesion: 0.32
Nodes (13): FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml(), mirataHtml() (+5 more)

### Community 75 - "ViewState.js"
Cohesion: 0.32
Nodes (10): applyState(), newAlly(), newMob(), sync(), updateAlly(), updateDummyState(), updateDungeon(), updateMob() (+2 more)

### Community 76 - "balance.js"
Cohesion: 0.11
Nodes (36): Regole di bilanciamento (numeri in `data/balance.js`), formatNumber(), UNITS, PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES (+28 more)

### Community 77 - "config.js"
Cohesion: 0.12
Nodes (17): drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, newCode(), collectRewards() (+9 more)

### Community 78 - "sprite-gallery.js"
Cohesion: 0.14
Nodes (15): CLASSES, BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops() (+7 more)

### Community 79 - "TalentSystem.js"
Cohesion: 0.19
Nodes (22): canRefundNode(), createTalentState(), gateMet(), hasParent(), isTreeStateValid(), refundedState, resolveEffect(), sanitizeTree() (+14 more)

### Community 80 - "worldManifest.js"
Cohesion: 0.27
Nodes (10): STROKE, dummy(), house(), tent(), waypoint(), framed(), make(), nodes (+2 more)

### Community 81 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 82 - "RoomSim.js"
Cohesion: 0.19
Nodes (3): createRecorder(), RoomSim, CoopGame

### Community 83 - "DungeonSummaryModal.js"
Cohesion: 0.20
Nodes (16): findOwnedItem(), holdEntry(), mates(), sendButtons(), sendSignature(), cardHtml(), causeText(), html() (+8 more)

### Community 84 - "WorldMap.js"
Cohesion: 0.18
Nodes (16): ZONES, riskOf(), zoneLevels(), HOME_PORTAL, PORTAL_BY_ID, PORTALS, bossLine(), follower() (+8 more)

### Community 85 - "SpawnSystem.js"
Cohesion: 0.33
Nodes (13): getDifficulty(), variantRng(), makeElite(), pickAffixes(), rollElite(), createAttackTimers(), initObelisks(), spawnObelisk() (+5 more)

### Community 86 - "Room"
Cohesion: 0.15
Nodes (9): cardOf(), gearOf(), Room, newToken(), applySettings(), defaultSettings(), gameView(), settingsValid() (+1 more)

### Community 88 - "Snapshot.js"
Cohesion: 0.26
Nodes (16): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), diffState(), due(), FLAT (+8 more)

### Community 89 - "DungeonPanel.js"
Cohesion: 0.16
Nodes (15): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY (+7 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "SkillHud.js"
Cohesion: 0.16
Nodes (29): formatShort(), SKILL_SCALING, SKILL_BY_ID, getActiveSkillMilestones(), getAutoRank(), getGearSkillBonus(), getSkillEffectiveness(), patch() (+21 more)

### Community 93 - "DungeonDetail.js"
Cohesion: 0.10
Nodes (24): referenceStat(), endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, BASE_ROLL, DROP_LIFE, ITEM_LORE (+16 more)

### Community 94 - "MinionSystem.js"
Cohesion: 0.26
Nodes (16): TELEGRAPHS, callAdds(), cast(), towers(), updateBoss(), updateDebuffs(), scaleEnemy(), spawn() (+8 more)

### Community 95 - "skills/index.js"
Cohesion: 0.24
Nodes (11): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, SPEC_GATES, MAGE_SPECS (+3 more)

### Community 97 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 98 - "skills.js"
Cohesion: 0.20
Nodes (9): ARCHER_SKILL_ART, ARCHER_EVOLVED_ART, CLERIC_SKILL_ART, CLERIC_EVOLVED_ART, MAGE_SKILL_ART, MAGE_EVOLVED_ART, SKILL_SVGS, WARRIOR_SKILL_ART (+1 more)

### Community 99 - "MapPanel.js"
Cohesion: 0.28
Nodes (11): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+3 more)

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 102 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 103 - "helpers3b.js"
Cohesion: 0.14
Nodes (5): near(), restoreRandom(), IDS, LINKS, gear()

### Community 104 - "GameState.js"
Cohesion: 0.24
Nodes (13): createAutoState(), createEnhanceState(), initState(), newHeroUid(), createLootFeed(), createHeroExtras(), sanitizePortals(), createPresets() (+5 more)

### Community 105 - "lobbyActions.js"
Cohesion: 0.33
Nodes (7): setDifficulty(), equipSkill(), buildUi, resetSignatures(), loadoutActions(), lobbyActions(), selectTab()

### Community 106 - "emitCombatEvent"
Cohesion: 0.15
Nodes (13): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Co-op: avvio e pubblicazione, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+5 more)

### Community 107 - "Support.js"
Cohesion: 0.10
Nodes (29): cleanse(), dist(), isTaunt(), onPartyCast(), share(), shield(), alliesOf(), dist() (+21 more)

### Community 109 - "StashPanel.js"
Cohesion: 0.39
Nodes (8): STASH_SIZE, button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 110 - "PartyHooks.js"
Cohesion: 0.22
Nodes (9): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), synergyBonus(), ENEMY_XP_GROWTH (+1 more)

### Community 111 - "WorldSystem.js"
Cohesion: 0.22
Nodes (10): CHAPTERS, getChapter(), findKitePoint(), isFree(), TURNS, distToSegment(), generateWorld(), isReserved() (+2 more)

### Community 112 - "shade"
Cohesion: 0.28
Nodes (11): shade(), basalt(), cactus(), glacier(), redrock(), snowpine(), spire(), column() (+3 more)

### Community 113 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 114 - "ProjectileRenderer.js"
Cohesion: 0.22
Nodes (9): AREAS, disc(), glow(), orb(), SHAPES, zone(), drawFallback(), drawWaypoints() (+1 more)

### Community 115 - "talents.js"
Cohesion: 0.47
Nodes (3): MOTIFS, TALENT_MOTIFS, talentIcon()

### Community 116 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

### Community 117 - "CoopDungeon.js"
Cohesion: 0.35
Nodes (11): failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win(), isWiped() (+3 more)

### Community 118 - "telegraphShapes.js"
Cohesion: 0.24
Nodes (9): DUNGEON, ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, arenaCoverage(), arenaPoints(), coversSafeCenter() (+1 more)

### Community 120 - ".current"
Cohesion: 0.25
Nodes (3): onReward(), applySync(), knockDown()

### Community 122 - "CampRenderer.js"
Cohesion: 0.25
Nodes (4): ANIMATE, drawCamp(), DRAWS, drawStation()

### Community 123 - "server/index.js"
Cohesion: 0.29
Nodes (6): closeSockets, http, last, loop, rooms, shutdown()

### Community 124 - "dragons.js"
Cohesion: 0.57
Nodes (7): body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon(), wing()

### Community 126 - "base.js"
Cohesion: 0.54
Nodes (5): accent(), dot(), INK, svg(), tint()

### Community 127 - "s1-dragons.test.js"
Cohesion: 0.43
Nodes (5): assert(), duel(), lair(), LAIRS, DRAGONS

### Community 131 - "viewFrame.js"
Cohesion: 0.70
Nodes (4): updateLootFeed(), decay(), place(), updateViewFrame()

### Community 132 - "mobEntries"
Cohesion: 0.70
Nodes (5): creature(), framed(), mobEntries(), pair(), spec()

### Community 133 - "data/buffs.js"
Cohesion: 0.67
Nodes (3): buff(), BUFF_CATEGORY_RANK, BUFFS

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `coopController.js`, `main.js`, `ItemCard.js`, `addRing`, `SaveTransfer.js`, `EnhanceTab.js`, `Game.js`, `SaveSystem.js`, `Lobby.js`, `RelicSystem.js`, `InventorySystem.js`, `CombatSystem.js`, `SlotStore.js`, `refreshHeroStats`, `BatchInventorySystem.js`, `BountySystem.js`, `HeroSystem.js`, `DifficultySystem.js`, `InputSystem.js`, `DungeonSystem.js`, `getClass`, `ManualAutoCast.js`, `BatchInventorySystem.js`, `ForgeSystem.js`, `balance.js`, `TalentSystem.js`, `coop`, `GameState.js`, `lobbyActions.js`, `emitCombatEvent`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14492753623188406 - nodes in this community are weakly interconnected._
- **Why does `ws` connect `package.json` to `protocol.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `ItemCard.js`, `addRing`, `EnhanceTab.js`, `Renderer.js`, `ComboSystem.js`, `SaveSystem.js`, `Lobby.js`, `RelicSystem.js`, `InventorySystem.js`, `HeroRenderer.js`, `$`, `CombatSystem.js`, `SlotStore.js`, `ClassLoot.js`, `getClass`, `TalentSystem.js`, `balance.js`, `getZone`, `BountySystem.js`, `HeroSystem.js`, `balance.js`, `TalentSystem.js`, `SkillHud.js`, `DungeonDetail.js`, `GameState.js`, `Support.js`, `PartyHooks.js`, `WorldSystem.js`, `OffscreenArrows.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0441468253968254 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0960960960960961 - nodes in this community are weakly interconnected._