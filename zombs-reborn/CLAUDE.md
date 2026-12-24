# Progetto — Idle RPG / Auto-Battler (base zombs-reborn)

## Stack & Comandi
- **Stack**: Vanilla JavaScript (ES Modules), Vite, HTML5 Canvas 2D, UI DOM/CSS.
- **Dev server**: `npm run dev`
- **Build produzione**: `npm run build` (eseguire sempre dopo modifiche strutturali per verificare che non ci siano import rotti).

## Architettura dei moduli (`src/`)
- `src/core/` — Utilità indipendenti: `RNG.js`, `Save.js` (localStorage + MetaSave), `SpatialGrid.js` (collisioni/ricerche spaziali).
- `src/data/` — Configurazione data-driven: `config.js` (entry point), `balance.js`, `chapters.js`, `enemies.js`, `hero.js`, `relics.js`, `shop.js`, `buildings.js`.
- `src/game/` — Simulazione e stato di gioco:
  - `Game.js`: orchestratore e main loop (`update` / `emitHud`).
  - `CombatSystem.js`, `HeroSystem.js`, `WaveSystem.js`, `WorldSystem.js`, `SaveSystem.js`, `BuildingSystem.js`, `gameUtils.js`, `Sound.js`.
- `src/game/render/` — Rendering Canvas 2D modulare orchestrato da `src/game/Renderer.js`:
  - `TerrainRenderer.js`, `EntityRenderer.js`, `BuildingRenderer.js`, `AtmosphereRenderer.js`, `renderUtils.js`.
- `src/systems/` — `Progression.js` (reliquie, sinergie, trasformazioni), `ZombieAI.js`.
- `src/ui/` — HUD DOM orchestrato da `src/main.js` e `StatusHud.js`:
  - `dom.js`, `ShopHud.js`, `RelicHud.js`, `BuildingHud.js`, `Banner.js`, `icons.js`, `hud-polish.css`.

## Direzione di sviluppo (Migrazione a Idle RPG / Auto-Battler)
Il progetto sta evolvendo da base-defense a **Idle RPG / auto-battler** (stile *Mythic Expedition* / *Mini Legion*).
- **Moduli legacy base-defense** (da rimuovere o sostituire progressivamente): `BuildingSystem.js`, `BuildingRenderer.js`, `BuildingHud.js`, `src/data/buildings.js`, `ZombieAI.js`.
- **Moduli core da riutilizzare ed estendere**: `Save.js`, `RNG.js`, `SpatialGrid.js`, `Progression.js`, `chapters.js`, `relics.js`, `CombatSystem.js`, `WaveSystem.js`.

## Convenzioni rigorose
1. **File snelli**: mantieni ogni modulo sotto ~350-400 righe. Non re-accorpare logica dentro `Game.js`, `Renderer.js` o `main.js`.
2. **Data-driven**: statistiche di eroi, nemici, stage, skill e loot vanno in `src/data/`, mai hardcoded nella logica.
3. **Simulazione separata dal rendering**: nessuna chiamata `ctx` dentro `src/game/*.js` (escluso `render/`), nessuna mutazione di stato di gioco dentro `Renderer.js` o `src/game/render/`.
4. **Performance UI**: in `src/ui/` aggiorna `innerHTML` solo quando cambia la firma di stato (`sig`), mai a ogni tick.
5. **Lingua**: testi visibili al giocatore in italiano; nomi di variabili, file e funzioni in inglese.