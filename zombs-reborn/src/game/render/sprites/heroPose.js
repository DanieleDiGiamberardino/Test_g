// Pose dell'eroe: funzioni pure di tempo, passo e stato. Coordinate rispetto ai piedi, guardando a destra (y in su è
// negativo). Braccia e gambe a due segmenti: si dà la mano, il gomito viene da sé
export const JOINTS = {
  main: { x: 7.5, y: -33.5 }, off: { x: -7.5, y: -33.5 }, front: { x: 3.6, y: -20.5 }, back: { x: -3, y: -20.5 },
  upper: 8, fore: 8, thigh: 9.5, shin: 9.5, waist: -21,
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Angoli dei due segmenti per arrivare a `hand`. `bend` = da che parte piega il gomito. Oltre la portata il braccio è teso
export function reach(joint, hand, l1, l2, bend = 1) {
  const dx = hand.x - joint.x;
  const dy = hand.y - joint.y;
  const far = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.05);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((l1 * l1 + far * far - l2 * l2) / (2 * l1 * far), -1, 1));
  const first = base + a * bend;
  const x = joint.x + Math.cos(first) * l1;
  const y = joint.y + Math.sin(first) * l1;
  return { first, x, y, second: Math.atan2(joint.y + Math.sin(base) * far - y, joint.x + Math.cos(base) * far - x), hand: { x: joint.x + Math.cos(base) * far, y: joint.y + Math.sin(base) * far } };
}

// Gamba in corsa: coscia avanti e indietro, stinco che si raccoglie nel ritorno. Angoli dalla verticale
const leg = (p) => ({ thigh: Math.sin(p) * 0.72, shin: Math.sin(p) * 0.72 + Math.max(0, Math.cos(p + 0.35)) * 1.25 });
const STANCE = { front: { thigh: 0.2, shin: 0.02 }, back: { thigh: -0.2, shin: -0.1 } };
const SADDLE = { front: { thigh: 1.05, shin: -0.1 }, back: { thigh: 0.85, shin: -0.15 } };
const KNEEL = { front: { thigh: 0.62, shin: -0.05 }, back: { thigh: -0.42, shin: 0.62 } };

// Mani e arma a riposo. `rest` = inclinazione dell'arma, `follow` = quanto segue la mira
const GRIPS = {
  warrior: { main: { x: 14, y: -22 }, off: { x: -10.5, y: -21 }, rest: -1.05, follow: 0.3, arc: 1, reach: 14 },
  mage: { main: { x: 14.5, y: -24 }, off: { x: -12, y: -27 }, rest: -1.44, follow: 0.12, arc: 0.3, reach: 15 },
  archer: { main: { x: 18, y: -24 }, off: { x: 5, y: -21 }, rest: 0.12, follow: 0.85, arc: 0, reach: 15 },
  cleric: { main: { x: 14, y: -22 }, off: { x: -10.5, y: -22 }, rest: -1.15, follow: 0.28, arc: 1, reach: 14 },
};
const GUARD = {
  warrior: { main: { x: 9, y: -24 }, off: { x: 11, y: -27 }, angle: -1.75 },
  mage: { main: { x: 13, y: -28 }, off: { x: 8, y: -34 }, angle: -1.57 },
  archer: { main: { x: 15, y: -31 }, off: { x: 6, y: -29 }, angle: 0 },
  cleric: { main: { x: 9, y: -23 }, off: { x: 11, y: -29 }, angle: -1.75 },
};

// `s`: classId, now, aim (mira già specchiata), swing {k, weight}, phase, moving, dir (+1 avanti, -1 di spalle alla corsa),
// cast 0..1, charge 0..1, parry, wounded, hurt 0..1, mounted, still (effetti ridotti)
export function heroPose(s) {
  const grip = GRIPS[s.classId] || GRIPS.warrior;
  const { k, weight } = s.swing;
  const calm = Math.sin(s.now * (s.wounded ? 4.2 : 2.4));
  const run = s.moving && !s.mounted;
  const step = s.phase * s.dir;
  const pump = run ? Math.sin(step) : 0;
  const legs = s.mounted ? SADDLE : run ? { front: leg(step), back: leg(step + Math.PI) } : s.wounded && !s.parry ? KNEEL : STANCE;

  let bob = run ? -Math.abs(Math.cos(step)) * 1.9 + 0.6 : 0;
  if (!run && !s.mounted && legs === KNEEL) bob += 2.6;
  let lean = (run ? 0.13 * s.dir : 0) + k * 0.09 + s.cast * 0.07 - s.hurt * 0.14 + (s.wounded ? 0.17 : 0);
  if (s.parry) lean = 0.06;
  // Il busto respira, le spalle seguono; i piedi restano a terra
  const chest = run ? 0 : calm * 0.45;
  const nod = (s.wounded ? 0.2 : 0) + clamp(Math.sin(s.aim), -0.5, 0.5) * 0.22 - lean * 0.6;

  const main = { x: grip.main.x + pump * 2.2, y: grip.main.y - chest + (run ? -1 : 0) };
  const off = { x: grip.off.x - pump * 2.2, y: grip.off.y - chest };
  let angle = grip.rest + s.aim * grip.follow + calm * 0.03 + pump * 0.12;
  const dir = (a, r) => ({ x: JOINTS.main.x + Math.cos(a) * r, y: JOINTS.main.y + Math.sin(a) * r });
  const toward = (to, w) => { main.x += (to.x - main.x) * w; main.y += (to.y - main.y) * w; };
  let draw = 0;

  if (s.classId === 'archer') {
    // Mira: braccio teso sul bersaglio, l'altra mano porta la corda alla guancia
    const aiming = Math.max(weight, s.charge > 0 ? 1 : 0, s.cast);
    toward(dir(s.aim, grip.reach), aiming);
    angle += (s.aim - angle) * aiming;
    draw = s.charge > 0 ? s.charge : Math.max(0, -k, s.cast * 0.7);
    if (aiming > 0) {
      const back = 10 + draw * 8;
      off.x += (main.x - Math.cos(s.aim) * back - off.x) * aiming;
      off.y += (main.y - Math.sin(s.aim) * back - off.y) * aiming;
    }
  } else if (s.classId === 'mage') {
    toward(dir(s.aim, grip.reach), Math.max(0, k) * 0.8);
    angle += (s.aim * 0.8 - 0.35 - angle) * Math.max(0, k) * weight;
  } else {
    // Mischia: la mano gira attorno alla spalla, dalla spalla alta fino a oltre il bersaglio
    const strike = s.aim + k * grip.arc;
    toward(dir(strike - 0.15, grip.reach), weight);
    angle += (strike - angle) * weight;
  }
  if (s.cast > 0 && s.classId !== 'archer') {
    // Lancio: arma alta e mano libera aperta verso il bersaglio
    toward({ x: 11, y: -41 }, s.cast);
    angle += (-1.35 - angle) * s.cast;
    off.x += (6 - off.x) * s.cast * (s.classId === 'warrior' ? 0.3 : 1);
    off.y += (-36 - off.y) * s.cast * (s.classId === 'warrior' ? 0.3 : 1);
  }
  if (s.charge > 0 && s.classId !== 'archer') {
    toward({ x: 2, y: -42 }, s.charge);
    angle += (-2.2 - angle) * s.charge;
  }
  if (s.parry) {
    const g = GUARD[s.classId] || GUARD.warrior;
    Object.assign(main, g.main);
    Object.assign(off, g.off);
    angle = s.classId === 'archer' ? s.aim : g.angle;
  }
  if (s.wounded && !weight && !s.cast && !s.parry) {
    main.y += 2;
    off.x += 4;
    off.y += 1;
    angle += 0.35;
  }
  // Mantello: strascica dietro la corsa, freme appena da fermo
  const flap = s.still ? 0 : Math.sin(s.now * (run ? 11 : 1.9)) * (run ? 0.07 : 0.025);
  const cape = (run ? (s.dir > 0 ? 0.42 : -0.12) : 0) + flap + k * 0.12;
  return { bob, lean, chest, nod, legs, main, off, angle, draw, cape };
}
