// The mangrove diorama: three depths of trees (pale far shore,
// mid canopy, near framing trees with arching prop roots), spot
// props that tell you where you are — a buoy in the channel, a
// small boat at the jetty, reeds at the river mouth, a sand spit
// on the flat — and the wooden jetty with bucket, tackle box,
// coiled rope and the resident white egret.
import { paletteFor } from './spots-tides-times.js';
import { HORIZON_Y, SCENE_W } from './render-sky-water.js';

function rand(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canopy(ctx, cx, cy, rx, ry, color, seed, t) {
  const r = rand(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < 15; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d + Math.sin(t * 0.6 + seed + i) * 1.6;
    const y = cy + Math.sin(a) * ry * d;
    const rad = rx * (0.24 + r() * 0.24);
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sunlit leaf flecks on top.
  ctx.fillStyle = 'rgba(255,246,190,0.28)';
  const r2 = rand(seed + 55);
  for (let i = 0; i < 12; i++) {
    const x = cx + (r2() - 0.5) * rx * 1.7;
    const y = cy - ry * (0.25 + r2() * 0.6);
    ctx.beginPath();
    ctx.ellipse(x, y, 9 + r2() * 12, 5 + r2() * 6, r2(), 0, Math.PI * 2);
    ctx.fill();
  }
}

function propRoots(ctx, cx, baseY, spread, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 66);
    ctx.quadraticCurveTo(cx + i * spread * 0.55, baseY - 34, cx + i * spread, baseY + 16);
    ctx.stroke();
  }
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 66);
  ctx.lineTo(cx, baseY - 120);
  ctx.stroke();
}

export function drawMangroveLayers(ctx, state, t) {
  const p = paletteFor(state.time);
  // Far shore: pale tree line along the horizon.
  const r = rand(2024);
  for (let x = -30; x < SCENE_W + 40; x += 54) {
    canopy(ctx, x + r() * 24, HORIZON_Y - 44 - r() * 26, 52, 34, p.treeFar, 100 + x, t);
  }
  ctx.fillStyle = p.treeFar;
  ctx.fillRect(0, HORIZON_Y - 26, SCENE_W, 28);

  // Mid trees left and right, leaving the water open in the middle.
  canopy(ctx, 92, 268, 128, 74, p.treeMid, 501, t);
  canopy(ctx, 238, 300, 96, 58, p.treeMid, 502, t);
  canopy(ctx, 922, 262, 132, 78, p.treeMid, 503, t);
  canopy(ctx, 806, 306, 88, 52, p.treeMid, 504, t);
  propRoots(ctx, 108, HORIZON_Y + 26, 30, '#5d4630');
  propRoots(ctx, 918, HORIZON_Y + 28, 32, '#5d4630');

  // Near framing trees at the frame edges.
  canopy(ctx, -6, 196, 116, 92, p.treeNear, 601, t);
  canopy(ctx, 1018, 188, 120, 96, p.treeNear, 602, t);
  propRoots(ctx, 26, HORIZON_Y + 54, 26, '#4a3626');
  propRoots(ctx, 990, HORIZON_Y + 56, 26, '#4a3626');

  drawSpotProps(ctx, state, t);
}

function drawSpotProps(ctx, state, t) {
  const bob = Math.sin(t * 1.8) * 3;
  if (state.spot === 'channel') {
    // Red channel buoy riding the deep run.
    ctx.save();
    ctx.translate(918, 452 + bob);
    ctx.fillStyle = '#d93a2e';
    ctx.beginPath();
    ctx.moveTo(-17, 12); ctx.lineTo(17, 12); ctx.lineTo(10, -16); ctx.lineTo(-10, -16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6df';
    ctx.fillRect(-13, -4, 26, 8);
    ctx.strokeStyle = '#7d2416';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(0, -39, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (state.spot === 'jetty') {
    // Small moored boat beside the pilings.
    ctx.save();
    ctx.translate(880, 486 + bob);
    ctx.fillStyle = '#2b7d8c';
    ctx.beginPath();
    ctx.moveTo(-72, -8); ctx.lineTo(72, -8); ctx.lineTo(50, 20); ctx.lineTo(-50, 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e4572e';
    ctx.fillRect(-72, -14, 144, 8);
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(-40, -20, 80, 7);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 26, 78, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (state.spot === 'river') {
    // Reed beds where the river meets the salt.
    ctx.strokeStyle = '#4a7d4f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const r = rand(8181);
    for (let i = 0; i < 42; i++) {
      const x = 838 + r() * 160;
      const h = 54 + r() * 62;
      const sway = Math.sin(t * 1.2 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x, 486);
      ctx.quadraticCurveTo(x + sway * 0.4, 486 - h * 0.6, x + sway, 486 - h);
      ctx.stroke();
      if (i % 5 === 0) {
        ctx.fillStyle = '#8a5a34';
        ctx.beginPath();
        ctx.ellipse(x + sway, 486 - h - 6, 4, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (state.spot === 'flat') {
    // White sand spit curving into the shallows.
    ctx.fillStyle = 'rgba(250,240,210,0.92)';
    ctx.beginPath();
    ctx.ellipse(934, 470, 128, 26, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(230,214,170,0.9)';
    ctx.beginPath();
    ctx.ellipse(920, 462, 92, 17, -0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.spot === 'coral') {
    // Coral heads breaking the surface, bright against the lagoon.
    for (const [x, y, c] of [[892, 466, '#ef6a7d'], [946, 492, '#f2a65a'], [846, 500, '#b46ad9']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(x, y + bob * 0.4);
        ctx.quadraticCurveTo(x + b * 9, y - 20, x + b * 15, y - 34 - Math.abs(2 - Math.abs(b)) * 6);
        ctx.stroke();
      }
    }
  } else if (state.spot === 'roots') {
    // Extra arching roots in the right-hand shade.
    propRoots(ctx, 884, HORIZON_Y + 66, 34, '#4a3626');
    canopy(ctx, 884, 300, 92, 54, paletteFor(state.time).treeMid, 505, t);
  }
}

export const JETTY_Y = 462;

export function drawJetty(ctx, state, t) {
  // Posts down into the water with soft reflections.
  ctx.fillStyle = '#6b4630';
  for (const x of [36, 168, 300, 420]) {
    ctx.fillRect(x, JETTY_Y + 16, 20, 168);
    ctx.fillStyle = 'rgba(70,44,30,0.35)';
    ctx.fillRect(x + 3, JETTY_Y + 120, 14, 66);
    ctx.fillStyle = '#6b4630';
  }
  // Cross braces.
  ctx.strokeStyle = '#5d3c28';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(46, JETTY_Y + 96); ctx.lineTo(178, JETTY_Y + 150);
  ctx.moveTo(310, JETTY_Y + 96); ctx.lineTo(430, JETTY_Y + 150);
  ctx.stroke();

  // Deck planks with grain and a sunlit front edge.
  const deck = ctx.createLinearGradient(0, JETTY_Y - 14, 0, JETTY_Y + 22);
  deck.addColorStop(0, '#a9713f');
  deck.addColorStop(1, '#7d4f2a');
  ctx.fillStyle = deck;
  ctx.fillRect(-8, JETTY_Y - 14, 486, 34);
  ctx.strokeStyle = 'rgba(70,42,22,0.55)';
  ctx.lineWidth = 2;
  for (let x = 18; x < 478; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, JETTY_Y - 14);
    ctx.lineTo(x - 4, JETTY_Y + 20);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,226,170,0.5)';
  ctx.fillRect(-8, JETTY_Y - 14, 486, 5);

  // Tackle box, bucket with a fish tail, coiled rope.
  ctx.fillStyle = '#1f6b5e';
  ctx.beginPath(); ctx.roundRect(52, JETTY_Y - 52, 86, 40, 6); ctx.fill();
  ctx.fillStyle = '#175144';
  ctx.fillRect(52, JETTY_Y - 38, 86, 5);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(86, JETTY_Y - 36, 18, 11);
  ctx.strokeStyle = '#123f36';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(72, JETTY_Y - 52);
  ctx.quadraticCurveTo(95, JETTY_Y - 72, 118, JETTY_Y - 52);
  ctx.stroke();

  ctx.fillStyle = '#d94f3a';
  ctx.beginPath();
  ctx.moveTo(352, JETTY_Y - 46);
  ctx.lineTo(404, JETTY_Y - 46);
  ctx.lineTo(396, JETTY_Y - 12);
  ctx.lineTo(360, JETTY_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b03a28';
  ctx.fillRect(350, JETTY_Y - 50, 56, 8);
  // Fish tail flopping out of the bucket.
  const flop = Math.sin(t * 6) * 0.35;
  ctx.save();
  ctx.translate(378, JETTY_Y - 50);
  ctx.rotate(flop);
  ctx.fillStyle = '#8fa8b5';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-13, -24); ctx.lineTo(0, -16); ctx.lineTo(13, -24);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  for (const r of [17, 12, 7]) {
    ctx.beginPath();
    ctx.ellipse(322, JETTY_Y - 16, r * 1.5, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawEgret(ctx, 448, JETTY_Y - 14, t);
}

function drawEgret(ctx, x, deckY, t) {
  const neckSway = Math.sin(t * 0.9) * 3;
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 4, deckY - 34); ctx.lineTo(x - 6, deckY);
  ctx.moveTo(x + 8, deckY - 34); ctx.lineTo(x + 12, deckY);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, deckY - 48, 34, 19, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); // tail feathers
  ctx.moveTo(x - 28, deckY - 56);
  ctx.lineTo(x - 52, deckY - 44);
  ctx.lineTo(x - 28, deckY - 38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 24, deckY - 56);
  ctx.quadraticCurveTo(x + 42 + neckSway, deckY - 82, x + 34 + neckSway, deckY - 104);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 36 + neckSway, deckY - 106, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a413';
  ctx.beginPath();
  ctx.moveTo(x + 44 + neckSway, deckY - 109);
  ctx.lineTo(x + 72 + neckSway, deckY - 103);
  ctx.lineTo(x + 44 + neckSway, deckY - 100);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14242a';
  ctx.beginPath();
  ctx.arc(x + 39 + neckSway, deckY - 108, 2.4, 0, Math.PI * 2);
  ctx.fill();
}
