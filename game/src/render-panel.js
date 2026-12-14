// Interface that stays out of the water: a small title chip, six
// spot tabs while casting, a slim permanent catch-log panel (the
// day's worth is always visible), a clean tension card whose labels
// can never be crossed by the marker, a compact catch card, the
// 8x4 species journal, and the tackle shop with its market board.
// Nothing clips: every string is measured or sized to its box.
import { SPECIES, rarityById } from './species-table.js';
import { SPOTS, spotById, timeById } from './spots-tides-times.js';
import { TACKLE, tackleById } from './tackle-shop.js';
import { speciesFound } from './catch-log.js';
import { questProgressText } from './daily-quest.js';
import { fightBanner } from './tension-fight.js';
import { bossForSpot, SEASON_TARGET, SEASON_DAYS } from './boss-and-market.js';
import { drawFish } from './render-fish.js';
import { SCENE_W } from './render-sky-water.js';

const PANEL_X = SCENE_W;
const PANEL_W = 1280 - SCENE_W;
const INK = '#17323a';
const CREAM = '#fdf6e0';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawTitleChip(ctx, state) {
  rr(ctx, 16, 14, 482, 60, 14);
  ctx.fillStyle = 'rgba(253,246,224,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,58,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'SUNLIT ARCHIPELAGO', 34, 47, '900 27px system-ui, sans-serif', '#d94f1e');
  text(ctx, 'boss hunt', 482, 47, '700 16px system-ui, sans-serif', '#14707e', 'right');
  const spot = spotById(state.spot);
  const time = timeById(state.time);
  const bait = tackleById(state.gear.bait);
  text(ctx,
    spot.name + ' · ' + time.name + ' ' + time.clock + ' · Tide ' + state.tide +
    (state.tide === 'rising' ? ' ▲' : ' ▼') + ' · ' + bait.name,
    34, 68, '700 14.5px system-ui, sans-serif', INK);
}

export function drawSpotTabs(ctx, state) {
  const w = 104, gap = 7, y = 84;
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * (w + gap);
    const active = spot.id === state.spot;
    rr(ctx, x, y, w, 32, 16);
    ctx.fillStyle = active ? '#d94f1e' : 'rgba(10,52,58,0.72)';
    ctx.fill();
    text(ctx, spot.key + ' ' + spot.short, x + w / 2, y + 21,
      '800 15px system-ui, sans-serif', '#fff8e8', 'center');
  });
}

export function drawSidePanel(ctx, state) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(PANEL_X, 0, PANEL_W, 720);
  ctx.fillStyle = 'rgba(23,50,58,0.14)';
  ctx.fillRect(PANEL_X, 0, 2, 720);
  const x = PANEL_X + 18;
  const right = 1280 - 16;
  let y = 36;

  text(ctx, 'CATCH LOG', x, y, '900 20px system-ui, sans-serif', '#d94f1e');
  text(ctx, 'Day ' + state.day + '/' + SEASON_DAYS, right, y, '800 17px system-ui, sans-serif', '#14707e', 'right');
  y += 42;
  text(ctx, 'Catch ' + state.log.totalCatches, x, y, '900 31px system-ui, sans-serif', INK);
  text(ctx, speciesFound(state) + '/32 species', right, y, '800 14.5px system-ui, sans-serif', '#14707e', 'right');
  y += 36;
  text(ctx, state.log.coinsToday.toLocaleString('en-US') + ' coins today', x, y,
    '900 27px system-ui, sans-serif', '#c47a08');
  y += 26;
  text(ctx, 'Banked ' + state.banked.toLocaleString('en-US') + ' / ' +
    SEASON_TARGET.toLocaleString('en-US'), x, y, '700 15.5px system-ui, sans-serif', INK);
  y += 10;
  rr(ctx, x, y, right - x, 10, 5);
  ctx.fillStyle = '#e8dcc0';
  ctx.fill();
  rr(ctx, x, y, Math.max(10, (right - x) * Math.min(1, state.banked / SEASON_TARGET)), 10, 5);
  ctx.fillStyle = '#2fae5f';
  ctx.fill();
  y += 34;

  // Daily quest box.
  rr(ctx, x, y - 20, right - x, 54, 10);
  ctx.fillStyle = state.quest.done ? '#e2f2df' : '#fdf0d2';
  ctx.fill();
  ctx.strokeStyle = state.quest.done ? '#2fae5f' : '#e8b13a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, state.quest.done ? '★ DAILY QUEST DONE' : '★ DAILY QUEST', x + 12, y + 2,
    '900 14px system-ui, sans-serif', '#a86a04');
  text(ctx, questProgressText(state.quest), x + 12, y + 24,
    '700 13px system-ui, sans-serif', INK);
  y += 58;

  // Market line: today's +60% species.
  const market = SPECIES.find(s => s.id === state.marketId);
  rr(ctx, x, y - 19, right - x, 34, 9);
  ctx.fillStyle = '#e6f0fb';
  ctx.fill();
  text(ctx, 'Market: ' + market.short + ' +60%', x + 12, y + 3,
    '800 15px system-ui, sans-serif', '#1d5fa8');
  y += 42;

  text(ctx, 'LAST CATCHES', x, y, '900 15px system-ui, sans-serif', '#14707e');
  y += 8;
  const entries = state.log.entries.slice(0, 4);
  if (!entries.length) {
    text(ctx, 'Nothing yet — first cast!', x, y + 22, '700 15px system-ui, sans-serif', '#6b7a7d');
    y += 44;
  }
  for (const e of entries) {
    y += 26;
    ctx.fillStyle = e.golden ? '#e8a812' : rarityById(e.rarity).color;
    ctx.beginPath();
    ctx.arc(x + 8, y - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    const label = (e.golden ? 'Golden ' : '') + e.short + (e.boss ? ' ★BOSS' : '');
    text(ctx, label, x + 24, y, '800 17px system-ui, sans-serif', INK);
    text(ctx, '+' + e.price, right, y, '900 17px system-ui, sans-serif', '#c47a08', 'right');
    y += 19;
    text(ctx, e.kg.toFixed(1) + ' kg · ' + rarityById(e.rarity).name, x + 24, y,
      '600 13.5px system-ui, sans-serif', '#6b7a7d');
    y += 6;
  }
  y += 14;
  text(ctx, 'RIGGED GEAR', x, y, '900 15px system-ui, sans-serif', '#14707e');
  y += 24;
  text(ctx, tackleById(state.gear.rod).name + ' · ' + tackleById(state.gear.reel).name,
    x, y, '700 14.5px system-ui, sans-serif', INK);
  y += 21;
  text(ctx, tackleById(state.gear.bait).name + ' (B to swap) · ' +
    state.coins.toLocaleString('en-US') + ' c', x, y, '700 14.5px system-ui, sans-serif', INK);
  y += 30;
  text(ctx, '★ BOSS HERE', x, y, '900 14px system-ui, sans-serif', '#d92632');
  y += 22;
  text(ctx, bossForSpot(state.spot).name, x, y, '800 16px system-ui, sans-serif', INK);

  // Footer: the content scale, always counted, never cluttered.
  text(ctx, '32 species · 6 spots · 6 bosses', x, 664, '800 14.5px system-ui, sans-serif', '#14707e');
  text(ctx, '7 rarities · golden 1/20', x, 686, '800 14.5px system-ui, sans-serif', '#14707e');
  text(ctx, '1–6 spot · T wait · S shop · L journal', x, 708, '600 12.5px system-ui, sans-serif', '#6b7a7d');
}

export function drawBottomBar(ctx, state, hint) {
  ctx.fillStyle = '#0b3d44';
  ctx.fillRect(0, 676, SCENE_W, 44);
  text(ctx, hint, 22, 705, '700 18px system-ui, sans-serif', '#eaf6f2');
  text(ctx, 'Catch ' + state.log.totalCatches + ' · ' +
    state.log.coinsToday.toLocaleString('en-US') + ' coins today',
    SCENE_W - 20, 705, '900 18px system-ui, sans-serif', '#f2c14e', 'right');
}

// One banner at a time, centred over the water.
export function drawMessageToast(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = '800 20px system-ui, sans-serif';
  const w = Math.min(780, ctx.measureText(state.message).width + 44);
  const x = (SCENE_W - w) / 2;
  rr(ctx, x, 126, w, 42, 21);
  ctx.fillStyle = 'rgba(10,52,58,0.88)';
  ctx.fill();
  text(ctx, state.message, SCENE_W / 2, 154, '800 20px system-ui, sans-serif', '#fff8e8', 'center');
}

// Tension card: banner in the header row, marker triangle above the
// bar, zone labels BELOW the bar — overlap is impossible by layout.
export function drawTensionCard(ctx, state) {
  const f = state.fight;
  const x = 286, y = 528, w = 440, h = 128;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(253,246,224,0.96)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,58,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'LINE TENSION', x + 22, y + 34, '900 19px system-ui, sans-serif', INK);
  const banner = fightBanner(f);
  const bannerColor = f.phase === 'rest' ? '#1f7d3d' : '#d92632';
  text(ctx, banner, x + w - 22, y + 34, '900 23px system-ui, sans-serif', bannerColor, 'right');

  const barX = x + 22, barY = y + 52, barW = w - 44, barH = 20;
  const zones = [
    { to: 0.55, color: '#2fae5f', label: 'SAFE' },
    { to: 0.85, color: '#f2a413', label: 'STRAIN' },
    { to: 1.0, color: '#d92632', label: 'SNAP!' },
  ];
  let from = 0;
  for (const z of zones) {
    ctx.fillStyle = z.color;
    ctx.fillRect(barX + from * barW, barY, (z.to - from) * barW, barH);
    text(ctx, z.label, barX + ((from + z.to) / 2) * barW, barY + barH + 17,
      '900 13px system-ui, sans-serif', z.color, 'center');
    from = z.to;
  }
  // Marker: triangle above + white needle through the bar.
  const mx = barX + Math.min(1, f.tension / 100) * barW;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(mx - 8, barY - 12);
  ctx.lineTo(mx + 8, barY - 12);
  ctx.lineTo(mx, barY - 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(mx - 2, barY - 1, 4, barH + 2);

  text(ctx, 'fish stamina', barX, y + h - 14, '700 14px system-ui, sans-serif', '#6b7a7d');
  const stX = barX + 104, stW = barW - 104;
  rr(ctx, stX, y + h - 26, stW, 12, 6);
  ctx.fillStyle = '#e8dcc0';
  ctx.fill();
  rr(ctx, stX, y + h - 26, Math.max(8, stW * f.stamina / 100), 12, 6);
  ctx.fillStyle = '#8b46d6';
  ctx.fill();
}

export function drawPowerMeter(ctx, state, reach) {
  const x = 286, y = 548, w = 440, h = 108;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(253,246,224,0.96)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,58,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const zone = state.cast.target ? state.cast.target.zone : 'shallows';
  text(ctx, 'CAST POWER', x + 22, y + 34, '900 19px system-ui, sans-serif', INK);
  text(ctx, zone.toUpperCase(), x + w - 22, y + 34, '900 21px system-ui, sans-serif', '#14707e', 'right');
  const barX = x + 22, barY = y + 50, barW = w - 44, barH = 20;
  ctx.fillStyle = '#bfe0da';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = '#f2c14e'; // gold perfect band 68-82
  ctx.fillRect(barX + 0.68 * barW, barY, 0.14 * barW, barH);
  ctx.fillStyle = '#d94f1e';
  ctx.fillRect(barX, barY, (state.cast.power / 100) * barW, barH);
  text(ctx, 'release in the gold band = perfect cast · reach ' + reach,
    x + w / 2, y + h - 14, '700 14px system-ui, sans-serif', '#6b7a7d', 'center');
}

// Pill over the fighting fish: rarity, boss flag, name, weight.
export function drawBossChip(ctx, state, cx, cy) {
  const f = state.fight;
  const rarity = rarityById(f.sp.rarity);
  const label = (f.sp.boss ? '★ BOSS · ' : '★ ') + rarity.name.toUpperCase() +
    '  ' + (f.golden ? 'Golden ' : '') + f.sp.name + ' · ' + f.kg.toFixed(1) + ' kg';
  ctx.font = '900 20px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 40;
  const x = Math.max(20, Math.min(SCENE_W - w - 20, cx - w / 2));
  rr(ctx, x, cy - 21, w, 42, 21);
  ctx.fillStyle = 'rgba(253,246,224,0.96)';
  ctx.fill();
  ctx.strokeStyle = f.golden ? '#e8a812' : rarity.color;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, label, x + w / 2, cy + 7, '900 20px system-ui, sans-serif', INK, 'center');
}

// Compact catch card, bottom-left: the scene stays visible above it.
export function drawCatchCard(ctx, state, t) {
  const landed = state.landed;
  if (!landed) return;
  const { sp, entry, isNew } = landed;
  const rarity = rarityById(sp.rarity);
  const x = 16, y = 446, w = 400, h = 216;
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(253,246,224,0.97)';
  ctx.fill();
  ctx.strokeStyle = entry.golden ? '#e8a812' : rarity.color;
  ctx.lineWidth = 4;
  ctx.stroke();
  drawFish(ctx, sp, x + 124, y + 104, 172, Math.sin(t * 2.2) * 0.05,
    { golden: entry.golden, glow: true, flap: Math.sin(t * 7) * 0.7 });
  const tx = x + 224;
  text(ctx, (sp.boss ? '★ BOSS ' : '★ ') + rarity.name.toUpperCase() + ' CATCH',
    tx, y + 42, '900 16px system-ui, sans-serif', rarity.color);
  // Name may wrap to two lines inside its column.
  ctx.font = '900 24px system-ui, sans-serif';
  const words = ((entry.golden ? 'Golden ' : '') + sp.name).split(' ');
  let line = '', ly = y + 76;
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > w - 240 && line) {
      text(ctx, line, tx, ly, '900 24px system-ui, sans-serif', INK);
      ly += 28; line = word;
    } else line = line ? line + ' ' + word : word;
  }
  text(ctx, line, tx, ly, '900 24px system-ui, sans-serif', INK);
  ly += 30;
  text(ctx, entry.kg.toFixed(1) + ' kg · ' + spotById(sp.spot).short, tx, ly,
    '700 16px system-ui, sans-serif', '#14707e');
  ly += 34;
  text(ctx, '+' + entry.price + ' coins', tx, ly, '900 27px system-ui, sans-serif', '#c47a08');
  if (isNew) {
    rr(ctx, x + 18, y + 16, 128, 30, 15);
    ctx.fillStyle = '#d92632';
    ctx.fill();
    text(ctx, 'NEW SPECIES!', x + 82, y + 37, '900 15px system-ui, sans-serif', '#ffffff', 'center');
  }
}

// 8x4 journal: rarity frames, silhouettes with spot/time hints for
// the fish still out there. Sits right of the catch card.
export function drawJournalGrid(ctx, state, x, y, w) {
  const cols = 8, rows = 4, gap = 5;
  const cellW = (w - 28 - gap * (cols - 1)) / cols;
  const cellH = 76;
  const h = 48 + rows * cellH + gap * (rows - 1) + 14;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(253,246,224,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,58,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'SPECIES JOURNAL', x + 16, y + 33, '900 21px system-ui, sans-serif', INK);
  text(ctx, speciesFound(state) + ' / 32 found', x + w - 16, y + 33,
    '800 17px system-ui, sans-serif', '#14707e', 'right');
  SPECIES.forEach((sp, i) => {
    const cx = x + 14 + (i % cols) * (cellW + gap);
    const cy = y + 46 + Math.floor(i / cols) * (cellH + gap);
    const slot = state.log.journal[sp.id];
    rr(ctx, cx, cy, cellW, cellH, 9);
    ctx.fillStyle = slot ? '#ffffff' : '#eef0e6';
    ctx.fill();
    ctx.strokeStyle = slot ? rarityById(sp.rarity).color : '#b9beb0';
    ctx.lineWidth = slot ? 2.6 : 1.6;
    if (!slot) ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (slot) {
      drawFish(ctx, sp, cx + cellW / 2, cy + 26, cellW * 0.82, 0, {});
      ctx.font = '800 11.5px system-ui, sans-serif';
      const nameFont = ctx.measureText(sp.short).width > cellW - 6
        ? '800 10px system-ui, sans-serif' : '800 11.5px system-ui, sans-serif';
      text(ctx, sp.short, cx + cellW / 2, cy + 56, nameFont, INK, 'center');
      text(ctx, 'x' + slot.count + ' · ' + slot.bestKg.toFixed(1) + ' kg',
        cx + cellW / 2, cy + 70, '600 10.5px system-ui, sans-serif', '#6b7a7d', 'center');
    } else {
      ctx.save();
      ctx.globalAlpha = 0.4;
      drawFish(ctx, { ...sp, colors: { back: '#7d8a8d', belly: '#7d8a8d', fin: '#7d8a8d', accent: '#7d8a8d' } },
        cx + cellW / 2, cy + 26, cellW * 0.82, 0, {});
      ctx.restore();
      text(ctx, sp.boss ? '★ BOSS' : '???', cx + cellW / 2, cy + 56,
        '800 11.5px system-ui, sans-serif', sp.boss ? '#d92632' : '#6b7a7d', 'center');
      const spotHint = { roots: 'Roots', flat: 'Flat', channel: 'Chan.', jetty: 'Jetty', coral: 'Coral', river: 'River' }[sp.spot];
      const timeHint = { dawn: 'Dawn', morning: 'Morn', midday: 'Mid', dusk: 'Dusk', night: 'Night' }[sp.times[0]];
      text(ctx, spotHint + '·' + timeHint,
        cx + cellW / 2, cy + 70, '600 10px system-ui, sans-serif', '#6b7a7d', 'center');
    }
  });
  return h;
}

// Tackle shop (left) + market board (top right); dusk scene shows
// below the board. Selected row highlight is inset — no clipping.
export function drawShop(ctx, state) {
  const x = 16, y = 84, w = 552;
  const rowH = 38;
  const h = 74 + TACKLE.length * rowH + 16;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(253,246,224,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,58,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'TACKLE SHOP', x + 22, y + 40, '900 27px system-ui, sans-serif', INK);
  text(ctx, state.coins.toLocaleString('en-US') + ' coins', x + w - 22, y + 40,
    '900 22px system-ui, sans-serif', '#c47a08', 'right');
  text(ctx, 'gear that changes the cast, the strain and the bite',
    x + 22, y + 64, '600 15px system-ui, sans-serif', '#6b7a7d');
  TACKLE.forEach((item, i) => {
    const ry = y + 76 + i * rowH;
    if (i === state.shopSel) {
      rr(ctx, x + 10, ry - 5, w - 20, rowH - 3, 10);
      ctx.fillStyle = '#fdf0d2';
      ctx.fill();
      ctx.strokeStyle = '#e8a812';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, item.kind.toUpperCase(), x + 22, ry + 15, '900 12.5px system-ui, sans-serif', '#14707e');
    text(ctx, item.name, x + 78, ry + 16, '800 17px system-ui, sans-serif', INK);
    text(ctx, item.effect, x + 78, ry + 31, '600 12.5px system-ui, sans-serif', '#6b7a7d');
    const rigged = state.gear[item.kind] === item.id;
    const owned = state.owned.includes(item.id);
    const label = rigged ? 'RIGGED' : owned ? 'OWNED' : item.price + ' c';
    text(ctx, label, x + w - 22, ry + 20, '900 16px system-ui, sans-serif',
      rigged ? '#1f7d3d' : owned ? '#14707e' : '#c47a08', 'right');
  });
  drawMarketBoard(ctx, state, 584, 84, 412);
}

export function drawMarketBoard(ctx, state, x, y, w) {
  const h = 222;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(23,50,58,0.92)';
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, 'MARKET BOARD', x + 22, y + 40, '900 23px system-ui, sans-serif', '#f2c14e');
  text(ctx, 'Day ' + state.day + '/' + SEASON_DAYS, x + w - 22, y + 40,
    '800 17px system-ui, sans-serif', '#bfe0da', 'right');
  const market = SPECIES.find(s => s.id === state.marketId);
  drawFish(ctx, market, x + 86, y + 92, 110, 0, { glow: true });
  text(ctx, market.name, x + 150, y + 86, '900 21px system-ui, sans-serif', '#ffffff');
  text(ctx, '+60% coins today', x + 150, y + 112, '800 17px system-ui, sans-serif', '#f2c14e');
  const boss = bossForSpot(state.spot);
  text(ctx, 'Boss here: ' + boss.name, x + 22, y + 152, '800 17px system-ui, sans-serif', '#ffb3ab');
  text(ctx, 'Golden variant 1/20 pays x3', x + 22, y + 178, '700 15.5px system-ui, sans-serif', '#bfe0da');
  text(ctx, 'Banked ' + state.banked.toLocaleString('en-US') + ' / ' +
    SEASON_TARGET.toLocaleString('en-US') + ' by day ' + SEASON_DAYS,
    x + 22, y + 204, '700 15.5px system-ui, sans-serif', '#ffffff');
}
