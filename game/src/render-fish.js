// Painting fish with real anatomy: proportional body, forked tail,
// dorsal / anal / pelvic / pectoral fins, gill plate, eye with a
// highlight, mouth and lateral line. Each species paints its own
// pattern inside the body clip — vertical stripes, spots, rows of
// scale arcs (never a uniform crosshatch) or a clean plain sheen.
// Golden variants repaint the same anatomy in gold with sparkles.

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRand(seed) {
  let s = seed || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const GOLD = { back: '#e8a812', belly: '#fff0b0', fin: '#c4840a', accent: '#a86a04' };

// Body outline in local coords: nose at +L/2, tail base at -0.36L.
function bodyPath(ctx, L, H) {
  ctx.beginPath();
  ctx.moveTo(L * 0.5, H * 0.02);                                        // nose
  ctx.bezierCurveTo(L * 0.38, -H * 0.34, L * 0.16, -H * 0.52, -L * 0.04, -H * 0.5);  // forehead + back
  ctx.bezierCurveTo(-L * 0.2, -H * 0.46, -L * 0.3, -H * 0.3, -L * 0.37, -H * 0.13);  // to tail base
  ctx.lineTo(-L * 0.37, H * 0.13);
  ctx.bezierCurveTo(-L * 0.28, H * 0.34, -L * 0.14, H * 0.5, L * 0.02, H * 0.5);     // belly
  ctx.bezierCurveTo(L * 0.2, H * 0.5, L * 0.4, H * 0.34, L * 0.5, H * 0.02);         // throat to nose
  ctx.closePath();
}

function tailPath(ctx, L, H, flap) {
  const sway = flap * H * 0.1;
  ctx.beginPath();
  ctx.moveTo(-L * 0.35, -H * 0.13);
  ctx.quadraticCurveTo(-L * 0.5, -H * 0.34, -L * 0.6, -H * 0.56 + sway);   // upper fork tip
  ctx.quadraticCurveTo(-L * 0.52, -H * 0.18, -L * 0.47, 0);                // fork notch
  ctx.quadraticCurveTo(-L * 0.52, H * 0.18, -L * 0.6, H * 0.56 + sway);    // lower fork tip
  ctx.quadraticCurveTo(-L * 0.5, H * 0.34, -L * 0.35, H * 0.13);
  ctx.closePath();
}

function finPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

function paintPattern(ctx, sp, L, H, colors) {
  const rand = seededRand(hashSeed(sp.id));
  ctx.save();
  bodyPath(ctx, L, H);
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = 0.38;
    const bands = 6;
    for (let i = 0; i < bands; i++) {
      const x = L * 0.3 - i * L * 0.115;
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.55);
      ctx.quadraticCurveTo(x - L * 0.035, 0, x, H * 0.55);
      ctx.lineTo(x - L * 0.045, H * 0.55);
      ctx.quadraticCurveTo(x - L * 0.08, 0, x - L * 0.045, -H * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 34; i++) {
      const x = (rand() - 0.42) * L * 0.82;
      const y = (rand() - 0.5) * H * 0.78;
      const r = L * (0.012 + rand() * 0.02);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.25, r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    // Rows of overlapping scale arcs, larger toward the shoulder.
    ctx.strokeStyle = colors.accent;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = Math.max(1, L * 0.006);
    const rows = 5;
    for (let row = 0; row < rows; row++) {
      const y = -H * 0.34 + row * H * 0.17;
      const r = L * 0.052;
      const offset = row % 2 ? r : 0;
      for (let x = -L * 0.34 + offset; x < L * 0.34; x += r * 1.55) {
        ctx.beginPath();
        ctx.arc(x, y, r, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();
      }
    }
  }
  // Lateral line + a soft sheen along the flank for every pattern.
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = Math.max(1, L * 0.007);
  ctx.beginPath();
  ctx.moveTo(L * 0.3, -H * 0.04);
  ctx.quadraticCurveTo(0, -H * 0.1, -L * 0.36, -H * 0.02);
  ctx.stroke();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(L * 0.05, -H * 0.26, L * 0.3, H * 0.13, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

// opts: {golden, glow, flap (-1..1 tail sway), silhouette}
export function drawFish(ctx, sp, x, y, length, angle, opts) {
  const o = opts || {};
  const L = length;
  const H = length * (sp.depth || 0.34);
  const colors = o.golden ? GOLD : sp.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (o.flip) ctx.scale(-1, 1); // head toward the angler in a fight
  if (o.glow) {
    const g = ctx.createRadialGradient(0, 0, L * 0.1, 0, 0, L * 0.72);
    g.addColorStop(0, o.golden ? 'rgba(255,214,80,0.5)' : 'rgba(255,255,255,0.34)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.72, H * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const flap = o.flap || 0;

  // Forked tail behind the body.
  tailPath(ctx, L, H, flap);
  ctx.fillStyle = colors.fin;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,44,0.35)';
  ctx.lineWidth = Math.max(1, L * 0.006);
  ctx.stroke();
  // Tail fin rays.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-L * 0.36, 0);
    ctx.lineTo(-L * 0.57, i * H * 0.24 + flap * H * 0.08);
    ctx.stroke();
  }

  // Dorsal fin with a spiny leading edge, swept back low.
  finPath(ctx, [
    [L * 0.14, -H * 0.46], [L * 0.04, -H * 0.68], [-L * 0.03, -H * 0.56],
    [-L * 0.12, -H * 0.69], [-L * 0.2, -H * 0.54], [-L * 0.27, -H * 0.42],
    [-L * 0.1, -H * 0.44], [L * 0.02, -H * 0.47],
  ]);
  ctx.fillStyle = colors.fin;
  ctx.fill();
  // Anal fin under the rear body.
  finPath(ctx, [
    [-L * 0.08, H * 0.44], [-L * 0.18, H * 0.74], [-L * 0.3, H * 0.4], [-L * 0.18, H * 0.42],
  ]);
  ctx.fill();

  // Body with back-to-belly gradient.
  const grad = ctx.createLinearGradient(0, -H * 0.55, 0, H * 0.55);
  grad.addColorStop(0, colors.back);
  grad.addColorStop(0.55, colors.back);
  grad.addColorStop(1, colors.belly);
  bodyPath(ctx, L, H);
  ctx.fillStyle = grad;
  ctx.fill();
  paintPattern(ctx, sp, L, H, colors);
  bodyPath(ctx, L, H);
  ctx.strokeStyle = 'rgba(18,38,42,0.45)';
  ctx.lineWidth = Math.max(1.2, L * 0.008);
  ctx.stroke();

  // Pelvic fin + pectoral fin behind the gill, angled back.
  finPath(ctx, [[L * 0.08, H * 0.42], [L * 0.0, H * 0.72], [-L * 0.06, H * 0.44]]);
  ctx.fillStyle = colors.fin;
  ctx.fill();
  ctx.save();
  ctx.translate(L * 0.2, H * 0.14);
  ctx.rotate(0.65 + flap * 0.16);
  ctx.beginPath();
  ctx.ellipse(-L * 0.055, 0, L * 0.075, H * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = colors.fin;
  ctx.globalAlpha = 0.92;
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // Gill plate curve.
  ctx.strokeStyle = 'rgba(18,38,42,0.5)';
  ctx.lineWidth = Math.max(1.2, L * 0.009);
  ctx.beginPath();
  ctx.moveTo(L * 0.3, -H * 0.36);
  ctx.quadraticCurveTo(L * 0.2, 0, L * 0.3, H * 0.38);
  ctx.stroke();

  // Mouth, slightly upturned; nostril dot.
  ctx.beginPath();
  ctx.moveTo(L * 0.5, H * 0.02);
  ctx.quadraticCurveTo(L * 0.43, H * 0.1, L * 0.37, H * 0.08);
  ctx.stroke();
  ctx.fillStyle = 'rgba(18,38,42,0.6)';
  ctx.beginPath();
  ctx.arc(L * 0.44, -H * 0.1, Math.max(1, L * 0.008), 0, Math.PI * 2);
  ctx.fill();

  // Eye with highlight.
  const eyeR = Math.max(2.2, H * 0.062);
  ctx.fillStyle = 'rgba(253,253,244,0.85)';
  ctx.beginPath();
  ctx.arc(L * 0.36, -H * 0.14, eyeR * 1.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14242a';
  ctx.beginPath();
  ctx.arc(L * 0.365, -H * 0.14, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(L * 0.36 + eyeR * 0.35, -H * 0.14 - eyeR * 0.4, eyeR * 0.38, 0, Math.PI * 2);
  ctx.fill();

  if (o.golden) {
    const rand = seededRand(hashSeed(sp.id) + 7);
    ctx.fillStyle = 'rgba(255,240,170,0.95)';
    for (let i = 0; i < 14; i++) {
      const sx = (rand() - 0.45) * L;
      const sy = (rand() - 0.5) * H * 1.5;
      const r = 2 + rand() * 3.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 1.7);
      ctx.lineTo(sx + r * 0.45, sy - r * 0.45);
      ctx.lineTo(sx + r * 1.7, sy);
      ctx.lineTo(sx + r * 0.45, sy + r * 0.45);
      ctx.lineTo(sx, sy + r * 1.7);
      ctx.lineTo(sx - r * 0.45, sy + r * 0.45);
      ctx.lineTo(sx - r * 1.7, sy);
      ctx.lineTo(sx - r * 0.45, sy - r * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// Underwater shadow: same silhouette, dark and soft, so its size and
// shape telegraph the species before the bite.
export function drawFishShadow(ctx, sp, x, y, length, angle, alpha) {
  const L = length;
  const H = length * ((sp && sp.depth) || 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.fillStyle = 'rgba(10,52,58,' + (alpha || 0.5) + ')';
  tailPath(ctx, L, H, Math.sin(x * 0.05) * 0.6);
  ctx.fill();
  bodyPath(ctx, L, H);
  ctx.fill();
  ctx.restore();
}

export function drawSplashRings(ctx, x, y, t, scale) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.55 + i / 3) % 1);
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - k)).toFixed(3) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y, (16 + k * 74) * (scale || 1), (5 + k * 20) * (scale || 1), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Deterministic spray droplets bursting from a leap or a bite.
export function drawSpray(ctx, x, y, t, count, spread) {
  const rand = seededRand(1234567);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < (count || 36); i++) {
    const a = rand() * Math.PI - Math.PI * 0.08;
    const v = 0.35 + rand() * 0.85;
    const phase = (t * 0.9 + rand()) % 1;
    const px = x + Math.cos(a) * v * (spread || 90) * phase;
    const py = y - Math.sin(a) * v * (spread || 90) * phase + phase * phase * 64;
    const r = 1.4 + rand() * 2.8 * (1 - phase * 0.5);
    ctx.globalAlpha = 0.9 * (1 - phase * 0.55);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
