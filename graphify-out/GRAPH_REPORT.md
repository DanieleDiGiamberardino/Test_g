# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 213 files · ~86,353 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1236 nodes · 4398 edges · 38 communities (33 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3357e069`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getZone
- DifficultySystem.js
- icons.js
- WorldSystem.js
- RoleModal.js
- LootSystem.js
- ItemCard.js
- HeroSystem.js
- main.js
- SaveSystem.js
- Progression
- Renderer.js
- step3b.test.js
- package.json
- InteractionSystem.js
- Sound
- TerrainRenderer.js
- DungeonSystem.js
- EliteSystem.js
- InventorySystem.js
- README.md
- fx.js
- ReforgeSystem.js
- $
- RNG
- MobRenderer.js
- balance.js
- Lobby.js
- config.js
- DungeonDetail.js
- GameState.js
- ProjectileRenderer.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- RuinMobShapes.js
- dungeonBosses.js
- TacticalMapRenderer.js
- Renderer
- icons/README.md

## God Nodes (most connected - your core abstractions)
1. `$` - 53 edges
2. `saveGame()` - 52 edges
3. `refreshHeroStats()` - 41 edges
4. `getClass()` - 40 edges
5. `formatNumber()` - 38 edges
6. `loadGame()` - 37 edges
7. `addFloatingText()` - 36 edges
8. `getZone()` - 34 edges
9. `setHtml()` - 33 edges
10. `addRing()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Classi e combo` --references--> `hitMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/game/DifficultySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/DifficultySystem.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonModifiers.js -> zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/DungeonModifiers.js`
- 2-file cycle: `zombs-reborn/src/game/EnhanceSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/EnhanceSystem.js`

## Communities (38 total, 5 thin omitted)

### Community 0 - "getZone"
Cohesion: 0.21
Nodes (18): WORLD_SIZE, canFightBoss(), pickGoal(), updateAutoPilot(), findKitePoint(), isFree(), TURNS, keepOutOfVillage() (+10 more)

### Community 1 - "DifficultySystem.js"
Cohesion: 0.18
Nodes (15): BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, profileOf(), ramp(), scaleMob(), setDifficulty() (+7 more)

### Community 2 - "icons.js"
Cohesion: 0.09
Nodes (52): Grafica (tema dark fantasy), RELIC_TAGS, accent(), art(), disc(), dot(), flat(), glow() (+44 more)

### Community 3 - "WorldSystem.js"
Cohesion: 0.33
Nodes (7): moveHero(), distToSegment(), generateWorld(), isReserved(), keepInArena(), resolveCollisions(), steerToward()

### Community 4 - "RoleModal.js"
Cohesion: 0.14
Nodes (30): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), getTalentResetCost() (+22 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.12
Nodes (29): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, ITEM_LEVEL_SCALING, ITEM_NAMES (+21 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.19
Nodes (23): baseQualities(), clamp01(), getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), getSetCounts(), applyPreset() (+15 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.05
Nodes (128): BLEED, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, DUNGEON_MODIFIERS, SET_TUNING (+120 more)

### Community 8 - "main.js"
Cohesion: 0.06
Nodes (52): SKILL_BY_ID, autoCast(), CAST_ORDER, WANTS, warriorCast(), toggleAuto(), bindInputs(), handleKey() (+44 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.05
Nodes (66): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), SpatialGrid, getXpForLevel(), sanitizeBestiary() (+58 more)

### Community 10 - "Progression"
Cohesion: 0.18
Nodes (4): RELIC_RARITIES, RELICS, TRANSFORMATIONS, Progression

### Community 11 - "Renderer.js"
Cohesion: 0.19
Nodes (15): drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS, drawBeam(), drawCombatEffects(), drawDropBadges() (+7 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.05
Nodes (37): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+29 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "InteractionSystem.js"
Cohesion: 0.36
Nodes (9): holdAuto(), clearOrder(), findTarget(), interact(), INTERACT_RANGE, orderAt(), updateOrder(), useExit() (+1 more)

### Community 15 - "Sound"
Cohesion: 0.10
Nodes (21): clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY, TOGGLE_SETTINGS (+13 more)

### Community 16 - "TerrainRenderer.js"
Cohesion: 0.22
Nodes (15): roundedRectPath(), drawRuinNode(), drawTent(), drawDecals(), drawNode(), drawRoads(), rebuildTerrainCache(), drawGate() (+7 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.11
Nodes (29): DUNGEON, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY (+21 more)

### Community 18 - "EliteSystem.js"
Cohesion: 0.43
Nodes (5): ELITE, ELITE_AFFIXES, makeElite(), pickAffixes(), rollElite()

### Community 19 - "InventorySystem.js"
Cohesion: 0.12
Nodes (33): INVENTORY_SIZE, AUTO_SALVAGE_RARITIES, GEAR_PRESETS, rewardItems(), win(), addItem(), canAcceptItem(), changed() (+25 more)

### Community 23 - "fx.js"
Cohesion: 0.16
Nodes (15): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+7 more)

### Community 25 - "ReforgeSystem.js"
Cohesion: 0.27
Nodes (11): REFORGE, findOwnedItem(), toggleLock(), canReforge(), changed(), getReforgeCost(), isReforgeable(), resolveReforge() (+3 more)

### Community 26 - "$"
Cohesion: 0.05
Nodes (93): STASH_SIZE, ENEMY_TYPES, getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, LIGHTSHIRE, VALSCURA (+85 more)

### Community 29 - "MobRenderer.js"
Cohesion: 0.26
Nodes (11): drawEliteRing(), drawEliteTag(), drawKing(), drawMob(), drawRatkin(), drawStates(), drawWolf(), ellipse() (+3 more)

### Community 30 - "balance.js"
Cohesion: 0.06
Nodes (33): ASH_MARK, AUTOSAVE_SECONDS, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENEMY_LEVEL_GROWTH (+25 more)

### Community 31 - "Lobby.js"
Cohesion: 0.13
Nodes (36): CLASSES, isDifficultyUnlocked(), NAME_MAX, drawArcher(), drawCleric(), drawMage(), cape(), circle() (+28 more)

### Community 32 - "config.js"
Cohesion: 0.19
Nodes (15): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, AWAKENINGS, ENHANCE, getEnhanceCost(), BONUS_KEYS (+7 more)

### Community 33 - "DungeonDetail.js"
Cohesion: 0.18
Nodes (21): formatNumber(), UNITS, endgameScale(), getClass(), ITEM_LORE, defenseReduction(), ATTACK_NAMES, bestOwned() (+13 more)

### Community 36 - "GameState.js"
Cohesion: 0.20
Nodes (14): CHAPTERS, getChapter(), ITEM_SLOTS, createAutoState(), enterDungeon(), leaveDungeon(), resetHero(), clearEffects() (+6 more)

### Community 39 - "ProjectileRenderer.js"
Cohesion: 0.32
Nodes (7): AREAS, disc(), drawAreas(), drawProjectiles(), orb(), SHAPES, zone()

### Community 40 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.22
Nodes (8): Architettura dei moduli (`src/`), Classi e combo, Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi

### Community 43 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 46 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getClass()` connect `DungeonDetail.js` to `getZone`, `RoleModal.js`, `LootSystem.js`, `ItemCard.js`, `HeroSystem.js`, `main.js`, `SaveSystem.js`, `balance.js`, `Lobby.js`, `config.js`, `GameState.js`, `Progetto — Idle Action-RPG top-down (ex zombs-reborn)`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0881287726358149 - nodes in this community are weakly interconnected._
- **Why does `getZone()` connect `getZone` to `DifficultySystem.js`, `WorldSystem.js`, `HeroSystem.js`, `InteractionSystem.js`, `TerrainRenderer.js`, `DungeonSystem.js`, `$`, `GameState.js`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `RoleModal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14126984126984127 - nodes in this community are weakly interconnected._
- **Should `LootSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11596638655462185 - nodes in this community are weakly interconnected._
- **Should `HeroSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.052348993288590606 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05827505827505827 - nodes in this community are weakly interconnected._