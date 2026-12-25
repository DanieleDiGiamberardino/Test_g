# Graph Report - Test_g  (2026-12-24)

## Corpus Check
- 189 files · ~77,301 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1124 nodes · 4021 edges · 45 communities (40 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 51 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `79c7132a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- $
- saveGame
- icons.js
- HeroRenderer.js
- RoleModal.js
- DungeonDetail.js
- ItemCard.js
- HeroSystem.js
- SkillSystem.js
- SaveSystem.js
- Progression
- config.js
- step3b.test.js
- package.json
- main.js
- Sound
- getZone
- DungeonSystem.js
- classes.js
- LootSystem.js
- README.md
- MapPanel.js
- StashSystem.js
- QuestHud.js
- DungeonPanel.js
- ReforgeSystem.js
- QuestSystem.js
- step3.test.js
- showBanner
- MobRenderer.js
- balance.js
- Lobby.js
- getClass
- DifficultySystem.js
- Game.js
- TalentSystem.js
- ZoneSystem.js
- LootSystem.js
- Save
- config.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- SpatialGrid
- HeroPreview.js
- StashPanel.js
- paragon.js

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 50 edges
2. `$` - 47 edges
3. `refreshHeroStats()` - 41 edges
4. `getClass()` - 40 edges
5. `formatNumber()` - 38 edges
6. `loadGame()` - 37 edges
7. `addFloatingText()` - 36 edges
8. `getZone()` - 34 edges
9. `addRing()` - 32 edges
10. `setHtml()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `paragonShare()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/ParagonSystem.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ParagonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js`
- 2-file cycle: `zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/QuestSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`

## Communities (45 total, 5 thin omitted)

### Community 0 - "$"
Cohesion: 0.26
Nodes (19): $, pct(), setHtml(), setText(), show(), signatures, renderDungeonHud(), renderHeroHud() (+11 more)

### Community 1 - "saveGame"
Cohesion: 0.18
Nodes (5): OFFLINE, Game, applyOfflineRewards(), computeOfflineRewards(), saveGame()

### Community 2 - "icons.js"
Cohesion: 0.09
Nodes (23): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, DUNGEON_BOSSES, MYTHIC_BOSS, RELIC_RARITIES, RELIC_TAGS (+15 more)

### Community 3 - "HeroRenderer.js"
Cohesion: 0.44
Nodes (15): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+7 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.25
Nodes (18): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), applyXp(), canLearnStar(), canResetStars(), changed() (+10 more)

### Community 5 - "DungeonDetail.js"
Cohesion: 0.10
Nodes (30): endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE (+22 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.18
Nodes (26): getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), applyPreset(), isReforgeable(), meetsLevel(), requiredLevel() (+18 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.05
Nodes (127): Classi e combo, formatNumber(), UNITS, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT (+119 more)

### Community 8 - "SkillSystem.js"
Cohesion: 0.09
Nodes (44): autoCast(), CAST_ORDER, WANTS, warriorCast(), holdAuto(), toggleAuto(), bindInputs(), handleKey() (+36 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.22
Nodes (16): EXPEDITIONS, backup3b(), needsMigration3b(), backup4(), migrate4(), needsMigration4(), backup6(), migrate6() (+8 more)

### Community 11 - "config.js"
Cohesion: 0.05
Nodes (55): RNG, FX, HEAL_TEXT_INTERVAL, MAX_FX, TEXT_POP_TIME, TEXT_STYLES, drawAmbientWeather(), drawVignette() (+47 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.06
Nodes (33): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+25 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "main.js"
Cohesion: 0.09
Nodes (14): setDifficulty(), toggleRepeat(), ACTIONS, canvas, game, lastTime, renderer, updateHud() (+6 more)

### Community 16 - "getZone"
Cohesion: 0.17
Nodes (26): WORLD_SIZE, DUNGEON, canFightBoss(), pickGoal(), updateAutoPilot(), MAX_ENTITY_PAD, moveHero(), findKitePoint() (+18 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.13
Nodes (25): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES, PARTY, abandonDungeon(), enterDungeon() (+17 more)

### Community 18 - "classes.js"
Cohesion: 0.16
Nodes (11): CLASS_IDS, ARCHER_SKILLS, ARCHER_TALENTS, CLERIC_SKILLS, CLERIC_TALENTS, MAGE_SKILLS, MAGE_TALENTS, SKILL_POWER_PER_LEVEL (+3 more)

### Community 19 - "LootSystem.js"
Cohesion: 0.17
Nodes (24): addItem(), canAcceptItem(), changed(), equipItem(), getItemPower(), getSellableCommons(), getSellValue(), isKept() (+16 more)

### Community 21 - "MapPanel.js"
Cohesion: 0.21
Nodes (17): getDifficulty(), profileOf(), canTravel(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE (+9 more)

### Community 22 - "StashSystem.js"
Cohesion: 0.22
Nodes (15): INVENTORY_SIZE, GEAR_PRESETS, isValidItem(), normalizeItem(), savePreset(), canOpenStash(), depositItem(), done() (+7 more)

### Community 23 - "QuestHud.js"
Cohesion: 0.22
Nodes (10): renderQuestHud(), rewardText(), selectQuestTab(), TABS, detailsHtml(), renderQuestTracker(), state, toggleQuestTracker() (+2 more)

### Community 24 - "DungeonPanel.js"
Cohesion: 0.27
Nodes (13): EXPEDITION_BY_ID, canEnterDungeon(), isCleared(), isUnlocked(), drawBossPreview(), defaultSelection(), expeditionState(), panelHtml() (+5 more)

### Community 25 - "ReforgeSystem.js"
Cohesion: 0.33
Nodes (11): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), toggleLock(), canReforge(), changed(), getReforgeCost() (+3 more)

### Community 26 - "QuestSystem.js"
Cohesion: 0.17
Nodes (25): ENEMY_TYPES, getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, ZONES, formatLevels(), getTacticalMap() (+17 more)

### Community 27 - "step3.test.js"
Cohesion: 0.18
Nodes (6): computeSkillRefund(), legacyCost(), migrate3b(), skillKeys, sound, store

### Community 29 - "MobRenderer.js"
Cohesion: 0.14
Nodes (21): ELITE, ELITE_AFFIXES, makeElite(), pickAffixes(), rollElite(), drawEliteRing(), drawKing(), drawMob() (+13 more)

### Community 30 - "balance.js"
Cohesion: 0.09
Nodes (21): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+13 more)

### Community 31 - "Lobby.js"
Cohesion: 0.20
Nodes (17): CLASSES, isDifficultyUnlocked(), NAME_MAX, difficultyHtml(), BARS, classButton(), createHtml(), deleteRow() (+9 more)

### Community 32 - "getClass"
Cohesion: 0.20
Nodes (18): getClass(), AWAKENINGS, ENHANCE, getEnhanceCost(), ITEM_SLOTS, BONUS_KEYS, collectBonuses(), getAwakeningCount() (+10 more)

### Community 33 - "DifficultySystem.js"
Cohesion: 0.20
Nodes (14): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, getSpawnLevel(), ramp() (+6 more)

### Community 34 - "Game.js"
Cohesion: 0.36
Nodes (11): cleanName(), ensureIndex(), INDEX_KEY, listSlots(), PRE_7A_KEY, readIndex(), removeSlot(), setActiveSlot() (+3 more)

### Community 35 - "TalentSystem.js"
Cohesion: 0.41
Nodes (11): getTalentResetCost(), canLearn(), canResetTalents(), changed(), getPendingRows(), getTalentRows(), learnTalent(), resetTalents() (+3 more)

### Community 36 - "ZoneSystem.js"
Cohesion: 0.36
Nodes (10): getChapter(), createAutoState(), initState(), freshCombatState(), createPresets(), checkQuestState(), createSkillVariants(), initSpawns() (+2 more)

### Community 37 - "LootSystem.js"
Cohesion: 0.38
Nodes (10): createItem(), dropItem(), dropLoot(), isJackpot(), pickRandom(), pickSetSlot(), pushDrop(), rollRarity() (+2 more)

### Community 38 - "Save"
Cohesion: 0.31
Nodes (5): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys()

### Community 39 - "config.js"
Cohesion: 0.20
Nodes (5): CHAPTERS, REFORGE, LIGHTSHIRE, VALSCURA, ZONE

### Community 40 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.25
Nodes (7): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi

### Community 42 - "HeroPreview.js"
Cohesion: 0.62
Nodes (5): loop(), drawClassPreview(), drawHeroPreview(), animateLobby(), animatePreviews()

### Community 43 - "StashPanel.js"
Cohesion: 0.60
Nodes (5): grid(), keyOf(), preview(), renderStashPanel(), selectStashItem()

### Community 44 - "paragon.js"
Cohesion: 0.50
Nodes (4): PARAGON_NODES, PARAGON_XP, pct(), star()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sound` connect `Sound` to `main.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08585858585858586 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `saveGame` to `RoleModal.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `SaveSystem.js`, `main.js`, `DungeonSystem.js`, `LootSystem.js`, `StashSystem.js`, `ReforgeSystem.js`, `QuestSystem.js`, `getClass`, `DifficultySystem.js`, `Game.js`, `TalentSystem.js`, `ZoneSystem.js`, `LootSystem.js`, `Save`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `DungeonDetail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09682539682539683 - nodes in this community are weakly interconnected._
- **Why does `refreshHeroStats()` connect `HeroSystem.js` to `icons.js`, `RoleModal.js`, `ItemCard.js`, `SkillSystem.js`, `SaveSystem.js`, `main.js`, `DungeonSystem.js`, `LootSystem.js`, `StashSystem.js`, `ReforgeSystem.js`, `getClass`, `DifficultySystem.js`, `TalentSystem.js`, `ZoneSystem.js`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `HeroSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05411293133495992 - nodes in this community are weakly interconnected._
- **Should `SkillSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0899854862119013 - nodes in this community are weakly interconnected._