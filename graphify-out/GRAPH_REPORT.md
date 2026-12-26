# Graph Report - Test_g  (2026-12-26)

## Corpus Check
- 509 files · ~231,058 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 6)

## Summary
- 3220 nodes · 11895 edges · 116 communities (109 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 236 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `85a0a168`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- coopController.js
- base.js
- main.js
- mobManifest.js
- ParrySystem.js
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
- SpawnSystem.js
- SaveSystem.js
- SkillSystem.js
- README.md
- ZoneSystem.js
- step3b.test.js
- Lobby.js
- RelicSystem.js
- InventorySystem.js
- config.js
- gallery-pages.js
- fx.js
- tappa1.test.js
- InventorySystem.js
- HeroRenderer.js
- ProjectileSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- SlotStore.js
- HeroImport.js
- ClassLoot.js
- roomSummary.js
- EnhanceTab.js
- StaggerSystem.js
- CampPanel.js
- DodgeSystem.js
- tappa5a-sprites.test.js
- TalentSystem.js
- MobRenderer.js
- PartyHooks.js
- balance.js
- getZone
- icons/README.md
- Revive.js
- BountySystem.js
- talents.js
- protocol.js
- DummySystem.js
- coop-visual.mjs
- HeroSystem.js
- step2b.test.js
- DifficultySystem.js
- TeamStash
- InputSystem.js
- DungeonSystem.js
- CoopDungeon.js
- CoopLobby.js
- .next
- LoadoutRules.js
- ManualAutoCast.js
- HeroSprite.js
- grad
- bible.js
- ClientSession
- Effects.js
- RuinMobShapes.js
- ForgeSystem.js
- icons.js
- balance.js
- coopNet.js
- relic-card.test.js
- coopMechanics.js
- MinionSystem.js
- worldManifest.js
- Room.js
- formatNumber
- zones.js
- MapPanel.js
- Room
- stations.js
- Snapshot.js
- coopActions.js
- coop-slots.test.js
- BasicAttack.js
- coop
- items.js
- CoopGame
- WorldMap.js
- Rooms
- MigrationTappa4.js
- telegraphShapes.js
- skillMastery/index.js
- services
- MountRenderer.js
- buildActions.js
- DungeonModifiers.js
- GameState.js
- isSkillUnlocked
- emitCombatEvent
- Party
- folk.js
- StashPanel.js
- skills.js
- defs.js
- step3.test.js
- scripts
- OffscreenArrows.js
- MemoryNetwork

## God Nodes (most connected - your core abstractions)
1. `$` - 94 edges
2. `saveGame()` - 93 edges
3. `getClass()` - 77 edges
4. `formatNumber()` - 68 edges
5. `refreshHeroStats()` - 67 edges
6. `getZone()` - 65 edges
7. `loadGame()` - 57 edges
8. `newGame()` - 57 edges
9. `addRing()` - 56 edges
10. `refill()` - 55 edges

## Surprising Connections (you probably didn't know these)
- `Sopravvivenza, Destrieri, Combo` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Architettura dei moduli (`src/`)` --references--> `Game`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/Game.js
- `Combattimento nelle spedizioni` --references--> `damageHero()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/BossDirector.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/BossDirector.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/MountSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MountSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BasicAttack.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/BasicAttack.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/LegendaryPowers.js -> zombs-reborn/src/game/CombatSystem.js`

## Communities (116 total, 7 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.14
Nodes (17): FIXTURE, record(), snapshot(), createBot(), dist(), DT, escape(), playDungeon() (+9 more)

### Community 1 - "coopController.js"
Cohesion: 0.13
Nodes (20): BUILD_FIELDS, DUNGEON_LOCKED_FIELDS, legacyHeroUid(), healthUrl(), normalizeServer(), resolveServer(), saveServer(), wakeServer() (+12 more)

### Community 2 - "base.js"
Cohesion: 0.23
Nodes (19): makeKit(), art(), disc(), flat(), glow(), INK, line(), spark() (+11 more)

### Community 3 - "main.js"
Cohesion: 0.05
Nodes (25): advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, coop, COOP_LOBBY (+17 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.06
Nodes (44): DUNGEON_BOSSES, MYTHIC_BOSS, body(), DRAGON_POINTS, duneDragon(), frostDragon(), head(), obsidianDragon() (+36 more)

### Community 5 - "ParrySystem.js"
Cohesion: 0.26
Nodes (12): CRIT_MULT, applyBuff(), powerParry(), nearestFoe(), resolveParry(), startParry(), strikeBack(), applySelf() (+4 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.09
Nodes (54): AFFIXES, BASE_ROLL, ITEM_LEVEL_SCALING, ITEM_LORE, ITEM_SETS, RARITIES, SLOT_STATS, REFORGE (+46 more)

### Community 7 - "addRing"
Cohesion: 0.15
Nodes (31): addShake(), updateDash(), volley(), aim(), giveShield(), heal(), nearestMob(), slotHit() (+23 more)

### Community 8 - "ref_node_test"
Cohesion: 0.09
Nodes (30): DUO, DUNGEON, lobby(), start(), TRIO, dungeon, squad(), lobby() (+22 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.15
Nodes (26): CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount(), sanitizeAccount() (+18 more)

### Community 10 - "BuffSystem.js"
Cohesion: 0.14
Nodes (19): buff(), BUFF_CATEGORY_RANK, BUFFS, WARMTH, getClass(), SET_TUNING, scaledStats(), ageSources() (+11 more)

### Community 11 - "Renderer.js"
Cohesion: 0.08
Nodes (42): WORLD_SIZE, allyAlpha(), drawAmbientWeather(), drawVignette(), dot(), drawCoopMinimap(), drawPings(), BEAMS (+34 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.12
Nodes (39): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun(), applyState(), burst() (+31 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, ws, dependencies, ws@^8.23.4, devDependencies (+10 more)

### Community 14 - "Game.js"
Cohesion: 0.13
Nodes (31): updateFixate(), stepCoop(), stepHero(), stepMobs(), updateSync(), contentLevel(), syncFor(), crawl() (+23 more)

### Community 15 - "SettingsPanel.js"
Cohesion: 0.09
Nodes (30): clean(), getSettings(), read(), reloadSettings(), setSetting(), ALLY_FADE, CHOICE_SETTINGS, DEFAULT_SETTINGS (+22 more)

### Community 16 - "saveGame"
Cohesion: 0.13
Nodes (36): clean(), TEAM_STASH_SIZE, isValidItem(), normalizeItem(), repairRelic(), sanitizeReforge(), canOpenStash(), depositItem() (+28 more)

### Community 17 - "SpawnSystem.js"
Cohesion: 0.14
Nodes (31): ENEMY_TYPES, BOSS_EXTRA, HUNTER_SET_CHANCE, HUNTER_SETS, TACTICAL_FROM, VETERAN_CHANCE, getDifficulty(), ramp() (+23 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.10
Nodes (40): classOf(), isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), sanitizeBestiary(), sanitizeEnhance() (+32 more)

### Community 19 - "SkillSystem.js"
Cohesion: 0.11
Nodes (32): SKILL_SCALING, autoCast(), CAST_ORDER, WANTS, warriorCast(), finish(), startCombo(), updateCombo() (+24 more)

### Community 21 - "ZoneSystem.js"
Cohesion: 0.06
Nodes (38): near(), newGame(), resetWorld(), restoreRandom(), seedRandom(), assert(), duel(), lair() (+30 more)

### Community 22 - "step3b.test.js"
Cohesion: 0.11
Nodes (4): emptyTalents, dungeonRun(), classGame(), KINDS

### Community 23 - "Lobby.js"
Cohesion: 0.16
Nodes (17): isDifficultyUnlocked(), setDifficulty(), NAME_MAX, difficultyHtml(), resetSignatures(), BARS, classButton(), createHtml() (+9 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.11
Nodes (33): fine(), pc(), RELIC_DROP, RELIC_RARITIES, RELICS, store(), addItem(), withFragmentBonus() (+25 more)

### Community 25 - "InventorySystem.js"
Cohesion: 0.08
Nodes (55): Buff, zaino e Auto-Cast, applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip() (+47 more)

### Community 26 - "config.js"
Cohesion: 0.06
Nodes (29): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+21 more)

### Community 27 - "gallery-pages.js"
Cohesion: 0.09
Nodes (31): CHAPTERS, getChapter(), HUNTER, OBELISK, TACTICAL, VETERANS, VOID, drawAllies() (+23 more)

### Community 28 - "fx.js"
Cohesion: 0.19
Nodes (13): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+5 more)

### Community 29 - "tappa1.test.js"
Cohesion: 0.09
Nodes (24): dummy(), refill(), run(), castAndRun(), powerGame(), targets(), both(), duel() (+16 more)

### Community 30 - "InventorySystem.js"
Cohesion: 0.12
Nodes (35): RARITY_ORDER, CP_BANDS, SURVIVAL, grantRewards(), magicFind(), record(), rollItem(), rollRewardRarity() (+27 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.20
Nodes (28): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+20 more)

### Community 32 - "ProjectileSystem.js"
Cohesion: 0.20
Nodes (24): Classi e combo, pullMobs(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain(), rollHit() (+16 more)

### Community 33 - "$"
Cohesion: 0.11
Nodes (48): updateHud(), ensureBannerEl(), showBanner(), renderBuffHud(), updateSlot(), renderCampPanel(), renderComboHud(), card() (+40 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.18
Nodes (25): registerKill(), damageMob(), dropGold(), killMob(), zoneCoins(), defenseReduction(), levelPenalty(), grantDragonSigils() (+17 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.15
Nodes (17): talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp() (+9 more)

### Community 36 - "SlotStore.js"
Cohesion: 0.13
Nodes (13): clearBlessing(), recordUnlocks(), Game, saveGame(), ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex() (+5 more)

### Community 37 - "HeroImport.js"
Cohesion: 0.36
Nodes (10): clamp(), clampItem(), cleanSave(), finite(), isObject(), NAME_MAX, statCap(), referenceStat() (+2 more)

### Community 38 - "ClassLoot.js"
Cohesion: 0.16
Nodes (21): Loot per classe e Poteri, CLASS_IDS, CLASS_IMPLICITS, CLASS_WEIGHTS, classWeights(), IMPLICIT_LABELS, IMPLICIT_SCALE, LEGENDARY_POWERS (+13 more)

### Community 39 - "roomSummary.js"
Cohesion: 0.34
Nodes (11): ROOM_SIZE, formatCode(), chip(), leaderHtml(), roomHtml(), previewHtml(), activityText(), playersHtml() (+3 more)

### Community 40 - "EnhanceTab.js"
Cohesion: 0.12
Nodes (26): ENHANCE_COST, BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BLESSING_BY_ID, AWAKENINGS, ENHANCE (+18 more)

### Community 41 - "StaggerSystem.js"
Cohesion: 0.18
Nodes (16): THREAT, advanceBounties(), emitCombatEvent(), HANDLERS, HARD, recordStagger(), obeliskNear(), addStagger() (+8 more)

### Community 42 - "CampPanel.js"
Cohesion: 0.10
Nodes (47): BLESSING_FROM, BLESSINGS, blessingValue(), STATION_COSTS, TRANSMUTE, MOUNT, MOUNT_BY_ID, MOUNTS (+39 more)

### Community 43 - "DodgeSystem.js"
Cohesion: 0.18
Nodes (22): FIXED_STEP_MS, DODGE, flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), ease(), getDodge(), isInvulnerable() (+14 more)

### Community 44 - "tappa5a-sprites.test.js"
Cohesion: 0.14
Nodes (19): Sprite (mondo di gioco), doc(), body(), buildSvg(), entry(), MANIFEST, resOf(), sizeOf() (+11 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (41): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+33 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.09
Nodes (30): STATIONS, ANIMATE, drawCamp(), DRAWS, drawStation(), DRAGON_SHAPES, drawDragon(), poly() (+22 more)

### Community 47 - "PartyHooks.js"
Cohesion: 0.12
Nodes (24): addThreat(), dist(), healThreat(), pickTarget(), roleFactor(), taunt(), cleanse(), dist() (+16 more)

### Community 48 - "balance.js"
Cohesion: 0.13
Nodes (27): ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, LOADOUT_SIZE, MAGE_BASE (+19 more)

### Community 49 - "getZone"
Cohesion: 0.20
Nodes (23): LEVEL_DELTA, canFightBoss(), MOVE_KEYS, pickGoal(), areaLevels(), respawn(), findKitePoint(), isFree() (+15 more)

### Community 51 - "Revive.js"
Cohesion: 0.44
Nodes (8): campWipe(), channelTime(), helpersOf(), respawnAtCamp(), revive(), standUp(), updateRevive(), createDodgeState()

### Community 52 - "BountySystem.js"
Cohesion: 0.10
Nodes (40): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, boardMult(), bountyReward(), bountyRng() (+32 more)

### Community 53 - "talents.js"
Cohesion: 0.43
Nodes (4): buffIcon(), MOTIFS, TALENT_MOTIFS, talentIcon()

### Community 54 - "protocol.js"
Cohesion: 0.16
Nodes (8): attachSockets(), MemoryTransport, NetTransport, decode(), decodeSafe(), encode(), scrub(), WsTransport

### Community 55 - "DummySystem.js"
Cohesion: 0.19
Nodes (20): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), touch(), createDummy(), dummyDistance() (+12 more)

### Community 56 - "coop-visual.mjs"
Cohesion: 0.06
Nodes (39): createHttp(), fileFor(), TYPES, server, chrome, closeSockets, connect(), errors (+31 more)

### Community 57 - "HeroSystem.js"
Cohesion: 0.16
Nodes (22): PULL, absorbWithShield(), bleedTick(), reflectThorns(), updateShield(), updateComboTimers(), MAX_ENTITY_PAD, keyAxis() (+14 more)

### Community 59 - "DifficultySystem.js"
Cohesion: 0.11
Nodes (30): assignIds(), createStorage(), withStorage(), moveParty(), BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS (+22 more)

### Community 61 - "InputSystem.js"
Cohesion: 0.11
Nodes (39): ACTIVE, applyCommand(), HANDLERS, landing(), onManualCommand(), STRIKES, teleport(), teleportWait() (+31 more)

### Community 62 - "DungeonSystem.js"
Cohesion: 0.14
Nodes (18): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY (+10 more)

### Community 63 - "CoopDungeon.js"
Cohesion: 0.17
Nodes (23): enterCoopDungeon(), failCoopDungeon(), leaveCoopDungeon(), reward(), spot(), summaryMessage(), updateCoopDungeon(), win() (+15 more)

### Community 64 - "CoopLobby.js"
Cohesion: 0.44
Nodes (7): heroChoices(), menuHtml(), renderCoopLobby(), statusHtml(), WAKE, serverHtml(), escapeHtml()

### Community 65 - ".next"
Cohesion: 0.08
Nodes (25): RNG, DIFFICULTY_THEMES, difficultyLook(), drawDifficultyGround(), drawDifficultyMotes(), drawDifficultyProps(), drawDifficultyVignette(), PROPS (+17 more)

### Community 66 - "LoadoutRules.js"
Cohesion: 0.17
Nodes (22): CHAIN, CLASS_SKILLS, SKILL_BY_ID, SPEC_GATES, comboPreview(), synergies(), branchPoints(), getSkillCooldown() (+14 more)

### Community 67 - "ManualAutoCast.js"
Cohesion: 0.16
Nodes (15): AUTO_CAST, anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance() (+7 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.11
Nodes (43): campStage(), stamp(), BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff(), halo() (+35 more)

### Community 69 - "grad"
Cohesion: 0.26
Nodes (24): grad(), shape(), quiver(), arrow(), axe(), banner(), bolt(), bow() (+16 more)

### Community 70 - "bible.js"
Cohesion: 0.13
Nodes (21): CLASS_COLORS, INK, SKIN, tint(), body(), bow(), quiver(), body() (+13 more)

### Community 71 - "ClientSession"
Cohesion: 0.05
Nodes (22): updateLootFeed(), ClientSession, setWorld(), Interpolation, SECTIONS, Prediction, PROTOCOL, applyDelta() (+14 more)

### Community 72 - "Effects.js"
Cohesion: 0.14
Nodes (19): flushHeal(), angleDiff(), MAX_DECALS, MAX_PARTICLES, onMobStunned(), isHeroSafe(), keepOutOfVillage(), provokePack() (+11 more)

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "ForgeSystem.js"
Cohesion: 0.29
Nodes (14): GOLD_GROWTH, FORGE, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml() (+6 more)

### Community 75 - "icons.js"
Cohesion: 0.16
Nodes (17): Grafica (tema dark fantasy), accent(), dot(), svg(), tint(), BEAST_SVGS, crestIcon(), crest() (+9 more)

### Community 76 - "balance.js"
Cohesion: 0.13
Nodes (29): Regole di bilanciamento (numeri in `data/balance.js`), PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+21 more)

### Community 77 - "coopNet.js"
Cohesion: 0.13
Nodes (7): InputBuffer, newToken(), CLASS_ROLE, CODE_ALPHABET, CODE_LENGTH, PING_KINDS, TEAM_TP

### Community 78 - "relic-card.test.js"
Cohesion: 0.12
Nodes (5): click(), el(), elements, roleGame(), defined

### Community 79 - "coopMechanics.js"
Cohesion: 0.16
Nodes (18): rescaleParty(), scaleMobs(), CLEANSABLE, COOP_MAX, coopSize(), CORROSION, LEVEL_SYNC, PARTY_SCALING (+10 more)

### Community 80 - "MinionSystem.js"
Cohesion: 0.22
Nodes (16): stackMult(), BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES, TELEGRAPHS, callAdds(), cast(), towers() (+8 more)

### Community 81 - "worldManifest.js"
Cohesion: 0.12
Nodes (21): shade(), STROKE, dummy(), house(), tent(), basalt(), cactus(), glacier() (+13 more)

### Community 82 - "Room.js"
Cohesion: 0.11
Nodes (26): createRecorder(), drainFx(), fxFor(), owned(), SUPPORT_COLORS, SUPPORT_RINGS, SUPPORT_TEXT, cardOf() (+18 more)

### Community 83 - "formatNumber"
Cohesion: 0.11
Nodes (27): formatNumber(), formatShort(), UNITS, MASTERY, holdEntry(), active, bonusLines(), buffTooltip() (+19 more)

### Community 84 - "zones.js"
Cohesion: 0.23
Nodes (8): DESERTO, LIGHTSHIRE, OSSIDIANA, outpost(), TUNDRA, VALSCURA, WORLD_NAME, ZONE

### Community 85 - "MapPanel.js"
Cohesion: 0.25
Nodes (13): profileOf(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels() (+5 more)

### Community 87 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 88 - "Snapshot.js"
Cohesion: 0.28
Nodes (15): buildState(), byId(), DEF_KEYS, defKey(), diffObject(), due(), FLAT, heroState() (+7 more)

### Community 89 - "coopActions.js"
Cohesion: 0.17
Nodes (22): canEnterDungeon(), isCleared(), isUnlocked(), normalizeCode(), copyLink(), DUNGEON_LOCKED, lobbyCoopActions(), playCoopActions() (+14 more)

### Community 90 - "coop-slots.test.js"
Cohesion: 0.14
Nodes (9): body, content(), elements, location, saved(), tab, twoHeroes(), world() (+1 more)

### Community 91 - "BasicAttack.js"
Cohesion: 0.32
Nodes (13): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+5 more)

### Community 93 - "items.js"
Cohesion: 0.11
Nodes (18): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES, DROP_LIFE, GEAR_PRESETS, ITEM_NAMES, NEVER_SALVAGE_RARITIES (+10 more)

### Community 94 - "CoopGame"
Cohesion: 0.19
Nodes (3): Co-op: regole, RoomSim, CoopGame

### Community 95 - "WorldMap.js"
Cohesion: 0.28
Nodes (11): riskOf(), bossLine(), follower(), links(), portalButton(), regionCard(), regionState(), RISK_NAMES (+3 more)

### Community 96 - "Rooms"
Cohesion: 0.15
Nodes (8): closeSockets, http, last, loop, rooms, shutdown(), newCode(), Rooms

### Community 97 - "MigrationTappa4.js"
Cohesion: 0.27
Nodes (9): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, createHeroExtras(), flags(), isObject(), num(), sanitizeHeroExtras() (+1 more)

### Community 98 - "telegraphShapes.js"
Cohesion: 0.27
Nodes (9): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, arenaCoverage(), arenaPoints(), coversSafeCenter(), fitsArena() (+1 more)

### Community 99 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 100 - "services"
Cohesion: 0.15
Nodes (12): key, value, services, buildCommand, envVars, healthCheckPath, name, plan (+4 more)

### Community 101 - "MountRenderer.js"
Cohesion: 0.29
Nodes (10): drawMounted(), FAR, gallop(), layer(), memory, NEAR, place(), rasters() (+2 more)

### Community 102 - "buildActions.js"
Cohesion: 0.33
Nodes (9): Skill, barra e Parata, syncLoadout(), refundedState, changed(), learnTalent(), refundTalent(), resetTalents(), buildActions() (+1 more)

### Community 103 - "DungeonModifiers.js"
Cohesion: 0.36
Nodes (9): DUNGEON_MODIFIERS, enrage(), has(), onDungeonKill(), onHeroHit(), updateHazards(), updateMobModifiers(), updateModifiers() (+1 more)

### Community 104 - "GameState.js"
Cohesion: 0.18
Nodes (16): INVENTORY_SIZE, ITEM_SLOTS, createAutoState(), createBuffState(), createEnhanceState(), initState(), newHeroUid(), sanitizeLoadout() (+8 more)

### Community 105 - "isSkillUnlocked"
Cohesion: 0.49
Nodes (8): isSkillUnlocked(), sanitizeCombos(), equipSkill(), setCombo(), toggleComboSkill(), loadoutActions(), openSkills(), selectTab()

### Community 106 - "emitCombatEvent"
Cohesion: 0.13
Nodes (13): Architettura dei moduli (`src/`), Co-op: avvio e pubblicazione, Combattimento nelle spedizioni, Convenzioni rigorose, graphify, Il gioco, Mondo, Portali e Draghi, Obiettivi, Campo Base e Manichino (+5 more)

### Community 107 - "Party"
Cohesion: 0.08
Nodes (7): onReward(), LagComp, rewindTicks(), applySync(), Party, knockDown(), setApplier()

### Community 108 - "folk.js"
Cohesion: 0.60
Nodes (9): boots(), elder(), eyes(), face(), guard(), nomad(), scout(), smith() (+1 more)

### Community 109 - "StashPanel.js"
Cohesion: 0.39
Nodes (8): STASH_SIZE, button(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem(), tabs()

### Community 110 - "skills.js"
Cohesion: 0.20
Nodes (9): ARCHER_SKILL_ART, ARCHER_EVOLVED_ART, CLERIC_SKILL_ART, CLERIC_EVOLVED_ART, MAGE_SKILL_ART, MAGE_EVOLVED_ART, SKILL_SVGS, WARRIOR_SKILL_ART (+1 more)

### Community 111 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 112 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 113 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, server, smoke:coop, test

### Community 116 - "OffscreenArrows.js"
Cohesion: 0.38
Nodes (6): angles, drawOffscreenArrows(), edgePoint(), ICON, INSET, smooth()

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ClientSession` connect `ClientSession` to `coopController.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14492753623188406 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `BuffSystem.js` to `ItemCard.js`, `Renderer.js`, `Game.js`, `SaveSystem.js`, `SkillSystem.js`, `Lobby.js`, `RelicSystem.js`, `gallery-pages.js`, `InventorySystem.js`, `ProjectileSystem.js`, `$`, `CombatSystem.js`, `SlotStore.js`, `HeroImport.js`, `ClassLoot.js`, `roomSummary.js`, `EnhanceTab.js`, `TalentSystem.js`, `PartyHooks.js`, `balance.js`, `getZone`, `BountySystem.js`, `HeroSystem.js`, `CoopLobby.js`, `LoadoutRules.js`, `BasicAttack.js`, `GameState.js`, `isSkillUnlocked`, `OffscreenArrows.js`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `coopController.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12962962962962962 - nodes in this community are weakly interconnected._
- **Why does `ws` connect `package.json` to `protocol.js`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.047619047619047616 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.062146892655367235 - nodes in this community are weakly interconnected._