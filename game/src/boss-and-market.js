// Boss hunt, golden variants, the daily market and the 7-day season.
// One named boss fish rules each of the 6 spots; it only shows when
// its spot and time line up, and it fights with its own pattern.
// The market board pays +60% for one species each day, golden
// variants (1 in 20) pay triple, and the season asks you to bank
// 6,000 coins in 7 days.
import { SPECIES, BOSS_BY_SPOT, speciesById } from './species-table.js';

export const SEASON_DAYS = 7;
export const SEASON_TARGET = 6000;
export const GOLDEN_CHANCE = 1 / 20;
export const MARKET_BONUS = 1.6;

export function bossForSpot(spotId) {
  return BOSS_BY_SPOT[spotId] || null;
}

// Deterministic per-day market pick (same board all day, new board
// tomorrow). Bosses never get the bonus — they are prize enough.
export function marketSpeciesForDay(day) {
  const pool = SPECIES.filter(s => !s.boss);
  let h = (day * 2654435761) >>> 0;
  h ^= h >> 13;
  return pool[h % pool.length];
}

export function rollGolden(rng) {
  return rng() < GOLDEN_CHANCE;
}

export function seasonLine(state) {
  return 'Day ' + state.day + '/' + SEASON_DAYS + ' · banked ' +
    state.banked.toLocaleString('en-US') + ' / ' +
    SEASON_TARGET.toLocaleString('en-US') + ' coins';
}

export function marketLine(state) {
  const sp = speciesById(state.marketId);
  return 'Market: ' + sp.short + ' +60% today';
}
