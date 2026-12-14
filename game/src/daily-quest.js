// One daily quest pinned in the panel: a small readable goal that
// pays bonus coins and points the player at a spot, rarity or weight.
import { rarityById } from './species-table.js';

const QUESTS = [
  { kind: 'rarity', need: 2, minRank: 2, reward: 300, text: 'Land 2 Rare+ fish' },
  { kind: 'weight', need: 14, reward: 260, text: 'Fill the bucket: 14 kg of fish' },
  { kind: 'count', need: 5, reward: 220, text: 'Land 5 fish before night' },
  { kind: 'golden', need: 1, reward: 400, text: 'Land a Golden variant (1 in 20)' },
  { kind: 'boss', need: 1, reward: 600, text: 'Land a named boss fish' },
];

export function makeDailyQuest(rng, day) {
  const base = QUESTS[Math.floor(rng() * QUESTS.length) % QUESTS.length];
  return { ...base, day, progress: 0, done: false };
}

export function questProgressText(quest) {
  if (quest.done) return 'Quest complete · +' + quest.reward + ' coins';
  const shown = quest.kind === 'weight'
    ? quest.progress.toFixed(1) + '/' + quest.need + ' kg'
    : Math.floor(quest.progress) + '/' + quest.need;
  return quest.text + ' · ' + shown + ' · +' + quest.reward;
}

// Returns bonus coins when this catch completes the quest.
export function applyCatchToQuest(quest, sp, kg, flags) {
  if (!quest || quest.done) return 0;
  const f = flags || {};
  if (quest.kind === 'rarity' && rarityById(sp.rarity).rank >= quest.minRank) quest.progress += 1;
  else if (quest.kind === 'weight') quest.progress += kg;
  else if (quest.kind === 'count') quest.progress += 1;
  else if (quest.kind === 'golden' && f.golden) quest.progress += 1;
  else if (quest.kind === 'boss' && sp.boss) quest.progress += 1;
  if (quest.progress >= quest.need) {
    quest.done = true;
    return quest.reward;
  }
  return 0;
}
