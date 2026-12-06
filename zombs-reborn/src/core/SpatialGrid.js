export class SpatialGrid {
  constructor(worldSize, cellSize = 192) {
    this.worldSize = worldSize;
    this.cellSize = cellSize;
    this.invCell = 1 / cellSize;
    this.cols = Math.ceil(worldSize / cellSize);
    this.rows = Math.ceil(worldSize / cellSize);
    this.cells = Array.from({ length: this.cols * this.rows }, () => []);
  }

  clear() {
    for (let i = 0; i < this.cells.length; i++) {
      this.cells[i].length = 0;
    }
  }

  insert(item) {
    const cx = Math.max(0, Math.min(this.cols - 1, Math.floor(item.x * this.invCell)));
    const cy = Math.max(0, Math.min(this.rows - 1, Math.floor(item.y * this.invCell)));
    this.cells[cy * this.cols + cx].push(item);
  }

  rebuild(items) {
    this.clear();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.dead) this.insert(it);
    }
  }

  // Zero-allocation spatial query (safe for nested calls)
  forEachNear(x, y, radius, callback) {
    const minX = Math.max(0, Math.floor((x - radius) * this.invCell));
    const maxX = Math.min(this.cols - 1, Math.floor((x + radius) * this.invCell));
    const minY = Math.max(0, Math.floor((y - radius) * this.invCell));
    const maxY = Math.min(this.rows - 1, Math.floor((y + radius) * this.invCell));

    for (let cy = minY; cy <= maxY; cy++) {
      const rowOffset = cy * this.cols;
      for (let cx = minX; cx <= maxX; cx++) {
        const cell = this.cells[rowOffset + cx];
        for (let i = 0; i < cell.length; i++) {
          callback(cell[i]);
        }
      }
    }
  }
}