// Avamposto delle regioni nuove: stazioni, Baule, Portale Mitico e riparo attorno al Falò
export function outpost(x, y, { radius = 260, safeName = 'Avamposto', tent = false, roofs = ['#7c2d12', '#365314', '#1e3a8a'] } = {}) {
  const house = (dx, dy, w, h, roof) => ({ x: x + dx, y: y + dy, w, h, roof, ...(tent ? { tent: true } : {}) });
  return {
    safeName,
    village: { x, y, radius },
    camp: {
      fire: { x, y }, forge: { x: x - 110, y }, board: { x, y: y - 110 }, altar: { x: x + 110, y },
      dummy: { x: x + 215, y: y + 20 },
    },
    portal: { id: 'portal', name: 'Portale Mitico', x, y: y + 105 },
    stash: { id: 'stash', name: 'Baule Condiviso', x: x + 112, y: y + 82 },
    houses: [house(-215, -150, 100, 80, roofs[0]), house(115, -155, 100, 80, roofs[1]), house(-210, 35, 90, 70, roofs[2])],
  };
}
