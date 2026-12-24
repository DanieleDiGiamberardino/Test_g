# Graph Report - Test_g  (2026-12-24)

## Corpus Check
- 138 files · ~52,424 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 813 nodes · 2640 edges · 17 communities (14 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cca6af0b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Panels.js
- icons.js
- config.js
- RoleModal.js
- LootSystem.js
- HeroSystem.js
- main.js
- SaveSystem.js
- Progression
- config.js
- step3b.test.js
- package.json
- Sound
- QuestSystem.js
- DungeonSystem.js
- MobRenderer.js
- README.md

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 41 edges
2. `$` - 36 edges
3. `getZone()` - 32 edges
4. `refreshHeroStats()` - 31 edges
5. `addFloatingText()` - 27 edges
6. `setHtml()` - 26 edges
7. `loadGame()` - 26 edges
8. `show()` - 24 edges
9. `RNG` - 22 edges
10. `initState()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `killMob()` --calls--> `dropLoot()`  [EXTRACTED]
  zombs-reborn/src/game/CombatSystem.js → zombs-reborn/src/game/LootSystem.js
- `killMob()` --calls--> `onMobKilled()`  [EXTRACTED]
  zombs-reborn/src/game/CombatSystem.js → zombs-reborn/src/game/QuestSystem.js
- `killMob()` --calls--> `onBossDefeated()`  [EXTRACTED]
  zombs-reborn/src/game/CombatSystem.js → zombs-reborn/src/game/RelicSystem.js
- `renderDungeonPanel()` --calls--> `canEnterDungeon()`  [EXTRACTED]
  zombs-reborn/src/ui/DungeonPanel.js → zombs-reborn/src/game/DungeonSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/QuestSystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`
- 2-file cycle: `zombs-reborn/src/game/PresetSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/PresetSystem.js`

## Communities (17 total, 3 thin omitted)

### Community 0 - "Panels.js"
Cohesion: 0.06
Nodes (62): DUNGEON, DUNGEON_MODIFIERS, toggleAutoSalvage(), toggleLock(), getXpNeeded(), canTravel(), ACTIONS, canvas (+54 more)

### Community 2 - "icons.js"
Cohesion: 0.21
Nodes (14): RELIC_RARITIES, RELIC_TAGS, RELICS, TRANSFORMATIONS, accent(), dot(), svg(), tint() (+6 more)

### Community 3 - "config.js"
Cohesion: 0.06
Nodes (48): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi, ASH_MARK (+40 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.12
Nodes (30): MAX_HERO_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), getTalentResetCost() (+22 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.07
Nodes (76): INVENTORY_SIZE, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, GEAR_PRESETS, ITEM_LEVEL_SCALING (+68 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.07
Nodes (85): PULL, FX, HEAL_TEXT_INTERVAL, MAX_FX, SKILL_BY_ID, registerKill(), absorbWithShield(), applyBleed() (+77 more)

### Community 8 - "main.js"
Cohesion: 0.07
Nodes (42): SpatialGrid, SKILL_POWER_PER_LEVEL, SKILLS, autoCast(), canFightBoss(), holdAuto(), pickGoal(), toggleAuto() (+34 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.07
Nodes (31): BACKUP_KEYS, isValidSaveData(), Save, SAVE_KEY, getXpForLevel(), sanitizeBestiary(), sanitizeEnhance(), backup3b() (+23 more)

### Community 11 - "config.js"
Cohesion: 0.08
Nodes (41): WORLD_SIZE, TEXT_POP_TIME, TEXT_STYLES, drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS (+33 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.09
Nodes (18): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+10 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 16 - "QuestSystem.js"
Cohesion: 0.10
Nodes (40): ENEMY_TYPES, getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, LIGHTSHIRE, VALSCURA, ZONE (+32 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.07
Nodes (49): RNG, ENEMY_XP_GROWTH, getChapter(), DUNGEON_ENEMIES, DUNGEON_REWARDS, MYTHIC_BOSS, createAutoState(), getDungeonModifiers() (+41 more)

### Community 19 - "MobRenderer.js"
Cohesion: 0.23
Nodes (14): drawKing(), drawMob(), drawRatkin(), drawWolf(), ellipse(), hitOffset(), SHAPES, blob() (+6 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sound` connect `Sound` to `Panels.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Panels.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06165099268547544 - nodes in this community are weakly interconnected._
- **Why does `Progression` connect `Progression` to `icons.js`, `main.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `config.js` be split into smaller, more focused modules?**
  _Cohesion score 0.055299539170506916 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `DungeonSystem.js` to `HeroSystem.js`, `main.js`, `config.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `RoleModal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12091038406827881 - nodes in this community are weakly interconnected._
- **Should `LootSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06569133677567413 - nodes in this community are weakly interconnected._