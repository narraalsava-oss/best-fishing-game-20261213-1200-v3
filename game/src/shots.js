// Deterministic screenshot states (?shot=cover|cast|catch|shop):
// the real game, posed at its four peak moments — a boss leap
// mid-fight, a shadow nibbling at the bobber, a landed catch with
// the journal, and the dusk tackle shop with its market board.
import { speciesById } from './species-table.js';

function seedLog(state, entries, journalIds, coinsToday, totalCatches) {
  state.log.entries = entries.map(([id, kg, price, golden]) => {
    const sp = speciesById(id);
    return { id, name: sp.name, short: sp.short, kg, price, rarity: sp.rarity, golden: !!golden, boss: sp.boss };
  });
  state.log.journal = {};
  for (const id of journalIds) {
    const sp = speciesById(id);
    state.log.journal[id] = { count: 1 + (id.length % 3), bestKg: +(sp.kgMin + (sp.kgMax - sp.kgMin) * 0.62).toFixed(1) };
  }
  state.log.coinsToday = coinsToday;
  state.log.totalCatches = totalCatches;
}

const FOUND_14 = ['mullet', 'archer', 'jack', 'flathead', 'whiting', 'milkfish',
  'queenfish', 'threadfin', 'barramundi', 'bream', 'snapper', 'cod',
  'parrotfish', 'perch'];

export function applyShot(state, shot) {
  state.frozen = true;
  state.message = '';
  state.messageT = 0;
  state.day = 3;
  state.banked = 3260;
  state.marketId = 'snapper';
  state.quest = { kind: 'rarity', need: 2, minRank: 2, reward: 300, text: 'Land 2 Rare+ fish', progress: 1, done: false };

  if (shot === 'cover') {
    // Peak moment: the Coral Empress, boss of the lagoon, leaping
    // on a taut line while the log prices the day.
    state.spot = 'coral';
    state.time = 'morning';
    state.tide = 'rising';
    state.coins = 1480;
    state.gear = { rod: 'rod-carbon', reel: 'reel-drag', bait: 'crab' };
    state.owned = ['rod-bamboo', 'rod-fibre', 'rod-carbon', 'reel-hand', 'reel-spin', 'reel-drag', 'shrimp', 'worm', 'lure', 'crab'];
    seedLog(state, [
      ['snapper', 4.1, 238, true],
      ['jack', 4.1, 141],
      ['queenfish', 3.1, 87],
      ['threadfin', 2.6, 94],
    ], FOUND_14, 1840, 11);
    const boss = speciesById('empress');
    state.phase = 'fight';
    state.cast = { power: 76, dir: 1, flightT: 1, target: { zone: 'channel', x: 875, perfect: true } };
    state.fight = {
      sp: boss, kg: 9.4, golden: false, tension: 71, stamina: 46,
      distance: 0.64, phase: 'run', phaseT: 1, slackT: 0, peggedT: 0,
      holding: false, leapT: 0.42, splashT: 0.5, t: 3,
    };
  } else if (shot === 'cast') {
    state.spot = 'flat';
    state.time = 'morning';
    state.tide = 'rising';
    state.coins = 512;
    state.gear = { rod: 'rod-fibre', reel: 'reel-spin', bait: 'lure' };
    state.owned = ['rod-bamboo', 'rod-fibre', 'reel-hand', 'reel-spin', 'shrimp', 'worm', 'lure'];
    seedLog(state, [
      ['threadfin', 2.9, 104],
      ['queenfish', 2.4, 67],
      ['milkfish', 1.8, 36],
      ['flathead', 1.9, 46],
    ], FOUND_14.slice(0, 9), 263, 5);
    state.phase = 'waiting';
    state.cast = { power: 58, dir: 1, flightT: 1, target: { zone: 'flat', x: 700, perfect: false } };
    state.wait = {
      sp: speciesById('bonefish'), kg: 3.4, golden: false, stage: 'nibble',
      t: 2, approachFor: 2, nibblesLeft: 1, nibbleT: 0.5, biteWindow: 0,
      twitched: false, dip: 6, shadowOff: 64,
    };
    state.message = 'Active shadow — tap SPACE to twitch on the nibble!';
    state.messageT = 9;
  } else if (shot === 'catch') {
    state.spot = 'roots';
    state.time = 'morning';
    state.tide = 'rising';
    state.coins = 1372;
    state.gear = { rod: 'rod-fibre', reel: 'reel-spin', bait: 'lure' };
    state.owned = ['rod-bamboo', 'rod-fibre', 'reel-hand', 'reel-spin', 'shrimp', 'worm', 'lure'];
    seedLog(state, [
      ['barramundi', 8.6, 258],
      ['jack', 3.2, 109],
      ['queenfish', 3.1, 87],
      ['archer', 0.9, 38],
    ], FOUND_14, 1372, 8);
    state.quest.done = true;
    const sp = speciesById('barramundi');
    state.phase = 'landed';
    state.landed = {
      sp,
      entry: { id: sp.id, name: sp.name, short: sp.short, kg: 8.6, price: 258, rarity: sp.rarity, golden: false, boss: false },
      isNew: true,
    };
    state.journalOpen = true;
  } else if (shot === 'shop') {
    state.spot = 'jetty';
    state.time = 'dusk';
    state.tide = 'falling';
    state.coins = 1180;
    state.gear = { rod: 'rod-fibre', reel: 'reel-spin', bait: 'shrimp' };
    state.owned = ['rod-bamboo', 'rod-fibre', 'reel-hand', 'reel-spin', 'shrimp', 'worm', 'lure'];
    seedLog(state, [
      ['snapper', 4.1, 236],
      ['cod', 5.6, 190],
      ['jack', 2.8, 95],
      ['barramundi', 3.9, 117],
    ], FOUND_14, 731, 9);
    state.phase = 'idle';
    state.shopOpen = true;
    state.shopSel = 2; // Carbon Rod highlighted
  }
}
