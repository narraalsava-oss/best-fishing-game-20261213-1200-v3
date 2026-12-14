// SUNLIT ARCHIPELAGO — boss hunt. Entry point: owns the game state,
// the frame loop, scene composition (sky, water, mangrove layers,
// jetty, shadow, fish, angler, interface) and every player action.
// 32 species, 6 spots, 6 named bosses, 7 rarities, golden variants,
// a daily market and a 7-day season to bank 6,000 coins.
import { priceForCatch } from './species-table.js';
import { SPOTS, nextTimeId, spotById, timeById } from './spots-tides-times.js';
import { TACKLE, buyOrEquip, cycleBait, gearStats, tackleById } from './tackle-shop.js';
import { createCatchLog, recordCatch } from './catch-log.js';
import { applyCatchToQuest, makeDailyQuest } from './daily-quest.js';
import { marketSpeciesForDay, SEASON_DAYS, SEASON_TARGET } from './boss-and-market.js';
import {
  startCharge, updateCharge, releaseCast, updateCastFlight,
  updateWaiting, pressWhileWaiting, BOBBER_Y,
} from './cast-and-bite.js';
import { startFight, updateFight, fightFishPosition } from './tension-fight.js';
import { createAudioSynth } from './audio-synth.js';
import { bindInput, isActionPress } from './input.js';
import { drawSky, drawWater, drawReflections, drawCastZones } from './render-sky-water.js';
import { drawMangroveLayers, drawJetty } from './render-mangrove.js';
import { drawAnglerAndRod, drawBobber } from './render-angler.js';
import { drawFish, drawFishShadow, drawSplashRings, drawSpray } from './render-fish.js';
import {
  drawTitleChip, drawSpotTabs, drawSidePanel, drawBottomBar, drawMessageToast,
  drawTensionCard, drawPowerMeter, drawBossChip, drawCatchCard,
  drawJournalGrid, drawShop,
} from './render-panel.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
let rngState = (parseInt(params.get('seed') || '0', 10) || (Date.now() % 2147483647)) >>> 0;
function rng() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const audio = createAudioSynth();

const state = {
  rng,
  phase: 'idle', // idle | charging | casting | waiting | fight | landed
  spot: 'roots',
  time: 'morning',
  tide: 'rising',
  tideProgress: 0,
  day: 1,
  banked: 0,
  marketId: marketSpeciesForDay(1).id,
  coins: 120,
  gear: { rod: 'rod-bamboo', reel: 'reel-hand', bait: 'shrimp' },
  owned: ['rod-bamboo', 'reel-hand', 'shrimp'],
  log: createCatchLog(),
  quest: null,
  cast: null,
  wait: null,
  fight: null,
  landed: null,
  shopOpen: false,
  shopSel: 0,
  journalOpen: false,
  message: 'Hold SPACE to charge your first cast into the roots.',
  messageT: 5,
  events: [],
  frozen: false,
  birdT: 6,
  say(message, seconds) {
    state.message = message;
    state.messageT = seconds || 3;
  },
};
state.quest = makeDailyQuest(rng, state.day);

function advanceTide(amount) {
  state.tideProgress += amount;
  if (state.tideProgress >= 1) {
    state.tideProgress = 0;
    state.tide = state.tide === 'rising' ? 'falling' : 'rising';
    state.say('The tide turns — now ' + state.tide + '. Different fish move in.', 3.4);
  }
}

function startNewDay() {
  state.day += 1;
  state.time = 'dawn';
  state.tide = 'rising';
  state.tideProgress = 0;
  state.log.coinsToday = 0;
  state.marketId = marketSpeciesForDay(state.day).id;
  state.quest = makeDailyQuest(rng, state.day);
  state.phase = 'idle';
  state.wait = null;
  state.fight = null;
  state.landed = null;
  if (state.day > SEASON_DAYS) {
    const won = state.banked >= SEASON_TARGET;
    state.say(won
      ? 'Season complete — ' + state.banked.toLocaleString('en-US') + ' banked. Archipelago champion!'
      : 'Season over — ' + state.banked.toLocaleString('en-US') + ' / ' + SEASON_TARGET.toLocaleString('en-US') + '. R for a new season.', 6);
    state.day = SEASON_DAYS;
  } else {
    state.say('Day ' + state.day + '/' + SEASON_DAYS + ' — dawn. Market wants ' +
      marketSpeciesForDay(state.day).short + ' at +60%.', 4);
  }
  state.events.push('bird');
}

function settleLanded() {
  const f = state.fight;
  const perfect = !!(state.cast && state.cast.target && state.cast.target.perfect);
  const price = priceForCatch(f.sp, f.kg, {
    perfect,
    golden: f.golden,
    market: state.marketId === f.sp.id,
  });
  const { entry, isNew } = recordCatch(state, f.sp, f.kg, price, { golden: f.golden });
  const reward = applyCatchToQuest(state.quest, f.sp, f.kg, { golden: f.golden });
  if (reward > 0) {
    state.coins += reward;
    state.log.coinsToday += reward;
    state.banked += reward;
    state.events.push('quest');
    state.say('Quest complete! +' + reward + ' coins. ' + f.sp.name + ' landed!', 4.5);
  } else if (f.sp.boss) {
    state.say('BOSS LANDED — ' + f.sp.name + ', ' + f.kg.toFixed(1) + ' kg, +' + price + ' coins!', 4.5);
  } else if (f.golden) {
    state.say('GOLDEN ' + f.sp.name + '! Triple price: +' + price + ' coins!', 4.5);
  } else {
    state.say(f.sp.name + ' landed — ' + f.kg.toFixed(1) + ' kg, +' + price + ' coins!', 3.6);
  }
  state.landed = { sp: f.sp, entry, isNew };
  state.fight = null;
  state.wait = null;
  state.phase = 'landed';
  state.events.push('catch', 'coin');
  advanceTide(0.3);
}

function settleLost(kind) {
  const name = state.fight ? state.fight.sp.name : 'The fish';
  state.fight = null;
  state.wait = null;
  state.phase = 'idle';
  if (kind === 'snapped') {
    state.events.push('snap');
    state.say('SNAP! The line broke — let go when it runs. ' + name + ' is gone.', 4);
  } else {
    state.events.push('slip');
    state.say('Slack line — the hook fell out. Keep gentle tension on.', 4);
  }
}

const input = bindInput(canvas, {
  onPress(code) {
    audio.unlock();
    if (state.frozen) return;
    if (state.shopOpen) {
      if (code === 'ArrowDown') { state.shopSel = (state.shopSel + 1) % TACKLE.length; audio.play('tick'); }
      else if (code === 'ArrowUp') { state.shopSel = (state.shopSel + TACKLE.length - 1) % TACKLE.length; audio.play('tick'); }
      else if (code === 'Enter') {
        const result = buyOrEquip(state, TACKLE[state.shopSel]);
        state.say(result.message, 2.6);
        audio.play(result.sound);
      } else if (code === 'KeyS' || code === 'Escape') state.shopOpen = false;
      return;
    }
    if (state.journalOpen && (code === 'KeyL' || code === 'Escape')) {
      state.journalOpen = false;
      return;
    }
    if (isActionPress(code)) {
      if (state.phase === 'idle') startCharge(state);
      else if (state.phase === 'waiting') {
        if (pressWhileWaiting(state) === 'fight') {
          const w = state.wait;
          startFight(state, w.sp, w.kg, w.golden);
          state.wait = null;
        }
      } else if (state.phase === 'landed') {
        state.phase = 'idle';
        state.landed = null;
        state.journalOpen = false;
      }
      return;
    }
    if (code.startsWith('Digit')) {
      const spot = SPOTS[parseInt(code.slice(5), 10) - 1];
      if (spot && state.phase !== 'fight') {
        state.spot = spot.id;
        if (state.phase === 'waiting' || state.phase === 'charging') {
          state.phase = 'idle';
          state.wait = null;
        }
        state.say(spot.name + ' — ' + spot.blurb + '.', 2.6);
        audio.play('tick');
      }
    } else if (code === 'KeyB' && state.phase === 'idle') {
      const bait = cycleBait(state);
      state.say('Rigged ' + bait.name + ' — ' + bait.effect.toLowerCase() + '.', 2.8);
      audio.play('tick');
    } else if (code === 'KeyS') {
      state.shopOpen = true;
      audio.play('tick');
    } else if (code === 'KeyL') {
      state.journalOpen = !state.journalOpen;
      audio.play('tick');
    } else if (code === 'KeyT' && state.phase !== 'fight') {
      if (state.time === 'night') {
        startNewDay();
      } else {
        state.time = nextTimeId(state.time);
        if (state.phase === 'waiting') { state.phase = 'idle'; state.wait = null; }
        state.say('You wait. It is ' + timeById(state.time).name.toLowerCase() + ' now — new fish wake.', 3);
        advanceTide(0.55);
        audio.play('bird');
      }
    } else if (code === 'KeyR') {
      if (state.day >= SEASON_DAYS && state.time === 'dawn') {
        state.day = 0;
        state.banked = 0;
      }
      startNewDay();
    } else if (code === 'KeyM') {
      state.say(audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1.6);
    }
  },
  onRelease(code) {
    if (state.frozen) return;
    if (isActionPress(code) && state.phase === 'charging' && !input.isHolding()) {
      releaseCast(state);
    }
  },
});

function update(dt) {
  if (state.messageT > 0) state.messageT -= dt;
  state.birdT -= dt;
  if (state.birdT <= 0) {
    state.birdT = 7 + rng() * 9;
    if (state.time !== 'night') audio.play('bird');
  }
  if (state.phase === 'charging') updateCharge(state, dt);
  else if (state.phase === 'casting') updateCastFlight(state, dt);
  else if (state.phase === 'waiting') updateWaiting(state, dt);
  else if (state.phase === 'fight') {
    const result = updateFight(state, dt, input.isHolding());
    if (result === 'landed') settleLanded();
    else if (result) settleLost(result);
  }
  for (const e of state.events) audio.play(e);
  state.events.length = 0;
}

function bobberPosition() {
  if (!state.cast || !state.cast.target) return null;
  const target = state.cast.target;
  if (state.phase === 'casting') {
    const f = Math.min(1, state.cast.flightT || 0);
    return {
      x: 560 + (target.x - 560) * f,
      y: 300 + (BOBBER_Y - 300) * f - Math.sin(f * Math.PI) * 150,
      dip: 0,
    };
  }
  return { x: target.x, y: BOBBER_Y, dip: state.wait ? state.wait.dip : 0 };
}

function fightFishLength(f) {
  return Math.min(340, 185 + f.kg * 12);
}

function anglerPose(t) {
  const bobber = bobberPosition();
  switch (state.phase) {
    case 'charging':
      return { lean: -0.3, rodAngle: -0.66 - (state.cast.power / 100) * 0.55, bend: 0.14, target: null, tension01: 0 };
    case 'casting':
      return { lean: 0.35, rodAngle: -1.2 + Math.min(1, state.cast.flightT || 0) * 0.72, bend: 0.05, target: bobber, tension01: 0.25 };
    case 'waiting':
      return { lean: 0.06, rodAngle: -0.52, bend: 0.1, target: bobber, tension01: 0.3 };
    case 'fight': {
      const f = state.fight;
      const pos = fightFishPosition(state, t);
      const len = fightFishLength(f);
      return {
        lean: f.phase === 'run' ? -0.85 : f.phase === 'shake' ? -0.45 : 0.22,
        rodAngle: -0.82,
        bend: 0.22 + (f.tension / 100) * 0.78,
        // Fish is drawn flipped (head toward the angler): mouth is
        // on the left, so the taut line never crosses its face.
        target: { x: pos.x - Math.cos(pos.angle) * len * 0.48, y: pos.y - Math.sin(pos.angle) * len * 0.48 },
        tension01: f.tension / 100,
        reeling: f.holding,
      };
    }
    case 'landed':
      return { lean: 0.14, rodAngle: -0.98, bend: 0.04, target: null, tension01: 0 };
    default:
      return { lean: 0, rodAngle: -0.62 + Math.sin(t * 1.4) * 0.03, bend: 0.03, target: null, tension01: 0 };
  }
}

function drawAmbientShadows(t) {
  const swimmers = [
    { x: 620, y: 590, len: 76, speed: 13, phase: 0 },
    { x: 830, y: 626, len: 98, speed: -10, phase: 2.4 },
    { x: 540, y: 644, len: 58, speed: 9, phase: 4.1 },
  ];
  for (const s of swimmers) {
    const travel = ((t * s.speed + s.phase * 90) % 560 + 560) % 560;
    const x = s.speed > 0 ? 440 + travel : 980 - travel;
    const y = s.y + Math.sin(t * 1.7 + s.phase) * 6;
    ctx.save();
    ctx.translate(x, y);
    if (s.speed < 0) ctx.scale(-1, 1);
    ctx.translate(-x, -y);
    drawFishShadow(ctx, { depth: 0.3 }, x, y, s.len, Math.sin(t * 2.4 + s.phase) * 0.06, 0.32);
    ctx.restore();
  }
}

function bottomHint() {
  if (state.shopOpen) return '↑↓ choose tackle · ENTER buy / rig · S close shop';
  if (state.journalOpen) return 'Species journal — rarity frames, silhouettes show where to hunt · L close';
  switch (state.phase) {
    case 'charging': return 'Release in the gold band for a perfect cast';
    case 'waiting': return 'Read the shadow: twitch active fish, never twitch calm ones — strike on "!"';
    case 'fight': return 'Hold SPACE to reel at REST · let go on RUN / HEAD-SHAKE · slack drops the hook';
    case 'landed': return 'SPACE to cast again · L journal · S shop · 1–6 spot';
    default: return 'Hold SPACE to cast · 1–6 spot · T wait · B bait · S shop · L journal';
  }
}

function render(t) {
  const { sunX } = drawSky(ctx, state, t);
  drawWater(ctx, state, t, sunX);
  drawReflections(ctx, state, t, [
    { x: 90, width: 90, color: '#2c5a3e', seed: 11 },
    { x: 470, width: 60, color: '#2c5a3e', seed: 23 },
    { x: 905, width: 110, color: '#22402e', seed: 37 },
  ]);
  drawMangroveLayers(ctx, state, t);
  drawAmbientShadows(t);
  drawJetty(ctx, state, t);

  const bobber = bobberPosition();
  if (state.phase === 'charging' || state.phase === 'waiting') {
    drawCastZones(ctx, state, state.cast && state.cast.target ? state.cast.target.zone : null);
  }
  if (state.phase === 'charging' && state.cast.target) {
    ctx.strokeStyle = 'rgba(255,214,90,0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(state.cast.target.x, BOBBER_Y + 6, 30, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (state.phase === 'waiting' && state.wait && bobber) {
    const w = state.wait;
    const shadowX = bobber.x - w.shadowOff;
    const shadowY = BOBBER_Y + 36 + Math.sin(t * 2.1) * 4;
    const shadowLen = 110 + Math.min(150, w.kg * 13);
    drawFishShadow(ctx, w.sp, shadowX, shadowY, shadowLen, Math.sin(t * 2.6) * 0.07, 0.62);
    drawSplashRings(ctx, bobber.x, BOBBER_Y + 8, t * 0.5, 0.55);
    if (w.stage === 'bite') {
      ctx.font = '900 56px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(255,246,223,0.95)';
      ctx.strokeText('!', bobber.x + 28, BOBBER_Y - 46);
      ctx.fillStyle = '#d92632';
      ctx.fillText('!', bobber.x + 28, BOBBER_Y - 46);
    } else if (w.stage === 'nibble') {
      ctx.font = '900 32px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillText('…', bobber.x + 26, BOBBER_Y - 36);
    }
  }

  if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    const pos = fightFishPosition(state, t);
    const len = fightFishLength(f);
    drawSplashRings(ctx, pos.x, BOBBER_Y + 12, t * 0.8, 1.2);
    if (f.leapT >= 0 || f.splashT > 0) {
      drawSpray(ctx, pos.x + len * 0.16, BOBBER_Y + 2, t, 46, 118);
      drawSpray(ctx, pos.x + len * 0.4, pos.y + len * 0.22, t + 0.4, 24, 76);
    }
    drawFish(ctx, f.sp, pos.x, pos.y, len, pos.angle, {
      golden: f.golden,
      glow: true,
      flip: true,
      flap: Math.sin(t * 9) * 0.8,
    });
  }

  drawAnglerAndRod(ctx, state, t, anglerPose(t));

  if (bobber && (state.phase === 'casting' || state.phase === 'waiting')) {
    drawBobber(ctx, bobber.x, bobber.y, bobber.dip, t);
  }

  if (state.phase === 'fight' && state.fight) {
    const pos = fightFishPosition(state, t);
    const len = fightFishLength(state.fight);
    drawBossChip(ctx, state, pos.x, Math.max(128, pos.y - len * state.fight.sp.depth * 0.62 - 34));
  }

  if (state.phase === 'landed') drawCatchCard(ctx, state, t);
  if (state.journalOpen && !state.shopOpen) {
    if (state.phase === 'landed') drawJournalGrid(ctx, state, 428, 84, 568);
    else drawJournalGrid(ctx, state, 150, 104, 712);
  }
  if (state.shopOpen) drawShop(ctx, state);

  drawTitleChip(ctx, state);
  if (!state.shopOpen && !state.journalOpen &&
      (state.phase === 'idle' || state.phase === 'charging' || state.phase === 'waiting')) {
    drawSpotTabs(ctx, state);
  }
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state, bottomHint());
  if (state.phase === 'fight') drawTensionCard(ctx, state);
  if (state.phase === 'charging') drawPowerMeter(ctx, state, gearStats(state).reach);
  if (!state.shopOpen) drawMessageToast(ctx, state);
}

const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  render(2.35);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let clock = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    update(dt);
    render(clock);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Test hook: the automated playtest drives the real loop with keys
// and reads state here; forceBite skips the shadow's approach only.
window.__game = {
  state,
  forceBite() {
    if (state.wait) {
      state.wait.stage = 'bite';
      state.wait.biteWindow = 2.5;
      state.wait.dip = 17;
    }
  },
  tackle: TACKLE,
  spotName: () => spotById(state.spot).name,
  baitName: () => tackleById(state.gear.bait).name,
};
