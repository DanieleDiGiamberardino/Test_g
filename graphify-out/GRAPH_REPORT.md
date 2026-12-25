# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 232 files · ~95,830 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1358 nodes · 4937 edges · 67 communities (60 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `56d60f69`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AutoPilot.js
- MapPanel.js
- icons.js
- main.js
- balance.js
- LootSystem.js
- ItemCard.js
- CombatSystem.js
- SkillSystem.js
- SaveTransfer.js
- RelicSystem.js
- Renderer.js
- step3b.test.js
- package.json
- RoleModal.js
- Sound
- VillageRenderer.js
- DungeonSystem.js
- SaveSystem.js
- InventorySystem.js
- README.md
- computeHeroStats
- QuestHud.js
- fx.js
- StashSystem.js
- ReforgeSystem.js
- QuestSystem.js
- config.js
- RNG
- MobRenderer.js
- ProjectileSystem.js
- Lobby.js
- EnhanceTab.js
- $
- getClass
- HeroSystem.js
- saveGame
- Game.js
- damageHero
- ProjectileRenderer.js
- RoleModal.js
- MageSkills.js
- MapModel.js
- ZoneSystem.js
- SpawnSystem.js
- TalentSystem.js
- DungeonPanel.js
- ComboSystem.js
- Renderer
- TerrainRenderer.js
- icons/README.md
- ZoneSystem.js
- BasicAttack.js
- BonusSystem.js
- index.js
- step2b.test.js
- step3.test.js
- TacticalMapRenderer.js
- StashPanel.js
- classes.js
- dropItem
- EliteSystem.js
- RuinMobShapes.js
- SpatialGrid
- data/relics.js
- SettingsPanel.js
- setDifficulty

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 59 edges
2. `$` - 51 edges
3. `refreshHeroStats()` - 49 edges
4. `formatNumber()` - 43 edges
5. `getClass()` - 41 edges
6. `loadGame()` - 40 edges
7. `addFloatingText()` - 38 edges
8. `getZone()` - 34 edges
9. `addRing()` - 31 edges
10. `setHtml()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Zaino e Auto-Cast` --references--> `cpWith()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/ItemScore.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`

## Communities (67 total, 7 thin omitted)

### Community 0 - "AutoPilot.js"
Cohesion: 0.21
Nodes (19): canFightBoss(), pickGoal(), updateAutoPilot(), findKitePoint(), isFree(), TURNS, keepOutOfVillage(), provokePack() (+11 more)

### Community 1 - "MapPanel.js"
Cohesion: 0.22
Nodes (16): profileOf(), canTravel(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels() (+8 more)

### Community 2 - "icons.js"
Cohesion: 0.09
Nodes (55): Grafica (tema dark fantasy), CLASSES, NAME_MAX, accent(), art(), disc(), dot(), flat() (+47 more)

### Community 3 - "main.js"
Cohesion: 0.07
Nodes (12): toggleRepeat(), toggleAutoSalvage(), ACTIONS, canvas, game, lastTime, renderer, updateHud() (+4 more)

### Community 4 - "balance.js"
Cohesion: 0.09
Nodes (21): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+13 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.17
Nodes (18): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE (+10 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.18
Nodes (26): RELIC_GRADES, baseQualities(), clamp01(), getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), canReforge() (+18 more)

### Community 7 - "CombatSystem.js"
Cohesion: 0.14
Nodes (28): formatNumber(), UNITS, SET_TUNING, registerKill(), absorbWithShield(), damageMob(), dropGold(), killMob() (+20 more)

### Community 8 - "SkillSystem.js"
Cohesion: 0.09
Nodes (46): AUTO_CAST, autoCast(), CAST_ORDER, WANTS, warriorCast(), toggleAuto(), bindInputs(), handleKey() (+38 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.15
Nodes (20): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), isValidItem(), allKeys(), BACKUP_KEY (+12 more)

### Community 10 - "RelicSystem.js"
Cohesion: 0.33
Nodes (10): withFragmentBonus(), convertRelics(), createRelic(), dropRelic(), NO_EFFECTS, ownedRelicIds(), pickNewRelic(), relicEffects() (+2 more)

### Community 11 - "Renderer.js"
Cohesion: 0.23
Nodes (14): drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS, drawBeam(), drawCombatEffects(), drawDropBadges() (+6 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.06
Nodes (41): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+33 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "RoleModal.js"
Cohesion: 0.09
Nodes (49): GEAR_PRESETS, activeThresholds(), applyAutoEquip(), ARMOR_SLOTS, armorOptions(), bestFor(), canUndoAutoEquip(), commit() (+41 more)

### Community 15 - "Sound"
Cohesion: 0.10
Nodes (21): clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY, TOGGLE_SETTINGS (+13 more)

### Community 16 - "VillageRenderer.js"
Cohesion: 0.27
Nodes (10): DEFAULT_MAP_THEME, inViewCircle(), roundedRectPath(), drawTent(), drawGate(), drawHouses(), drawNpcs(), drawPortals() (+2 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.13
Nodes (25): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY, abandonDungeon() (+17 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.15
Nodes (25): sanitizeBestiary(), sanitizeEnhance(), backup3b(), computeSkillRefund(), legacyCost(), migrate3b(), needsMigration3b(), backup4() (+17 more)

### Community 19 - "InventorySystem.js"
Cohesion: 0.23
Nodes (17): addItem(), canAcceptItem(), changed(), equipItem(), getSalvageValue(), isKept(), isProtected(), salvageItem() (+9 more)

### Community 21 - "computeHeroStats"
Cohesion: 0.17
Nodes (11): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi, Zaino e Auto-Cast (+3 more)

### Community 22 - "QuestHud.js"
Cohesion: 0.18
Nodes (14): getXpProgress(), getQuestDetail(), pct(), renderHeroHud(), renderQuestHud(), rewardText(), selectQuestTab(), TABS (+6 more)

### Community 23 - "fx.js"
Cohesion: 0.18
Nodes (14): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+6 more)

### Community 24 - "StashSystem.js"
Cohesion: 0.29
Nodes (11): ITEM_SLOTS, normalizeItem(), sanitizeReforge(), canOpenStash(), depositItem(), done(), refuse(), STASH_KEY (+3 more)

### Community 25 - "ReforgeSystem.js"
Cohesion: 0.42
Nodes (8): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), toggleLock(), changed(), resolveReforge(), startReforge()

### Community 26 - "QuestSystem.js"
Cohesion: 0.22
Nodes (12): getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, advance(), complete(), minLevel(), multiTarget() (+4 more)

### Community 29 - "MobRenderer.js"
Cohesion: 0.29
Nodes (10): drawEliteRing(), drawEliteTag(), drawKing(), drawMob(), drawRatkin(), drawStates(), drawWolf(), ellipse() (+2 more)

### Community 30 - "ProjectileSystem.js"
Cohesion: 0.26
Nodes (20): Classi e combo, applyStun(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain(), rollHit() (+12 more)

### Community 31 - "Lobby.js"
Cohesion: 0.17
Nodes (30): isDifficultyUnlocked(), drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes() (+22 more)

### Community 32 - "EnhanceTab.js"
Cohesion: 0.18
Nodes (23): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+15 more)

### Community 33 - "$"
Cohesion: 0.28
Nodes (19): ensureBannerEl(), showBanner(), $, setHtml(), setText(), show(), signatures, renderDungeonHud() (+11 more)

### Community 34 - "getClass"
Cohesion: 0.15
Nodes (14): getClass(), DUNGEON_BOSSES, MYTHIC_BOSS, ITEM_LORE, ATTACK_NAMES, bestOwned(), detailHtml(), lootHtml() (+6 more)

### Community 35 - "HeroSystem.js"
Cohesion: 0.19
Nodes (19): PULL, SKILL_BY_ID, reflectThorns(), updateShield(), updateStatusEffects(), updateComboTimers(), killHero(), moveHero() (+11 more)

### Community 36 - "saveGame"
Cohesion: 0.18
Nodes (5): OFFLINE, Game, applyOfflineRewards(), computeOfflineRewards(), saveGame()

### Community 37 - "Game.js"
Cohesion: 0.41
Nodes (10): cleanName(), ensureIndex(), listSlots(), PRE_7A_KEY, readIndex(), removeSlot(), setActiveSlot(), validSlot() (+2 more)

### Community 38 - "damageHero"
Cohesion: 0.24
Nodes (18): DUNGEON_MODIFIERS, enrage(), has(), onDungeonKill(), onHeroHit(), updateHazards(), updateModifiers(), updatePoison() (+10 more)

### Community 39 - "ProjectileRenderer.js"
Cohesion: 0.32
Nodes (7): AREAS, disc(), drawAreas(), drawProjectiles(), orb(), SHAPES, zone()

### Community 40 - "RoleModal.js"
Cohesion: 0.18
Nodes (23): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+15 more)

### Community 41 - "MageSkills.js"
Cohesion: 0.19
Nodes (25): applyBleed(), pullMobs(), hasState(), healHero(), ARCHER_EFFECTS, volley(), CLERIC_EFFECTS, aim() (+17 more)

### Community 42 - "MapModel.js"
Cohesion: 0.38
Nodes (12): ENEMY_TYPES, formatLevels(), getTacticalMap(), pointsOfInterest(), questMark(), getQuestGuide(), getQuestTargets(), objectives() (+4 more)

### Community 43 - "ZoneSystem.js"
Cohesion: 0.22
Nodes (11): LIGHTSHIRE, VALSCURA, ZONE, ZONES, holdAuto(), findTarget(), interact(), INTERACT_RANGE (+3 more)

### Community 44 - "SpawnSystem.js"
Cohesion: 0.22
Nodes (13): BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, getDifficulty(), getSpawnLevel(), ramp(), scaleMob() (+5 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.21
Nodes (22): canLearn(), canResetTalents(), changed(), getBranchPoints(), getBuildName(), getFreePoints(), getNodeState(), getSpentPoints() (+14 more)

### Community 46 - "DungeonPanel.js"
Cohesion: 0.31
Nodes (8): DUNGEON, defaultSelection(), expeditionState(), panelHtml(), rowHtml(), selectDungeonMode(), selectExpedition(), selectSetPiece()

### Community 47 - "ComboSystem.js"
Cohesion: 0.19
Nodes (18): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyState(), burst(), cool(), detonate() (+10 more)

### Community 49 - "TerrainRenderer.js"
Cohesion: 0.18
Nodes (11): WORLD_SIZE, drawRuinNode(), getSprite(), registerSprite(), registerSprites(), sprites, drawDecals(), drawNode() (+3 more)

### Community 51 - "ZoneSystem.js"
Cohesion: 0.22
Nodes (16): getChapter(), STARTER_ITEM, createAutoState(), createEnhanceState(), initState(), freshCombatState(), createPresets(), checkQuestState() (+8 more)

### Community 52 - "BasicAttack.js"
Cohesion: 0.42
Nodes (9): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), updateBasicAttack(), every() (+1 more)

### Community 53 - "BonusSystem.js"
Cohesion: 0.18
Nodes (14): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, ITEM_SETS, BONUS_KEYS, collectBonuses(), getAwakeningCount() (+6 more)

### Community 54 - "index.js"
Cohesion: 0.25
Nodes (10): ARCHER_TREE, CLERIC_TREE, branch(), buildTree(), HYBRID_MIN_POINTS, node(), TALENT_POINTS, TIERS (+2 more)

### Community 56 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 57 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 58 - "StashPanel.js"
Cohesion: 0.39
Nodes (8): INVENTORY_SIZE, STASH_SIZE, readStash(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem()

### Community 59 - "classes.js"
Cohesion: 0.36
Nodes (6): CLASS_IDS, ARCHER_SKILLS, CLERIC_SKILLS, MAGE_SKILLS, SKILL_POWER_PER_LEVEL, SKILLS

### Community 60 - "dropItem"
Cohesion: 0.29
Nodes (10): rewardItems(), rollRewardRarity(), createItem(), dropItem(), dropLoot(), pickRandom(), pickSetSlot(), pushDrop() (+2 more)

### Community 61 - "EliteSystem.js"
Cohesion: 0.36
Nodes (6): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, makeElite(), pickAffixes(), rollElite()

### Community 62 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 64 - "data/relics.js"
Cohesion: 0.40
Nodes (4): pc(), RELIC_DROP, RELIC_RARITIES, RELICS

### Community 65 - "SettingsPanel.js"
Cohesion: 0.60
Nodes (5): confirmHtml(), panelHtml(), percent(), toggleRow(), volumeRow()

### Community 66 - "setDifficulty"
Cohesion: 0.70
Nodes (4): setDifficulty(), resetSignatures(), lobbyActions(), selectTab()

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getClass()` connect `getClass` to `AutoPilot.js`, `icons.js`, `LootSystem.js`, `ItemCard.js`, `CombatSystem.js`, `SkillSystem.js`, `SaveSystem.js`, `computeHeroStats`, `ProjectileSystem.js`, `Lobby.js`, `$`, `HeroSystem.js`, `Game.js`, `MageSkills.js`, `TalentSystem.js`, `ZoneSystem.js`, `BasicAttack.js`, `BonusSystem.js`, `classes.js`, `dropItem`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08504504504504505 - nodes in this community are weakly interconnected._
- **Why does `Sound` connect `Sound` to `main.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0659536541889483 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `saveGame` to `main.js`, `CombatSystem.js`, `SkillSystem.js`, `SaveTransfer.js`, `RelicSystem.js`, `RoleModal.js`, `DungeonSystem.js`, `SaveSystem.js`, `InventorySystem.js`, `StashSystem.js`, `ReforgeSystem.js`, `QuestSystem.js`, `EnhanceTab.js`, `HeroSystem.js`, `Game.js`, `RoleModal.js`, `SpawnSystem.js`, `TalentSystem.js`, `ZoneSystem.js`, `setDifficulty`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `balance.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._
- **Should `CombatSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14366998577524892 - nodes in this community are weakly interconnected._