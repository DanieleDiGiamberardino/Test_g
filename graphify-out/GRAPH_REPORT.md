# Graph Report - Test_g  (2026-12-24)

## Corpus Check
- 118 files · ~46,405 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 734 nodes · 2375 edges · 23 communities (19 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1ccf19e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Panels.js
- SkillSystem.js
- ItemCard.js
- balance.js
- RoleModal.js
- InventorySystem.js
- BonusSystem.js
- HeroSystem.js
- main.js
- SaveSystem.js
- Progression
- config.js
- step3b.test.js
- package.json
- RNG
- Sound
- QuestSystem.js
- DungeonSystem.js
- LootSystem.js
- MobRenderer.js
- README.md
- ReforgeSystem.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 41 edges
2. `$` - 34 edges
3. `refreshHeroStats()` - 31 edges
4. `getZone()` - 30 edges
5. `loadGame()` - 26 edges
6. `addFloatingText()` - 26 edges
7. `setHtml()` - 24 edges
8. `RNG` - 22 edges
9. `show()` - 22 edges
10. `initState()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `pickGoal()` --calls--> `canCollect()`  [EXTRACTED]
  zombs-reborn/src/game/AutoPilot.js → zombs-reborn/src/game/LootSystem.js
- `autoCast()` --calls--> `castSkill()`  [EXTRACTED]
  zombs-reborn/src/game/AutoPilot.js → zombs-reborn/src/game/SkillSystem.js
- `autoCast()` --calls--> `isSkillReady()`  [EXTRACTED]
  zombs-reborn/src/game/AutoPilot.js → zombs-reborn/src/game/SkillSystem.js
- `updateAutoPilot()` --calls--> `isInVillage()`  [EXTRACTED]
  zombs-reborn/src/game/AutoPilot.js → zombs-reborn/src/game/WorldSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/QuestSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`
- 2-file cycle: `zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js`

## Communities (23 total, 4 thin omitted)

### Community 0 - "Panels.js"
Cohesion: 0.10
Nodes (45): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, DUNGEON, DUNGEON_MODIFIERS, RELIC_RARITIES, RELIC_TAGS (+37 more)

### Community 1 - "SkillSystem.js"
Cohesion: 0.30
Nodes (14): SKILL_POWER_PER_LEVEL, SKILLS, SKILL_EFFECTS, castSkill(), getSkillCooldown(), getSkillCost(), getSkillLevel(), getSkillPower() (+6 more)

### Community 2 - "ItemCard.js"
Cohesion: 0.19
Nodes (20): getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), scaledStats(), SLOT_SVGS, UI_SVGS, actions() (+12 more)

### Community 3 - "balance.js"
Cohesion: 0.09
Nodes (21): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, GOLD_GROWTH (+13 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.12
Nodes (30): MAX_HERO_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), getTalentResetCost() (+22 more)

### Community 5 - "InventorySystem.js"
Cohesion: 0.17
Nodes (24): INVENTORY_SIZE, addItem(), canAcceptItem(), changed(), equipItem(), getItemPower(), getSellableCommons(), getSellValue() (+16 more)

### Community 6 - "BonusSystem.js"
Cohesion: 0.20
Nodes (17): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), AFFIXES, ITEM_SETS, ITEM_SLOTS, BONUS_KEYS (+9 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.08
Nodes (76): PULL, SKILL_BY_ID, registerKill(), absorbWithShield(), applyBleed(), applyStun(), pullMobs(), reflectThorns() (+68 more)

### Community 8 - "main.js"
Cohesion: 0.06
Nodes (34): SpatialGrid, holdAuto(), toggleAuto(), updateEffects(), Game, bindInputs(), handleKey(), handleWorldClick() (+26 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.07
Nodes (31): BACKUP_KEYS, isValidSaveData(), Save, SAVE_KEY, getXpForLevel(), sanitizeBestiary(), sanitizeEnhance(), backup3b() (+23 more)

### Community 11 - "config.js"
Cohesion: 0.09
Nodes (34): WORLD_SIZE, drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS, drawBeam(), drawCombatEffects() (+26 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.10
Nodes (15): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+7 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 16 - "QuestSystem.js"
Cohesion: 0.10
Nodes (44): getChapter(), getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, ZONES, autoCast(), canFightBoss() (+36 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.11
Nodes (29): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, DUNGEON_ENEMIES, DUNGEON_REWARDS, MYTHIC_BOSS, ENEMY_TYPES, abandonDungeon(), canEnterDungeon() (+21 more)

### Community 18 - "LootSystem.js"
Cohesion: 0.14
Nodes (23): AFFIX_TIERS, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, GEAR_PRESETS, ITEM_LEVEL_SCALING, ITEM_LORE, ITEM_NAMES (+15 more)

### Community 19 - "MobRenderer.js"
Cohesion: 0.27
Nodes (12): drawKing(), drawRatkin(), drawWolf(), ellipse(), SHAPES, blob(), drawCultist(), drawGuardian() (+4 more)

### Community 21 - "ReforgeSystem.js"
Cohesion: 0.31
Nodes (12): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), toggleLock(), canReforge(), changed(), getReforgeCost() (+4 more)

### Community 22 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.25
Nodes (7): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sound` connect `Sound` to `main.js`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `loadGame()` (e.g. with `isValidItem()` and `normalizeItem()`) actually correct?**
  _`loadGame()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Panels.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09672131147540984 - nodes in this community are weakly interconnected._
- **Why does `Progression` connect `Progression` to `Panels.js`, `main.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `balance.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08735632183908046 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `RNG` to `HeroSystem.js`, `main.js`, `config.js`, `QuestSystem.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `RoleModal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12091038406827881 - nodes in this community are weakly interconnected._