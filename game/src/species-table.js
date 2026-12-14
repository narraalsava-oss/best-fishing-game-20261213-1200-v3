// SUNLIT ARCHIPELAGO species table: 32 fish across 6 spots, 7 rarity
// tiers and 6 named boss fish (one per spot). Every row carries the
// gameplay facts the rest of the game reads: home spot, active times,
// temperament (calm fish spook on a twitch, active fish need one),
// fight pattern, weight range, coin value per kilo, body shape and
// the painted palette/pattern the renderer draws.

export const RARITIES = [
  { id: 'common',    name: 'Common',    color: '#8a94a0', rank: 0 },
  { id: 'uncommon',  name: 'Uncommon',  color: '#2fae5f', rank: 1 },
  { id: 'rare',      name: 'Rare',      color: '#2b7de0', rank: 2 },
  { id: 'epic',      name: 'Epic',      color: '#8b46d6', rank: 3 },
  { id: 'legendary', name: 'Legendary', color: '#e8890c', rank: 4 },
  { id: 'radiant',   name: 'Radiant',   color: '#ef4f9a', rank: 5 },
  { id: 'mythic',    name: 'Mythic',    color: '#d92632', rank: 6 },
];

export function rarityById(id) {
  return RARITIES.find(r => r.id === id) || RARITIES[0];
}

// Row shape: [id, name, short, spot, times, temperament, fight,
//             kgMin, kgMax, coinsPerKg, rarity, pattern, depth,
//             back, belly, fin, accent]
// depth = body height as a fraction of length (sleek tarpon ~0.24,
// deep snapper ~0.44). pattern: stripes | spots | scales | plain.
const ROWS = [
  // --- Mangrove Roots: shade, roots, ambush fish ---
  ['mullet',    'Grey Mullet',       'Mullet',    'roots',   ['dawn','morning','midday'], 'calm',   'steady',  0.4, 1.6,  18, 'common',    'scales',  0.30, '#7d9b8a', '#e8f0e2', '#5d7d6a', '#a9c4ae'],
  ['archer',    'Spotted Archerfish','Archer',    'roots',   ['morning','midday'],        'active', 'shaker',  0.2, 0.9,  42, 'uncommon',  'spots',   0.36, '#b08a4f', '#f3e3bc', '#8a6a38', '#5d4630'],
  ['jack',      'Crimson Mangrove Jack','Jack',   'roots',   ['dawn','dusk'],             'active', 'runner',  1.2, 4.6,  34, 'rare',      'plain',   0.38, '#c23b2a', '#f2a65a', '#96281a', '#7d1f12'],
  ['knifefish', 'Clown Knifefish',   'Knifefish', 'roots',   ['dusk','night'],            'calm',   'shaker',  0.8, 3.2,  46, 'epic',      'spots',   0.26, '#5a6e8c', '#dfe8f2', '#3d4f68', '#20304a'],
  ['rootjaw',   'Old Rootjaw',       'Rootjaw',   'roots',   ['dawn','dusk'],             'active', 'boss-root', 9, 16,   38, 'mythic',    'scales',  0.34, '#3f6b4f', '#d9e6c8', '#2c4f38', '#16281c'],

  // --- Sand Flat: bright shallows, grazers and rays ---
  ['flathead',  'Sand Flathead',     'Flathead',  'flat',    ['morning','midday'],        'calm',   'steady',  0.5, 2.4,  24, 'common',    'spots',   0.22, '#a98a5f', '#efe0c0', '#86683f', '#6b5230'],
  ['whiting',   'Silver Whiting',    'Whiting',   'flat',    ['dawn','morning','midday'], 'active', 'shaker',  0.2, 0.8,  30, 'common',    'stripes', 0.26, '#9fb6bd', '#f4f8f4', '#7d979e', '#d8b84a'],
  ['milkfish',  'Silver Milkfish',   'Milkfish',  'flat',    ['morning','midday','dusk'], 'calm',   'runner',  0.8, 3.0,  20, 'uncommon',  'scales',  0.30, '#8fa8b5', '#f2f7f5', '#6d8a97', '#4a6472'],
  ['bonefish',  'Ghost Bonefish',    'Bonefish',  'flat',    ['dawn','morning'],          'active', 'runner',  1.0, 4.2,  52, 'rare',      'scales',  0.28, '#b9c9c4', '#ffffff', '#93aaa4', '#5f7a72'],
  ['whipray',   'Mangrove Whipray',  'Whipray',   'flat',    ['midday','dusk'],           'calm',   'steady',  2.5, 9.0,  26, 'epic',      'spots',   0.16, '#6e7f74', '#d8e2d2', '#4f6055', '#33413a'],
  ['sandmother','Pale Sandmother',   'Sandmother','flat',    ['midday','dusk'],           'calm',   'boss-flat', 8, 15,   40, 'radiant',   'spots',   0.18, '#c9b18a', '#f7ecd2', '#a68d5f', '#7a6238'],

  // --- Deep Channel: big silver predators ---
  ['queenfish', 'Silver Queenfish',  'Queenfish', 'channel', ['dawn','morning'],          'active', 'runner',  1.0, 4.0,  28, 'uncommon',  'spots',   0.30, '#7fa3b8', '#eef6f8', '#5d8299', '#33566b'],
  ['threadfin', 'Blue Threadfin',    'Threadfin', 'channel', ['morning','dusk'],          'active', 'shaker',  0.8, 3.4,  36, 'rare',      'stripes', 0.32, '#3f7fbf', '#cfe6f7', '#2c5f94', '#f2c14e'],
  ['barramundi','Silver Barramundi', 'Barramundi','channel', ['dawn','dusk','night'],     'active', 'runner',  2.0, 9.5,  30, 'epic',      'scales',  0.34, '#93a8ad', '#f0f4ee', '#71898f', '#475e63'],
  ['tarpon',    'Chrome Tarpon',     'Tarpon',    'channel', ['dawn','morning','dusk'],   'active', 'leaper',  3.0, 12,   34, 'legendary', 'scales',  0.30, '#5f86a3', '#e9f4f8', '#40657f', '#223d52'],
  ['trevally',  'Giant Trevally',    'Trevally',  'channel', ['morning','midday'],        'active', 'runner',  2.5, 11,   32, 'legendary', 'plain',   0.40, '#5d7377', '#d9e4e0', '#41565a', '#26373b'],
  ['bram',      'Deepwater Bram',    'Bram',      'channel', ['dawn','night'],            'active', 'boss-channel', 11, 19, 44, 'mythic', 'scales',  0.36, '#2e4a63', '#cfe0ea', '#1d3448', '#0f2233'],

  // --- Jetty Pilings: structure fish in the shadow of the posts ---
  ['bream',     'Jetty Bream',       'Bream',     'jetty',   ['dawn','morning','midday','dusk'], 'calm', 'shaker', 0.3, 1.4, 26, 'common', 'stripes', 0.42, '#8c9a8f', '#eef2e4', '#6d7d70', '#3f4f42'],
  ['snapper',   'Golden Snapper',    'Snapper',   'jetty',   ['morning','dusk'],          'active', 'shaker',  1.0, 4.4,  36, 'uncommon',  'stripes', 0.42, '#e08a2e', '#fbe3b8', '#b96a1c', '#8a4d10'],
  ['cod',       'Mottled Estuary Cod','Cod',     'jetty',   ['dusk','night'],            'calm',   'steady',  1.5, 6.5,  34, 'rare',      'spots',   0.34, '#7a6248', '#e6d7ba', '#5d4a34', '#3a2c1c'],
  ['grouper',   'Coral Grouper',     'Grouper',   'jetty',   ['midday','dusk'],           'calm',   'steady',  2.0, 8.0,  40, 'epic',      'spots',   0.36, '#a34a3a', '#f2c9a8', '#7d3527', '#4a1f16'],
  ['garfish',   'Needle Garfish',    'Garfish',   'jetty',   ['dawn','morning'],          'active', 'leaper',  0.2, 0.7,  48, 'rare',      'plain',   0.16, '#6fa8a0', '#e8f6f0', '#4f857c', '#2c5a52'],
  ['baron',     'The Jetty Baron',   'Baron',     'jetty',   ['dusk','night'],            'active', 'boss-jetty', 7, 13,  46, 'radiant',   'stripes', 0.44, '#7d3a8c', '#ecd9f2', '#5d2a6b', '#f2c14e'],

  // --- Coral Lagoon: colour, grazing parrotfish, emperors ---
  ['parrotfish','Rainbow Parrotfish','Parrotfish','coral',   ['midday','morning'],        'calm',   'steady',  0.8, 3.6,  38, 'uncommon',  'scales',  0.38, '#2ea8a0', '#b8ecdf', '#1f7d76', '#ef6a9a'],
  ['surgeon',   'Blue Surgeonfish',  'Surgeon',   'coral',   ['midday','dusk'],           'active', 'shaker',  0.4, 1.6,  44, 'rare',      'plain',   0.44, '#2b5fd9', '#bcd4fb', '#1d46a3', '#f2d14e'],
  ['emperor',   'Red Emperor',       'Emperor',   'coral',   ['dawn','dusk'],             'active', 'runner',  1.5, 6.0,  42, 'epic',      'stripes', 0.40, '#d94f3a', '#fbd9c0', '#b03a28', '#7d2416'],
  ['sweetlip',  'Painted Sweetlip',  'Sweetlip',  'coral',   ['morning','dusk','night'],  'calm',   'steady',  1.0, 4.8,  40, 'legendary', 'spots',   0.36, '#e8b13a', '#fdf0c8', '#c48f24', '#4a3a7d'],
  ['empress',   'The Coral Empress', 'Empress',   'coral',   ['dawn','midday'],           'active', 'boss-coral', 6, 12, 52, 'mythic',    'stripes', 0.38, '#d9266b', '#fbd3e4', '#a31a4f', '#7d1a4f'],

  // --- River Mouth: fresh meets salt, eels and perch ---
  ['perch',     'River Perch',       'Perch',     'river',   ['dawn','morning','dusk'],   'active', 'shaker',  0.4, 1.8,  26, 'common',    'stripes', 0.36, '#7d9b5a', '#eef2d2', '#5d7a40', '#33471f'],
  ['eel',       'Longfin Eel',       'Eel',       'river',   ['night','dusk'],            'calm',   'steady',  0.8, 4.0,  32, 'uncommon',  'plain',   0.18, '#4a5d4f', '#cfdcc8', '#35463a', '#1f2c22'],
  ['saratoga',  'Spotted Saratoga',  'Saratoga',  'river',   ['dawn','morning'],          'active', 'leaper',  1.2, 5.2,  50, 'rare',      'spots',   0.30, '#8c7a3a', '#f2e6bc', '#6b5c28', '#d94f3a'],
  ['matriarch', 'The River Matriarch','Matriarch','river',   ['dawn','night'],            'calm',   'boss-river', 10, 18, 48, 'mythic',    'scales',  0.38, '#5a3a7d', '#e2d4f2', '#412a5d', '#c9a8ef'],
];

export const SPECIES = ROWS.map(r => ({
  id: r[0], name: r[1], short: r[2], spot: r[3], times: r[4],
  temperament: r[5], fight: r[6], kgMin: r[7], kgMax: r[8],
  coinsPerKg: r[9], rarity: r[10], pattern: r[11], depth: r[12],
  colors: { back: r[13], belly: r[14], fin: r[15], accent: r[16] },
  boss: r[6].startsWith('boss-'),
}));

export const BOSS_BY_SPOT = {};
for (const sp of SPECIES) if (sp.boss) BOSS_BY_SPOT[sp.spot] = sp;

export function speciesById(id) {
  return SPECIES.find(s => s.id === id) || SPECIES[0];
}

// Coin price of one landed fish. Perfect casts and the daily market
// bonus multiply; a golden variant pays triple (boss-and-market.js).
export function priceForCatch(sp, kg, opts) {
  const o = opts || {};
  let price = sp.coinsPerKg * kg;
  if (o.perfect) price *= 1.25;
  if (o.market) price *= 1.6;
  if (o.golden) price *= 3;
  return Math.max(4, Math.round(price));
}
