// Scheletri delle creature: quali pezzi, in che ordine e attorno a quale perno. I pezzi si disegnano già al loro posto
// nella griglia 64×64 (sguardo a destra, piedi a y = 56); la posa li ruota attorno al perno. Vale per canvas e SVG
import { mobPose } from '../sprites/mobPose.js';

// Dal fondo al primo piano
const FRAMES = {
  biped: ['cape', 'armB', 'thighB', 'shinB', 'thighF', 'shinF', 'torso', 'mark', 'head', 'armF', 'pads'],
  robe: ['cape', 'armB', 'torso', 'mark', 'head', 'armF', 'pads'],
  brute: ['cape', 'armB', 'legB', 'legF', 'torso', 'mark', 'head', 'armF', 'pads'],
  quad: ['tail', 'farB', 'farF', 'legB', 'torso', 'mark', 'legF', 'head', 'pads'],
  rat: ['cape', 'tail', 'armB', 'legB', 'legF', 'torso', 'mark', 'head', 'armF', 'pads'],
  crawler: ['legB', 'armB', 'tail', 'legF', 'torso', 'mark', 'armF', 'pads'],
  float: ['cape', 'tail', 'armB', 'torso', 'mark', 'head', 'armF', 'pads'],
  moth: ['wingB', 'wingF', 'tail', 'armB', 'torso', 'mark', 'head', 'armF', 'pads'],
  dragon: ['tail', 'wingB', 'legB', 'torso', 'mark', 'legF', 'head', 'wingF', 'pads'],
};
const LOW = new Set(['thighB', 'shinB', 'thighF', 'shinF', 'legB', 'legF', 'farB', 'farF']);
const SHARED = { thighB: 'thigh', thighF: 'thigh', shinB: 'shin', shinF: 'shin' };

export const partOf = (bone) => SHARED[bone] || bone;

// `shape`: { rig, pivots, points, parts, front?, thigh?, waist?, aim?, focusOn?, size? }. `front`: ossa da spostare davanti a tutto (lo scudo in mano)
export function bonesOf(shape, parts) {
  // Le crepe di un Boss sotto metà vita stanno sul busto, come i segni
  const order = FRAMES[shape.rig].flatMap((b) => (b === 'mark' ? ['wound', b] : b));
  const front = shape.front || [];
  return [...order.filter((b) => !front.includes(b)), ...front].filter((b) => parts[partOf(b)]);
}

const WAIST = [32, 37];
// Il segno sul petto e le crepe si muovono col busto
const onTorso = (bone) => (bone === 'mark' || bone === 'wound' ? 'torso' : bone);

// Posizione e angolo di ogni osso, già inclinato con la vita. Un solo oggetto riusato: niente memoria per fotogramma
const spot = { x: 0, y: 0, a: 0 };
const NO = { a: 0, x: 0, y: 0 };
export function place(shape, pose, name) {
  const bone = onTorso(name);
  const p = pose[bone] || NO;
  let { a, x, y } = p;
  if (SHARED[bone] === 'shin') {
    // Lo stinco parte dal ginocchio
    const thigh = bone === 'shinF' ? 'thighF' : 'thighB';
    const angle = pose[thigh].a;
    x = shape.pivots[thigh][0] - Math.sin(angle) * shape.thigh;
    y = shape.pivots[thigh][1] + Math.cos(angle) * shape.thigh;
  } else {
    x += shape.pivots[bone][0];
    y += shape.pivots[bone][1];
  }
  if (!LOW.has(bone) && pose.lean) {
    const [wx, wy] = shape.waist || WAIST;
    const [c, s] = [Math.cos(pose.lean), Math.sin(pose.lean)];
    [x, y] = [wx + (x - wx) * c - (y - wy) * s, wy + (x - wx) * s + (y - wy) * c];
    a += pose.lean;
  }
  spot.x = x;
  spot.y = y;
  spot.a = a;
  return spot;
}

// Punto del disegno in cui sta il perno: cosce e stinchi sono disegnati a parte, attorno a (8, 4)
export const LIMB = [8, 4];
export const pivotOf = (shape, bone) => (SHARED[bone] ? LIMB : shape.pivots[onTorso(bone)]);

// Figura intera in posa di riposo, per la galleria e le miniature
export function restSvg(k, shape, parts, o) {
  const pose = mobPose(shape.rig, { now: 0, still: true, aim: shape.aim });
  const f = k.fine || 1;
  const n = (v) => +(v * f).toFixed(2);
  return bonesOf(shape, parts).filter((b) => b !== 'wound').map((bone) => {
    const { x, y, a } = place(shape, pose, bone);
    const [px, py] = pivotOf(shape, bone);
    const art = parts[partOf(bone)](k, o);
    return art && `<g transform="translate(${n(x)} ${n(y)}) rotate(${+((a * 180) / Math.PI).toFixed(2)}) translate(${n(-px)} ${n(-py)})">${art}</g>`;
  }).join('');
}
