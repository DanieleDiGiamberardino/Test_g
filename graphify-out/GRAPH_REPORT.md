# Graph Report - Test_g  (2026-12-24)

## Corpus Check
- 177 files · ~71,140 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1048 nodes · 3641 edges · 30 communities (26 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e5afb3e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- $
- InteractionSystem.js
- icons.js
- HeroRenderer.js
- config.js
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
- QuestSystem.js
- DungeonSystem.js
- classes.js
- LootSystem.js
- README.md
- MapPanel.js
- InventoryTab.js
- QuestHud.js
- DungeonPanel.js
- ReforgeSystem.js
- RelicCards.js
- step3.test.js
- showBanner
- config.js

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 45 edges
2. `$` - 44 edges
3. `getClass()` - 39 edges
4. `refreshHeroStats()` - 37 edges
5. `formatNumber()` - 37 edges
6. `addFloatingText()` - 35 edges
7. `getZone()` - 32 edges
8. `addRing()` - 31 edges
9. `loadGame()` - 31 edges
10. `setHtml()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js
- `Classi e combo` --references--> `hitMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/SkillSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/ComboSystem.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/TalentEffects.js -> zombs-reborn/src/game/CombatSystem.js`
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

## Communities (30 total, 4 thin omitted)

### Community 0 - "$"
Cohesion: 0.26
Nodes (21): updateHud(), $, setHtml(), setText(), show(), signatures, renderDungeonHud(), renderHeroHud() (+13 more)

### Community 1 - "InteractionSystem.js"
Cohesion: 0.10
Nodes (23): RNG, OFFLINE, holdAuto(), toggleAuto(), bindInputs(), handleKey(), handleWorldClick(), MOVE_KEYS (+15 more)

### Community 2 - "icons.js"
Cohesion: 0.31
Nodes (10): accent(), dot(), svg(), tint(), BEAST_SVGS, SLOT_SVGS, UI_SVGS, RELIC_SVGS (+2 more)

### Community 3 - "HeroRenderer.js"
Cohesion: 0.27
Nodes (21): HERO, drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes() (+13 more)

### Community 4 - "config.js"
Cohesion: 0.10
Nodes (40): Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi, PARAGON_UNLOCK_LEVEL, getXpForLevel() (+32 more)

### Community 5 - "DungeonDetail.js"
Cohesion: 0.10
Nodes (30): Architettura dei moduli (`src/`), endgameScale(), DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL (+22 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.19
Nodes (24): ITEM_SETS, getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), getSetCounts(), scaledStats(), isReforgeable() (+16 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.05
Nodes (130): Classi e combo, formatNumber(), UNITS, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT (+122 more)

### Community 8 - "SkillSystem.js"
Cohesion: 0.19
Nodes (23): autoCast(), CAST_ORDER, WANTS, warriorCast(), ARCHER_EFFECTS, CLERIC_EFFECTS, MAGE_EFFECTS, getWhirlwindRadius() (+15 more)

### Community 9 - "SaveSystem.js"
Cohesion: 0.07
Nodes (51): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), SpatialGrid, getClass(), sanitizeBestiary() (+43 more)

### Community 11 - "config.js"
Cohesion: 0.05
Nodes (62): FX, HEAL_TEXT_INTERVAL, MAX_FX, TEXT_POP_TIME, TEXT_STYLES, drawAmbientWeather(), drawVignette(), drawArena() (+54 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.06
Nodes (31): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+23 more)

### Community 13 - "package.json"
Cohesion: 0.12
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "main.js"
Cohesion: 0.10
Nodes (10): toggleRepeat(), toggleAutoSalvage(), ACTIONS, canvas, game, lastTime, renderer, resetSignatures() (+2 more)

### Community 16 - "QuestSystem.js"
Cohesion: 0.08
Nodes (54): LEVEL_DELTA, WORLD_SIZE, DUNGEON, ENEMY_TYPES, getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS (+46 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.06
Nodes (56): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, getChapter(), DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_MODES (+48 more)

### Community 18 - "classes.js"
Cohesion: 0.15
Nodes (12): CLASS_IDS, CLASSES, ARCHER_SKILLS, ARCHER_TALENTS, CLERIC_SKILLS, CLERIC_TALENTS, MAGE_SKILLS, MAGE_TALENTS (+4 more)

### Community 19 - "LootSystem.js"
Cohesion: 0.23
Nodes (20): addItem(), canAcceptItem(), changed(), equipItem(), getItemPower(), getSalvageValue(), getSellValue(), isKept() (+12 more)

### Community 21 - "MapPanel.js"
Cohesion: 0.24
Nodes (14): canTravel(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels() (+6 more)

### Community 22 - "InventoryTab.js"
Cohesion: 0.22
Nodes (13): INVENTORY_SIZE, GEAR_PRESETS, ITEM_SLOTS, getSellableCommons(), isUpgrade(), savePreset(), dollColumn(), inventoryTabHtml() (+5 more)

### Community 23 - "QuestHud.js"
Cohesion: 0.21
Nodes (12): getQuestDetail(), pct(), renderQuestHud(), rewardText(), selectQuestTab(), TABS, detailsHtml(), renderQuestTracker() (+4 more)

### Community 24 - "DungeonPanel.js"
Cohesion: 0.29
Nodes (10): EXPEDITION_BY_ID, drawBossPreview(), defaultSelection(), expeditionState(), panelHtml(), renderDungeonPanel(), rowHtml(), selectDungeonMode() (+2 more)

### Community 25 - "ReforgeSystem.js"
Cohesion: 0.40
Nodes (9): rollAffix(), findOwnedItem(), toggleLock(), canReforge(), changed(), getReforgeCost(), resolveReforge(), startReforge() (+1 more)

### Community 26 - "RelicCards.js"
Cohesion: 0.36
Nodes (6): RELIC_RARITIES, RELIC_TAGS, RELICS, TRANSFORMATIONS, relicCard(), relicDraftHtml()

### Community 27 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 30 - "config.js"
Cohesion: 0.06
Nodes (38): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+30 more)

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getClass()` connect `SaveSystem.js` to `$`, `config.js`, `DungeonDetail.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `QuestSystem.js`, `DungeonSystem.js`, `classes.js`, `LootSystem.js`, `config.js`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `InteractionSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09615384615384616 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `DungeonSystem.js` to `SaveSystem.js`, `main.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `config.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0971322849213691 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `HeroSystem.js` to `$`, `config.js`, `DungeonDetail.js`, `ItemCard.js`, `SkillSystem.js`, `SaveSystem.js`, `DungeonSystem.js`, `LootSystem.js`, `InventoryTab.js`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `DungeonDetail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09747899159663866 - nodes in this community are weakly interconnected._
- **Should `HeroSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05254222901281725 - nodes in this community are weakly interconnected._