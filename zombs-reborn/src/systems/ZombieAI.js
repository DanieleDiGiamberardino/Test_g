import { TILE_SIZE } from '../data/config.js';

const GRID_SPAN = 37; // Finestra locale 37x37 tile attorno allo Stash (copre tutta l'area di spawn)
const HALF_SPAN = Math.floor(GRID_SPAN / 2);
const CELL_COUNT = GRID_SPAN * GRID_SPAN;

const CELL_EMPTY = 0;
const CELL_TRAP = 1;
const CELL_DOOR = 2;
const CELL_WALL = 3;
const CELL_OBSTACLE = 4;

const DIRS = [
  { dx: 1,  dy: 0,  step: 1,     diag: false },
  { dx: -1, dy: 0,  step: 1,     diag: false },
  { dx: 0,  dy: 1,  step: 1,     diag: false },
  { dx: 0,  dy: -1, step: 1,     diag: false },
  { dx: 1,  dy: 1,  step: 1.414, diag: true },
  { dx: -1, dy: 1,  step: 1.414, diag: true },
  { dx: 1,  dy: -1, step: 1.414, diag: true },
  { dx: -1, dy: -1, step: 1.414, diag: true },
];

const CLASS_PROFILES = {
  walker:  { field: 'flanker',  playerMult: 1.15, wallPenalty: 220 },
  runner:  { field: 'flanker',  playerMult: 0.90, wallPenalty: 200 },
  spitter: { field: 'flanker',  playerMult: 1.00, wallPenalty: 140 },
  brute:   { field: 'breacher', playerMult: 1.65, wallPenalty: 160 },
  bomber:  { field: 'breacher', playerMult: 1.25, wallPenalty: 150 },
  boss:    { field: 'boss',     playerMult: 2.40, wallPenalty: 120 },
};

// Binary min-heap leggero per Dijkstra su 1.369 celle (< 0.2ms)
class MinHeap {
  constructor() {
    this.idx = [];
    this.pri = [];
  }
  clear() {
    this.idx.length = 0;
    this.pri.length = 0;
  }
  get size() {
    return this.idx.length;
  }
  push(nodeIdx, priority) {
    let i = this.idx.length;
    this.idx.push(nodeIdx);
    this.pri.push(priority);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.pri[p] <= priority) break;
      this.idx[i] = this.idx[p];
      this.pri[i] = this.pri[p];
      i = p;
    }
    this.idx[i] = nodeIdx;
    this.pri[i] = priority;
  }
  pop() {
    const top = this.idx[0];
    const lastIdx = this.idx.pop();
    const lastPri = this.pri.pop();
    const n = this.idx.length;
    if (n > 0) {
      let i = 0;
      while (true) {
        const l = (i << 1) + 1;
        const r = l + 1;
        let smallest = i;
        if (l < n && this.pri[l] < lastPri) smallest = l;
        if (r < n && this.pri[r] < (smallest === i ? lastPri : this.pri[l])) smallest = r;
        if (smallest === i) break;
        this.idx[i] = this.idx[smallest];
        this.pri[i] = this.pri[smallest];
        i = smallest;
      }
      this.idx[i] = lastIdx;
      this.pri[i] = lastPri;
    }
    return top;
  }
}

export class ZombieAI {
  constructor() {
    this.originTx = 0;
    this.originTy = 0;
    this.cellType = new Uint8Array(CELL_COUNT);
    this.cellHpRatio = new Float32Array(CELL_COUNT);

    this.fields = {
      flanker: new Float32Array(CELL_COUNT),
      breacher: new Float32Array(CELL_COUNT),
      boss: new Float32Array(CELL_COUNT),
    };

    this.heap = new MinHeap();
    this.dirty = true;
    this.rebuildTimer = 0;
  }

  markDirty() {
    this.dirty = true;
  }

  update(dt, game, stash) {
    if (!stash) return;
    this.rebuildTimer -= dt;
    if (this.dirty || (game.isNight && this.rebuildTimer <= 0)) {
      this.rebuild(game, stash);
      this.dirty = false;
      this.rebuildTimer = 0.6;
    }
  }

  _worldToLocal(wx, wy) {
    const gx = Math.floor(wx / TILE_SIZE) - this.originTx;
    const gy = Math.floor(wy / TILE_SIZE) - this.originTy;
    return { gx, gy };
  }

  _inBounds(gx, gy) {
    return gx >= 0 && gx < GRID_SPAN && gy >= 0 && gy < GRID_SPAN;
  }

  rebuild(game, stash) {
    const stashTx = Math.floor(stash.cx / TILE_SIZE);
    const stashTy = Math.floor(stash.cy / TILE_SIZE);
    this.originTx = stashTx - HALF_SPAN;
    this.originTy = stashTy - HALF_SPAN;

    this.cellType.fill(CELL_EMPTY);
    this.cellHpRatio.fill(0);

    // 1) Marca alberi e rocce come ostacoli aggirabili
    for (let i = 0; i < game.nodes.length; i++) {
      const n = game.nodes[i];
      const gx = Math.floor(n.x / TILE_SIZE) - this.originTx;
      const gy = Math.floor(n.y / TILE_SIZE) - this.originTy;
      if (this._inBounds(gx, gy)) {
        this.cellType[gy * GRID_SPAN + gx] = CELL_OBSTACLE;
      }
    }

    // 2) Marca edifici con il loro rapporto HP (muri danneggiati = costo basso -> attraggono sulla breccia)
    const stashCells = [];
    for (let i = 0; i < game.buildings.length; i++) {
      const b = game.buildings[i];
      const startTx = Math.floor(b.x / TILE_SIZE) - this.originTx;
      const startTy = Math.floor(b.y / TILE_SIZE) - this.originTy;
      const spanX = Math.max(1, Math.round(b.w / TILE_SIZE));
      const spanY = Math.max(1, Math.round(b.h / TILE_SIZE));

      // Scala il peso in base agli HP reali (cap a 2.5x per Tier alti)
      const hpRatio = Math.min(2.5, Math.max(0.12, b.hp / 250));

      for (let dy = 0; dy < spanY; dy++) {
        for (let dx = 0; dx < spanX; dx++) {
          const gx = startTx + dx;
          const gy = startTy + dy;
          if (!this._inBounds(gx, gy)) continue;
          const idx = gy * GRID_SPAN + gx;

          if (b.id === 'stash') {
            this.cellType[idx] = CELL_EMPTY;
            this.cellHpRatio[idx] = 0;
            stashCells.push(idx);
          } else if (b.def.isTrap) {
            this.cellType[idx] = CELL_TRAP;
            this.cellHpRatio[idx] = 0;
          } else if (b.def.isDoor) {
            this.cellType[idx] = CELL_DOOR;
            this.cellHpRatio[idx] = hpRatio;
          } else {
            this.cellType[idx] = CELL_WALL;
            this.cellHpRatio[idx] = hpRatio;
          }
        }
      }
    }

    if (stashCells.length === 0) {
      stashCells.push(HALF_SPAN * GRID_SPAN + HALF_SPAN);
    }

    // 3) Calcola i 3 campi di costo (Aggiratori, Sfondatori, Boss)
    this._runDijkstra(this.fields.flanker, stashCells, 14.0);
    this._runDijkstra(this.fields.breacher, stashCells, 3.6);
    this._runDijkstra(this.fields.boss, stashCells, 1.8);
  }

  _cellTraversalCost(idx, wallWeight) {
    const t = this.cellType[idx];
    if (t === CELL_EMPTY) return 1.0;
    if (t === CELL_TRAP) return 1.3;
    if (t === CELL_DOOR) return 2.2 + this.cellHpRatio[idx] * (wallWeight * 0.25);
    if (t === CELL_WALL) return 2.0 + this.cellHpRatio[idx] * wallWeight;
    return 28.0; // Ostacolo naturale (albero/roccia): aggirato quasi sempre
  }

  _runDijkstra(distArr, goalCells, wallWeight) {
    distArr.fill(Infinity);
    this.heap.clear();

    for (let i = 0; i < goalCells.length; i++) {
      const idx = goalCells[i];
      distArr[idx] = 0;
      this.heap.push(idx, 0);
    }

    while (this.heap.size > 0) {
      const cur = this.heap.pop();
      const curDist = distArr[cur];
      const cx = cur % GRID_SPAN;
      const cy = (cur - cx) / GRID_SPAN;

      for (let d = 0; d < DIRS.length; d++) {
        const dir = DIRS[d];
        const nx = cx + dir.dx;
        const ny = cy + dir.dy;
        if (nx < 0 || nx >= GRID_SPAN || ny < 0 || ny >= GRID_SPAN) continue;

        // Evita tagli diagonali attraverso spigoli di muri o alberi
        if (dir.diag) {
          const tA = this.cellType[cy * GRID_SPAN + nx];
          const tB = this.cellType[ny * GRID_SPAN + cx];
          if (tA >= CELL_WALL || tB >= CELL_WALL) continue;
        }

        const nIdx = ny * GRID_SPAN + nx;
        const stepCost = this._cellTraversalCost(nIdx, wallWeight) * dir.step;
        const nextDist = curDist + stepCost;
        if (nextDist < distArr[nIdx]) {
          distArr[nIdx] = nextDist;
          this.heap.push(nIdx, nextDist);
        }
      }
    }
  }

  // Raycast veloce su griglia per contare quanti muri separano lo zombie dal bersaglio
  countWallsBetween(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.min(18, Math.ceil(dist / (TILE_SIZE * 0.75)));
    if (steps <= 1) return 0;

    let walls = 0;
    let lastIdx = -1;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const gx = Math.floor((x1 + (x2 - x1) * t) / TILE_SIZE) - this.originTx;
      const gy = Math.floor((y1 + (y2 - y1) * t) / TILE_SIZE) - this.originTy;
      if (!this._inBounds(gx, gy)) continue;
      const idx = gy * GRID_SPAN + gx;
      if (idx === lastIdx) continue;
      lastIdx = idx;
      if (this.cellType[idx] === CELL_WALL) walls += 1;
    }
    return walls;
  }

  // Legge il costo del Flow Field e il prossimo waypoint lungo l'imbuto verso lo Stash
  sampleFlow(wx, wy, fieldName, stash) {
    const { gx, gy } = this._worldToLocal(wx, wy);
    if (!this._inBounds(gx, gy)) {
      return {
        cost: Math.hypot(stash.cx - wx, stash.cy - wy) / TILE_SIZE,
        x: stash.cx,
        y: stash.cy,
      };
    }

    const field = this.fields[fieldName] || this.fields.flanker;
    const curIdx = gy * GRID_SPAN + gx;
    const curCost = field[curIdx];

    let bestIdx = curIdx;
    let bestCost = curCost;

    for (let d = 0; d < DIRS.length; d++) {
      const dir = DIRS[d];
      const nx = gx + dir.dx;
      const ny = gy + dir.dy;
      if (!this._inBounds(nx, ny)) continue;
      if (dir.diag) {
        const tA = this.cellType[gy * GRID_SPAN + nx];
        const tB = this.cellType[ny * GRID_SPAN + gx];
        if (tA >= CELL_WALL || tB >= CELL_WALL) continue;
      }
      const nIdx = ny * GRID_SPAN + nx;
      if (field[nIdx] < bestCost) {
        bestCost = field[nIdx];
        bestIdx = nIdx;
      }
    }

    if (bestIdx === curIdx || !Number.isFinite(bestCost)) {
      return {
        cost: Number.isFinite(curCost) ? curCost : Math.hypot(stash.cx - wx, stash.cy - wy) / TILE_SIZE,
        x: stash.cx,
        y: stash.cy,
      };
    }

    const bx = bestIdx % GRID_SPAN;
    const by = (bestIdx - bx) / GRID_SPAN;
    return {
      cost: curCost,
      x: (this.originTx + bx + 0.5) * TILE_SIZE,
      y: (this.originTy + by + 0.5) * TILE_SIZE,
    };
  }

  // --- FUNZIONE DI COSTO D'ATTACCO UNIFICATA ---
chooseTarget(z, game, stash) {
    const id = z.def.id;
    const profile = CLASS_PROFILES[id] || CLASS_PROFILES.walker;

    // 1) Costo percorso verso lo Stash (waypoint di navigazione)
    const flow = this.sampleFlow(z.x, z.y, profile.field, stash);
    const stashDist = Math.hypot(stash.cx - z.x, stash.cy - z.y);
    const canSpitStash = Boolean(z.def.spitRange && stashDist <= z.def.spitRange);

    let bestTarget = {
      x: canSpitStash ? stash.cx : flow.x,
      y: canSpitStash ? stash.cy : flow.y,
      isPlayer: false,
      huntingExposed: false,
      isAttackTarget: canSpitStash,
    };
    let bestCost = flow.cost * TILE_SIZE;

    // 2) Costo attacco al Player
    const pDist = Math.hypot(game.player.x - z.x, game.player.y - z.y);
    const playerExposed = Boolean(game.isNight && !game.isPlayerSafeInsideBase());
    const maxPlayerRange = playerExposed ? 640 : 340;

    if (pDist < maxPlayerRange) {
      const wallsInWay = this.countWallsBetween(z.x, z.y, game.player.x, game.player.y);
      let playerCost = pDist * profile.playerMult + wallsInWay * profile.wallPenalty;

      if (playerExposed) playerCost *= 0.45;
      if (flow.cost < 6) playerCost += 180;
      if (z.provokedTimer > 0) playerCost -= 95;

      if (playerCost < bestCost) {
        bestCost = playerCost;
        bestTarget = {
          x: game.player.x,
          y: game.player.y,
          isPlayer: true,
          huntingExposed: playerExposed,
          isAttackTarget: true,
        };
      }
    }

    // 3) Bersagli secondari specifici per classe
    if (id === 'spitter') {
      for (let i = 0; i < game.buildings.length; i++) {
        const b = game.buildings[i];
        if (!b.stats.turret && b.id !== 'wall') continue;
        const d = Math.hypot(b.cx - z.x, b.cy - z.y);
        if (d > 480) continue;
        const cost = d * (b.stats.turret ? 0.55 : 0.92);
        if (cost < bestCost) {
          bestCost = cost;
          bestTarget = {
            x: b.cx,
            y: b.cy,
            isPlayer: false,
            huntingExposed: false,
            isAttackTarget: true,
          };
        }
      }
    } else if (id === 'bomber') {
      const blastR = z.def.explodeRadius || 85;
      const blastSq = blastR * blastR;
      for (let i = 0; i < game.buildings.length; i++) {
        const b = game.buildings[i];
        if (b.def.isTrap) continue;
        const d = Math.hypot(b.cx - z.x, b.cy - z.y);
        if (d > 310) continue;

        let nearby = 0;
        for (let j = 0; j < game.buildings.length; j++) {
          const o = game.buildings[j];
          if (o.def.isTrap) continue;
          const dx = o.cx - b.cx;
          const dy = o.cy - b.cy;
          if (dx * dx + dy * dy <= blastSq) nearby += 1;
        }
        const cost = d - nearby * 55;
        if (cost < bestCost) {
          bestCost = cost;
          bestTarget = { x: b.cx, y: b.cy, isPlayer: false, huntingExposed: false, isAttackTarget: true };
        }
      }
    } else if (id === 'runner') {
      for (let i = 0; i < game.buildings.length; i++) {
        const b = game.buildings[i];
        if (b.def.isTrap) continue;
        const isEco = b.id === 'mine' || b.id === 'lumber' || b.id === 'quarry';
        const isBreach = (b.id === 'wall' || b.id === 'door') && b.hp < b.maxHp * 0.55;
        if (!isEco && !isBreach) continue;
        const d = Math.hypot(b.cx - z.x, b.cy - z.y);
        if (d > 360) continue;
        const wallsInWay = this.countWallsBetween(z.x, z.y, b.cx, b.cy);
        const cost = d * (isBreach ? 0.65 : 0.72) + wallsInWay * 180;
        if (cost < bestCost) {
          bestCost = cost;
          bestTarget = { x: b.cx, y: b.cy, isPlayer: false, huntingExposed: false, isAttackTarget: true };
        }
      }
    }

    return bestTarget;
  }
}