// The permanent catch log: every landed fish is counted, weighed,
// priced and remembered. The journal half tracks the 32-species
// collection (count + best weight per species) across the season.

export function createCatchLog() {
  return {
    entries: [],        // newest first: {id, name, short, kg, price, rarity, golden, boss}
    coinsToday: 0,
    totalCatches: 0,
    journal: {},        // speciesId -> {count, bestKg}
  };
}

export function recordCatch(state, sp, kg, price, flags) {
  const f = flags || {};
  const entry = {
    id: sp.id, name: sp.name, short: sp.short, kg, price,
    rarity: sp.rarity, golden: !!f.golden, boss: !!sp.boss,
  };
  state.log.entries.unshift(entry);
  state.log.coinsToday += price;
  state.log.totalCatches += 1;
  state.coins += price;
  state.banked += price;
  const slot = state.log.journal[sp.id] || { count: 0, bestKg: 0 };
  const isNew = slot.count === 0;
  slot.count += 1;
  slot.bestKg = Math.max(slot.bestKg, kg);
  state.log.journal[sp.id] = slot;
  return { entry, isNew };
}

export function speciesFound(state) {
  return Object.keys(state.log.journal).length;
}
