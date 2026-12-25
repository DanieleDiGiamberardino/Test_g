# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 260 files · ~110,882 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1543 nodes · 5602 edges · 68 communities (58 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `83560292`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AutoPilot.js
- MapPanel.js
- icons.js
- main.js
- Lobby.js
- LootSystem.js
- ItemCard.js
- HeroSystem.js
- SkillSystem.js
- SaveTransfer.js
- RelicSystem.js
- Renderer.js
- step7b.test.js
- package.json
- RoleModal.js
- Sound
- VillageRenderer.js
- DungeonSystem.js
- SaveSystem.js
- classes.js
- README.md
- step6.test.js
- QuestHud.js
- fx.js
- saveGame
- balance.js
- QuestSystem.js
- step3b.test.js
- RNG
- step4.test.js
- SkillRankSystem.js
- HeroRenderer.js
- EnhanceTab.js
- $
- BuffSystem.js
- tappa2-balance.test.js
- saveGame
- Game.js
- MobRenderer.js
- ProjectileRenderer.js
- ParagonSystem.js
- ManualAutoCast.js
- tappa2-talents.test.js
- InputSystem.js
- SpawnSystem.js
- TalentSystem.js
- DungeonPanel.js
- BagSection.js
- Renderer
- skillRanks/index.js
- icons/README.md
- dungeonBosses.js
- Save.js
- BonusSystem.js
- getClass
- step2b.test.js
- step3.test.js
- TacticalMapRenderer.js
- SkillHud.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- LootSystem.js
- config.js
- RuinMobShapes.js
- SpatialGrid
- BuffHud.js
- tappa2-buffs-skills.test.js
- RoleModal.js
- ZONES

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 61 edges
2. `$` - 60 edges
3. `refreshHeroStats()` - 50 edges
4. `formatNumber()` - 45 edges
5. `getClass()` - 45 edges
6. `loadGame()` - 45 edges
7. `addFloatingText()` - 36 edges
8. `setHtml()` - 35 edges
9. `getZone()` - 34 edges
10. `addRing()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js
- `Ranghi Skill e buff` --references--> `resolveSkill()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/SkillRankSystem.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Zaino e Auto-Cast` --references--> `getItemPower()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/InventorySystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillRankSystem.js -> zombs-reborn/src/game/SaveSystem.js`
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
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/data/skillRanks/index.js -> zombs-reborn/src/data/skillRanks/mage.js -> zombs-reborn/src/data/skillRanks/index.js`

## Communities (68 total, 10 thin omitted)

### Community 0 - "AutoPilot.js"
Cohesion: 0.17
Nodes (25): WORLD_SIZE, canFightBoss(), pickGoal(), updateAutoPilot(), findKitePoint(), isFree(), TURNS, keepOutOfVillage() (+17 more)

### Community 1 - "MapPanel.js"
Cohesion: 0.22
Nodes (16): getDifficulty(), canTravel(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels() (+8 more)

### Community 2 - "icons.js"
Cohesion: 0.09
Nodes (54): Grafica (tema dark fantasy), accent(), art(), disc(), dot(), flat(), glow(), grad() (+46 more)

### Community 3 - "main.js"
Cohesion: 0.06
Nodes (16): ACTIONS, canvas, game, lastTime, renderer, updateHud(), UI_SVGS, renderMenuBar() (+8 more)

### Community 4 - "Lobby.js"
Cohesion: 0.21
Nodes (16): isDifficultyUnlocked(), NAME_MAX, difficultyHtml(), BARS, classButton(), createHtml(), deleteRow(), difficultyRow() (+8 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.10
Nodes (24): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING, ITEM_LORE (+16 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.14
Nodes (35): endgameScale(), AFFIXES, affixPool(), baseQualities(), clamp01(), getAffixQuality(), getAffixTier(), getItemQuality() (+27 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.05
Nodes (140): Classi e combo, formatNumber(), UNITS, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT (+132 more)

### Community 8 - "SkillSystem.js"
Cohesion: 0.18
Nodes (19): autoCast(), CAST_ORDER, WANTS, warriorCast(), flushBuffs(), ARCHER_EFFECTS, CLERIC_EFFECTS, MAGE_EFFECTS (+11 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.23
Nodes (15): allKeys(), BACKUP_KEY, fail(), importSave(), isHeroSave(), isObject(), isTappa2Save(), restore() (+7 more)

### Community 10 - "RelicSystem.js"
Cohesion: 0.15
Nodes (23): pc(), RELIC_DROP, RELIC_GRADES, RELIC_RARITIES, RELICS, withFragmentBonus(), convertRelics(), deliver() (+15 more)

### Community 11 - "Renderer.js"
Cohesion: 0.23
Nodes (14): drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS, drawBeam(), drawCombatEffects(), drawDropBadges() (+6 more)

### Community 12 - "step7b.test.js"
Cohesion: 0.12
Nodes (8): restoreRandom(), sound, store, click(), el(), elements, defined, legacySave()

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "RoleModal.js"
Cohesion: 0.12
Nodes (33): Zaino e Auto-Cast, activeThresholds(), applyAutoEquip(), ARMOR_SLOTS, armorOptions(), bestFor(), commit(), EXTRA_SLOTS (+25 more)

### Community 15 - "Sound"
Cohesion: 0.09
Nodes (27): clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY, TOGGLE_SETTINGS (+19 more)

### Community 16 - "VillageRenderer.js"
Cohesion: 0.14
Nodes (17): DEFAULT_MAP_THEME, inViewCircle(), roundedRectPath(), drawRuinNode(), drawTent(), drawDecals(), drawNode(), drawRoads() (+9 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.13
Nodes (23): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY (+15 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.14
Nodes (28): sanitizeBestiary(), profileOf(), sanitizeEnhance(), backup3b(), computeSkillRefund(), legacyCost(), migrate3b(), needsMigration3b() (+20 more)

### Community 19 - "classes.js"
Cohesion: 0.16
Nodes (21): CLASS_IDS, CLASSES, ARCHER_SKILLS, CLERIC_SKILLS, MAGE_SKILLS, SKILLS, ARCHER_TREE, CLERIC_TREE (+13 more)

### Community 21 - "step6.test.js"
Cohesion: 0.14
Nodes (18): dummy(), newGame(), refill(), run(), roleGame(), dungeonRun(), attempt(), SET_OF (+10 more)

### Community 22 - "QuestHud.js"
Cohesion: 0.21
Nodes (12): getQuestDetail(), pct(), renderQuestHud(), rewardText(), selectQuestTab(), TABS, detailsHtml(), renderQuestTracker() (+4 more)

### Community 23 - "fx.js"
Cohesion: 0.18
Nodes (14): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+6 more)

### Community 24 - "saveGame"
Cohesion: 0.14
Nodes (26): ITEM_SETS, ITEM_SLOTS, toggleRepeat(), toggleAutoSalvage(), toggleLock(), isValidItem(), normalizeItem(), repairRelic() (+18 more)

### Community 25 - "balance.js"
Cohesion: 0.09
Nodes (21): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+13 more)

### Community 26 - "QuestSystem.js"
Cohesion: 0.17
Nodes (24): getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, formatLevels(), getTacticalMap(), pointsOfInterest(), questMark() (+16 more)

### Community 29 - "step4.test.js"
Cohesion: 0.13
Nodes (12): near(), resetWorld(), seedRandom(), duel(), ruins(), SLOTS, wear(), classGame() (+4 more)

### Community 30 - "SkillRankSystem.js"
Cohesion: 0.22
Nodes (23): getSkillPointsForLevel(), canRefundSkillRank(), canResetSkillRanks(), canUpgradeSkillRank(), gearOf(), getActiveSkillMilestones(), getAvailableSkillPoints(), getBaseSkillRank() (+15 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.21
Nodes (27): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+19 more)

### Community 32 - "EnhanceTab.js"
Cohesion: 0.23
Nodes (17): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance() (+9 more)

### Community 33 - "$"
Cohesion: 0.21
Nodes (24): ensureBannerEl(), showBanner(), $, setHtml(), setText(), show(), signatures, renderDungeonHud() (+16 more)

### Community 34 - "BuffSystem.js"
Cohesion: 0.12
Nodes (16): BUFF_CATEGORY_RANK, BUFFS, DUNGEON_MODIFIERS, SKILL_BY_ID, collectBonuses(), getAwakeningCount(), scaledStats(), ADAPTERS (+8 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (17): talentState(), arena(), average(), BENCH_RANKS, benchGame(), damageRun(), measureDps(), measureEhp() (+9 more)

### Community 37 - "Game.js"
Cohesion: 0.28
Nodes (13): OFFLINE, cleanName(), applyOfflineRewards(), computeOfflineRewards(), ensureIndex(), listSlots(), PRE_7A_KEY, readIndex() (+5 more)

### Community 38 - "MobRenderer.js"
Cohesion: 0.18
Nodes (15): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, drawEliteRing(), drawKing(), drawMob(), drawRatkin(), drawStates() (+7 more)

### Community 39 - "ProjectileRenderer.js"
Cohesion: 0.32
Nodes (7): AREAS, disc(), drawAreas(), drawProjectiles(), orb(), SHAPES, zone()

### Community 40 - "ParagonSystem.js"
Cohesion: 0.17
Nodes (22): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+14 more)

### Community 41 - "ManualAutoCast.js"
Cohesion: 0.20
Nodes (11): AUTO_CAST, anyWithin(), area(), buff(), CAST_ORDER, centerDistance(), edgeDistance(), MOVE_KEYS (+3 more)

### Community 42 - "tappa2-talents.test.js"
Cohesion: 0.20
Nodes (5): emptyTalents, at(), questIndex(), { ZONES, ENEMY_TYPES, QUEST_CHAIN, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES }, SLOT_KEYS

### Community 43 - "InputSystem.js"
Cohesion: 0.22
Nodes (16): holdAuto(), toggleAuto(), bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS, findTarget(), interact() (+8 more)

### Community 44 - "SpawnSystem.js"
Cohesion: 0.15
Nodes (17): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, ENEMY_TYPES, getSpawnLevel() (+9 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.11
Nodes (49): getTalentPointsForLevel(), changed(), refundSkillRank(), resetSkillRanks(), upgradeSkillRank(), canRefundNode(), createTalentState(), describe() (+41 more)

### Community 46 - "DungeonPanel.js"
Cohesion: 0.31
Nodes (12): canEnterDungeon(), isCleared(), isUnlocked(), drawBossPreview(), defaultSelection(), expeditionState(), panelHtml(), renderDungeonPanel() (+4 more)

### Community 47 - "BagSection.js"
Cohesion: 0.21
Nodes (17): GEAR_PRESETS, canUndoAutoEquip(), getSellableCommons(), isUpgrade(), bagHtml(), batchHtml(), salvageFilters(), toggle() (+9 more)

### Community 49 - "skillRanks/index.js"
Cohesion: 0.29
Nodes (7): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, SKILL_RANKS, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 52 - "Save.js"
Cohesion: 0.31
Nodes (5): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys()

### Community 53 - "BonusSystem.js"
Cohesion: 0.30
Nodes (8): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, BONUS_KEYS, getStars(), bestiaryHtml(), tintOf()

### Community 54 - "getClass"
Cohesion: 0.36
Nodes (10): getChapter(), getClass(), createAutoState(), createBuffState(), createEnhanceState(), initState(), createPresets(), createSkillRanks() (+2 more)

### Community 56 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 57 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

### Community 58 - "SkillHud.js"
Cohesion: 0.40
Nodes (9): getSkillCooldown(), getSkillCost(), getSkillLevel, getVariant(), flashReady(), ratio(), renderOrbs(), renderSkillHud() (+1 more)

### Community 59 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.22
Nodes (8): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Ranghi Skill e buff, Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi

### Community 60 - "LootSystem.js"
Cohesion: 0.16
Nodes (29): rewardItems(), rollRewardRarity(), win(), addItem(), canAcceptItem(), changed(), equipItem(), getItemPower() (+21 more)

### Community 61 - "config.js"
Cohesion: 0.18
Nodes (4): CHAPTERS, REFORGE, sound, store

### Community 62 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 64 - "BuffHud.js"
Cohesion: 0.32
Nodes (7): active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), updateSlot()

### Community 66 - "RoleModal.js"
Cohesion: 0.20
Nodes (14): getStarPoints(), loop(), resetSignatures(), drawClassPreview(), drawHeroPreview(), animateLobby(), lobbyActions(), animatePreviews() (+6 more)

### Community 67 - "ZONES"
Cohesion: 0.40
Nodes (4): LIGHTSHIRE, VALSCURA, ZONE, ZONES

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `saveGame()` connect `saveGame` to `AutoPilot.js`, `main.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `SaveTransfer.js`, `RelicSystem.js`, `RoleModal.js`, `Sound`, `DungeonSystem.js`, `SaveSystem.js`, `QuestSystem.js`, `SkillRankSystem.js`, `EnhanceTab.js`, `saveGame`, `Game.js`, `ParagonSystem.js`, `ManualAutoCast.js`, `InputSystem.js`, `SpawnSystem.js`, `TalentSystem.js`, `Save.js`, `LootSystem.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08666666666666667 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `saveGame` to `main.js`, `HeroSystem.js`, `Game.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06463414634146342 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `getClass` to `AutoPilot.js`, `Lobby.js`, `LootSystem.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `SaveSystem.js`, `classes.js`, `saveGame`, `SkillRankSystem.js`, `$`, `BuffSystem.js`, `Game.js`, `TalentSystem.js`, `BonusSystem.js`, `LootSystem.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `LootSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10052910052910052 - nodes in this community are weakly interconnected._
- **Should `ItemCard.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14304993252361672 - nodes in this community are weakly interconnected._