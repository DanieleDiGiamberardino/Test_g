// Connettori dell'albero: si misurano le celle una volta al disegno e quando cambia la larghezza, mai a ogni frame
let observer = null;

function drawGrid(grid) {
  const cells = new Map([...grid.querySelectorAll('.talent-cell')].map((c) => [c.dataset.node, c]));
  const lines = [];
  for (const cell of cells.values()) {
    for (const id of cell.dataset.parents.split(' ').filter(Boolean)) {
      const from = cells.get(id);
      const x1 = from.offsetLeft + from.offsetWidth / 2;
      const y1 = from.offsetTop + from.offsetHeight;
      const x2 = cell.offsetLeft + cell.offsetWidth / 2;
      const y2 = cell.offsetTop;
      lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${from.dataset.on ? 'on' : ''}"/>`);
    }
  }
  const svg = grid.querySelector('.talent-links');
  svg.setAttribute('viewBox', `0 0 ${grid.offsetWidth} ${grid.offsetHeight}`);
  svg.innerHTML = lines.join('');
}

export function mountTalentGraph(root) {
  observer?.disconnect();
  const columns = root.querySelector('.talent-columns');
  if (!columns) return;
  const draw = () => columns.querySelectorAll('.talent-grid').forEach(drawGrid);
  draw();
  observer = new ResizeObserver(draw);
  observer.observe(columns);
}
