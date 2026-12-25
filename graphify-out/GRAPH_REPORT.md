# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 306 files · ~135,352 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1815 nodes · 6734 edges · 84 communities (78 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 111 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `99dd479f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- SlotStore.js
- icons.js
- main.js
- RoleModal.js
- LootSystem.js
- ItemCard.js
- shapes.js
- formatNumber
- SaveTransfer.js
- EnhanceTab.js
- Renderer.js
- tappa2-talents.test.js
- package.json
- QuestSystem.js
- RNG
- StashSystem.js
- icons.js
- SaveSystem.js
- balance.js
- README.md
- step6.test.js
- step3.test.js
- fx.js
- RelicSystem.js
- ParagonSystem.js
- AutoPilot.js
- step3b.test.js
- HeroSystem.js
- step9.test.js
- SkillSystem.js
- HeroRenderer.js
- setText
- $
- CombatSystem.js
- tappa2-balance.test.js
- Game
- AutoEquipSystem.js
- balance.js
- Save.js
- ComboSystem.js
- ReforgeSystem.js
- PresetSystem.js
- addRing
- ParrySystem.js
- TalentSystem.js
- dungeons.js
- BatchInventorySystem.js
- InventorySystem.js
- MobRenderer.js
- icons/README.md
- ProjectileSystem.js
- telegraphShapes.js
- config.js
- GameState.js
- SpatialGrid
- tappa1.test.js
- BasicAttack.js
- TelegraphRenderer.js
- DifficultySystem.js
- DungeonRewards.js
- MinionSystem.js
- getZone
- summaryActions.js
- skillMastery/index.js
- Renderer
- TerrainRenderer.js
- BonusSystem.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- VillageRenderer.js
- BuffHud.js
- MapPanel.js
- step2b.test.js
- Game.js
- HeroStats.js
- RuinMobShapes.js
- Tooltip.js
- helpers-tappa2.js
- DungeonSystem.js
- canUpgradeRelic
- step7a-combat.test.js
- Kiting.js
- minionArchetypes.js
- TacticalMapRenderer.js

## God Nodes (most connected - your core abstractions)
1. `$` - 67 edges
2. `saveGame()` - 60 edges
3. `formatNumber()` - 54 edges
4. `refreshHeroStats()` - 52 edges
5. `loadGame()` - 47 edges
6. `getClass()` - 47 edges
7. `addRing()` - 43 edges
8. `addFloatingText()` - 40 edges
9. `refill()` - 39 edges
10. `grad()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Grafica (tema dark fantasy)` --references--> `crestIcon()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/ui/icons.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `paragonShare()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/ParagonSystem.js
- `Grafica (tema dark fantasy)` --references--> `itemIcon()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/ui/icons/itemIcon.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/InventorySystem.js -> zombs-reborn/src/game/RelicSystem.js -> zombs-reborn/src/game/InventorySystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/StashSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/TalentSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SaveSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParagonSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/BuffSystem.js -> zombs-reborn/src/game/HeroStats.js -> zombs-reborn/src/game/BuffSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/CombatEffects.js -> zombs-reborn/src/game/TalentDefense.js -> zombs-reborn/src/game/CombatEffects.js`
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/QuestSystem.js`
- 2-file cycle: `zombs-reborn/src/game/SpawnSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/SpawnSystem.js`
- 2-file cycle: `zombs-reborn/src/game/CombatSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/CombatSystem.js`

## Communities (84 total, 6 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.13
Nodes (14): createBot(), dist(), DT, escape(), playDungeon(), PRIORITY, referenceGame(), scaleGear() (+6 more)

### Community 1 - "SlotStore.js"
Cohesion: 0.44
Nodes (9): ensureIndex(), INDEX_KEY, PRE_7A_KEY, readIndex(), removeSlot(), setActiveSlot(), validSlot(), writeIndex() (+1 more)

### Community 2 - "icons.js"
Cohesion: 0.07
Nodes (78): Grafica (tema dark fantasy), accent(), art(), disc(), dot(), flat(), glow(), grad() (+70 more)

### Community 3 - "main.js"
Cohesion: 0.06
Nodes (10): advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, game, lastTime (+2 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.24
Nodes (12): equipSkill(), canOpenStash(), resetSignatures(), loadoutActions(), lobbyActions(), buildSignature(), renderRoleModal(), selectTab() (+4 more)

### Community 5 - "LootSystem.js"
Cohesion: 0.14
Nodes (23): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, AFFIXES, BASE_ROLL, DROP_LIFE, GEAR_SLOTS, ITEM_LEVEL_SCALING (+15 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.18
Nodes (25): ITEM_LORE, getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), getSetCounts(), canReforge(), getReforgeCost() (+17 more)

### Community 7 - "shapes.js"
Cohesion: 0.25
Nodes (16): volley(), aim(), heal(), nearestMob(), slotHit(), startBuff(), thirdSlotMods(), spawnArea() (+8 more)

### Community 8 - "formatNumber"
Cohesion: 0.23
Nodes (18): formatNumber(), UNITS, endgameScale(), bestOwned(), cpHtml(), lootHtml(), slotName(), statRange() (+10 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.22
Nodes (17): isValidItem(), allKeys(), BACKUP_KEY, fail(), importSave(), isHeroSave(), isObject(), isTappa2Save() (+9 more)

### Community 10 - "EnhanceTab.js"
Cohesion: 0.25
Nodes (16): ENHANCE_COST, AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+8 more)

### Community 11 - "Renderer.js"
Cohesion: 0.13
Nodes (23): drawAmbientWeather(), drawVignette(), drawDodgeFx(), drawParry(), drawArena(), drawHazards(), BEAMS, drawBeam() (+15 more)

### Community 12 - "tappa2-talents.test.js"
Cohesion: 0.13
Nodes (11): newGame(), resetWorld(), at(), questIndex(), { ZONES, ENEMY_TYPES, QUEST_CHAIN, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES }, classGame(), legacyData(), SLOT_KEYS (+3 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "QuestSystem.js"
Cohesion: 0.18
Nodes (20): getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, ZONES, formatLevels(), getQuestGuide(), getQuestTargets() (+12 more)

### Community 15 - "RNG"
Cohesion: 0.06
Nodes (30): RNG, clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY (+22 more)

### Community 16 - "StashSystem.js"
Cohesion: 0.29
Nodes (13): STASH_SIZE, depositItem(), done(), readStash(), refuse(), STASH_KEY, withdrawItem(), writeStash() (+5 more)

### Community 17 - "icons.js"
Cohesion: 0.25
Nodes (15): canEnterDungeon(), isCleared(), isUnlocked(), detailHtml(), drawBossPreview(), partyHtml(), defaultSelection(), expeditionState() (+7 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.14
Nodes (28): sanitizeBestiary(), sanitizeEnhance(), cleanName(), backup3b(), computeSkillRefund(), legacyCost(), migrate3b(), needsMigration3b() (+20 more)

### Community 19 - "balance.js"
Cohesion: 0.13
Nodes (27): CLASS_IDS, ARCHER_BASE, ARCHER_SPECS, ARROW, BOLT, CLERIC_BASE, CLERIC_SPECS, MAGE_BASE (+19 more)

### Community 21 - "step6.test.js"
Cohesion: 0.13
Nodes (13): run(), seedRandom(), dungeonRun(), duel(), ruins(), SLOTS, wear(), attempt() (+5 more)

### Community 22 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 23 - "fx.js"
Cohesion: 0.18
Nodes (14): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+6 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.14
Nodes (19): pc(), RELIC_DROP, RELIC_GRADES, RELIC_RARITIES, RELICS, withFragmentBonus(), normalizeItem(), repairRelic() (+11 more)

### Community 25 - "ParagonSystem.js"
Cohesion: 0.16
Nodes (25): PARAGON_UNLOCK_LEVEL, getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star() (+17 more)

### Community 26 - "AutoPilot.js"
Cohesion: 0.15
Nodes (15): LEVEL_DELTA, canFightBoss(), MOVE_KEYS, pickGoal(), clearOrder(), findTarget(), interact(), INTERACT_RANGE (+7 more)

### Community 28 - "HeroSystem.js"
Cohesion: 0.21
Nodes (16): PULL, absorbWithShield(), pullMobs(), reflectThorns(), updateShield(), updateStatusEffects(), updateComboTimers(), refreshHeroStats() (+8 more)

### Community 29 - "step9.test.js"
Cohesion: 0.10
Nodes (7): sound, click(), el(), elements, roleGame(), defined, legacySave()

### Community 30 - "SkillSystem.js"
Cohesion: 0.05
Nodes (80): AUTO_CAST, SKILL_SCALING, buff(), BUFF_CATEGORY_RANK, BUFFS, getClass(), SKILL_MILESTONES, CLASS_SKILLS (+72 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.10
Nodes (47): CLASSES, isDifficultyUnlocked(), NAME_MAX, add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite() (+39 more)

### Community 32 - "setText"
Cohesion: 0.19
Nodes (14): getQuestDetail(), bestiaryHtml(), tintOf(), pct(), renderQuestHud(), rewardText(), selectQuestTab(), TABS (+6 more)

### Community 33 - "$"
Cohesion: 0.22
Nodes (22): ensureBannerEl(), showBanner(), renderDodgeHud(), $, setHtml(), setText(), show(), signatures (+14 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.19
Nodes (22): SET_TUNING, damageMob(), dropGold(), killMob(), defenseReduction(), levelPenalty(), addDecal(), addFloatingText() (+14 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (13): emptyTalents, near(), restoreRandom(), store, talentState(), CRIT_BRANCHES, DEFENSIVE, HYBRID (+5 more)

### Community 36 - "Game"
Cohesion: 0.20
Nodes (3): toggleRepeat(), Game, saveGame()

### Community 37 - "AutoEquipSystem.js"
Cohesion: 0.33
Nodes (10): Buff, zaino e Auto-Cast, ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor() (+2 more)

### Community 38 - "balance.js"
Cohesion: 0.12
Nodes (15): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, GOLD_GROWTH (+7 more)

### Community 39 - "Save.js"
Cohesion: 0.24
Nodes (8): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), isLegacyTalents(), needsMigrationT2(), listSlots()

### Community 40 - "ComboSystem.js"
Cohesion: 0.15
Nodes (31): COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyState(), burst(), cool(), detonate() (+23 more)

### Community 41 - "ReforgeSystem.js"
Cohesion: 0.25
Nodes (13): affixPool(), rollAffix(), rollAffixes(), findOwnedItem(), holdEntry(), changed(), resolveReforge(), startReforge() (+5 more)

### Community 42 - "PresetSystem.js"
Cohesion: 0.15
Nodes (19): INVENTORY_SIZE, AUTO_SALVAGE_RARITIES, GEAR_PRESETS, ITEM_SLOTS, applyPreset(), savePreset(), bagHtml(), batchHtml() (+11 more)

### Community 43 - "addRing"
Cohesion: 0.13
Nodes (33): ADAPTERS, applyBuff(), compare(), flushBuffs(), listActiveBuffs(), sameMods(), awardPerfectDodge(), checkPerfectDodge() (+25 more)

### Community 44 - "ParrySystem.js"
Cohesion: 0.19
Nodes (20): CRIT_MULT, STAGGER, staggerCapacity(), healHero(), giveShield(), nearestFoe(), resolveParry(), startParry() (+12 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.10
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "dungeons.js"
Cohesion: 0.18
Nodes (8): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY

### Community 47 - "BatchInventorySystem.js"
Cohesion: 0.11
Nodes (35): OFFLINE, holdAuto(), toggleAuto(), autoSelection(), cancelSelection(), findAll(), findInferiorItems(), getSelection() (+27 more)

### Community 48 - "InventorySystem.js"
Cohesion: 0.16
Nodes (24): NEVER_SALVAGE_RARITIES, PROTECTED_RARITIES, record(), store(), addItem(), canAcceptItem(), getItemPower(), getRecycleValue() (+16 more)

### Community 49 - "MobRenderer.js"
Cohesion: 0.22
Nodes (12): ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, drawEliteRing(), drawEliteTag(), drawKing(), drawMob(), drawRatkin() (+4 more)

### Community 51 - "ProjectileSystem.js"
Cohesion: 0.20
Nodes (24): Classi e combo, applyBleed(), applyStun(), arcAttack(), areaAttack(), forEachMobInRadius(), hitMob(), teslaChain() (+16 more)

### Community 52 - "telegraphShapes.js"
Cohesion: 0.24
Nodes (10): ARENA_BUDGET, FAIR_MARGIN, HOSTILE_SHOT, LETHAL_GAP, TELEGRAPHS, arenaCoverage(), arenaPoints(), coversSafeCenter() (+2 more)

### Community 53 - "config.js"
Cohesion: 0.13
Nodes (8): CHAPTERS, DODGE, DUNGEON_BOSSES, MYTHIC_BOSS, REFORGE, LIGHTSHIRE, VALSCURA, ZONE

### Community 54 - "GameState.js"
Cohesion: 0.21
Nodes (19): getChapter(), STARTER_ITEM, createAutoState(), clearBuffs, createBuffState(), setDifficulty(), createDodgeState(), clearEffects() (+11 more)

### Community 56 - "tappa1.test.js"
Cohesion: 0.15
Nodes (8): dummy(), refill(), bare(), fighter(), make(), setPiece(), wear(), gear()

### Community 57 - "BasicAttack.js"
Cohesion: 0.42
Nodes (9): attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), updateBasicAttack(), every() (+1 more)

### Community 58 - "TelegraphRenderer.js"
Cohesion: 0.33
Nodes (8): castBar(), drawDungeonMarks(), drawDungeonTelegraphs(), drawHostileShots(), drawShape(), GLYPHS, stripePattern(), trace()

### Community 59 - "DifficultySystem.js"
Cohesion: 0.15
Nodes (19): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, ENEMY_TYPES, getDifficulty() (+11 more)

### Community 60 - "DungeonRewards.js"
Cohesion: 0.24
Nodes (14): CP_BANDS, MASTERY, defeatSummary(), freeze(), grantRewards(), rollItem(), rollRewardRarity(), runStats() (+6 more)

### Community 61 - "MinionSystem.js"
Cohesion: 0.19
Nodes (19): CLEANSABLE, COOP_MAX, coopSize(), CORROSION, ROLES, soakTowers(), stackMult(), callAdds() (+11 more)

### Community 62 - "getZone"
Cohesion: 0.57
Nodes (7): getQuestExit(), getQuestSpawn(), nearestTo(), dot(), rebuildBackground(), renderMinimap(), getZone()

### Community 63 - "summaryActions.js"
Cohesion: 0.25
Nodes (13): applyAutoEquip(), executeBatchRecycle(), previewBatch(), removable(), closeSummary(), repeatFromSummary(), changed(), equipItem() (+5 more)

### Community 64 - "skillMastery/index.js"
Cohesion: 0.38
Nodes (5): ARCHER_MILESTONES, CLERIC_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 66 - "TerrainRenderer.js"
Cohesion: 0.22
Nodes (10): drawRuinNode(), getSprite(), registerSprite(), registerSprites(), sprites, drawDecals(), drawNode(), drawRoads() (+2 more)

### Community 67 - "BonusSystem.js"
Cohesion: 0.31
Nodes (7): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, registerKill(), BONUS_KEYS, getStars()

### Community 68 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.22
Nodes (8): Architettura dei moduli (`src/`), Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Skill, barra e Parata, Stack & Comandi

### Community 69 - "VillageRenderer.js"
Cohesion: 0.24
Nodes (11): DEFAULT_MAP_THEME, inViewCircle(), roundedRectPath(), drawTent(), drawGate(), drawHouses(), drawMoveMarker(), drawNpcs() (+3 more)

### Community 70 - "BuffHud.js"
Cohesion: 0.23
Nodes (10): updateHud(), active, bonusLines(), buffTooltip(), LABELS, longest, renderBuffHud(), updateSlot() (+2 more)

### Community 71 - "MapPanel.js"
Cohesion: 0.22
Nodes (15): profileOf(), boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels() (+7 more)

### Community 73 - "Game.js"
Cohesion: 0.15
Nodes (24): WORLD_SIZE, updateAutoPilot(), updateBuffs(), ease(), updateDodge(), updateDungeon(), MAX_ENTITY_PAD, moveHero() (+16 more)

### Community 74 - "HeroStats.js"
Cohesion: 0.27
Nodes (7): STAT_CAPS, STAT_INFO, collectBonuses(), getAwakeningCount(), scaledStats(), sumBuffStats(), computeHeroStats()

### Community 75 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 76 - "Tooltip.js"
Cohesion: 0.46
Nodes (7): bindTooltips(), hide(), place(), providers, refreshTooltip(), registerTooltip(), show()

### Community 77 - "helpers-tappa2.js"
Cohesion: 0.38
Nodes (9): arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp(), SEEDS (+1 more)

### Community 78 - "DungeonSystem.js"
Cohesion: 0.24
Nodes (16): clearCommands(), abandonDungeon(), enterDungeon(), fail(), leaveDungeon(), MOVE_KEYS, pauseIfFull(), resetHero() (+8 more)

### Community 79 - "canUpgradeRelic"
Cohesion: 0.48
Nodes (7): canUpgradeRelic(), getRelicUpgradeCost(), relicDescription(), relicEffects(), upgradeRelic(), relicRow(), relicBlock()

### Community 80 - "step7a-combat.test.js"
Cohesion: 0.32
Nodes (3): classGame(), kingDuel(), step()

### Community 81 - "Kiting.js"
Cohesion: 0.50
Nodes (4): DUNGEON, findKitePoint(), isFree(), TURNS

### Community 82 - "minionArchetypes.js"
Cohesion: 0.50
Nodes (3): BOSS_ADDS, MINION_ARCHETYPES, WAVE_ARCHETYPES

### Community 83 - "TacticalMapRenderer.js"
Cohesion: 0.44
Nodes (8): getTacticalMap(), pointsOfInterest(), questMark(), buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getClass()` connect `SkillSystem.js` to `SlotStore.js`, `LootSystem.js`, `ItemCard.js`, `formatNumber`, `SaveTransfer.js`, `icons.js`, `SaveSystem.js`, `balance.js`, `HeroSystem.js`, `HeroRenderer.js`, `$`, `CombatSystem.js`, `Save.js`, `addRing`, `TalentSystem.js`, `ProjectileSystem.js`, `GameState.js`, `BasicAttack.js`, `BonusSystem.js`, `HeroStats.js`, `Kiting.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._
- **Why does `RNG` connect `RNG` to `Renderer.js`, `RelicSystem.js`, `GameState.js`, `TerrainRenderer.js`, `Game.js`, `DungeonSystem.js`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07053429730206313 - nodes in this community are weakly interconnected._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06050420168067227 - nodes in this community are weakly interconnected._
- **Should `LootSystem.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1402116402116402 - nodes in this community are weakly interconnected._
- **Should `Renderer.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12903225806451613 - nodes in this community are weakly interconnected._