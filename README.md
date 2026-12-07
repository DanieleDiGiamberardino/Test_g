# Test_g — Zombs Reborn

Gioco tower-defense 2D (Vite + Canvas). Progetto in `zombs-reborn/`.

```
cd zombs-reborn && npm ci && npm run dev    # sviluppo
npm run build                                # produzione
```

## Mappa dei file (per LLM/contributori: leggi solo ciò che serve)
- `src/main.js` — bootstrap, DOM/HUD, binding UI
- `src/game/Game.js` — logica di gioco, loop, input, salvataggio (file più grande)
- `src/game/Renderer.js` — rendering canvas
- `src/game/Sound.js` — audio (usa `public/audio/bgm.mp3`)
- `src/core/` — `RNG` (seeded), `Save` (versionato, backup), `SpatialGrid`
- `src/data/` — dati statici: balance, buildings, enemies, hero, relics, shop, skills, chapters
- `src/systems/Progression.js`, `src/ui/` — progressione, banner, icone, CSS HUD
