# Graph Report - Test_g  (2026-12-25)

## Corpus Check
- 306 files · ~135,352 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1800 nodes · 6683 edges · 84 communities (76 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 111 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `058ccd13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tappa3-dungeon-ui.test.js
- SlotStore.js
- icons.js
- main.js
- RoleModal.js
- items.js
- ItemCard.js
- shapes.js
- DungeonDetail.js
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
- step2b.test.js
- fx.js
- RelicSystem.js
- ParagonSystem.js
- InteractionSystem.js
- step3b.test.js
- HeroSystem.js
- step9.test.js
- SkillSystem.js
- HeroRenderer.js
- config.js
- $
- CombatSystem.js
- tappa2-balance.test.js
- Game
- AutoEquipSystem.js
- balance.js
- Lobby.js
- ComboSystem.js
- AffixSystem.js
- PresetSystem.js
- addRing
- ParrySystem.js
- TalentSystem.js
- MobRenderer.js
- BatchInventorySystem.js
- InventorySystem.js
- AutoPilot.js
- icons/README.md
- ProjectileSystem.js
- LootSystem.js
- MapModel.js
- GameState.js
- Progetto — Idle Action-RPG top-down (ex zombs-reborn)
- tappa1.test.js
- LootFeedSystem.js
- TelegraphRenderer.js
- DifficultySystem.js
- DungeonRewards.js
- WorldSystem.js
- getZone
- DungeonSummaryModal.js
- skillMastery/index.js
- Renderer
- getClass
- BonusSystem.js
- ProjectileRenderer.js
- VillageRenderer.js
- setText
- MapPanel.js
- StashPanel.js
- RuinMobShapes.js
- step3.test.js
- SpatialGrid
- Tooltip.js
- helpers-tappa2.js
- DungeonSystem.js
- CommandQueue.js
- step7a-combat.test.js
- step2a.test.js
- renderUtils.js
- TacticalMapRenderer.js

## God Nodes (most connected - your core abstractions)
1. `$` - 67 edges
2. `saveGame()` - 60 edges
3. `formatNumber()` - 54 edges
4. `refreshHeroStats()` - 52 edges
5. `getClass()` - 47 edges
6. `loadGame()` - 47 edges
7. `addRing()` - 43 edges
8. `addFloatingText()` - 40 edges
9. `refill()` - 39 edges
10. `setHtml()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Architettura dei moduli (`src/`)` --references--> `computeHeroStats()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/HeroStats.js
- `Skill, barra e Parata` --references--> `syncLoadout()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/LoadoutRules.js
- `Regole di bilanciamento (numeri in `data/balance.js`)` --references--> `endgameScale()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/balance.js
- `Classi e combo` --references--> `getClass()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/data/classes.js
- `Classi e combo` --references--> `damageMob()`  [INFERRED]
  zombs-reborn/CLAUDE.md → zombs-reborn/src/game/CombatSystem.js

## Import Cycles
- 2-file cycle: `zombs-reborn/src/game/DungeonSystem.js -> zombs-reborn/src/game/MinionSystem.js -> zombs-reborn/src/game/DungeonSystem.js`
- 2-file cycle: `zombs-reborn/src/game/WorldSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/WorldSystem.js`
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
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ParrySystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SaveSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SetEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/SkillEffects.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/HeroSystem.js -> zombs-reborn/src/game/ZoneSystem.js -> zombs-reborn/src/game/HeroSystem.js`
- 2-file cycle: `zombs-reborn/src/game/LootSystem.js -> zombs-reborn/src/game/QuestSystem.js -> zombs-reborn/src/game/LootSystem.js`
- 2-file cycle: `zombs-reborn/src/data/skillMastery/index.js -> zombs-reborn/src/data/skillMastery/mage.js -> zombs-reborn/src/data/skillMastery/index.js`

## Communities (84 total, 8 thin omitted)

### Community 0 - "tappa3-dungeon-ui.test.js"
Cohesion: 0.13
Nodes (14): createBot(), dist(), DT, escape(), playDungeon(), PRIORITY, referenceGame(), scaleGear() (+6 more)

### Community 1 - "SlotStore.js"
Cohesion: 0.41
Nodes (10): cleanName(), ensureIndex(), listSlots(), PRE_7A_KEY, readIndex(), removeSlot(), setActiveSlot(), validSlot() (+2 more)

### Community 2 - "icons.js"
Cohesion: 0.07
Nodes (79): Grafica (tema dark fantasy), accent(), art(), disc(), dot(), flat(), glow(), grad() (+71 more)

### Community 3 - "main.js"
Cohesion: 0.05
Nodes (15): toggleRepeat(), advance(), FIXED_DT, MAX_FRAME_DT, MAX_SUBSTEPS, ACTIONS, canvas, game (+7 more)

### Community 4 - "RoleModal.js"
Cohesion: 0.26
Nodes (10): PARAGON_UNLOCK_LEVEL, resetSignatures(), lobbyActions(), buildSignature(), renderRoleModal(), selectTab(), signature(), TABS (+2 more)

### Community 5 - "items.js"
Cohesion: 0.15
Nodes (12): DUNGEON_SET_LORE, DUNGEON_SETS, AFFIX_TIERS, BASE_ROLL, DROP_LIFE, ITEM_NAMES, NEVER_SALVAGE_RARITIES, PRECIOUS_DROP_LIFE (+4 more)

### Community 6 - "ItemCard.js"
Cohesion: 0.19
Nodes (23): RELIC_GRADES, getAffixQuality(), getAffixTier(), getItemQuality(), getQualityTier(), scaledStats(), isReforgeable(), meetsLevel() (+15 more)

### Community 7 - "shapes.js"
Cohesion: 0.29
Nodes (14): pullMobs(), volley(), aim(), heal(), nearestMob(), slotHit(), startBuff(), thirdSlotMods() (+6 more)

### Community 8 - "DungeonDetail.js"
Cohesion: 0.19
Nodes (13): endgameScale(), DUNGEON_BOSSES, MYTHIC_BOSS, ITEM_LEVEL_SCALING, ITEM_LORE, bestOwned(), cpHtml(), detailHtml() (+5 more)

### Community 9 - "SaveTransfer.js"
Cohesion: 0.22
Nodes (16): allKeys(), BACKUP_KEY, fail(), importSave(), isHeroSave(), isObject(), isTappa2Save(), isTappa3bSave() (+8 more)

### Community 10 - "EnhanceTab.js"
Cohesion: 0.17
Nodes (24): AWAKENINGS, ENHANCE, getEnhanceCost(), isAwakeningStep(), GEAR_SLOTS, getEnhanceMultiplier(), canEnhance(), enhanceSlot() (+16 more)

### Community 11 - "Renderer.js"
Cohesion: 0.19
Nodes (16): drawAmbientWeather(), drawVignette(), drawDodgeFx(), drawParry(), drawArena(), drawHazards(), BEAMS, drawBeam() (+8 more)

### Community 12 - "tappa2-talents.test.js"
Cohesion: 0.13
Nodes (11): newGame(), resetWorld(), at(), questIndex(), { ZONES, ENEMY_TYPES, QUEST_CHAIN, ITEM_SLOTS, SKILLS, RELICS, BESTIARY, TEXT_STYLES }, classGame(), legacyData(), SLOT_KEYS (+3 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (18): vite, @vitejs/devtools, @vitejs/devtools-rolldown, @vitejs/devtools-vite, devDependencies, vite@^8.4.0, @vitejs/devtools@^0.8.3, @vitejs/devtools-rolldown@^0.8.3 (+10 more)

### Community 14 - "QuestSystem.js"
Cohesion: 0.18
Nodes (15): getRepeatableQuest(), HUNTS, QUEST_CHAIN, QUEST_ITEMS, advance(), checkQuestState(), complete(), getQuestDetail() (+7 more)

### Community 15 - "RNG"
Cohesion: 0.07
Nodes (29): RNG, clean(), getSettings(), read(), reloadSettings(), setSetting(), DEFAULT_SETTINGS, SETTINGS_KEY (+21 more)

### Community 16 - "StashSystem.js"
Cohesion: 0.23
Nodes (14): ITEM_SLOTS, isValidItem(), normalizeItem(), repairRelic(), savePreset(), sanitizeReforge(), readStashRaw(), canOpenStash() (+6 more)

### Community 17 - "icons.js"
Cohesion: 0.29
Nodes (11): canEnterDungeon(), isCleared(), isUnlocked(), drawBossPreview(), defaultSelection(), expeditionState(), panelHtml(), rowHtml() (+3 more)

### Community 18 - "SaveSystem.js"
Cohesion: 0.11
Nodes (34): isValidSaveData(), Save, SAVE_KEY, SLOT_COUNT, slotKeys(), sanitizeBestiary(), profileOf(), sanitizeEnhance() (+26 more)

### Community 19 - "balance.js"
Cohesion: 0.11
Nodes (31): buff(), BUFF_CATEGORY_RANK, BUFFS, CLASS_IDS, CLASSES, ARCHER_BASE, ARCHER_SPECS, ARROW (+23 more)

### Community 21 - "step6.test.js"
Cohesion: 0.13
Nodes (13): run(), seedRandom(), dungeonRun(), duel(), ruins(), SLOTS, wear(), attempt() (+5 more)

### Community 23 - "fx.js"
Cohesion: 0.18
Nodes (14): DAMAGE_TEXT_KINDS, FX, HEAL_TEXT_INTERVAL, MAX_FX, REDUCED_PARTICLE_SIZE, TEXT_POP_TIME, TEXT_STYLES, visibleParticles() (+6 more)

### Community 24 - "RelicSystem.js"
Cohesion: 0.21
Nodes (15): pc(), RELIC_DROP, RELIC_RARITIES, RELICS, withFragmentBonus(), convertRelics(), deliver(), migrate9() (+7 more)

### Community 25 - "ParagonSystem.js"
Cohesion: 0.20
Nodes (21): getXpForLevel(), getParagonResetCost(), getParagonXp(), PARAGON_NODES, PARAGON_XP, pct(), star(), applyXp() (+13 more)

### Community 26 - "InteractionSystem.js"
Cohesion: 0.39
Nodes (8): findTarget(), interact(), INTERACT_RANGE, orderAt(), updateOrder(), useExit(), canCollect(), canTravel()

### Community 28 - "HeroSystem.js"
Cohesion: 0.16
Nodes (23): registerKill(), sumBuffStats(), updateShield(), ease(), updateDodge(), updateDodgeCharges(), computeHeroStats(), refreshHeroStats() (+15 more)

### Community 29 - "step9.test.js"
Cohesion: 0.10
Nodes (7): sound, click(), el(), elements, roleGame(), defined, legacySave()

### Community 30 - "SkillSystem.js"
Cohesion: 0.07
Nodes (64): AUTO_CAST, SKILL_SCALING, SKILL_BY_ID, SPEC_GATES, autoCast(), CAST_ORDER, WANTS, warriorCast() (+56 more)

### Community 31 - "HeroRenderer.js"
Cohesion: 0.17
Nodes (31): add(), drawBuffGround(), drawBuffOver(), drawTrail(), makeSprite(), readVisuals(), ring(), sprite() (+23 more)

### Community 32 - "config.js"
Cohesion: 0.12
Nodes (12): CHAPTERS, DODGE, ELITE, ELITE_AFFIXES, ZONE_FRAGMENTS, REFORGE, LIGHTSHIRE, VALSCURA (+4 more)

### Community 33 - "$"
Cohesion: 0.16
Nodes (30): ensureBannerEl(), showBanner(), $, setHtml(), show(), signatures, renderDungeonHud(), renderDungeonPanel() (+22 more)

### Community 34 - "CombatSystem.js"
Cohesion: 0.14
Nodes (32): formatNumber(), UNITS, SET_TUNING, absorbWithShield(), reflectThorns(), updateStatusEffects(), damageMob(), dropGold() (+24 more)

### Community 35 - "tappa2-balance.test.js"
Cohesion: 0.14
Nodes (13): emptyTalents, near(), restoreRandom(), store, talentState(), CRIT_BRANCHES, DEFENSIVE, HYBRID (+5 more)

### Community 36 - "Game"
Cohesion: 0.18
Nodes (5): OFFLINE, Game, applyOfflineRewards(), computeOfflineRewards(), saveGame()

### Community 37 - "AutoEquipSystem.js"
Cohesion: 0.38
Nodes (9): ARMOR_SLOTS, bestArmor(), bestFor(), EXTRA_SLOTS, pairableSets(), planAutoEquip(), poolFor(), wearable() (+1 more)

### Community 38 - "balance.js"
Cohesion: 0.09
Nodes (19): ASH_MARK, AUTOSAVE_SECONDS, BLEED, CHARGE_IMPACT, DAMAGE_ROLL, DEFENSE, ENDGAME, ENHANCE_COST (+11 more)

### Community 39 - "Lobby.js"
Cohesion: 0.20
Nodes (16): isDifficultyUnlocked(), NAME_MAX, difficultyHtml(), difficultyIcon(), BARS, classButton(), createHtml(), deleteRow() (+8 more)

### Community 40 - "ComboSystem.js"
Cohesion: 0.10
Nodes (44): Classi e combo, COMBO_COOLDOWN, COMBO_STATES, COMBOS, JUDGEMENT, applyBleed(), applyStun(), hitMob() (+36 more)

### Community 41 - "AffixSystem.js"
Cohesion: 0.30
Nodes (12): AFFIXES, affixPool(), baseQualities(), clamp01(), rollAffix(), rollAffixes(), canReforge(), changed() (+4 more)

### Community 42 - "PresetSystem.js"
Cohesion: 0.20
Nodes (16): INVENTORY_SIZE, AUTO_SALVAGE_RARITIES, GEAR_PRESETS, RARITIES, bagHtml(), batchHtml(), salvageFilters(), toggle() (+8 more)

### Community 43 - "addRing"
Cohesion: 0.13
Nodes (34): ADAPTERS, applyBuff(), compare(), flushBuffs(), listActiveBuffs(), removeBuff(), sameMods(), updateBuffs() (+26 more)

### Community 44 - "ParrySystem.js"
Cohesion: 0.20
Nodes (19): CRIT_MULT, staggerCapacity(), healHero(), giveShield(), nearestFoe(), resolveParry(), startParry(), applySelf() (+11 more)

### Community 45 - "TalentSystem.js"
Cohesion: 0.11
Nodes (49): getTalentPointsForLevel(), TIER_GATES, canRefundNode(), createTalentState(), describe(), gateMet(), hasParent(), isTreeStateValid() (+41 more)

### Community 46 - "MobRenderer.js"
Cohesion: 0.23
Nodes (12): drawEliteRing(), drawEliteTag(), drawKing(), drawMob(), drawRatkin(), drawStates(), drawWolf(), ellipse() (+4 more)

### Community 47 - "BatchInventorySystem.js"
Cohesion: 0.27
Nodes (15): autoSelection(), cancelSelection(), findAll(), findInferiorItems(), getSelection(), hasSpecialAffix(), includesRare(), isRare() (+7 more)

### Community 48 - "InventorySystem.js"
Cohesion: 0.18
Nodes (21): applyAutoEquip(), executeBatchRecycle(), previewBatch(), removable(), closeSummary(), repeatFromSummary(), changed(), equipItem() (+13 more)

### Community 49 - "AutoPilot.js"
Cohesion: 0.27
Nodes (12): holdAuto(), MOVE_KEYS, toggleAuto(), pushCommand(), dodgeDirection(), bindInputs(), handleKey(), handleWorldClick() (+4 more)

### Community 51 - "ProjectileSystem.js"
Cohesion: 0.18
Nodes (24): PULL, attackReach(), getAttack(), isHoldingFire(), isRanged(), PROJECTILE_COLORS, shoot(), updateBasicAttack() (+16 more)

### Community 52 - "LootSystem.js"
Cohesion: 0.33
Nodes (12): addItem(), canAcceptItem(), isKept(), isProtected(), createItem(), dropItem(), dropLoot(), isJackpot() (+4 more)

### Community 53 - "MapModel.js"
Cohesion: 0.42
Nodes (11): formatLevels(), getTacticalMap(), pointsOfInterest(), questMark(), getQuestGuide(), getQuestTargets(), objectives(), places() (+3 more)

### Community 54 - "GameState.js"
Cohesion: 0.23
Nodes (19): getChapter(), ZONES, createAutoState(), clearBuffs, createBuffState(), setDifficulty(), clearEffects(), createEnhanceState() (+11 more)

### Community 55 - "Progetto — Idle Action-RPG top-down (ex zombs-reborn)"
Cohesion: 0.20
Nodes (9): Architettura dei moduli (`src/`), Buff, zaino e Auto-Cast, Convenzioni rigorose, graphify, Il gioco, Progetto — Idle Action-RPG top-down (ex zombs-reborn), Regole di bilanciamento (numeri in `data/balance.js`), Skill, barra e Parata (+1 more)

### Community 56 - "tappa1.test.js"
Cohesion: 0.15
Nodes (8): dummy(), refill(), bare(), fighter(), make(), setPiece(), wear(), gear()

### Community 57 - "LootFeedSystem.js"
Cohesion: 0.36
Nodes (8): RARITY_ORDER, isUpgrade(), FEED, merge(), push(), pushCurrency(), pushItem(), updateLootFeed()

### Community 58 - "TelegraphRenderer.js"
Cohesion: 0.33
Nodes (8): castBar(), drawDungeonMarks(), drawDungeonTelegraphs(), drawHostileShots(), drawShape(), GLYPHS, stripePattern(), trace()

### Community 59 - "DifficultySystem.js"
Cohesion: 0.21
Nodes (14): ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, BOSS_FRAGMENT_MULT, BOSS_TIER, DIFFICULTIES, DIFFICULTY_BY_ID, ENEMY_TYPES, getDifficulty() (+6 more)

### Community 60 - "DungeonRewards.js"
Cohesion: 0.21
Nodes (16): CP_BANDS, MASTERY, defeatSummary(), freeze(), grantRewards(), record(), rollItem(), rollRewardRarity() (+8 more)

### Community 61 - "WorldSystem.js"
Cohesion: 0.06
Nodes (52): WORLD_SIZE, CLEANSABLE, COOP_MAX, coopSize(), CORROSION, ROLES, soakTowers(), stackMult() (+44 more)

### Community 62 - "getZone"
Cohesion: 0.54
Nodes (7): canFightBoss(), pickGoal(), getQuestSpawn(), dot(), rebuildBackground(), renderMinimap(), getZone()

### Community 63 - "DungeonSummaryModal.js"
Cohesion: 0.44
Nodes (8): findOwnedItem(), cardHtml(), causeText(), html(), inferiorDrops(), rank(), status(), formatStat()

### Community 64 - "skillMastery/index.js"
Cohesion: 0.33
Nodes (6): ARCHER_MILESTONES, CLERIC_MILESTONES, SKILL_MILESTONES, upgrade(), MAGE_MILESTONES, WARRIOR_MILESTONES

### Community 66 - "getClass"
Cohesion: 0.29
Nodes (12): getClass(), CLASS_SKILLS, LOADOUT_SIZE, branchPoints(), createLoadout(), isSkillUnlocked(), sanitizeLoadout(), syncLoadout() (+4 more)

### Community 67 - "BonusSystem.js"
Cohesion: 0.22
Nodes (12): BESTIARY, BESTIARY_MASTERY, BOSS_TIERS, COMMON_TIERS, ITEM_SETS, BONUS_KEYS, collectBonuses(), getAwakeningCount() (+4 more)

### Community 68 - "ProjectileRenderer.js"
Cohesion: 0.28
Nodes (7): AREAS, disc(), drawAreas(), drawProjectiles(), orb(), SHAPES, zone()

### Community 69 - "VillageRenderer.js"
Cohesion: 0.18
Nodes (16): roundedRectPath(), drawRuinNode(), drawTent(), getSprite(), drawDecals(), drawNode(), drawRoads(), rebuildTerrainCache() (+8 more)

### Community 70 - "setText"
Cohesion: 0.15
Nodes (20): holdEntry(), getXpProgress(), updateHud(), active, bonusLines(), buffTooltip(), LABELS, longest (+12 more)

### Community 71 - "MapPanel.js"
Cohesion: 0.24
Nodes (13): boxesOverlap(), candidates(), clamp(), labelSize(), LAYOUT_SIZE, layoutLabels(), buildMapLabels(), percent() (+5 more)

### Community 72 - "StashPanel.js"
Cohesion: 0.46
Nodes (7): STASH_SIZE, readStash(), grid(), keyOf(), preview(), renderStashPanel(), selectStashItem()

### Community 73 - "RuinMobShapes.js"
Cohesion: 0.54
Nodes (7): blob(), drawCultist(), drawGuardian(), drawLord(), drawRaider(), poly(), RUIN_SHAPES

### Community 74 - "step3.test.js"
Cohesion: 0.25
Nodes (3): skillKeys, sound, store

### Community 76 - "Tooltip.js"
Cohesion: 0.46
Nodes (7): bindTooltips(), hide(), place(), providers, refreshTooltip(), registerTooltip(), show()

### Community 77 - "helpers-tappa2.js"
Cohesion: 0.38
Nodes (9): arena(), average(), BENCH_BAR, benchGame(), damageRun(), measureDps(), measureEhp(), SEEDS (+1 more)

### Community 78 - "DungeonSystem.js"
Cohesion: 0.13
Nodes (25): DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_ENEMIES, DUNGEON_MODIFIERS, DUNGEON_REWARDS, EXPEDITION_BY_ID, EXPEDITION_MODES, EXPEDITIONS, PARTY (+17 more)

### Community 79 - "CommandQueue.js"
Cohesion: 0.40
Nodes (5): BUFFER_MS, HANDLERS, LOCAL_HERO, processCommands(), sameIntent()

### Community 80 - "step7a-combat.test.js"
Cohesion: 0.32
Nodes (3): classGame(), kingDuel(), step()

### Community 83 - "TacticalMapRenderer.js"
Cohesion: 0.80
Nodes (5): buildBackground(), circle(), drawArea(), drawHeroMarker(), renderTacticalMap()

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sound` connect `RNG` to `main.js`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `tappa3-dungeon-ui.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._
- **Why does `formatNumber()` connect `CombatSystem.js` to `RoleModal.js`, `ItemCard.js`, `DungeonDetail.js`, `EnhanceTab.js`, `ParagonSystem.js`, `HeroSystem.js`, `SkillSystem.js`, `$`, `AutoEquipSystem.js`, `Lobby.js`, `PresetSystem.js`, `addRing`, `InventorySystem.js`, `LootSystem.js`, `DungeonSummaryModal.js`, `setText`, `DungeonSystem.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `icons.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07194498324810439 - nodes in this community are weakly interconnected._
- **Why does `$` connect `$` to `main.js`, `RoleModal.js`, `RNG`, `icons.js`, `ParagonSystem.js`, `step9.test.js`, `SkillSystem.js`, `HeroRenderer.js`, `Lobby.js`, `TalentSystem.js`, `DungeonSummaryModal.js`, `BonusSystem.js`, `setText`, `MapPanel.js`, `StashPanel.js`, `Tooltip.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05365853658536585 - nodes in this community are weakly interconnected._
- **Should `tappa2-talents.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13405797101449277 - nodes in this community are weakly interconnected._