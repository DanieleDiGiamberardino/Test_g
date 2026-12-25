// Simulazione a passo fisso: il frame del browser si spezza in passi identici,
// così 60Hz, 120Hz e frame irregolari danno lo stesso stato
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05;
export const MAX_SUBSTEPS = 3;

// Ritorna quanti passi ha eseguito
export function advance(game, frameDt) {
  const frame = Math.min(MAX_FRAME_DT, Math.max(0, frameDt));
  game.accumulator = (game.accumulator || 0) + frame;
  let steps = 0;
  while (game.accumulator >= FIXED_DT - 1e-9 && steps < MAX_SUBSTEPS) {
    game.update(FIXED_DT);
    game.accumulator -= FIXED_DT;
    steps += 1;
  }
  // Un arretrato oltre il massimo si scarta: niente spirale di recupero
  if (steps === MAX_SUBSTEPS) game.accumulator = Math.min(game.accumulator, FIXED_DT);
  return steps;
}
