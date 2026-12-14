// The tension fight: hold to reel, let go when the fish runs.
// Reeling raises line tension and tires the fish; runs and
// head-shakes spike tension twice as fast, so mashing snaps the
// line. Slack for too long and the hook falls out. Each species
// fights its pattern — runners sprint, shakers thrash, leapers
// jump, and the six named bosses chain their own sequences.
import { gearStats } from './tackle-shop.js';
import { BOBBER_Y } from './cast-and-bite.js';

const PATTERNS = {
  steady:        { run: [0.7, 1.1], rest: [1.4, 2.2], shake: 0.15, leap: 0.1, power: 1.0 },
  runner:        { run: [1.1, 1.9], rest: [1.1, 1.8], shake: 0.1,  leap: 0.2, power: 1.15 },
  shaker:        { run: [0.6, 1.0], rest: [1.2, 1.9], shake: 0.55, leap: 0.1, power: 1.05 },
  leaper:        { run: [0.8, 1.3], rest: [1.2, 1.9], shake: 0.15, leap: 0.75, power: 1.1 },
  'boss-root':   { run: [1.3, 2.0], rest: [1.0, 1.5], shake: 0.4,  leap: 0.2, power: 1.45 },
  'boss-flat':   { run: [1.6, 2.4], rest: [1.2, 1.7], shake: 0.1,  leap: 0.05, power: 1.4 },
  'boss-channel':{ run: [1.2, 1.9], rest: [0.9, 1.4], shake: 0.2,  leap: 0.85, power: 1.55 },
  'boss-jetty':  { run: [0.9, 1.4], rest: [0.9, 1.4], shake: 0.7,  leap: 0.25, power: 1.45 },
  'boss-coral':  { run: [1.0, 1.6], rest: [0.9, 1.4], shake: 0.35, leap: 0.6, power: 1.5 },
  'boss-river':  { run: [1.4, 2.2], rest: [1.1, 1.6], shake: 0.3,  leap: 0.4, power: 1.5 },
};

export function startFight(state, sp, kg, golden) {
  state.phase = 'fight';
  state.fight = {
    sp, kg, golden: !!golden,
    tension: 34,
    stamina: 100,
    distance: 0.82,          // 1 = far out, 0 = at the jetty
    phase: 'rest',           // rest | run | shake
    phaseT: 1.1,
    slackT: 0,
    peggedT: 0,
    holding: false,
    leapT: -1,
    splashT: 0,
    t: 0,
  };
  state.events.push('strike');
  if (sp.boss) state.say('BOSS FISH — ' + sp.name + '! Let go on its runs!', 3.6);
  else state.say(sp.name + ' on! Reel at REST, let go on the RUN.', 3);
}

function nextPhase(state, f) {
  const p = PATTERNS[f.sp.fight] || PATTERNS.steady;
  const tired = 1 - f.stamina / 100;
  if (f.phase === 'rest') {
    const roll = state.rng();
    f.phase = roll < p.shake ? 'shake' : 'run';
    const span = p.run;
    f.phaseT = (span[0] + state.rng() * (span[1] - span[0])) * (1 - tired * 0.35);
    if (state.rng() < p.leap) { f.leapT = 0; state.events.push('splash'); }
    else state.events.push('run');
  } else {
    f.phase = 'rest';
    const span = p.rest;
    f.phaseT = span[0] + state.rng() * (span[1] - span[0]) + tired * 0.7;
  }
}

// Returns 'landed' | 'snapped' | 'slipped' | null.
export function updateFight(state, dt, holding) {
  const f = state.fight;
  const gear = gearStats(state);
  const p = PATTERNS[f.sp.fight] || PATTERNS.steady;
  f.t += dt;
  f.holding = holding;
  f.phaseT -= dt;
  if (f.phaseT <= 0) nextPhase(state, f);
  if (f.leapT >= 0) {
    f.leapT += dt / 0.85;
    if (f.leapT >= 1) { f.leapT = -1; f.splashT = 0.7; state.events.push('splash'); }
  }
  if (f.splashT > 0) f.splashT -= dt;

  const surging = f.phase !== 'rest';
  if (holding) {
    const rise = (surging ? 46 : 17) * p.power * gear.strain;
    f.tension += rise * dt;
    f.stamina -= (surging ? 3.5 : 11) * dt;
    f.distance -= (surging ? 0.008 : 0.075 * gear.wind) * dt;
    f.slackT = 0;
    if (Math.random() < dt * 9) state.events.push('reel');
  } else {
    f.tension -= 34 * dt;
    f.distance += (surging ? 0.05 * p.power : 0.012) * dt;
    if (f.tension < 9) f.slackT += dt; else f.slackT = 0;
  }
  f.tension = Math.max(0, Math.min(112, f.tension));
  f.distance = Math.max(0, Math.min(1, f.distance));
  f.stamina = Math.max(0, f.stamina);

  if (f.tension >= 100) {
    f.peggedT += dt;
    if (f.peggedT > 0.55) return 'snapped';
  } else f.peggedT = 0;
  if (f.slackT > 2.1) return 'slipped';
  if (f.distance <= 0.04 && f.stamina < 62) return 'landed';
  if (f.stamina <= 0 && f.distance <= 0.22) return 'landed';
  return null;
}

// Where the fish is drawn: distance maps across the water, leaps arc
// it out with spray, tired fish roll near the surface.
export function fightFishPosition(state, t) {
  const f = state.fight;
  const x = 470 + f.distance * 430;
  let y = BOBBER_Y - 6 + Math.sin(t * 2.3) * 5;
  let angle = Math.sin(t * 3.1) * 0.08;
  if (f.leapT >= 0) {
    const k = f.leapT;
    y = BOBBER_Y - 10 - Math.sin(k * Math.PI) * 168;
    angle = -0.62 + k * 1.25;
  } else if (f.stamina < 38) {
    y = BOBBER_Y - 16 + Math.sin(t * 4.2) * 4;
    angle = Math.sin(t * 4.2) * 0.22;
  }
  return { x, y, angle };
}

export function fightBanner(f) {
  if (f.phase === 'run') return 'RUN! Let go!';
  if (f.phase === 'shake') return 'HEAD-SHAKE! Let go!';
  return 'REST — reel!';
}
