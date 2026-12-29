// La minimappa si disegna alla misura a cui si vede: a 1920×1080 il telaio cresce e 168 px stirati sfocherebbero
const BASE = 168;

export function fitMinimap(renderer, view = window) {
  const canvas = renderer.minimapCanvas;
  const size = Math.round(Math.max(1, Math.min(view.innerWidth / 1280, view.innerHeight / 720, 4 / 3)) * BASE);
  if (canvas.width === size) return;
  canvas.width = size;
  canvas.height = size;
  renderer.minimapDirty = true;
}
