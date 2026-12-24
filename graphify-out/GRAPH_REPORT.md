# Graph Report - Test_g  (2026-12-24)

## Corpus Check
- 111 files · ~41,160 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 523 nodes · 1373 edges · 16 communities (13 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f3c06e47`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Panels.js
- main.js
- ItemCard.js
- balance.js
- RoleModal.js
- InventorySystem.js
- BonusSystem.js
- HeroSystem.js
- DungeonSystem.js
- SaveSystem.js
- Progression
- step3b.test.js
- enhance.js
- statInfo.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 28 edges
2. `refreshHeroStats()` - 21 edges
3. `loadGame()` - 15 edges
4. `Progression` - 15 edges
5. `Game` - 14 edges
6. `forEachMobInRadius()` - 12 edges
7. `damageMob()` - 11 edges
8. `initState()` - 11 edges
9. `hitMob()` - 10 edges
10. `castSkill()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `statRows()` --calls--> `scaledStats()`  [EXTRACTED]
  zombs-reborn/src/ui/role/ItemCard.js → zombs-reborn/src/game/BonusSystem.js
- `killMob()` --calls--> `gainXp()`  [EXTRACTED]
  zombs-reborn/src/game/CombatSystem.js → zombs-reborn/src/game/HeroSystem.js
- `killMob()` --calls--> `dropLoot()`  [EXTRACTED]
  zombs-reborn/src/game/CombatSystem.js → zombs-reborn/src/game/LootSystem.js
- `damageHero()` --calls--> `defenseReduction()`  [EXTRACTED]
  zombs-reborn/src/game/HeroSystem.js → zombs-reborn/src/game/DamageSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js`
- 2-file cycle: `zombs-reborn/src/game/ReforgeSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ReforgeSystem.js`
- 3-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ReforgeSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 3-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ReforgeSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 3-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 3-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 3-file cycle: `zombs-reborn/src/game/GameState.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/GameState.js`
- 3-file cycle: `zombs-reborn/src/game/GameState.js -> zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/GameState.js`
- 3-file cycle: `zombs-reborn/src/game/GameState.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/GameState.js`
- 3-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 3-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/HeroSystem.js`

## Communities (16 total, 3 thin omitted)

### Community 0 - "Panels.js"
Cohesion: 0.08
Nodes (21): DUNGEON, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, MYTHIC_BOSS, RELIC_RARITIES, RELIC_TAGS, RELICS (+13 more)

### Community 1 - "main.js"
Cohesion: 0.06
Nodes (26): SKILL_BY_ID, SKILL_POWER_PER_LEVEL, SKILLS, bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS, getWhirlwindRadius() (+18 more)

### Community 2 - "ItemCard.js"
Cohesion: 0.12
Nodes (37): AFFIXES, RARITIES, affixPool(), baseQualities(), clamp01(), getAffixQuality(), getAffixTier(), getItemQuality() (+29 more)

### Community 3 - "balance.js"
Cohesion: 0.15
Nodes (14): AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, GOLD_GROWTH, LEVEL_DELTA (+6 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.12
Nodes (18): getTalentResetCost(), TALENT_ROWS, TALENT_TUNING, canLearn(), canResetTalents(), changed(), getPendingRows(), learnTalent() (+10 more)

### Community 5 - "InventorySystem.js"
Cohesion: 0.07
Nodes (46): AFFIX_TIERS, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING, ITEM_LORE, ITEM_NAMES, ITEM_SETS (+38 more)

### Community 6 - "BonusSystem.js"
Cohesion: 0.23
Nodes (8): Architettura dei moduli (`src/`), BONUS_KEYS, collectBonuses(), getAwakeningCount(), getEnhanceMultiplier(), getStars(), scaledStats(), computeHeroStats()

### Community 7 - "HeroSystem.js"
Cohesion: 0.08
Nodes (43): PULL, absorbWithShield(), applyBleed(), applyStun(), pullMobs(), reflectThorns(), updateShield(), updateStatusEffects() (+35 more)

### Community 8 - "DungeonSystem.js"
Cohesion: 0.07
Nodes (28): INVENTORY_SIZE, GEAR_PRESETS, STARTER_ITEM, abandonDungeon(), canEnterDungeon(), enterDungeon(), fail(), leaveDungeon() (+20 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.05
Nodes (20): backup3b(), computeSkillRefund(), legacyCost(), migrate3b(), needsMigration3b(), sanitizePresets(), sanitizeReforge(), isValidItem() (+12 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.08
Nodes (11): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+3 more)

### Community 13 - "enhance.js"
Cohesion: 0.40
Nodes (3): ENHANCE_COST, AWAKENINGS, ENHANCE

### Community 15 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.29
Nodes (6): Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Progression` connect `Progression` to `Panels.js`, `DungeonSystem.js`, `SaveSystem.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `loadGame()` (e.g. with `isValidItem()` and `normalizeItem()`) actually correct?**
  _`loadGame()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Panels.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08478513356562137 - nodes in this community are weakly interconnected._
- **Why does `computeHeroStats()` connect `BonusSystem.js` to `HeroSystem.js`, `DungeonSystem.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05737704918032787 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `DungeonSystem.js` to `main.js`, `SaveSystem.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `ItemCard.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11515151515151516 - nodes in this community are weakly interconnected._