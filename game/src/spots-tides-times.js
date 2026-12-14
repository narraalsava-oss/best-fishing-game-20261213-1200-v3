// Six spots that look different in the frame, five times of day that
// relight the scene, and a turning tide. Spot + time + tide decide
// which of the 32 species can bite (cast-and-bite.js).

export const SPOTS = [
  { id: 'roots',   key: '1', name: 'Mangrove Roots', short: 'Roots',   blurb: 'red jacks in the root shade' },
  { id: 'flat',    key: '2', name: 'Sand Flat',      short: 'Flat',    blurb: 'bonefish ghosting over white sand' },
  { id: 'channel', key: '3', name: 'Deep Channel',   short: 'Channel', blurb: 'tarpon rolling in the deep run' },
  { id: 'jetty',   key: '4', name: 'Jetty Pilings',  short: 'Jetty',   blurb: 'snapper under the posts' },
  { id: 'coral',   key: '5', name: 'Coral Lagoon',   short: 'Coral',   blurb: 'parrotfish over living coral' },
  { id: 'river',   key: '6', name: 'River Mouth',    short: 'River',   blurb: 'fresh water meeting the salt' },
];

export function spotById(id) {
  return SPOTS.find(s => s.id === id) || SPOTS[0];
}

export const TIMES = [
  { id: 'dawn',    name: 'Dawn',    clock: '05:50' },
  { id: 'morning', name: 'Morning', clock: '08:15' },
  { id: 'midday',  name: 'Midday',  clock: '12:30' },
  { id: 'dusk',    name: 'Dusk',    clock: '18:20' },
  { id: 'night',   name: 'Night',   clock: '21:40' },
];

export function timeById(id) {
  return TIMES.find(t => t.id === id) || TIMES[1];
}

export function nextTimeId(id) {
  const i = TIMES.findIndex(t => t.id === id);
  return TIMES[(i + 1) % TIMES.length].id;
}

// Sky/water palettes per time of day. Morning stays the bright
// tropical signature; dusk and night are the contrast shots.
export const PALETTES = {
  dawn:    { skyTop: '#7fb6dd', skyMid: '#cfe3d8', skyLow: '#f7d9a8', sun: '#fff3c4', sunY: 300,
             waterTop: '#4fb3a9', waterDeep: '#1d6f74', hill: '#7fae8e', treeFar: '#6b9a72', treeMid: '#3f7a4c', treeNear: '#2c5a38' },
  morning: { skyTop: '#5fb2e8', skyMid: '#a8dcf2', skyLow: '#e8f6e8', sun: '#fff8d0', sunY: 120,
             waterTop: '#3fc1b5', waterDeep: '#14707e', hill: '#8fc49a', treeFar: '#74ac7c', treeMid: '#3f8a4e', treeNear: '#2c6338' },
  midday:  { skyTop: '#3f9fe0', skyMid: '#8fd0f5', skyLow: '#dff5ee', sun: '#ffffff', sunY: 70,
             waterTop: '#2fb8c4', waterDeep: '#0f6a86', hill: '#7fb98e', treeFar: '#5f9e6a', treeMid: '#35804a', treeNear: '#265c34' },
  dusk:    { skyTop: '#5a4a8c', skyMid: '#c96a7d', skyLow: '#f7b267', sun: '#ffd9a0', sunY: 330,
             waterTop: '#3a7d8c', waterDeep: '#174a5e', hill: '#5d6b7a', treeFar: '#4a6b58', treeMid: '#2f5240', treeNear: '#1f3d2c' },
  night:   { skyTop: '#16264d', skyMid: '#274a73', skyLow: '#4a7d8c', sun: '#f2f0d8', sunY: 110,
             waterTop: '#1d5a6b', waterDeep: '#0b3247', hill: '#2c4a52', treeFar: '#274a3d', treeMid: '#1a3a2c', treeNear: '#122a1f' },
};

export function paletteFor(timeId) {
  return PALETTES[timeId] || PALETTES.morning;
}
