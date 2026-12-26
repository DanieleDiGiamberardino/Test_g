// Eroe proposto in Duo / Trio: quello scelto se si può ancora giocare, poi l'attivo, poi il primo
export function pickSlot(slots, wanted, active) {
  const playable = slots.filter((s) => !s.empty && !s.corrupted);
  const find = (slot) => playable.find((s) => s.slot === slot);
  return (find(wanted) || find(active) || playable[0])?.slot ?? null;
}
