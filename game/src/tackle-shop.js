// Twelve tackle items that change the game, not just the numbers:
// rods reach further cast zones, reels wind faster and strain the
// line slower, baits pull their favourite species toward the bobber.

export const TACKLE = [
  { id: 'rod-bamboo',  kind: 'rod',  name: 'Bamboo Rod',      price: 0,    reach: 62,  effect: 'Reach 62 · soft bend' },
  { id: 'rod-fibre',   kind: 'rod',  name: 'Fibreglass Rod',  price: 420,  reach: 82,  effect: 'Reach 82 · firmer strike' },
  { id: 'rod-carbon',  kind: 'rod',  name: 'Carbon Rod',      price: 980,  reach: 100, effect: 'Reach 100 · channel casts' },
  { id: 'rod-archi',   kind: 'rod',  name: 'Archipelago Rod', price: 2100, reach: 118, effect: 'Reach 118 · boss water' },
  { id: 'reel-hand',   kind: 'reel', name: 'Hand Line',       price: 0,    wind: 1.0,  strain: 1.0,  effect: 'Wind 1.0x · strain fast' },
  { id: 'reel-spin',   kind: 'reel', name: 'Spin Reel + Braid', price: 380, wind: 1.35, strain: 0.78, effect: 'Wind 1.35x · strain slower' },
  { id: 'reel-drag',   kind: 'reel', name: 'Drag Reel + Leader', price: 860, wind: 1.6, strain: 0.6,  effect: 'Wind 1.6x · strain slowest' },
  { id: 'reel-golden', kind: 'reel', name: 'Golden Drag Reel', price: 1750, wind: 1.9, strain: 0.45, effect: 'Wind 1.9x · boss-proof drag' },
  { id: 'shrimp', kind: 'bait', name: 'Live Shrimp', price: 0,   pulls: ['threadfin','cod','knifefish','perch'], effect: 'Pulls threadfin, cod, perch' },
  { id: 'worm',   kind: 'bait', name: 'Blood Worm',  price: 60,  pulls: ['mullet','milkfish','bream','whiting'], effect: 'Pulls mullet, milkfish, bream' },
  { id: 'lure',   kind: 'bait', name: 'Silver Lure', price: 150, pulls: ['archer','queenfish','tarpon','barramundi','saratoga'], effect: 'Pulls queenfish, tarpon, barra' },
  { id: 'crab',   kind: 'bait', name: 'Mud Crab',    price: 240, pulls: ['jack','snapper','grouper','emperor'], effect: 'Pulls jack, snapper, emperor' },
];

export function tackleById(id) {
  return TACKLE.find(t => t.id === id) || TACKLE[0];
}

export function gearStats(state) {
  const rod = tackleById(state.gear.rod);
  const reel = tackleById(state.gear.reel);
  const bait = tackleById(state.gear.bait);
  return { rod, reel, bait, reach: rod.reach, wind: reel.wind, strain: reel.strain };
}

export function buyOrEquip(state, item) {
  if (!state.owned.includes(item.id)) {
    if (state.coins < item.price) {
      return { ok: false, sound: 'deny', message: 'Not enough coins for the ' + item.name + ' (' + item.price + ' c).' };
    }
    state.coins -= item.price;
    state.owned.push(item.id);
    state.gear[item.kind] = item.id;
    return { ok: true, sound: 'coin', message: 'Bought and rigged: ' + item.name + '.' };
  }
  state.gear[item.kind] = item.id;
  return { ok: true, sound: 'tick', message: 'Rigged: ' + item.name + '.' };
}

export function cycleBait(state) {
  const baits = TACKLE.filter(t => t.kind === 'bait' && state.owned.includes(t.id));
  const i = baits.findIndex(b => b.id === state.gear.bait);
  const next = baits[(i + 1) % baits.length];
  state.gear.bait = next.id;
  return next;
}
