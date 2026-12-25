# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 221 files · ~90,810 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1284 nodes · 4665 edges · 39 communities (34 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `155d45e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ZoneSystem.js
- DifficultySystem.js
- icons.js
- main.js
- RoleModal.js
- LootSystem.js
- ItemCard.js
- HeroSystem.js
- SkillSystem.js
- MobRenderer.js
- RelicSystem.js
- Renderer.js
- step3b.test.js
- package.json
- BonusSystem.js
- Sound
- TerrainRenderer.js
- DungeonSystem.js
- SaveSystem.js
- InventorySystem.js
- README.md
- computeHeroStats
- QuestHud.js
- fx.js
- StashSystem.js
- ReforgeSystem.js
- config.js
- dungeonBosses.js
- RNG
- HeroRenderer.js
- balance.js
- Lobby.js
- EnhanceTab.js
- $
- DungeonDetail.js
- ProjectileRenderer.js
- TalentSystem.js
- Renderer
- icons/README.md

## God Nodes (most connected - your core abstractions)
1. `saveGame()` - 52 edges
2. `$` - 51 edges
3. `refreshHeroStats()` - 47 edges
4. `getClass()` - 41 edges
5. `formatNumber()` - 40 edges
6. `loadGame()` - 40 edges
7. `addFloatingText()` - 36 edges
8. `getZone()` - 34 edges
9. `addRing()` - 31 edges
10. `setHtml()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroSystem.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `paragonShare()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/ParagonSystem.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js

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

## Communities (39 total, 5 thin omitted)

### Community 0 - "ZoneSystem.js"
Cohesion: 0.09
Nodes (48): OFFLINE, getChapter(), DUNGEON, canFightBoss(), holdAuto(), pickGoal(), toggleAuto(), updateAutoPilot() (+40 more)

### Community 1 - "DifficultySystem.js"
Cohesion: 0.07
Nodes (57): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, ELITE, ELITE_AFFIXES (+49 more)

### Community 2 - "icons.js"
Cohesion: 0.10
Nodes (50): Grafica (tema dark fantasy), accent(), art(), disc(), dot(), flat(), glow(), grad() (+42 more)

### Community 3 - "main.js"
Cohesion: 0.07
Nodes (19): setDifficulty(), toggleAutoSalvage(), savePreset(), canOpenStash(), ACTIONS, canvas, game, lastTime (+11 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.20
Nodes (20): PARAGON_UNLOCK_LEVEL, getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), canLearnStar() (+12 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.11
Nodes (29): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, AUTO_SALVAGE_RARITIES, BASE_ROLL, DROP_LIFE, GEAR_PRESETS (+21 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.18
Nodes (25): baseQualities(), clamp01(), getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), applyPreset(), meetsLevel() (+17 more)

### Community 7 - "HeroSystem.js"
Cohesion: 0.05
Nodes (137): Classi e combo, formatNumber(), UNITS, PULL, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT (+129 more)

### Community 8 - "SkillSystem.js"
Cohesion: 0.16
Nodes (28): autoCast(), CAST_ORDER, WANTS, warriorCast(), ARCHER_EFFECTS, CLERIC_EFFECTS, MAGE_EFFECTS, onSetSkill() (+20 more)

### Community 9 - "MobRenderer.js"
Cohesion: 0.21
Nodes (16): drawEliteRing(), drawEliteTag(), drawKing(), drawMob(), drawRatkin(), drawStates(), drawWolf(), ellipse() (+8 more)

### Community 10 - "RelicSystem.js"
Cohesion: 0.14
Nodes (25): pc(), RELIC_DROP, RELIC_GRADES, RELIC_RARITIES, RELICS, withFragmentBonus(), announceTalents(), convertRelics() (+17 more)

### Community 11 - "Renderer.js"
Cohesion: 0.17
Nodes (17): drawAmbientWeather(), drawVignette(), drawArena(), drawHazards(), BEAMS, drawBeam(), drawCombatEffects(), drawDropBadges() (+9 more)

### Community 12 - "step3b.test.js"
Cohesion: 0.06
Nodes (38): dummy(), near(), newGame(), refill(), resetWorld(), restoreRandom(), run(), seedRandom() (+30 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "BonusSystem.js"
Cohesion: 0.23
Nodes (12): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, registerKill(), BONUS_KEYS, collectBonuses(), getAwakeningCount() (+4 more)

### Community 15 - "Sound"
Cohesion: 0.06
Nodes (42): isValidSaveData(), slotKeys(), clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS (+34 more)

### Community 16 - "TerrainRenderer.js"
Cohesion: 0.17
Nodes (18): WORLD_SIZE, roundedRectPath(), drawRuinNode(), drawTent(), getSprite(), registerSprite(), registerSprites(), sprites (+10 more)

### Community 17 - "DungeonSystem.js"
Cohesion: 0.10
Nodes (37): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY, abandonDungeon() (+29 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.05
Nodes (56): Save, SAVE_KEY, SLOT_COUNT, SpatialGrid, getClass(), getXpForLevel(), ITEM_SLOTS, ZONES (+48 more)

### Community 19 - "InventorySystem.js"
Cohesion: 0.16
Nodes (26): addItem(), canAcceptItem(), changed(), equipItem(), getItemPower(), getSalvageValue(), getSellableCommons(), getSellValue() (+18 more)

### Community 21 - "computeHeroStats"
Cohesion: 0.20
Nodes (9): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Stack & Comandi, scaledStats() (+1 more)

### Community 22 - "QuestHud.js"
Cohesion: 0.21
Nodes (11): getQuestDetail(), renderQuestHud(), rewardText(), selectQuestTab(), TABS, detailsHtml(), renderQuestTracker(), state (+3 more)

### Community 23 - "fx.js"
Cohesion: 0.18
Nodes (14): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+6 more)

### Community 24 - "StashSystem.js"
Cohesion: 0.24
Nodes (15): INVENTORY_SIZE, STASH_LEVEL_MARGIN, STASH_SIZE, depositItem(), done(), readStash(), refuse(), STASH_KEY (+7 more)

### Community 25 - "ReforgeSystem.js"
Cohesion: 0.31
Nodes (12): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), toggleLock(), canReforge(), changed(), getReforgeCost() (+4 more)

### Community 26 - "config.js"
Cohesion: 0.13
Nodes (9): CHAPTERS, getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, REFORGE, LIGHTSHIRE, VALSCURA (+1 more)

### Community 29 - "HeroRenderer.js"
Cohesion: 0.57
Nodes (12): drawArcher(), drawCleric(), drawMage(), cape(), circle(), ellipse(), eyes(), glow() (+4 more)

### Community 30 - "balance.js"
Cohesion: 0.13
Nodes (16): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, CRIT_MULT, DAMAGE_ROLL, DEFENSE, ENDGAME (+8 more)

### Community 31 - "Lobby.js"
Cohesion: 0.17
Nodes (19): NAME_MAX, drawHero(), rarityColor(), loop(), drawClassPreview(), drawHeroPreview(), BARS, classButton() (+11 more)

### Community 32 - "EnhanceTab.js"
Cohesion: 0.23
Nodes (17): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance() (+9 more)

### Community 33 - "$"
Cohesion: 0.26
Nodes (20): defenseReduction(), ensureBannerEl(), showBanner(), $, setHtml(), setText(), show(), signatures (+12 more)

### Community 34 - "DungeonDetail.js"
Cohesion: 0.30
Nodes (11): endgameScale(), DUNGEON_MODIFIERS, ATTACK_NAMES, bestOwned(), detailHtml(), lootHtml(), partyHtml(), slotName() (+3 more)

### Community 39 - "ProjectileRenderer.js"
Cohesion: 0.32
Nodes (7): AREAS, disc(), drawAreas(), drawProjectiles(), orb(), SHAPES, zone()

### Community 45 - "TalentSystem.js"
Cohesion: 0.08
Nodes (41): XP_CURVE, CLASS_IDS, CLASSES, HERO, ARCHER_SKILLS, CLERIC_SKILLS, MAGE_SKILLS, SKILL_POWER_PER_LEVEL (+33 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sound` connect `Sound` to `main.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `ZoneSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08834586466165413 - nodes in this community are weakly interconnected._
- **Why does `getClass()` connect `SaveSystem.js` to `ZoneSystem.js`, `LootSystem.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `BonusSystem.js`, `computeHeroStats`, `Lobby.js`, `$`, `DungeonDetail.js`, `TalentSystem.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `DifficultySystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06777493606138107 - nodes in this community are weakly interconnected._
- **Why does `saveGame()` connect `SaveSystem.js` to `ZoneSystem.js`, `DifficultySystem.js`, `main.js`, `RoleModal.js`, `ItemCard.js`, `HeroSystem.js`, `SkillSystem.js`, `RelicSystem.js`, `Sound`, `DungeonSystem.js`, `InventorySystem.js`, `StashSystem.js`, `ReforgeSystem.js`, `EnhanceTab.js`, `TalentSystem.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09525899912203688 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07073170731707316 - nodes in this community are weakly interconnected._