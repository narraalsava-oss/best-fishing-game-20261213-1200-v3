// Sky and water: gradient light for five times of day, sun glitter,
// sparkle and ripples, and underwater scenery that changes per spot —
// white sand on the flat, a dark run in the channel, living coral in
// the lagoon, current streaks at the river mouth. The cast zones
// (shallows / flat / channel) are drawn on the surface.
import { paletteFor } from './spots-tides-times.js';
import { ZONES, BOBBER_Y } from './cast-and-bite.js';

export const SCENE_W = 1012;
export const HORIZON_Y = 366;

function rand(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawSky(ctx, state, t) {
  const p = paletteFor(state.time);
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 30);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, HORIZON_Y + 30);

  const sunX = state.time === 'dusk' ? 760 : state.time === 'night' ? 820 : 700;
  const sunY = p.sunY;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, state.time === 'night' ? 'rgba(240,240,210,0.35)' : 'rgba(255,244,190,0.65)');
  glow.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, state.time === 'night' ? 30 : 42, 0, Math.PI * 2);
  ctx.fill();
  if (state.time === 'night') {
    ctx.fillStyle = p.skyTop;
    ctx.beginPath();
    ctx.arc(sunX + 16, sunY - 8, 26, 0, Math.PI * 2);
    ctx.fill();
    const r = rand(4242);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      ctx.fillRect(r() * SCENE_W, r() * 300, 2, 2);
    }
  }

  // Shaded clouds drifting slowly.
  const cloud = (cx, cy, s, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = state.time === 'dusk' ? '#f2a58e' : state.time === 'night' ? '#33506e' : '#ffffff';
    for (const [dx, dy, rx, ry] of [[0, 0, 74, 24], [-46, 7, 48, 18], [50, 8, 54, 19], [-8, -15, 46, 20]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, rx * s, ry * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = state.time === 'dusk' ? '#8c4a63' : '#9fc4d8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 13 * s, 66 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  cloud(240 + Math.sin(t * 0.05) * 12, 92, 1, 0.92);
  cloud(560 + Math.sin(t * 0.04 + 2) * 14, 62, 0.72, 0.8);
  cloud(880 + Math.sin(t * 0.06 + 4) * 10, 150, 0.85, 0.85);

  // Distant birds.
  if (state.time !== 'night') {
    ctx.strokeStyle = 'rgba(30,60,66,0.65)';
    ctx.lineWidth = 2;
    for (const [bx, by, s] of [[150, 150, 1], [205, 128, 0.75], [640, 105, 0.85]]) {
      const flap = Math.sin(t * 5 + bx) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 11 * s, by + flap);
      ctx.quadraticCurveTo(bx - 4 * s, by - 5 * s, bx, by);
      ctx.quadraticCurveTo(bx + 4 * s, by - 5 * s, bx + 11 * s, by + flap);
      ctx.stroke();
    }
  }

  // Far headland hills.
  ctx.fillStyle = p.hill;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.quadraticCurveTo(190, HORIZON_Y - 88, 420, HORIZON_Y - 34);
  ctx.quadraticCurveTo(640, HORIZON_Y - 96, 860, HORIZON_Y - 40);
  ctx.quadraticCurveTo(960, HORIZON_Y - 18, SCENE_W, HORIZON_Y - 26);
  ctx.lineTo(SCENE_W, HORIZON_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  return { sunX };
}

export function drawWater(ctx, state, t, sunX) {
  const p = paletteFor(state.time);
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, 720);
  g.addColorStop(0, p.waterTop);
  g.addColorStop(1, p.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, SCENE_W, 720 - HORIZON_Y);

  // Spot scenery under the surface.
  if (state.spot === 'flat') {
    ctx.fillStyle = 'rgba(247,236,200,0.5)';
    for (const [x, y, rx] of [[560, 560, 190], [820, 630, 230], [430, 660, 150]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.spot === 'channel') {
    ctx.fillStyle = 'rgba(6,44,66,0.5)';
    ctx.beginPath();
    ctx.ellipse(800, 600, 300, 120, -0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.spot === 'coral') {
    const r = rand(777);
    const coralCols = ['#ef6a7d', '#f2a65a', '#b46ad9', '#ef8fb0'];
    for (let i = 0; i < 26; i++) {
      const x = 400 + r() * 580;
      const y = 560 + r() * 130;
      const s = 10 + r() * 22;
      ctx.strokeStyle = coralCols[i % coralCols.length];
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      for (let b = -1; b <= 1; b++) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + b * s * 0.5, y - s * 0.6, x + b * s, y - s);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (state.spot === 'river') {
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = 430 + i * 30;
      const off = ((t * 46 + i * 130) % 420);
      ctx.beginPath();
      ctx.moveTo(560 + off, y);
      ctx.lineTo(640 + off, y);
      ctx.stroke();
    }
  } else if (state.spot === 'roots') {
    ctx.fillStyle = 'rgba(10,52,44,0.35)';
    for (const [x, y, rx] of [[480, 520, 120], [700, 640, 170], [920, 540, 110]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun glitter column + sparkle.
  const r = rand(9911);
  for (let i = 0; i < 130; i++) {
    const y = HORIZON_Y + 12 + r() * 320;
    const spread = 26 + (y - HORIZON_Y) * 0.55;
    const x = sunX + (r() - 0.5) * 2 * spread + Math.sin(t * 1.6 + i) * 5;
    const w = 8 + r() * 30 * ((y - HORIZON_Y) / 330 + 0.3);
    ctx.strokeStyle = 'rgba(255,250,215,' + (0.14 + r() * 0.3).toFixed(2) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.stroke();
  }
  // Gentle ripple dashes everywhere.
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(t * 0.7 + i * 2.1) * 9) % SCENE_W;
    const y = HORIZON_Y + 24 + ((i * 97) % 300);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24 + (i % 4) * 8, y);
    ctx.stroke();
  }
  // Seagrass tufts in the shallows.
  ctx.strokeStyle = 'rgba(46,120,74,0.8)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const gr = rand(31337);
  for (let i = 0; i < 34; i++) {
    const x = 420 + gr() * 560;
    const y = 600 + gr() * 88;
    const sway = Math.sin(t * 1.3 + i) * 4;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x + b * 5, y);
      ctx.quadraticCurveTo(x + b * 8 + sway, y - 18, x + b * 12 + sway * 1.6, y - 34 - gr() * 12);
      ctx.stroke();
    }
  }
}

export function drawReflections(ctx, state, t, blobs) {
  for (const b of blobs) {
    const r = rand(b.seed * 1000);
    ctx.fillStyle = b.color;
    for (let i = 0; i < 16; i++) {
      const y = HORIZON_Y + 10 + i * 11;
      const w = b.width * (1 - i / 26) * (0.6 + r() * 0.5);
      const x = b.x + Math.sin(t * 1.4 + i * 1.7 + b.seed) * 6;
      ctx.globalAlpha = 0.16 * (1 - i / 18);
      ctx.fillRect(x - w / 2, y, w, 5);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawCastZones(ctx, state, activeZone) {
  for (const zone of ZONES) {
    const active = zone.id === activeZone;
    ctx.save();
    ctx.strokeStyle = active ? 'rgba(255,214,90,0.95)' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.ellipse(zone.x, BOBBER_Y + 16, zone.rx, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 15px system-ui, sans-serif';
    const w = ctx.measureText(zone.name).width + 22;
    ctx.fillStyle = active ? 'rgba(160,96,8,0.92)' : 'rgba(10,52,58,0.78)';
    ctx.beginPath();
    ctx.roundRect(zone.x - w / 2, BOBBER_Y + 40, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(zone.name, zone.x, BOBBER_Y + 54);
    ctx.restore();
  }
}
