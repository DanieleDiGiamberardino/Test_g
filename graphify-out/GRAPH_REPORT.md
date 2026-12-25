# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 376 files · ~168,091 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 2260 nodes · 8461 edges · 92 communities (85 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 161 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `86a361e5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- Game.js
- icons.js
- main.js
- mobManifest.js
- DungeonDetail.js
- ItemCard.js
- shapes.js
- ManualAutoCast.js
- SaveTransfer.js
- EnhanceTab.js
- Renderer.js
- ComboSystem.js
- package.json
- HeroSystem.js
- Sound
- StashSystem.js
- VariantSystem.js
- SaveSystem.js
- balance.js
- README.md
- step6.test.js
- config.js
- fx.js
- RelicSystem.js
- balance.js
- InteractionSystem.js
- skillCards.js
- BuffSystem.js
- step3b.test.js
- SkillSystem.js
- HeroRenderer.js
- SpawnSystem.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- Game
- newGame
- formatNumber
- Lobby.js
- tappa5a-sprites.test.js
- AffixSystem.js
- step9.test.js
- addRing
- addRing
- TalentSystem.js
- MobRenderer.js
- BatchInventorySystem.js
- InventorySystem.js
- getZone
- icons/README.md
- ProjectileSystem.js
- BountySystem.js
- CampPanel.js
- GameState.js
- DummySystem.js
- tappa1.test.js
- Effects.js
- BonusSystem.js
- DifficultySystem.js
- LootSystem.js
- DungeonSystem.js
- RNG
- AltarPanel.js
- skillMastery/index.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- saveGame
- step2b.test.js
- HeroSprite.js
- getRaster
- gallery-pages.js
- MapPanel.js
- BagSection.js
- RuinMobShapes.js
- ForgeSystem.js
- RoleModal.js
- ParagonSystem.js
- MigrationTappa4.js
- bible.js
- AltarSystem.js
- worldManifest.js
- stations.js
- defs.js
- TacticalMapRenderer.js
- SkillScaling.js
- EliteSystem.js
- DungeonPanel.js
- dungeon.js
- folk.js
- tactical.js
- OfflineSystem.js

## God Nodes (most connected - your core abstractions)
1. `$` - 74 edges
2. `saveGame()` - 72 edges
3. `formatNumber()` - 64 edges
4. `refreshHeroStats()` - 58 edges
5. `loadGame()` - 53 edges
6. `getZone()` - 50 edges
7. `getClass()` - 50 edges
8. `refill()` - 45 edges
9. `addRing()` - 45 edges
10. `addFloatingText()` - 44 edges

## Surprising Connections (you probably didn't know these)
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Sprite (mondo di gioco)` --references--> `doc()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/render/art/bible.js
- `Architettura dei moduli (`src/`)` --references--> `emitCombatEvent()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatEvents.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BountySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/BountySystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/MilestoneSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/MilestoneSystem.js`

## Communities (92 total, 7 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.14
Nodes (14): createBot(), dist(), DT, escape(), playDungeon(), PRIORITY, referenceGame(), scaleGear() (+6 more)

### Community 1 - "Game.js"
Cohesion: 0.17
Nodes (15): SAVE_KEY, SpatialGrid, clearBlessing(), recordUnlocks(), cleanName(), NAME_MAX, ensureIndex(), listSlots() (+7 more)

### Community 2 - "icons.js"
Cohesion: 0.08
Nodes (76): Grafica (tema dark fantasy), makeKit(), accent(), art(), disc(), dot(), flat(), glow() (+68 more)

### Community 3 - "main.js"
Cohesion: 0.05
Nodes (23): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, toggleAutoSalvage(), ACTIONS, canvas (+15 more)

### Community 4 - "mobManifest.js"
Cohesion: 0.09
Nodes (30): DUNGEON_BOSSES, MYTHIC_BOSS, ashLord(), hunter(), HUNTER_POINTS, king(), KING_POINTS, LORD_POINTS (+22 more)

### Community 5 - "DungeonDetail.js"
Cohesion: 0.09
Nodes (25): DUNGEON_REWARDS, EXPEDITION_BY_ID, DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING (+17 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.15
Nodes (32): ITEM_SETS, RELIC_GRADES, getAffixTier(), getQualityTier(), getSetCounts(), canUpgradeRelic(), getRelicUpgradeCost(), relicDescription() (+24 more)

### Community 7 - "shapes.js"
Cohesion: 0.18
Nodes (23): pullMobs(), volley(), aim(), giveShield(), heal(), nearestMob(), slotHit(), startBuff() (+15 more)

### Community 8 - "ManualAutoCast.js"
Cohesion: 0.19
Nodes (14): anyWithin(), area(), buff(), BY_AI, CAST_ORDER, centerDistance(), edgeDistance(), isSteering() (+6 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.14
Nodes (27): SLOT_COUNT, CAMP_KEY, count(), emptyAccount(), isObject(), isValidAccount(), loadAccount(), readAccount() (+19 more)

### Community 10 - "EnhanceTab.js"
Cohesion: 0.25
Nodes (16): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+8 more)

### Community 11 - "Renderer.js"
Cohesion: 0.10
Nodes (37): drawAmbientWeather(), drawVignette(), drawCamp(), drawDifficultyMotes(), drawDifficultyVignette(), drawDodgeFx(), drawParry(), drawHazards() (+29 more)

### Community 12 - "ComboSystem.js"
Cohesion: 0.13
Nodes (36): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, absorbWithShield(), reflectThorns(), updateStatusEffects(), damageMob() (+28 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "HeroSystem.js"
Cohesion: 0.13
Nodes (34): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), skipsDummy(), updateBasicAttack() (+26 more)

### Community 16 - "StashSystem.js"
Cohesion: 0.31
Nodes (12): isValidItem(), normalizeItem(), repairRelic(), readStashRaw(), depositItem(), done(), readStash(), reconcileWithStash() (+4 more)

### Community 17 - "VariantSystem.js"
Cohesion: 0.23
Nodes (14): BOSS_EXTRA, TACTICAL_FROM, VETERAN_CHANCE, ramp(), rollAreaLevel(), scaleMob(), isOuter(), packMember() (+6 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.11
Nodes (38): isValidSaveData(), Save, slotKeys(), sanitizeBestiary(), fillBounties(), isOffered(), profileOf(), sanitizeEnhance() (+30 more)

### Community 19 - "balance.js"
Cohesion: 0.12
Nodes (28): CLASSES, ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, SPEC_GATES (+20 more)

### Community 21 - "step6.test.js"
Cohesion: 0.11
Nodes (22): refill(), resetWorld(), run(), seedRandom(), dungeonRun(), duel(), ruins(), SLOTS (+14 more)

### Community 22 - "config.js"
Cohesion: 0.15
Nodes (5): AUTO_CAST, DODGE, REFORGE, sound, store

### Community 23 - "fx.js"
Cohesion: 0.23
Nodes (11): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, circle() (+3 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.19
Nodes (21): pc(), RELIC_DROP, RELIC_RARITIES, RELICS, addItem(), withFragmentBonus(), dropItem(), convertRelics() (+13 more)

### Community 25 - "balance.js"
Cohesion: 0.09
Nodes (20): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+12 more)

### Community 26 - "InteractionSystem.js"
Cohesion: 0.35
Nodes (10): holdAuto(), arrive(), clearOrder(), findTarget(), interact(), INTERACT_RANGE, interactNearby(), orderAt() (+2 more)

### Community 27 - "skillCards.js"
Cohesion: 0.34
Nodes (13): getGearSkillBonus(), getSkillEffectiveness(), getSkillCooldown(), getSkillCost(), catalogGroup(), gearBadge(), loadoutBar(), skillDetail() (+5 more)

### Community 28 - "BuffSystem.js"
Cohesion: 0.16
Nodes (11): buff(), BUFF_CATEGORY_RANK, BUFFS, CLASS_SKILLS, SKILL_BY_ID, ADAPTERS, compare(), listActiveBuffs() (+3 more)

### Community 29 - "step3b.test.js"
Cohesion: 0.09
Nodes (4): sound, classGame(), KINDS, defined

### Community 30 - "SkillSystem.js"
Cohesion: 0.16
Nodes (20): autoCast(), CAST_ORDER, WANTS, warriorCast(), cancelIframes(), ARCHER_EFFECTS, CLERIC_EFFECTS, MAGE_EFFECTS (+12 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.09
Nodes (50): clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY, TOGGLE_SETTINGS (+42 more)

### Community 32 - "SpawnSystem.js"
Cohesion: 0.19
Nodes (21): HUNTER_SET_CHANCE, HUNTER_SETS, THREAT, getDifficulty(), variantRng(), createAttackTimers(), initObelisks(), spawnObelisk() (+13 more)

### Community 33 - "$"
Cohesion: 0.22
Nodes (25): ensureBannerEl(), showBanner(), renderCampPanel(), $, setHtml(), show(), signatures, renderDungeonHud() (+17 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.18
Nodes (20): CRIT_MULT, SET_TUNING, registerKill(), dropGold(), killMob(), defenseReduction(), levelPenalty(), createDodgeState() (+12 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (18): emptyTalents, near(), talentState(), arena(), average(), BENCH_BAR, benchGame(), damageRun() (+10 more)

### Community 37 - "newGame"
Cohesion: 0.11
Nodes (15): newGame(), restoreRandom(), at(), { ZONES, ENEMY_TYPES, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES }, classGame(), legacyData(), SLOT_KEYS, withTalents() (+7 more)

### Community 38 - "formatNumber"
Cohesion: 0.11
Nodes (33): formatNumber(), formatShort(), UNITS, holdEntry(), getXpProgress(), getCapacity(), updateHud(), active (+25 more)

### Community 39 - "Lobby.js"
Cohesion: 0.14
Nodes (23): isDifficultyUnlocked(), difficultyHtml(), drawClassPreview(), drawHeroPreview(), BARS, classButton(), createHtml(), animateLobby() (+15 more)

### Community 40 - "tappa5a-sprites.test.js"
Cohesion: 0.11
Nodes (22): Sprite (mondo di gioco), LIGHTSHIRE, VALSCURA, ZONE, doc(), body(), buildSvg(), entry() (+14 more)

### Community 41 - "AffixSystem.js"
Cohesion: 0.19
Nodes (19): endgameScale(), AFFIXES, ITEM_SLOTS, RARITIES, affixPool(), baseQualities(), clamp01(), getAffixQuality() (+11 more)

### Community 42 - "step9.test.js"
Cohesion: 0.11
Nodes (10): store, click(), el(), elements, roleGame(), legacySave(), hero(), at() (+2 more)

### Community 43 - "addRing"
Cohesion: 0.17
Nodes (28): applyBuff(), flushBuffs(), awardPerfectDodge(), checkPerfectDodge(), getDodge(), isInvulnerable(), startDodge(), enrage() (+20 more)

### Community 44 - "addRing"
Cohesion: 0.20
Nodes (20): STAGGER, OBELISK, emitCombatEvent(), HANDLERS, HARD, addFloatingText(), addRing(), refreshMilestones() (+12 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.12
Nodes (48): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+40 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.17
Nodes (21): drawKing(), drawMob(), drawRatkin(), drawVectorMob(), drawWolf(), ellipse(), hitOffset(), mobTop() (+13 more)

### Community 47 - "BatchInventorySystem.js"
Cohesion: 0.10
Nodes (40): applyAutoEquip(), ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor() (+32 more)

### Community 48 - "InventorySystem.js"
Cohesion: 0.14
Nodes (28): executeBatchRecycle(), previewBatch(), removable(), closeSummary(), repeatFromSummary(), canAcceptItem(), changed(), equipItem() (+20 more)

### Community 49 - "getZone"
Cohesion: 0.17
Nodes (27): LEVEL_DELTA, DUNGEON, ENEMY_TYPES, canFightBoss(), MOVE_KEYS, pickGoal(), updateAutoPilot(), areaLevels() (+19 more)

### Community 51 - "ProjectileSystem.js"
Cohesion: 0.16
Nodes (29): Classi e combo, PULL, applyBleed(), applyStun(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob() (+21 more)

### Community 52 - "BountySystem.js"
Cohesion: 0.10
Nodes (37): BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHEST_TUNING, CHESTS, advanceBounties(), boardMult(), bountyReward() (+29 more)

### Community 53 - "CampPanel.js"
Cohesion: 0.32
Nodes (11): STATION_MAX, canUpgradeStation(), stationLevel(), upgradeCost(), warmthBonus(), BODIES, bonusText(), fireHtml() (+3 more)

### Community 54 - "GameState.js"
Cohesion: 0.32
Nodes (11): getChapter(), createAutoState(), createBuffState(), createEnhanceState(), initState(), createLootFeed(), createHeroExtras(), createPresets() (+3 more)

### Community 55 - "DummySystem.js"
Cohesion: 0.20
Nodes (19): DUMMY, createMeter(), isMeasuring(), readMeter(), recordHit(), recordStagger(), touch(), createDummy() (+11 more)

### Community 56 - "tappa1.test.js"
Cohesion: 0.13
Nodes (7): dummy(), bare(), fighter(), make(), setPiece(), wear(), gear()

### Community 57 - "Effects.js"
Cohesion: 0.33
Nodes (7): flushHeal(), updateEffects(), MAX_DECALS, MAX_ENTITY_PAD, MAX_PARTICLES, swapPop(), updateFx()

### Community 58 - "BonusSystem.js"
Cohesion: 0.19
Nodes (15): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, blessingValue(), WARMTH, BONUS_KEYS, collectBonuses() (+7 more)

### Community 59 - "DifficultySystem.js"
Cohesion: 0.20
Nodes (16): BOSS_FRAGMENT_MULT, DIFFICULTIES, DIFFICULTY_BY_ID, REGION_BANDS, RISK, ZONES, clearBuffs, canSyncMax() (+8 more)

### Community 60 - "LootSystem.js"
Cohesion: 0.20
Nodes (23): RARITY_ORDER, grantRewards(), record(), rollItem(), rollRewardRarity(), store(), grantRecycle(), isUpgrade() (+15 more)

### Community 61 - "DungeonSystem.js"
Cohesion: 0.05
Nodes (65): CLEANSABLE, COOP_MAX, coopSize(), CORROSION, ROLES, soakTowers(), stackMult(), staggerCapacity() (+57 more)

### Community 62 - "RNG"
Cohesion: 0.10
Nodes (21): RNG, WORLD_SIZE, DIFFICULTY_THEMES, bountyRng(), drawDifficultyGround(), drawDifficultyProps(), PROPS, drawArena() (+13 more)

### Community 63 - "AltarPanel.js"
Cohesion: 0.24
Nodes (11): BLESSING_BY_ID, BLESSING_FROM, BLESSINGS, STATION_COSTS, STATIONS, TRANSMUTE, activeBlessing(), ownedRelics() (+3 more)

### Community 64 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 65 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.13
Nodes (13): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Combattimento nelle spedizioni, Convenzioni rigorose, graphify, Il gioco, Obiettivi, Campo Base e Manichino, Progetto — Idle Action-RPG top-down (ex zombs-reborn) (+5 more)

### Community 66 - "saveGame"
Cohesion: 0.15
Nodes (17): getClass(), LOADOUT_SIZE, hasParry(), branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeLoadout(), syncLoadout() (+9 more)

### Community 68 - "HeroSprite.js"
Cohesion: 0.16
Nodes (24): BASE_HALO, drawHeroGhost(), drawHeroSprite(), drawMain(), drawOff(), halo(), HALO_COLORS, layers() (+16 more)

### Community 69 - "getRaster"
Cohesion: 0.10
Nodes (27): ANIMATE, DRAWS, drawStation(), campStage(), stamp(), AREAS, disc(), glow() (+19 more)

### Community 70 - "gallery-pages.js"
Cohesion: 0.11
Nodes (21): CHAPTERS, CLASS_IDS, HUNTER, TACTICAL, VETERANS, VOID, rasterStats(), drawNode() (+13 more)

### Community 71 - "MapPanel.js"
Cohesion: 0.20
Nodes (15): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), areaList(), band() (+7 more)

### Community 72 - "BagSection.js"
Cohesion: 0.21
Nodes (15): INVENTORY_SIZE, AUTO_SALVAGE_RARITIES, GEAR_PRESETS, bagHtml(), batchHtml(), salvageFilters(), toggle(), toolsHtml() (+7 more)

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "ForgeSystem.js"
Cohesion: 0.32
Nodes (13): FORGE, GEAR_SLOTS, forgeBlock(), forgeCost(), forgeItem(), forgeOdds(), forgeSets(), forgeHtml() (+5 more)

### Community 75 - "RoleModal.js"
Cohesion: 0.22
Nodes (12): setDifficulty(), buildUi, resetSignatures(), loadoutActions(), lobbyActions(), buildSignature(), renderRoleModal(), selectTab() (+4 more)

### Community 76 - "ParagonSystem.js"
Cohesion: 0.20
Nodes (21): MAX_HERO_LEVEL, PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct() (+13 more)

### Community 77 - "MigrationTappa4.js"
Cohesion: 0.29
Nodes (8): LEGACY_QUEST_IDS, MILESTONE_BY_ID, MILESTONES, flags(), isObject(), num(), sanitizeHeroExtras(), SAVE_SCHEMA

### Community 78 - "bible.js"
Cohesion: 0.17
Nodes (18): CLASS_COLORS, INK, SKIN, STROKE, tint(), body(), bow(), quiver() (+10 more)

### Community 79 - "AltarSystem.js"
Cohesion: 0.38
Nodes (13): updateAccount(), chooseBlessing(), refuse(), spareRelics(), transmute(), transmuteBlock(), applyWarmth(), canUseCamp (+5 more)

### Community 80 - "worldManifest.js"
Cohesion: 0.27
Nodes (12): shade(), dummy(), house(), tent(), column(), rubble(), stone(), tree() (+4 more)

### Community 81 - "stations.js"
Cohesion: 0.20
Nodes (10): altar(), banner(), brazier(), fire(), gem(), pillar(), portal(), rock() (+2 more)

### Community 82 - "defs.js"
Cohesion: 0.28
Nodes (7): BACKGROUNDS, HALOS, ICON_DEFS, linear(), MATERIALS, radial(), stops()

### Community 83 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 84 - "SkillScaling.js"
Cohesion: 0.48
Nodes (6): SKILL_MILESTONES, getActiveSkillMilestones(), getAutoRank(), patch(), resolveSkill(), variantOf()

### Community 85 - "EliteSystem.js"
Cohesion: 0.36
Nodes (6): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, makeElite(), pickAffixes(), rollElite()

### Community 86 - "DungeonPanel.js"
Cohesion: 0.36
Nodes (7): defaultSelection(), expeditionState(), panelHtml(), rowHtml(), selectDungeonMode(), selectExpedition(), selectSetPiece()

### Community 88 - "folk.js"
Cohesion: 0.71
Nodes (6): boots(), elder(), eyes(), face(), guard(), scout()

### Community 89 - "tactical.js"
Cohesion: 0.48
Nodes (6): artillery(), boots(), detonator(), shielder(), sniper(), TACTICAL_POINTS

### Community 90 - "OfflineSystem.js"
Cohesion: 0.67
Nodes (3): OFFLINE, applyOfflineRewards(), computeOfflineRewards()

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `RNG` connect `RNG` to `Renderer.js`, `HeroSystem.js`, `RelicSystem.js`, `HeroRenderer.js`, `SpawnSystem.js`, `BountySystem.js`, `GameState.js`, `DifficultySystem.js`, `DungeonSystem.js`, `ForgeSystem.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13768115942028986 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `saveGame` to `Game.js`, `main.js`, `ItemCard.js`, `ManualAutoCast.js`, `SaveTransfer.js`, `EnhanceTab.js`, `HeroSystem.js`, `StashSystem.js`, `SaveSystem.js`, `RelicSystem.js`, `SkillSystem.js`, `CombatSystem.js`, `Game`, `AffixSystem.js`, `TalentSystem.js`, `BatchInventorySystem.js`, `InventorySystem.js`, `BountySystem.js`, `DifficultySystem.js`, `DungeonSystem.js`, `ForgeSystem.js`, `RoleModal.js`, `ParagonSystem.js`, `AltarSystem.js`, `OfflineSystem.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0790137837313143 - nodes in this community are weakly interconnected._
- **Why does `RARITIES` connect `AffixSystem.js` to `DungeonDetail.js`, `ItemCard.js`, `HeroRenderer.js`, `formatNumber`, `tappa5a-sprites.test.js`, `InventorySystem.js`, `BountySystem.js`, `LootSystem.js`, `BagSection.js`, `ForgeSystem.js`, `bible.js`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04941176470588235 - nodes in this community are weakly interconnected._
- **Should `mobManifest.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08906882591093117 - nodes in this community are weakly interconnected._