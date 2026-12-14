// Cast and bite: hold to charge a ping-pong power meter, release to
// drop the bobber in the shallows / flat / channel zone (gold band =
// perfect cast), then read the water. A shadow slides in, nibbles
// tease, and the real bite dips deep with a "!". Calm fish spook if
// you twitch; active fish only commit after a twitch on the nibble.
// Spot, time, tide, zone and bait all shape which species arrives;
// the spot's named boss is a rare, heavier shadow.
import { SPECIES, rarityById } from './species-table.js';
import { gearStats } from './tackle-shop.js';
import { rollGolden } from './boss-and-market.js';

export const BOBBER_Y = 512;
export const ZONES = [
  { id: 'shallows', name: 'SHALLOWS', x: 520, rx: 105 },
  { id: 'flat',     name: 'FLAT',     x: 700, rx: 105 },
  { id: 'channel',  name: 'CHANNEL',  x: 875, rx: 105 },
];

export function zoneForPower(power, reach) {
  // Power 0-100 scaled by rod reach: weak rods cannot reach channel.
  const dist = (power / 100) * reach; // 0..118
  if (dist < 42) return ZONES[0];
  if (dist < 78) return ZONES[1];
  return ZONES[2];
}

export function startCharge(state) {
  state.phase = 'charging';
  state.cast = { power: 0, dir: 1, target: null, flightT: 0 };
  state.events.push('tick');
}

export function updateCharge(state, dt) {
  const c = state.cast;
  c.power += c.dir * dt * 118; // full sweep ~0.85 s
  if (c.power >= 100) { c.power = 100; c.dir = -1; }
  if (c.power <= 0) { c.power = 0; c.dir = 1; }
  const zone = zoneForPower(c.power, gearStats(state).reach);
  c.target = { zone: zone.id, x: zone.x, perfect: c.power >= 68 && c.power <= 82 };
}

export function releaseCast(state) {
  const c = state.cast;
  const zone = zoneForPower(c.power, gearStats(state).reach);
  const jitter = (state.rng() - 0.5) * 70;
  c.target = {
    zone: zone.id,
    x: Math.max(430, Math.min(965, zone.x + jitter)),
    perfect: c.power >= 68 && c.power <= 82,
  };
  c.flightT = 0;
  state.phase = 'casting';
  state.events.push('cast');
  if (c.target.perfect) state.say('Perfect cast — gold band! The fish will pay more.', 2.4);
}

export function updateCastFlight(state, dt) {
  state.cast.flightT += dt / 0.72;
  if (state.cast.flightT >= 1) {
    state.phase = 'waiting';
    state.wait = makeWait(state);
    state.events.push('plip');
  }
}

// Weighted species pick for this spot/time/tide/zone/bait.
export function pickSpecies(state) {
  const bait = gearStats(state).bait;
  const zone = state.cast.target.zone;
  let total = 0;
  const weighted = [];
  for (const sp of SPECIES) {
    if (sp.spot !== state.spot) continue;
    if (!sp.times.includes(state.time)) continue;
    let w = 10 - rarityById(sp.rarity).rank * 1.35;
    if (sp.boss) w = 0.55;                       // the boss is a rumour
    if (bait.pulls.includes(sp.id)) w *= 3;      // favourite bait
    if (zone === 'channel' && sp.kgMax >= 6) w *= 1.7;
    if (zone === 'shallows' && sp.kgMax <= 2) w *= 1.6;
    if (state.tide === 'rising' && (sp.spot === 'flat' || sp.spot === 'coral')) w *= 1.35;
    if (state.tide === 'falling' && (sp.spot === 'roots' || sp.spot === 'river')) w *= 1.35;
    if (w <= 0.05) continue;
    weighted.push([sp, w]);
    total += w;
  }
  if (!weighted.length) {
    // Quiet water: fall back to any fish of the spot so play never stalls.
    const any = SPECIES.filter(s => s.spot === state.spot && !s.boss);
    return any[Math.floor(state.rng() * any.length)];
  }
  let roll = state.rng() * total;
  for (const [sp, w] of weighted) {
    roll -= w;
    if (roll <= 0) return sp;
  }
  return weighted[weighted.length - 1][0];
}

function makeWait(state) {
  const sp = pickSpecies(state);
  const kg = sp.kgMin + state.rng() * (sp.kgMax - sp.kgMin);
  return {
    sp, kg,
    golden: rollGolden(state.rng),
    stage: 'approach',          // approach -> nibble -> bite
    t: 0,
    approachFor: 1.6 + state.rng() * 1.8,
    nibblesLeft: 1 + Math.floor(state.rng() * 2),
    nibbleT: 0,
    biteWindow: 0,
    twitched: false,
    dip: 0,
    shadowOff: 190,
  };
}

export function updateWaiting(state, dt) {
  const w = state.wait;
  w.t += dt;
  if (w.stage === 'approach') {
    w.shadowOff = Math.max(46, 190 - (w.t / w.approachFor) * 150);
    w.dip = Math.sin(w.t * 3.2) * 2.2;
    if (w.t >= w.approachFor) {
      w.stage = 'nibble';
      w.nibbleT = 0.55 + state.rng() * 0.5;
      state.events.push('nibble');
    }
  } else if (w.stage === 'nibble') {
    w.shadowOff = Math.max(30, w.shadowOff - dt * 14);
    w.dip = 5 + Math.sin(w.t * 14) * 3.4;
    w.nibbleT -= dt;
    if (w.nibbleT <= 0) {
      w.nibblesLeft -= 1;
      if (w.nibblesLeft > 0) {
        w.nibbleT = 0.7 + state.rng() * 0.7;
        state.events.push('nibble');
      } else if (w.sp.temperament === 'active' && !w.twitched) {
        // Active fish lose interest without a twitch: shadow leaves,
        // a new one arrives. Reading the fish matters.
        state.say('It needed a twitch — the active shadow drifts off.', 2.6);
        state.wait = makeWait(state);
      } else {
        w.stage = 'bite';
        w.biteWindow = 1.15;
        w.dip = 17;
        state.events.push('bite');
      }
    }
  } else if (w.stage === 'bite') {
    w.dip = 17 + Math.sin(w.t * 18) * 2;
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) {
      state.say('Too slow — the bait is stolen. Cast again.', 2.8);
      state.wait = null;
      state.phase = 'idle';
      state.events.push('slip');
    }
  }
}

// Space/mouse press while waiting. Returns 'fight' on a good strike.
export function pressWhileWaiting(state) {
  const w = state.wait;
  if (!w) return null;
  if (w.stage === 'bite') return 'fight';
  if (w.stage === 'nibble') {
    if (w.sp.temperament === 'active') {
      w.twitched = true;
      w.nibblesLeft = Math.min(w.nibblesLeft, 1);
      w.nibbleT = Math.min(w.nibbleT, 0.45);
      state.events.push('twitch');
      state.say('Twitch! The active fish turns on the bait…', 1.6);
    } else {
      state.say('You twitched at a calm fish — spooked! It is gone.', 2.8);
      state.wait = null;
      state.phase = 'idle';
      state.events.push('spook');
    }
  }
  return null;
}
