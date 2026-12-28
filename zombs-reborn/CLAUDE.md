# Progetto — Idle Action-RPG top-down (ex zombs-reborn)

## Stack & Comandi
- **Stack**: Vanilla JavaScript (ES Modules), Vite, HTML5 Canvas 2D, UI DOM/CSS.
- **Dev server**: `npm run dev`
- **Test headless**: `npm test` (`node:test`, cartella `tests/`)
- **Build produzione**: `npm run build` (eseguire sempre dopo modifiche strutturali per verificare che non ci siano import rotti).
- **Server co-op**: `npm run server` (porta `PORT` o 8787; serve anche `dist/`). Prova col server vero: `npm run build && npm run smoke:coop`. Schermate 1280×720 e sovrapposizioni HUD: `node tools/coop-visual.mjs <cartella>` (usa Chrome, o la variabile `CHROME`); regioni ed Eventi di Zona (Solo e Duo col server vero) `tools/world-visual.mjs` (`ONLY=eventi`, `ONLY=regioni` o `SCENE=<nome>` per una parte sola), Sopravvivenza/Destrieri/Combo `tools/fase2-visual.mjs`, mob di bioma/dungeon/ingressi `tools/fase3a-visual.mjs`, VFX/Parate/preavvisi/drag-and-drop `tools/polish-visual.mjs` (con `SOLO=1` solo il trascinamento), gear e Guardaroba `tools/gear-visual.mjs`. Tavole delle skill a tempo imposto (firme, effetti ridotti, temi, partita, vista del compagno in Duo): `node tools/skill-visual.mjs <cartella> [firme|temi|partita|duo|<skill>,…]`, non serve la build; palco condiviso in `tools/skill-stage.mjs`. Danno per lancio di ogni skill: `tools/skill-bench.mjs`. Esplorazione, obiettivi e AI anti-kite, con sovrapposizioni HUD e tempo per fotogramma: `node tools/explore-ai-visual.mjs <cartella> [scena,…]` (scene: `sopravvivenza`, `tracker`, `nebbia`, `spedizione`, `cariche`, `incantatori`, `branco`, `elite`, `duo`, `tempi`), non serve la build. Colpi subiti da chi gira in tondo, inverte o scappa dritto: `tools/kite-bench.mjs`. Durata della strada 1→30, tetto Enhance ed entrate orarie (eroe in AFK): `node tools/progress-bench.mjs [strada|oro|all] [--seed N]`. Mappa Mondo, Stalla, tetto Enhance e fuga a 1280×720: `npm run build && node tools/pacing-visual.mjs <cartella>`.

## Co-op: avvio e pubblicazione
1. **Render Free (senza carta)**: fai commit e push su GitHub; su render.com scegli *New → Blueprint* e il repository (legge `render.yaml` nella radice): l'indirizzo `https://….onrender.com` è già gioco e server.
2. Dopo un periodo fermo il server dorme: il primo accesso mostra «Avvio server in corso» per 30–60 s e riprova da solo.
3. **Test sul PC**: `npm run server` in un terminale e `npm run dev` in un altro (il client usa `ws://localhost:8787`); due finestre del browser.
4. **Con un amico senza deploy**: `npm run build && npm run server`, poi `cloudflared tunnel --url http://localhost:8787` e condividi l'indirizzo `https://….trycloudflare.com`.
5. Client altrove (hosting statico): `VITE_COOP_WS_URL=wss://…` alla build, oppure `?ws=wss://…` o «Server avanzato» nella lobby (resta salvato in `localStorage`).

## Il gioco
Idle Action-RPG stile *Mini Legion* / *Outland*: fino a **4 eroi** in slot separati (Guerriero, Mago, Arciere, Chierico) scelti dalla Pre-Home, uno alla volta in Solo, sul mondo aperto di **Aldemara** (5 regioni collegate da varchi: Lightshire Lv. 1–7, Rovine di Valscura 7–13, Deserto Cremisi 13–19, Tundra Glaciale 19–25, Terre Ossidiana 25–30, in quest’ordine; Portali di Aldemara da scoprire e 3 Draghi Elementali come Boss Mondiali), controllo manuale (WASD/Frecce per muoversi, clic sinistro solo su nemici, drop e NPC) più modalità AFK, mob con respawn continuo, Campagna a Pietre Miliari, Eventi di Zona e Taglie con Forziere della Gilda, Campo Base condiviso tra gli slot (Falò, Forgia, Bacheca, Altare, Baule, Portale) con Manichino DPS, loot con rarità, spedizioni Active-First (schivata, preavvisi, Stagger, Maestria Attiva), scheda "ROLE" (Equip a paperdoll con 6 pezzi più il 7° slot Reliquia, affissi a tier, set, lucchetto, preset e popup Statistiche, Libro Abilità (barra a 5 skill), Enhance degli slot, Talenti a specializzazione (3 rami, gradi, Keystone) che sbloccano le skill Evolute, Parata attiva, buff e debuff visibili, Stelle Paragon dal Lv. 30; Riforgia affissi), livello massimo 80 con Paragon infiniti in parallelo dal Lv. 30, catalogo di 10 Spedizioni (Singolo Lv. 30–52, In Team Lv. 56–80, sblocco dal Lv. 25) con set e affissi esclusivi, Bestiario, Reliquie Uniche (Grado I→V) da Boss, Élite e Spedizioni, ricompense offline (cap 8h). Difficoltà di campagna (Normale, Eroica, Incubo, Tormento) con nemici Élite, Baule condiviso tra gli slot.

## Architettura dei moduli (`src/`)
- `src/core/` — `format.js` (numeri grandi: 12,4K / 1,2M), `RNG.js`, `Settings.js` (volumi e opzioni grafiche, chiave `idle_rpg_settings_v1`), `Save.js` (localStorage con backup per slot; lo slot 1 usa la chiave storica `idle_rpg_save_v1`), `SpatialGrid.js`.
- `src/data/` — `config.js` (entry point), `balance.js`, `chapters.js`, `zones.js` (barrel; una regione per file in `zones/`), `hero.js`, `enemies.js`, `skills/` (un file per classe: 4 Base + 5 Evolute per ramo; `make.js`, `index.js`), `items.js` (rarità, affissi e tier, set, lore, preset), `statInfo.js`, `enhance.js`, `talents/` (un albero per classe, forma in `talents/index.js`), `buffs.js`, `skillMastery/` (Maestria e Apice delle 16 skill storiche), `milestones.js`, `bounties.js`, `camp.js`, `dummy.js`, `regionBands.js`, `variants.js`, `difficultyThemes.js`, `relics.js`, `classLoot.js` (pesi Smart-Party e implicite), `legendaryPowers.js` (16 Poteri e tarature), `paragon.js`, `bestiary.js`, `dungeons.js` (catalogo spedizioni, premi, co-op), `landscape.js` e `landscape/` (landmark, corsi d'acqua, tane: solo disegno e luoghi), `zoneEvents.js` (tipi, nemici, tarature e premi degli Eventi), `dungeonLayouts.js` (piante multi-sala), `dungeonInteractables.js` (Bauli, Santuari, Guardiano), `dungeonBosses.js`, `dungeonSets.js`, `reforge.js`, `difficulties.js`, `elites.js`, `fx.js` (stili dei numeri ed effetti visivi), `vfx.js` (nomi e durate dei disegni delle skill), `juice.js` (peso dei colpi), `skillSounds.js` (voci delle skill), `settings.js` (valori di base delle Impostazioni), `classes.js` (stat, attacco base e armi per classe), `combos.js`, `gearLooks.js` (fasce, catalogo degli aspetti, soglie aura).
- `src/game/` — Simulazione (nessun accesso a canvas o DOM, tranne `InputSystem.js`, `Renderer.js` e `Sound.js`):
  - `Game.js` (orchestratore), `GameState.js`, `SaveSystem.js`, `OfflineSystem.js`, `SlotStore.js` (indice degli slot, migrazione `pre7a`)
  - `BasicAttack.js` (mischia o proiettile), `ProjectileSystem.js` (`game.projectiles`, `game.areas`), `ComboSystem.js` (stati e detonazioni), `AutoCast.js`, `Kiting.js`
  - `ManualAutoCast.js` (Auto-Cast per singola skill con AFK spento, soglie in `data/autoCast.js`), `ItemScore.js` (CP reale di un equipaggiamento ipotetico), `AutoEquipSystem.js` (solo CP massimo), `BatchInventorySystem.js` (Seleziona Inferiori, Ricicla Tutto)
  - `kits/` — effetti skill di Mago, Arciere, Chierico
  - `skills/` — esecutore delle skill descritte dai dati: `cast.js`, `shapes.js` (forme), `riders.js` (effetti su chi è colpito)
  - `Impacts.js` (`game.impacts`: dove, peso 1–3 e tema di un colpo; solo dati per disegno e rete), `ChargedCast.js` (colpi caricati, `hero.charge`)
  - `LoadoutRules.js` (sblocco e validità della barra), `LoadoutSystem.js` (montare), `SkillScaling.js` (efficacia), `ParrySystem.js`
  - `HeroSystem.js`, `SkillSystem.js`, `SkillEffects.js` (abilità e varianti), `AutoPilot.js`, `CombatSystem.js`, `DamageSystem.js` (formule pure)
  - `MobAI.js`, `MobAttacks.js` (preavvisi a cerchio, cono, linea, anello, mortaio e pozze), `SpawnSystem.js` (scala i nemici per livello), `WorldSystem.js`, `ZoneSystem.js` (zona corrente e viaggio; le zone lasciate restano in `game.zoneState`), `Portals.js` (elenco e pulizia dei Portali), `PortalSystem.js` (scoperta e teletrasporto), `DragonRewards.js` (Sigilli dei Draghi)
  - `AffixSystem.js` (tiri, qualità e tier derivati dal valore), `PresetSystem.js`
  - `LootSystem.js`, `InventorySystem.js`, `RelicSystem.js` (Reliquie: drop, Grado, effetti), `Migration9.js`
  - `ParagonSystem.js`, `BestiarySystem.js`, `ReforgeSystem.js`
  - `Appearance.js` (aspetto risolto, puro), `WardrobeSystem.js` (sblocchi e Trasmog), `WardrobeSeed.js` (sblocco retroattivo)
  - `ClassLoot.js` (classe delle armi trovate), `ClassFields.js` (validazione di `classId`/implicita/Potere), `LegendaryPowers.js`, `BuffSources.js` (buff ricevuti dai compagni), `TeamEscrow.js` (registro dei prestiti al Baule di Squadra)
  - `DungeonSystem.js` (istanza: mette da parte il mondo della zona corrente in `game.dungeon.world`), `DungeonModifiers.js`
  - `DungeonLayout.js` (geometria, linea di tiro, percorso), `DungeonRooms.js` (risveglio delle sale, barriera, vittoria), `DungeonInteract.js` (Bauli e Santuari)
  - `SetEffects.js` (meccaniche dei Set da spedizione), `Migration6.js`
  - `DifficultySystem.js` (sblocco d'account, fasce regionali, cambio difficoltà), `VariantSystem.js`, `ObeliskSystem.js`, `ThreatSystem.js` (Minaccia e Cacciatore del Vuoto), `EliteSystem.js`, `StashSystem.js` (Baule, chiave `idle_rpg_stash_v1`), `ItemData.js` (validazione degli oggetti salvati), `Migration7b.js`
  - `BonusSystem.js` (somma affissi/set/Risvegli/Stelle/Bestiario, usata da `computeHeroStats`), `CombatEffects.js`
  - `InteractionSystem.js` (ordini da clic), `EnhanceSystem.js`, `TalentSystem.js` (punti, gradi, build), `TalentRules.js` (soglie, genitori, rimborso, testi), `TalentEffects.js` (inneschi per `kind`), `TalentProcs.js` (proc ed eventi), `TalentDefense.js` (scudi e danno subito), `BuffSystem.js`, `HeroStats.js` (`computeHeroStats`), `MigrationTappa2.js`, `MigrationTappa3b.js`, `Migration3b.js`, `Migration4.js`
  - `Effects.js`, `gameUtils.js`, `Sound.js`, `SoundFx.js`, `SoundSkills.js` (voci delle skill e tetto di 6), `soundMix.js` (volumi scelti, come moltiplicatori del mix)
  - `FixedStep.js` (`advance`: passo fisso 1/60, lo usa `main.js`; `Game.update(dt)` resta il singolo passo), `CommandQueue.js` (ordini `{tick, heroId, type, payload}`, buffer 95 ms)
  - `DodgeSystem.js` (schivata, i-frame, cariche, Schivata Perfetta; dati in `data/dodge.js`)
  - `TelegraphSystem.js` (preavvisi, pozze, dardi nemici), `telegraphShapes.js` (collisioni e ArenaBudget), `BossDirector.js`, `MinionSystem.js`, `StaggerSystem.js`
  - `RunMetrics.js` (tempo attivo, Maestria), `DungeonRewards.js` (premi e `game.dungeonSummary`), `LootFeedSystem.js`
  - `SaveTransfer.js` (esporta/importa 4 slot, indice e Baule; copia in `idle_rpg_import_backup`)
  - `CombatEvents.js` (`emitCombatEvent`: unico punto per uccisioni, schivate, parate, interruzioni, spedizioni, obelischi), `MilestoneSystem.js`, `BountySystem.js`, `ObjectiveGuide.js` (obiettivo dell'AFK), `CampaignGuide.js` (meta della Campagna per il giocatore), `ExploreSystem.js` (nebbia), `HeroTrack.js` (corsa recente e previsione), `MobMoves.js` (mosse anti-kite, dati in `data/mobMoves.js`), `BountyGuide.js` (dove si completa la Taglia in evidenza), `ZoneEventSystem.js`, `ZoneEventState.js`, `ZoneEventRewards.js`, `AccountStore.js` (Campo Base, chiave `idle_rpg_camp_v1`), `MigrationTappa4.js`, `CampSystem.js`, `ForgeSystem.js`, `AltarSystem.js`, `DummySystem.js`, `DpsMeter.js`, `MapModel.js` (Mappa Tattica, tasti M/N), `VisualFx.js` (effetti solo visivi in `game.fx`, con generatore proprio: non usare `Math.random` né `game.particles`, sposterebbero le simulazioni con seed)
- `src/game/render/` — orchestrato da `Renderer.js`: `TerrainRenderer.js`, `VillageRenderer.js`, `HeroRenderer.js`, `MobRenderer.js`, `EffectsRenderer.js`, `MinimapRenderer.js`, `AtmosphereRenderer.js`, `DungeonRenderer.js`, `RuinsRenderer.js` (colonne, macerie, tende), `RuinMobShapes.js`, `FxRenderer.js` (effetti e numeri), `TacticalMapRenderer.js`, `renderUtils.js`, `ProjectileRenderer.js`, `SkillVfxRenderer.js` (disegni delle skill: elenco in `vfx/registry.js`, pennelli in `vfx/brush.js`, firme in `vfx/signatures/`, un file per classe più la Meteora), `juice.js` (fermo immagine, spinta, frammenti, numeri), `ParryRenderer.js`, `DodgeFxRenderer.js`, `TelegraphRenderer.js`, `BuffAuraRenderer.js` (aure, orbitali, scie), `CampRenderer.js` (stazioni e Manichino), `WaypointRenderer.js` (Portali), `FogRenderer.js` (nebbia sulle mappe e velo sulle sale), `ObjectiveArrow.js` (freccia della Campagna), `world/` (terreno: bioma, strade, acqua, piazze, tane), `LandmarkRenderer.js`, `ZoneEventRenderer.js`, `mapIcons.js`, `DragonShapes.js` (riserva vettoriale dei Draghi), `DifficultyScenery.js`, `VariantOrnaments.js`, `fxFilters.js` (numeri di danno ed effetti ridotti), `SpriteRegistry.js` (disegni vettoriali di riserva), `heroes/` (modelli eroe di riserva, registrati in `HERO_SHAPES`), `HeroSprite.js`, `HeroLayers.js` (aspetto e strati dell'eroe), `GearAuraRenderer.js`, `MobSprite.js` (nemici a sprite), `MobStatus.js` (stati, barre, nomi, Élite), `campStage.js`, `art/` (sorgenti SVG), `sprites/` (cache, disegno, animazioni, terreno) — vedi «Sprite».
- `src/coop/` — simulazione di squadra, headless: `CoopGame.js` (estende `Game`; i campi per eroe di `HeroContext.js` si scambiano con `party.runAs`), `PartyHooks.js` (`game.party`, assente in Solo), `Aggro.js`, `Support.js`, `LevelSync.js`, `Revive.js`, `CoopRewards.js`, `CoopDungeon.js`, `LagComp.js`, `HeroImport.js` (sanificazione), `TeamBuffs.js`, `Teleport.js` (TP sull'alleato).
- `src/net/` — protocollo, trasporti (WebSocket e in memoria), snapshot delta, predizione, interpolazione, `ClientSession.js`, `CoopView.js`/`ViewState.js` (vista che non salva mai), `applyRewards.js` (premi sul profilo, poi `saveGame`).
- `server/` — Node + `ws` autoritativo: `Rooms.js` (stanze, senza socket), `Room.js`, `RoomSim.js`, `InputBuffer.js`, `teamStash.js`, `socket.js`, `http.js`. Dati in `data/coopMechanics.js` e `data/coopNet.js`.
- `src/ui/` — HUD DOM orchestrato da `src/main.js`: `HeroHud.js`, `SkillHud.js`, `QuestHud.js`, `RoleModal.js` (guscio dei tab; contenuti in `role/`), `role/WardrobeSection.js` e `role/wardrobeActions.js` (Guardaroba, dentro la scheda Equip), `ItemCompare.js` e `StatsPopup.js` (overlay, stato in `game.overlay`), `HeroPreview.js`, `MenuBar.js`, `Panels.js`, `Banner.js`, `BestiaryTab.js`, `MapPanel.js`, `WorldMap.js` (scheda Mondo), `DungeonPanel.js`, `DungeonHud.js`, `Toast.js`, `QuestTracker.js` (espanso/compatto in `questTrackerState.js`), `mapLayout.js` (etichette senza sovrapposizioni), `StashPanel.js`, `BuffHud.js`, `DodgeHud.js`, `LootFeedHud.js`, `DungeonSummaryModal.js`, `summaryActions.js`, `Tooltip.js`, `TalentGraphLayout.js`, `buildActions.js`, `loadoutActions.js`, `SkillTooltip.js`, `DifficultySelector.js`, `BountyList.js`, `ThreatHud.js`, `DummyPanel.js`, `camp/` (finestra delle stazioni e `campActions.js`), `dungeon/DungeonDetail.js`, `dom.js`, `icons.js` (barrel di `icons/`), `settings/` (pannello Impostazioni), `previews.js` (canvas animati), `lobby/` (Pre-Home e creazione eroe), `styles/`.
  - Tasti mappa/audio: M Mappa Tattica (scheda Zona), N Mappa del Mondo, U audio.
  - I clic passano da un unico listener su `#hud`: aggiungi `data-action` al pulsante e la voce in `ACTIONS` di `main.js`.

## Sopravvivenza, Destrieri, Combo
- **Sopravvivenza** (`data/survival.js`, `SurvivalSystem.js`, `ui/SurvivalHud.js`): `game.survival` 0..100 sul proprio slot, +25% XP, +30% Magic Find, +20% Oro al massimo, Élite ×1,10 relativo (la Normale resta senza). Cresce solo con `game.survivalOn` (acceso da `main.js` e `server/RoomSim.js`: i `Game` headless e i golden restano senza), AFK spento e input manuale negli ultimi 10 s (`game.lastManualInput`; in co-op lo segnano i comandi in `CoopCommands.js`). Morte Solo, dissanguamento e Campo con R → 0; rianimato → 50%.
- **Destrieri** (`data/mounts.js`, `MountSystem.js`, `render/MountRenderer.js`, `ui/camp/StablePanel.js`): tasto H, proprietà d'account (`camp.mounts`), 4 destrieri da comprare alla Stalla di Lightshire (`camp.stable`, `FACILITIES`, non è una stazione a livelli): requisito dell'eroe che compra, Oro e Sigilli, gli altri eroi lo montano dal Lv. 1. Velocità per destriero da ×1,55 (×1,65 su strada) a ×1,78 (×1,90). `mounts.seeded` (facoltativo) segna che gli sblocchi delle regole vecchie sono già stati registrati (`seedMounts`). In sella niente attacco automatico né Auto-Cast; skill, schivata, attacco ordinato e colpi diretti fanno scendere (dopo un colpo 2,5 s d'attesa); Dungeon e `DOWNED` la vietano. La velocità passa da `moveSpeed(game)`, anche nella predizione.
- **Combo** (`data/comboChains.js`, `ComboRules.js`, `ComboChain.js`): 2 catene da 2–3 skill in `game.skillCombos`, tasti Q/T, passo 0,28 s, attesa massima 1,5 s; Schivata e Parata a mano la annullano. Catena completa: rimborso 12% del Mana, ultima skill +10% (ogni effetto deve usare la `power` ricevuta). Diverse da `ComboSystem.js` (stati e detonazioni).
- Protocollo co-op `PROTOCOL` 9 (`g.ze` = evento di zona `{k, i, s, d, p, n}`: tipo, luogo, stato, scadenza in tick, avanzamento, obiettivo; la card di stanza porta `look`, l'aspetto codificato): `sk` (sacco: oro, ◆, oggetti, Sigilli), `sv` (Sopravvivenza), `mt` (destriero), `cc` (ricariche delle combo), `pa` = `[skill, scadenza, finestra]` della Parata (0 se assente), `v` = `vfx` di proiettili e aree (anche in coda agli effetti `r` e `s`, prima del flag alleato); `ar[].w` = attesa di un colpo annunciato, `h[].cg` = `[skill, scadenza, durata]` del colpo caricato, effetti `i` (impatto: posizione, raggio, peso, tema) e `k` (uccisione), `snd` = `[nome, 1 se di un alleato]` filtrato entro `NET.hearRadius`; in spedizione `br` (barriera), `ch` (Bauli), `sh` (Santuario).

## Grafica (tema dark fantasy)
- Colori, cornici, pulsanti e font stanno in `ui/styles/theme.css`: usare i token (`--obsidian`, `--bronze`, `--gold`, `--font-display`…), non colori scritti a mano.
- Icone illustrate 64×64: `art()`/`shape()` di `icons/base.js`, gradienti solo in `icons/defs.js` (inseriti una volta in pagina da `main.js`). `UI_SVGS` e `BEAST_SVGS` restano glifi lineari.
- Nei componenti si usano `itemIcon`, `skillIcon`, `relicIcon`, `crestIcon`, `difficultyIcon` (rispettano i PNG di `public/assets/icons/`, vedi il README lì).
- Un nuovo Set, slot, skill, Reliquia o spedizione richiede la sua icona: lo verifica `tests/step8.test.js`.
- Le opzioni grafiche agiscono solo sul disegno: non cambiare la creazione di particelle o numeri (sposterebbe `Math.random`).

## Profili visivi: terreno, luce e atmosfera
- Dati in `data/sceneLooks.js`: `SCENE_LOOKS` per regione (oggi Lightshire e Deserto), `DUNGEON_LOOKS` per spedizione (oggi solo `crypt`). `sceneLook(game)` (`render/scene/index.js`) restituisce il profilo o `null`; **`null` = disegno classico, invariato**. Una regione nuova = una voce di dati (più una trama in `scene/textures.js` se non è erba o sabbia).
- `render/scene/ground.js` cuoce tutto nel canvas del terreno: trame, bordi sfumati, acqua, piazze e ombre. Gli sprite che arrivano dopo fanno rifare la cottura una volta sola (`rebakeAt`). Casualità solo da `RNG.fork`.
- Luce sempre da in alto a sinistra, come negli sprite. Ciò che si muove usa `groundShadow` (`scene/shadows.js`), mai un'ellisse a mano; `setLight` vale per un fotogramma, così le anteprime restano classiche.
- `scene/glow.js` (aloni `lighter` pre-generati) e `scene/ambience.js` (nuvole, chiome, polline, velatura, refoli) passano **prima** dei bordi dei preavvisi.
- Spedizione al buio (`scene/darkDungeon.js`): scena → lightmap in `multiply` a 1/4 dello schermo (`lightmap.js`) → aloni → colpi ed effetti → bordi dei pericoli → barre, nomi, targhette. Il fondo `ambient` non è mai nero.
- Un pericolo a terra nuovo va in `hazardList` (`scene/hazards.js`): da lì nascono sia il foro nel buio sia il bordo ripassato. Senza, al buio non si legge.
- Luci in `dungeonLights.js`, torce ricavate dalla pianta in `torches.js` (4 bracieri nelle sale tonde, Sala Boss compresa). Niente luci dalle sale ignote.
- `reducedFx` spegne nuvole, refoli, polline, ondeggiamento, tremolio e lampi; restano trame, ombre, luci fisse, buio, fori e bordi.
- Controllo a vista: `node tools/visual-slice-shots.mjs <cartella> [gruppo|scena,…]`, `--look=off` per il disegno classico, `--diff <A> <B>` per i pixel; `tempi [--size=1920x1080]` per i fotogrammi (col limite dello schermo: senza, la coda della GPU crea scatti finti). Test: `tests/visual-slice.test.js`, `tests/visual-dark.test.js`.

## Sprite (mondo di gioco)
- I sorgenti sono stringhe SVG pure in `render/art/` (si importano in Node): `bible.js` (contorno `#14141c`, `cel()` a 2 toni, tinte di rarità, `doc()` con `width`/`height` espliciti), `manifest.js` + `mobManifest.js` + `worldManifest.js` (chiave → disegno, misura, punto d'appoggio, opzioni), poi `heroes/`, `mobs/`, `bosses/`, `camp/`, `world/`.
- `sprites/SpriteCache.js`: un raster per chiave e variante (più la maschera bianca del flash), solo alla prima richiesta. Senza DOM restituisce `null` e si usa il disegno vettoriale: ogni renderer deve tenere la riserva.
- Vista 3/4 in piedi, specchiata: la variante `west` inverte solo ombre e gradienti, così la luce resta a sinistra.
- Nel loop di disegno niente SVG da interpretare, `shadowBlur` o `Math.random` (aloni: chiave `fx/halo`). La memoria del disegno (lato, movimento) sta in `WeakMap` del renderer, mai nello stato.
- Chiavi nemico: `def.sprite`, `def.archetype`, `def.id`, `boss_<spedizione>`. Un nemico, una variante, un Boss o una stazione nuovi richiedono il loro sprite: lo verifica `tests/tappa5a-sprites.test.js`.
- PNG opzionali: `public/assets/sprites/<chiave>.png` (es. `mob/wolf.png`), sostituiscono l'SVG.
- Controllo visivo: `npm run dev` e `/tools/sprite-gallery.html` (`?page=mobs`, `?page=world`).

## Gear visibile e Guardaroba
- L'eroe è a strati: mantello, corpo, testa o elmo, mano secondaria, arma (`art/heroManifest.js`, disegni in `art/heroes/`). La rarità decide tinta e sagoma dell'arma, il livello dell'oggetto la fascia (1/10/25/40/60); i 7 Set hanno elmo, spallacci e mantello propri. L'aura (+5/+8/+10) segue il potenziamento dello slot.
- Il disegno legge solo `lookFor(game)`: `game.look` se c'è (alleati, anteprime), altrimenti `resolveAppearance` su equip, `enhance` e `transmog`. Il Trasmog non tocca mai statistiche, set o combattimento.
- Sblocchi d'account (`camp.wardrobe`), scelta per eroe (`game.transmog`, bloccata in Spedizione). Un punto nuovo che consegna oggetti passa da `addItem`/`pushItem`; sul server (`game.party`) non si annota: lo fa il client in `applyRewards`.
- Un Set, una classe o una fascia nuovi richiedono i loro disegni: lo verifica `tests/tappa5a-sprites.test.js`. Controllo visivo: galleria `?page=gear` (`&reduced=1`) e `node tools/gear-visual.mjs <cartella>`.

## Regole di bilanciamento (numeri in `data/balance.js`)
- Economia: l'Enhance ordinario costa solo Oro; i Frammenti (◆) vanno a Risvegli (+5/+10/+15/+20), Riforgia e Grado delle Reliquie. Il costo dipende solo dallo slot (tabella `ENHANCE.gold` in `data/enhance.js`), il livello dell'eroe solo dal tetto (`ENHANCE.caps`): chi è già oltre tiene il livello ma non sale. Ritarare con `progress-bench`.
- `GEAR_SLOTS` (6) per drop casuali, Enhance e Risvegli; `ITEM_SLOTS` (7, con `relic`) per equip, Baule e preset. Le Reliquie usano un RNG proprio e sono sempre protette.
- Talenti: 1 punto a ogni livello pari fino al 30, poi 15 fino all'80 (30 in tutto). 3 rami da 9 nodi per classe, soglie 0/5/10/15/20, basta un genitore. Un nodo è `effects:[{kind, per, mods}]` in `data/talents/`; un `kind` nuovo ha il suo innesco in `TalentEffects.js`/`TalentProcs.js`/`TalentDefense.js`. `game.talents` è immutabile (`{ranks, choices}`): si sostituisce, non si modifica.
- Testi dei talenti: i numeri tarabili sono modelli `{chiave%}`, mai scritti a mano.
- Il Critico oltre il 75% diventa Danno Critico (1,5×) solo coi nodi `overcap` dei sei rami Crit; il CP non lo conta. Cura in eccesso → scudo al massimo il 35% degli HP. Riduzioni di ricarica piatte su eventi frequenti: sempre con `icd`.
- Bilanciamento Lv. 80 (25+5 contro 0 talenti): DPS puri +65..85% DPS; ibridi +55..73% DPS e +20..42% EHP; difensivi +28..46% DPS e +60..75% EHP. Verificato da `tests/tappa2-balance.test.js` (banco in `tests/helpers-tappa2.js`): ritarare dopo ogni modifica ai numeri.
- Ogni tab di ROLE ha uno scopo unico: Gear/Enhance = numeri, Skill = barra (nessuna scelta di runa: ogni skill ha un solo comportamento), Talenti = specializzazione, Stelle = endgame.
- Danno = Base × (1 + Σ Bonus%) × Skill × Crit × Situazionali: i nuovi bonus percentuali vanno sommati nel bucket, non moltiplicati.
- Difesa iperbolica `DEF / (DEF + 50 + 15 × livello attaccante)`; penalità di livello oltre +3.
- I nemici del dungeon partono da `DUNGEON_ENEMIES` (valori di Lv. 1) sulla curva `1.12^(lv-1)`; ogni spedizione ha `hpMult`/`dmgMult`, da ritarare con le simulazioni in `tests/step6.test.js`. La loro Difesa cresce in modo lineare.
- Oltre il Lv. 30 HP e Attacco di eroe e oggetti seguono `endgameScale` (×1,12 per livello); la Difesa no, o la riduzione tenderebbe al 100%.
- Paragon: quota dell'XP rapportata al Lv. 30 (`paragonShare`). 30→80 vale circa 3 ore di spedizioni con Ripeti.
- Gli affissi `dungeonOnly` escono solo sugli oggetti `fromDungeon`.
- I nemici di zona sono definiti al Lv. 1 e scalati per livello (`ENEMY_LEVEL_GROWTH`, intervallo `levels` di ogni spawn). TTK e boss di Valscura sono verificati in `tests/step4.test.js`. `hpMult` su uno spawn (solo Normale) ritocca un'area: Signore delle Ceneri ×2, primi Bruti della Tundra ×0,7.
- XP delle Pietre Miliari: `xpShare` del livello più basso tra eroe e `xpLevel` (`milestoneXp`), mai oltre un livello. Catena e percorso 1→30 in `tests/pacing-economy.test.js`.
- Velocità ed `xp` dei mob in `enemies.js` valgono all'aperto; le spedizioni tengono i valori in `DUNGEON_ENEMIES`.

- Difficoltà oltre Normale: fasce di livello fisse per area (`data/regionBands.js`, Eroica 30–40 dal Lv. 30 o Drago d'Ossidiana, con `altLevel` 25 per gli eroi di un account che l'ha già; Incubo 41–60; Tormento 61–80); l'eroe non le sposta, salvo "Scala Lightshire a Lv. 80" (Tormento, Lv. 80). `hpMult`/`dmgMult` si verificano in `tests/step7b.test.js`; lo sblocco vale per tutti gli slot dal livello minimo della fascia.
- Varianti, Élite, Obelischi e Cacciatore usano `variantRng(game)`. La Normale non ha tiri in più: lo verifica `tests/tappa4-normal.test.js` contro `tests/fixtures/normal-golden.json` (rigenerare con `UPDATE_GOLDEN=1` solo se la Normale cambia di proposito).
- Un solo Ricicla (Oro + Frammenti), a mano o automatico: niente scelta tra vendere e smontare. Auto-Ricicla: mai Set, Leggendari o bloccati. I 5 Set da Dungeon restano nelle spedizioni.
- Baule: scrivere prima il salvataggio con `stashId`; al caricamento il Baule vince sull'eroe. Il livello richiesto vale solo per i pezzi `fromStash`.

## Mondo, Portali e Draghi
- Una regione = un file in `data/zones/` (l'avamposto si compone con `zones/outpost.js`), più fasce in `regionBands.js`, `chapterId` con i colori in `chapters.js`, sprite dei nodi e dell'NPC. `map: {x, y}` la posiziona sulla Mappa del Mondo.
- Un varco nuovo in una zona esistente non deve spostare ostacoli, spawn o seed: si libera dopo la generazione con `gateTrails`, non con `roads`/`trails`. Lo verifica `tests/s1-regions.test.js`.
- Un Portale nuovo va in `waypoints` del file della zona. Si scopre entro 160 px; `game.discoveredPortals` (default `['lightshire']`) si salva per slot. Il teletrasporto porta solo ai Portali scoperti; a piedi si passa dai varchi.
- Co-op: la scoperta di un eroe vale per tutta la squadra, `discoveredPortals` si unisce (mai sostituzione) e viaggia solo il Leader. La lobby offre le zone che il Leader può raggiungere (`server/settings.js`). Una regione con un Portale già scoperto resta aperta (`canTravel`), anche se le soglie cambiano.
- L'attesa di un Drago è tempo reale d'account (`camp.dragons`, `dragonWait` in `DragonRewards.js`, limitata tra 0 e `respawn`): vale per tutti gli eroi; in co-op i Sigilli si accreditano solo se è scaduta.
- Draghi (`dragon: true` in `enemies.js`, mosse su `MobAttacks.js`): Sigilli, Bestiario e Pietra Miliare vanno a tutti i membri connessi nella zona. Taratura (banco `tests/helpers-dragons.js`) solo sul Guerriero.
- Schermate 1280×720 e sovrapposizioni: `node tools/world-visual.mjs <cartella>`.
- Paesaggio (`data/landscape/`, un file per regione): landmark, corsi d'acqua e tane si disegnano e basta, senza collisioni né tiri: ostacoli e spawn restano identici (`tests/w2-landscape.test.js`). Ogni variazione viene da `RNG.fork`, mai da `Math.random`. Un landmark nuovo sta in un punto libero con ogni seme e richiede il disegno in `art/world/`.

## Eventi di Zona
- Pietra Profanata (25 s nel cerchio), Rituale Élite (abbatti l'Officiante), Imboscata (3 ondate): dati in `data/zoneEvents.js`, luoghi nei landmark con `event`. Una proposta ogni 90 s, si avvia solo a mano (E o clic; in co-op `INTERACT_EVENT`), mai in AFK. Falliscono a tempo scaduto o dopo 10 s senza eroi entro 700 px.
- Si accendono con `game.zoneEventsOn` (`main.js`, `server/RoomSim.js`): i `Game` headless e i golden restano senza. Tiri solo da `RNG(worldSeed).fork`.
- I nemici dell'evento (`def.event`) non danno oro, oggetti né frammenti. Chi cambia il mondo (viaggio, spedizione, difficoltà, menu) chiama `dropZoneEvent`. L'evento non si salva.
- Premio: una volta ogni 10 minuti reali per regione e account (`camp.events` = istante di *fine* attesa), scritto insieme ai Sigilli in `claimZoneEvent`. In attesa la regione non propone nulla in Solo; in squadra si può giocare, e chi è in attesa riceve solo il messaggio coi minuti (`waitMessage`).
- Il server non accredita: manda `{type: 'zoneEvent'}` e paga il client in `applyRewards`; l'oggetto del Rituale passa da `takeItems` (Guardaroba, zaino pieno, Auto-Ricicla).
- Difficoltà: `EVENT_RULES` e `power` per regione; `tests/w2-events.test.js` chiede almeno il 70% di vittorie a ogni classe senza schivate.

## Esplorazione e guida di Campagna
- Nebbia per eroe: `game.explored` (regione → griglia 30×30), salvata in `explored` come base64, facoltativa e senza cambio di schema. Una regione assente o illeggibile riparte da `seedRegion`: tutta svelata se il suo Boss è nel Bestiario, altrimenti area sicura e Portali scoperti.
- Si accende con `game.fogOn` (`main.js`, vista co-op): i `Game` headless e i golden vedono tutto. Copre solo mappa e minimappa, mai il mondo aperto. Un'icona nuova sulle mappe passa da `isKnown`; restano visibili meta della Campagna, Evento e rombo della Taglia.
- Spedizioni: sale e corridoi in `game.dungeonSeen`, solo in memoria. Il velo sta subito sopra il pavimento: nemici e preavvisi non si coprono mai.
- Co-op: la nebbia la calcola il client (`ui/coop/coopExplore.js`) attorno a sé e ai compagni e la scrive sul proprio profilo; il server non la conosce.
- `CampaignGuide.js` è solo per tracker, mappe e freccia; `ObjectiveGuide.js` guida l'AFK e quindi i golden: non unirli. Una Pietra Miliare con un `check` nuovo vuole la sua voce in `GUIDES` (`tests/campaign-guide.test.js`). Anello e freccia pieni = meta, tratteggiato e vuota = allenamento.

## Mosse anti-kite
- `m.kite` conta i secondi di fuga: da 1 s cambiano i lanci degli incantatori (stessa ricarica), da 1,25 s gli altri chiudono la distanza. Mai contro chi è fermo, in mischia, in AFK o in sella. Élite e Veterani, da Eroica, usano il loro repertorio sempre.
- Dati in `data/mobMoves.js`, solo forme esistenti (linea, cerchio, ventaglio). Scelta a rotazione, zero `Math.random`; la mira si blocca alla nascita del preavviso. Archetipi delle spedizioni, unità tattiche e Boss sono esclusi (`kitOf`).
- `MOVE_BUDGET`: una mossa nuova parte solo con meno di 2 preavvisi attivi vicino all'eroe (3 con almeno 3 nemici in caccia), 0,7 s dopo l'altra; tra due che chiudono la distanza 2,3 s (8 s contro chi scappa dritto).
- Freno (`brake` in `classes.js`, `BRAKE`): a mano, Mago e Arciere rallentano del 20% (Chierico 10%) per 0,35 s dopo attacco o skill. Correndo dritto via dal nemico per 0,4 s l'attacco base si ferma e la velocità torna piena. In co-op il freno viaggia in `st.speed`, il protocollo non cambia.
- Un nemico comune nuovo vuole la sua riga in `MOB_MOVES` (`tests/mob-antikite.test.js`). Dopo ogni ritocco: `tools/kite-bench.mjs` e `tools/balance-bench.mjs`; obiettivo in tondo 20–60 colpi/min (oggi 14–19 per Guardiani, Golem, Sacerdoti, Furie, Bruti ed Elementali), in fuga dritta al massimo 10.
- AFK: `ObjectiveGuide.js` allena solo in aree fino al proprio livello; le classi a distanza oltre 420 px dalla tana del bersaglio tornano indietro (`homeward` in `Kiting.js`).

## Spedizioni: piante, Bauli, ingressi
- Una pianta (`data/dungeonLayouts.js`) è fatta di sale e corridoi da 170 px; il percorso va solo da sud a nord. La barriera del Boss si apre quando le sale `critical` sono pulite. Vittoria = Boss e rinforzi della sua sala morti (`isDungeonWon`, Solo e squadra), non "nessun nemico".
- Muri, barriera e pilastri (`game.nodes` di tipo `dpillar`) valgono anche nella predizione: la geometria si cambia solo in `DungeonLayout.js`. Chi si muove da solo (AFK, mob) usa `routeStep`.
- In spedizione `isInVillage` è sempre falso: le coordinate sono della pianta, non della zona.
- Baule sul percorso (l'AFK lo apre) solo a sala pulita (`d.rooms[…].cleared`); Baule del Tesoro nell'alcova, chiuso anche finché vive il Guardiano. Oro, ◆, oggetto e Sigilli finiscono nel sacco (`game.sack`, per eroe): si tirano all'apertura e si incassano solo alla vittoria (`cashSack`), altrimenti si perdono. Abbandonare riporta al villaggio con la % di HP dell'ingresso. Un Santuario a sorte per spedizione, per tutta la squadra.
- Linea di tiro: in spedizione muri, pilastri e barriera chiusa fermano mira e proiettili dell'eroe (`sees`, `blockedAt`). Una mira nuova passa da `aim`/`nearestMob`; rimbalzi, aree a terra, esplosioni e nova restano liberi. In AFK `Kiting.js` non arretra se il bersaglio è coperto e nessuno è addosso: `routeStep` aggira il pilastro.
- Ogni spedizione ha un arco in una zona (`entrances`, entro ~40 px da una `road`, così resta libero con ogni seed): apre il pannello su quella spedizione (`game.dungeonPick`). Il Portale Mitico resta.
- Nello snapshot co-op gli oggetti mutabili (bauli, Santuario) si mandano in copia, o il delta non vede il cambiamento.
- Preavvisi e pericoli a terra si disegnano dentro `withDungeonClip` (`DungeonRenderer.js`): forme tutte orarie e regola `nonzero`. Le hitbox non cambiano. Le targhette di Bauli e Santuario sono a parte (`drawInteractableLabels`, sopra i nemici) e `labelSpot` le tiene nella sala.

## Combattimento nelle spedizioni
- La simulazione non dipende dal frame: a 60/120 Hz lo stato è identico. Disegno, audio e sistemi nuovi non chiamano `Math.random` (usano `new RNG(seme)` o `game.dungeon.rng`). Il fermo immagine è solo nel disegno (`render/juice.js`).
- I bordi dei preavvisi nemici si ripassano sempre, anche con `reducedFx`, sopra landmark, archi, oggetti scenici ed effetti (`drawTelegraphOutlines`, `drawDungeonOutlines` in `Renderer.js`; `drawHazardOutlines` nelle spedizioni al buio).
- Ogni preavviso nuovo sta in `data/telegraphs.js` (`mult` sul danno del Boss); la hitbox è 5 px più stretta del bordo. I nemici di zona restano su `MobAttacks.js`.
- Ogni danno all'eroe passa da `damageHero`: `dodgeable: false` per i danni nel tempo, `heavy: true` per le meccaniche.
- Interrompe e conta per lo Stagger "pieno" solo `castSkill(..., { manual: true })`, cioè tasti e barra: AFK e Auto-Cast no. Niente malus sul CP: il divario viene dalle meccaniche.
- Taratura per spedizione in `data/dungeons.js`: `recommendedCp`, `mobHpMult`, `bossHpMult`, `dmgMult` (chip), `mechMult` (preavvisi). Obiettivi (Guerriero, banco `tests/helpers-tappa3.js`): a mano vince all'80% del CP, AFK 25–45% al 100% e sicuro al 115%, ~75 s a mano. Ritarare dopo ogni modifica al combattimento.
- Le altre classi: AFK 25–55% al 100% sulla somma delle 5 spedizioni del banco, a mano almeno 90% all'80%. Banco: `node tools/balance-bench.mjs [exp|dragon|mob|all] [--runs 20] [--class …] [--only …] [--mode man80,man100,afk100,afk115]`, semi fissi. Leve solo AFK: `dungeonKite` in `classes.js` e `AFK_HEAL` in `AutoCast.js` (cure del Chierico in spedizione; a mano restano piene).

## Loot per classe e Poteri
- Solo armi e Anelli Leggendari non-Set hanno `classId` (`carriesClass`). Sono equipaggiabili da tutti: implicita e Potere valgono solo per la classe giusta. Le armi senza `classId` (salvataggi vecchi) restano com'erano.
- La classe si tira in `stampClass` nei punti di consegna, con un RNG proprio: `createItem` non cambia i suoi tiri. Un nuovo punto che dà oggetti deve chiamarlo (Forgia e premi: `own: true`).
- Un Potere nuovo: dati in `data/legendaryPowers.js`, innesco in `game/LegendaryPowers.js`, misura in `tests/legendary-powers.test.js` (obiettivo +12–18% sull'abilità).

## Skill, barra e Parata
- 19 skill per classe in `data/skills/`: `cls.skills` sono le 4 Base (i Set e Grido di Guerra valgono su quelle), `CLASS_SKILLS[classId]` è tutto il catalogo. Le Evolute si sbloccano con 1/5/10/15 punti nel ramo (T1–T4) e con la Keystone (T5). I talenti citano le skill per id.
- Barra `game.equippedSkills` (5 id o `null`), salvata nei Preset; non si cambia in Spedizione. Al respec una skill persa lascia il posto a una Base libera (`LoadoutRules.syncLoadout`).
- Niente Punti Abilità: l'efficacia cresce col livello (`SKILL_SCALING` in `data/balance.js`), Maestria al 35 e Apice al 62. Il `+Skill` del gear vale per **posto della barra** (`skillCleave…skillFifth`, al massimo +8).
- Una skill nuova si scrive nei dati (`shape`, `ai`, `stagger`; le rune alternative nei dati restano inattive, vale solo la prima) e richiede la sua icona in `ui/icons/skills/`; solo un comportamento nuovo tocca `game/skills/`.
- Parata (`shape: 'parry'`): zero `Math.random`; ferma colpi con fonte o `heavy`, mai i danni nel tempo. Quelle manuali contano per la Maestria; in AFK solo dopo un colpo già preso. La guardia ha una sagoma per classe (`ParryRenderer.js`).
- Aspetto: ogni skill ha un `vfx` (`data/vfx.js`), un disegno di `render/vfx/registry.js` o un tipo classico. Viaggia su `rings`, `slashes`, `areas`, `projectiles` e sostituisce il disegno generico; è solo grafica (niente `Math.random`, `shadowBlur`, rispetta `reducedFx` e `allyAlpha`; `debris`, `smoke`, `cracks` e `flash` vogliono `alpha` già moltiplicata per `a`). Un nome nuovo va in `VFX_LIFE` e nel registro. Il rosso `#ef4444` resta ai preavvisi nemici, che si disegnano sopra le aree del giocatore.
- Colpi annunciati (`windup`: Meteora, Giudizio, Sentenza, Bastione) e caricati (`charge`: Tiro Mortale, Colpo Caricato): l'eroe resta libero di muoversi, danno, lampo e suono partono nello stesso tick. L'AFK deve colpire almeno il 90% delle volte (`tests/skill-rework.test.js`).
- Firme = Keystone (T5) e Giudizio: attesa, movimento, impatto e residuo (`mark`, 3 s, dal pacchetto impatti). Controllo a vista con `tools/skill-visual.mjs`.
- Peso dei colpi (`data/juice.js`): fermo immagine 30/50/70 ms per peso, solo per i propri impatti, uno ogni 400 ms, mai con un preavviso in scadenza entro 250 ms, in AFK solo le firme. Le zone scrivono numeri `zone` (`game.zoneTick`), che il disegno somma in uno solo. Con `reducedFx`: niente fermo immagine, scossa, frammenti né fumo.
- Suoni: una voce è una riga di `VOICES` in `data/skillSounds.js` (metodo `play<Nome>`), scelta dal `vfx` (`THEME_SOUNDS`) o dall'id (`SKILL_SOUNDS`). La simulazione chiama `voiceSkill(game, id, 'draw'|'cast'|'hit')`; il server registra solo il nome, quindi niente argomenti. Alleati al 35% e solo se vicini. Drop: `chime` in `LootSystem.js`, un rintocco per Raro, Epico, Leggendario e Set.
- Drag-and-drop (`ui/dragDrop.js`, regole pure in `ui/dropRules.js`): elementi con `data-drag`/`data-drop` accanto ai `data-action`. La barra si trascina solo con la scheda Personaggio aperta. Durante il gesto `setHtml` non ridisegna i pannelli che ne fanno parte. L'Auto-Cast segue la skill (`carryAutoCast`, anche in `CoopGame.updateHero`).
- Cambiando eroe `ui/resetHeroUi.js` azzera schede, selezioni e finestre.

## Buff, zaino e Auto-Cast
- Buff: definiti in `data/buffs.js` (quelli delle skill si generano da `effect`/`aura`), gestiti da `BuffSystem.js`. Non si salvano e si azzerano su morte, viaggio, Dungeon e cambio difficoltà. Il CP li ignora, così Auto-Equip non oscilla in combattimento.
- HUD, aure e tooltip non usano `Math.random`. I tooltip passano da `data-tip="tipo:chiave"` (`talent`, `buff`, `skill`) e `#ui-tooltip`.
- Salvataggi: schema 12 (`MigrationTappa4.js`), backup una volta in `…_pre_t4` (e `…_pre_t3b`, `…_pre_t2`) per slot. `game.quest` resta solo come dato storico da migrare.
- Auto-Equip e Seleziona Inferiori confrontano il CP reale (`cpWith`), che non conta la velocità; `getItemPower` resta solo per la freccia di upgrade e lo zaino pieno.
- Auto-Equip non preserva i Set e non ha Annulla: applica il CP più alto e mostra un toast di 2s. Ogni azione che modifica zaino o equipaggiamento azzera `game.batch`.
- `ManualAutoCast.js` e `AutoCast.js` scorrono la barra: le Evolute seguono la regola del loro `ai`, le storiche hanno la propria in `RULES`.
- Azioni `data-action` di zaino in `ui/bagActions.js`, del Libro Abilità in `ui/loadoutActions.js`.

## Obiettivi, Campo Base e Manichino
- Pietre Miliari (`data/milestones.js`): condizioni derivate dallo stato, si riscattano una volta. Taglie (`data/bounties.js`): 3 attive, Punti Taglia, Forziere 1 su 3. `where` limita cosa conta (`id`, `event`, …), `needs.zones` la offre solo se una di quelle regioni è raggiungibile; l'indicazione (tracker e rombo sulle mappe) non sposta l'obiettivo dell'AFK. Un fatto nuovo da contare passa da `emitCombatEvent`.
- Campo Base: stato condiviso in `AccountStore.js` (si rilegge a ogni scrittura, illeggibile = non si sovrascrive; in memoria è `game.camp`). Le posizioni stanno in `zones.js` (`camp`), in entrambe le aree sicure.
- Calore del Falò: vive in `game.warmth` (non in `game.buffs`), vale solo XP e Oro, non conta nel CP, scorre solo fuori dal villaggio.
- Manichino (`dummy: true`): entra in `game.mobs` solo vicino al villaggio, senza `createMob`; non muore, non premia, l'AFK lo ignora. Ogni sistema nuovo che cicla sui mob per premi o bersagli automatici deve escluderlo.

## Classi e combo
- La classe è `game.hero.classId`; skill, talenti e stat si leggono da `getClass()` e `CLASS_SKILLS`, mai da liste del Guerriero.
- Gli effetti dei Set valgono per **slot** della skill Base (1ª–4ª della classe), ovunque sia montata.
- Ogni colpo diretto passa da `hitMob` con `skillId`: da lì partono combo (`tags`, `applies`) ed effetti dei Set. Le esplosioni delle combo usano `damageMob` e non ne innescano altre.
- L'equilibrio tra classi è verificato in `tests/step7a-combat.test.js`; i numeri del Guerriero sono il riferimento. Le spedizioni oltre la prima sono tarate solo sul Guerriero, e sulle 4 skill Base.

## Convenzioni rigorose
1. **File snelli**: mantieni ogni modulo sotto ~350 righe. Non re-accorpare logica dentro `Game.js`, `Renderer.js` o `main.js`.
2. **Data-driven**: statistiche di eroe, nemici, zone, skill, obiettivi e loot vanno in `src/data/`, mai hardcoded nella logica.
3. **Simulazione separata dal rendering**: nessuna chiamata `ctx` dentro `src/game/*.js` (escluso `Renderer.js` e `render/`), nessuna mutazione di stato di gioco dentro `Renderer.js` o `src/game/render/`.
4. **Performance UI**: in `src/ui/` aggiorna `innerHTML` solo tramite `setHtml(el, sig, …)` quando cambia la firma di stato, mai a ogni tick.
5. **Lingua**: testi visibili al giocatore in italiano; nomi di variabili, file e funzioni in inglese.

## Co-op: regole
- I sistemi di `src/game/` parlano con la squadra solo tramite `game.party?.…`: in Solo non deve cambiare nessuna formula né la sequenza di `Math.random` (`tests/coop-solo-golden.test.js`; `UPDATE_GOLDEN=1` solo se il Solo cambia di proposito).
- Un campo di `game` che appartiene a un eroe va in `HERO_FIELDS`. Un campo nuovo che il renderer o l'HUD leggono in co-op va aggiunto a `net/Snapshot.js` e `net/ViewState.js`.
- Il movimento WASD sta in `game/HeroMovement.js`, condiviso con la predizione: cambiarlo altrove crea deriva.
- Slot: ogni partita salva nel proprio `game.saveSlot`, mai in un globale. `Save.save` rifiuta (`STALE`) se `lastSavedAt` su disco non è quello letto o scritto da questa scheda (`game.savedAt`); dalla Pre-Home non si salva. I dati per slot fuori dal salvataggio si puliscono in `clearSlotData`; l'ultimo eroe eliminato resta in `idle_rpg_trash_v1`. L'eroe si riconosce da `uid` (`game.heroUid`): `Save.save` rifiuta di scrivere sopra un eroe diverso o uno slot illeggibile (per cambiare eroe: elimina e ricrea). Dalla stanza si esce solo con `coop.leave`/`coop.close`; la scheda ricorda `slot` e `uid` per il rientro (`tests/coop-slots.test.js`).
- Nessuno stato di rete o stanza entra nei salvataggi (`reconnectToken` sta in `sessionStorage`). Ciò che arriva dal server è ripulito in `WsTransport`.
- Scheda Personaggio e Campo Base in co-op lavorano sul profilo locale (`ui/coop/coopProfile.js`, `editProfile`): un'azione nuova di build va in `PROFILE_ACTIONS` di `coopActions.js`. Il server la riceve con `UPDATE_HERO` (`CoopGame.updateHero`); un campo di build nuovo va in `coop/buildFields.js` e, se cambia l'eroe, in `buildSignature`. Stazioni, Baule, Portale e NPC li apre il client: in squadra `arrive` non fa nulla sul server, salvo i passaggi.
- Buff dai compagni: passano da `receiveBuff`; di Attacco e Velocità d'Attacco vale solo la fonte più alta, il resto si somma (`BuffSources.js`).
- Baule di Squadra e "Invia a": chi presta sposta l'oggetto in `idle_rpg_teamstash_v1` e lo cancella solo alla conferma; il client conferma un premio **dopo** aver salvato (`refused` = zaino pieno). La stanza è in memoria: se sparisce, il registro torna all'eroe.
- A Campagna in corso si entra (`RoomSim.join`), a Spedizione no. Il Leader riporta tutti in lobby con `LOBBY` (`Room.toLobby`).
- Effetti Alleati: `PartyHooks.tagFx` segna di chi è ogni effetto, il server marca quelli dei compagni e il disegno li attenua con `allyAlpha`. Cure, scudi, aure utili e avvisi nemici restano pieni.
- Un cambio al protocollo alza `PROTOCOL` (`net/protocol.js`).
- Il parser del Manichino è per eroe (`meter` in `HERO_FIELDS`); il tipo di Manichino è della stanza.
- Test: `tests/coop-*.test.js`, banco in `tests/helpers-coop.js` (`coopGame`, `netRoom`, `match`).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
