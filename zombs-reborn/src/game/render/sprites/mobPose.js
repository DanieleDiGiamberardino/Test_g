// Pose dei nemici: funzioni pure di tempo, passo e stato. Angoli in radianti, positivi in senso orario guardando a destra:
// un braccio teso in avanti si alza con un angolo negativo, un mantello che pende va indietro con uno positivo.
// `s`: now, seed, phase, moving, strike (attackAnim 1→0), windup 0..1, hurt 0..1, down 0..1 (stordito o rotto),
// fierce (Frenesia), still (effetti ridotti), aim: quanto il braccio ruota (0: arma lunga che resta in linea), aimB: lo stesso per il braccio lontano, che può reggere uno scudo
const { sin, cos, abs, max, PI } = Math;

// Il colpo arriva subito e poi rientra: `attackAnim` parte da 1 nell'istante del danno
export function strikeOf(strike) {
  if (!(strike > 0)) return 0;
  const u = 1 - strike;
  return u < 0.3 ? -0.5 + 1.5 * (u / 0.3) : 1 - (u - 0.3) / 0.7;
}

const at = (a = 0, x = 0, y = 0) => ({ a, x, y });
// Gamba in corsa: coscia avanti e indietro, stinco che si raccoglie nel ritorno
const thigh = (p) => -sin(p) * 0.62;
const shin = (p) => -sin(p) * 0.62 + max(0, cos(p + 0.35)) * 1.05;

const RIGS = {
  biped(m) {
    const { run, step, calm, ready, hit, down, aim } = m;
    return {
      thighF: at(run ? thigh(step) : -0.2 - ready * 0.25 - hit * 0.3), shinF: at(run ? shin(step) : 0.02 + ready * 0.15),
      thighB: at(run ? thigh(step + PI) : 0.18 + ready * 0.2 + hit * 0.25), shinB: at(run ? shin(step + PI) : 0.26 + ready * 0.25 + hit * 0.3 + down * 0.3),
      armF: at(calm * 0.04 - (run ? sin(step) * 0.22 * aim : 0) - ready * 1.35 * aim + hit * 0.85 * aim + down * 0.85 * max(aim, 0.35), hit * (1 - aim) * 4),
      armB: at((run ? sin(step) * 0.28 : -calm * 0.04) + ready * 0.35 - hit * 0.5 - down * 0.25),
    };
  },
  robe(m) {
    const { run, step, calm, ready, hit, down } = m;
    return {
      torso: at(run ? sin(step) * 0.045 : calm * 0.008),
      armF: at(calm * 0.025 - ready * 0.16 + hit * 0.42 + down * 0.3, ready * 1.5, -ready * 6),
      armB: at(-calm * 0.04 - ready * 1.1 - hit * 0.4 + down * 0.3, 0, -ready * 1.5),
    };
  },
  brute(m) {
    const { run, step, calm, ready, hit, down, aim, aimB } = m;
    return {
      legF: at(run ? -sin(step) * 0.42 : 0), legB: at(run ? sin(step) * 0.42 : 0),
      armF: at(calm * 0.03 + (run ? sin(step) * 0.3 : 0) - ready * 1.9 * aim + hit * 0.5 * aim - max(0, hit) * 0.75 * (aim < 1 ? 0 : 1) + down * 0.1, 0, down * 2 - (aim < 1 ? ready * 5 : 0)),
      armB: at(-calm * 0.03 + ((run ? -sin(step) * 0.3 : 0) - ready * 1.6 - max(0, hit) * 0.35) * aimB - down * 0.1, 0, down * 2),
    };
  },
  quad(m) {
    const { run, step, calm, ready, hit, down, flap } = m;
    const leg = (p) => (run ? -sin(step + p) * 0.68 : 0);
    return {
      farB: at(leg(PI * 0.85)), farF: at(leg(-0.5)), legB: at(leg(PI)), legF: at(leg(0) - ready * 0.3 - max(0, hit) * 0.7),
      head: at(calm * 0.03 + ready * 0.24 - hit * 0.3 + down * 0.5 + (run ? sin(step * 2) * 0.05 : 0), hit * 2, ready * 2.5 + down * 3),
      tail: at(flap * 2 + (run ? 0.35 : 0) + ready * 0.3 - down * 0.5),
    };
  },
  rat(m) {
    const { run, step, calm, ready, hit, down, flap, aim } = m;
    return {
      legF: at(run ? -sin(step) * 0.62 : 0), legB: at(run ? sin(step) * 0.62 : 0),
      armF: at(calm * 0.05 - (run ? sin(step) * 0.25 : 0) - ready * 1.3 * aim + hit * 0.7 + down * 0.8),
      armB: at((run ? sin(step) * 0.3 : 0) - ready * 0.6),
      tail: at(flap * 3 + (run ? 0.18 : 0) - ready * 0.25),
    };
  },
  crawler(m) {
    const { run, step, calm, ready, hit, down } = m;
    return {
      legF: at(run ? sin(step) * 0.13 : 0, 0, run ? -max(0, cos(step)) * 1.6 : 0), legB: at(run ? -sin(step) * 0.13 : 0, 0, run ? -max(0, -cos(step)) * 1.6 : 0),
      tail: at(calm * 0.05 - ready * 0.32 + hit * 0.62 - down * 0.4),
      armF: at(-calm * 0.05 - ready * 0.45 + hit * 0.25 + down * 0.3, hit * 2), armB: at(calm * 0.05 - ready * 0.6 + hit * 0.2 + down * 0.3, hit * 2),
    };
  },
  dragon(m) {
    const { run, step, calm, ready, hit, down, flap } = m;
    return {
      legF: at((run ? -sin(step) * 0.42 : 0) - max(0, hit) * 0.35), legB: at(run ? sin(step) * 0.42 : 0),
      // Il collo si ritrae col fiato e scatta avanti col morso
      head: at(calm * 0.025 - ready * 0.2 + hit * 0.16 + down * 0.42, hit * 3 - ready * 2, down * 3), tail: at(flap * 1.6 + ready * 0.16 - down * 0.18),
      // Le ali partono dalla spalla verso l'alto a sinistra: si spalancano in carica, si afflosciano a terra
      wingF: at(calm * 0.05 + (run ? sin(step) * 0.08 : 0) + ready * 0.26 - hit * 0.14 - down * 0.5), wingB: at(calm * 0.06 + ready * 0.34 - hit * 0.1 - down * 0.35),
    };
  },
  moth(m) {
    const { still, t, ready, hit, down } = m;
    const w = (f, p) => (still ? 0 : sin(t * f + p));
    const beat = w(5.5, 0) * 0.07 + ready * 0.2 - down * 0.35;
    return {
      torso: at(w(1.8, 0) * 0.02, 0, w(1.8, 0)), head: at(w(1.8, 1) * 0.03 + down * 0.35, hit, w(1.8, 0) + down * 3),
      wingB: at(beat, 0, w(1.8, 0)), wingF: at(-beat, 0, w(1.8, 0)), tail: at(w(2.2, 1) * 0.07 + down * 0.1, 0, w(1.8, 0)),
      armF: at(w(1.8, 2) * 0.04 - ready * 0.55 + hit * 0.5 + down * 0.5, 0, w(1.8, 0)), armB: at(w(1.8, 3) * 0.04 + ready * 0.6 - down * 0.3, 0, w(1.8, 0)),
    };
  },
  float(m) {
    const { still, t, ready, hit, down, run } = m;
    const w = (f, p) => (still ? 0 : sin(t * f + p));
    return {
      torso: at(w(1.7, 0) * 0.03, 0, w(1.7, 0) * 1.3),
      head: at(w(1.7, 1) * 0.05 + down * 0.4, hit, w(1.7, 0.5) * 1.6 + down * 4),
      armF: at(w(1.4, 2) * 0.08 - ready * 0.7 + hit * 0.5 + down * 0.6, ready * 4 + hit * 5, w(1.7, 1.2) * 2.2 - ready * 6 + down * 7),
      armB: at(w(1.4, 3) * 0.08 + ready * 0.7 - hit * 0.3 - down * 0.6, -ready * 4, w(1.7, 2) * 2.2 - ready * 6 + down * 7),
      tail: at(w(2.1, 1) * 0.12 + (run ? 0.35 : 0), 0, w(1.7, 2.6) * 2 - down * 2),
    };
  },
};
// Quanto si piega il busto: chi è largo o a quattro zampe si muove meno
const STIFF = { biped: 1, robe: 0.75, brute: 0.7, quad: 0.35, rat: 0.8, crawler: 0.2, float: 0.8, moth: 0.6, dragon: 0.25 };

export function mobPose(rig, s) {
  const { now = 0, seed = 0, phase = 0, moving = false, strike = 0, windup = 0, hurt = 0, down = 0, fierce = false, still = false, aim = 1, aimB = 1 } = s;
  const t = now + seed;
  const run = moving && down < 0.5;
  const ready = down ? 0 : windup * (2 - windup);
  const hit = down ? 0 : strikeOf(strike);
  const calm = still ? 0 : sin(t * (fierce ? 7 : down ? 1.6 : 2.4));
  const flap = still ? 0 : sin(t * (run ? 10 : 1.9)) * (run ? 0.09 : 0.03);
  const k = STIFF[rig];
  const lean = ((run ? 0.13 : 0) - ready * 0.17 + hit * 0.2 - hurt * 0.2 + down * 0.26) * k;
  const m = { run, step: phase, calm, flap, ready, hit, down, still, t, aim, aimB };
  return {
    lean,
    // Il respiro sta nelle spalle, i piedi restano a terra
    bob: run ? -abs(cos(phase)) * (['float', 'robe', 'moth', 'dragon'].includes(rig) ? 1 : 1.9) + 0.6 : down * (rig === 'biped' || rig === 'brute' ? 1.2 : 0.6),
    cape: at((run ? 0.38 : 0) + flap - ready * 0.1 + hit * 0.2),
    head: at(-lean * 0.6 + calm * 0.02 + down * 0.4 - ready * 0.08, 0, calm * -0.35),
    torso: at(0),
    pads: at(0, 0, calm * -0.35),
    ...RIGS[rig](m),
  };
}
