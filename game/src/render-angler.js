// The angler, big enough to read at thumbnail size: straw hat,
// shaded orange shirt, rolled sleeves, shorts, bare feet braced on
// the jetty, both hands on a rod that bends hard with line tension.
// The line runs taut (or sagging, when slack) to the bobber or to
// the hooked fish's mouth. Reel handle spins while reeling.
import { JETTY_Y } from './render-mangrove.js';

export const ANGLER_X = 252;

export function drawAnglerAndRod(ctx, state, t, pose) {
  const feetY = JETTY_Y - 14;
  const lean = pose.lean || 0;
  const hip = { x: ANGLER_X + lean * 10, y: feetY - 92 };
  const shoulder = { x: ANGLER_X + 8 + lean * 30, y: feetY - 158 };
  const head = { x: shoulder.x + 6 + lean * 8, y: shoulder.y - 30 };

  // Soft shadow on the deck.
  ctx.fillStyle = 'rgba(60,36,18,0.3)';
  ctx.beginPath();
  ctx.ellipse(ANGLER_X + 8, feetY + 4, 58, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs braced: back leg straight, front leg bent into the fight.
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(hip.x - 4, hip.y);
  ctx.lineTo(ANGLER_X - 34, feetY - 46);
  ctx.lineTo(ANGLER_X - 40, feetY - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hip.x + 8, hip.y);
  ctx.lineTo(ANGLER_X + 40, feetY - 52);
  ctx.lineTo(ANGLER_X + 44, feetY - 4);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = '#7d4f30';
  ctx.beginPath(); ctx.ellipse(ANGLER_X - 34, feetY - 2, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ANGLER_X + 52, feetY - 2, 15, 6, 0, 0, Math.PI * 2); ctx.fill();

  // Shorts.
  ctx.fillStyle = '#2b5d73';
  ctx.beginPath();
  ctx.moveTo(hip.x - 24, hip.y - 22);
  ctx.lineTo(hip.x + 26, hip.y - 20);
  ctx.lineTo(hip.x + 34, hip.y + 30);
  ctx.lineTo(hip.x + 4, hip.y + 34);
  ctx.lineTo(hip.x - 6, hip.y + 8);
  ctx.lineTo(hip.x - 26, hip.y + 32);
  ctx.closePath();
  ctx.fill();

  // Torso: orange shirt with shading and a lighter chest panel.
  const torsoGrad = ctx.createLinearGradient(shoulder.x - 26, shoulder.y, shoulder.x + 30, hip.y);
  torsoGrad.addColorStop(0, '#f2762e');
  torsoGrad.addColorStop(1, '#d94f1e');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 24, shoulder.y - 8);
  ctx.quadraticCurveTo(shoulder.x + 26, shoulder.y - 14, shoulder.x + 28, shoulder.y + 22);
  ctx.quadraticCurveTo(shoulder.x + 24, hip.y - 16, hip.x + 24, hip.y - 14);
  ctx.lineTo(hip.x - 24, hip.y - 16);
  ctx.quadraticCurveTo(shoulder.x - 28, shoulder.y + 30, shoulder.x - 24, shoulder.y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,160,0.55)';
  ctx.beginPath();
  ctx.ellipse(shoulder.x + 8, shoulder.y + 26, 13, 30, lean * 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head, hair, straw hat with a red band.
  ctx.fillStyle = '#9a663f';
  ctx.beginPath();
  ctx.arc(head.x, head.y, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1c12';
  ctx.beginPath();
  ctx.arc(head.x - 3, head.y - 6, 20, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#f2d98c';
  ctx.beginPath();
  ctx.ellipse(head.x + 2, head.y - 14, 40, 10, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(head.x, head.y - 20, 23, 14, -0.08, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d93a2e';
  ctx.fillRect(head.x - 23, head.y - 19, 46, 6);
  // Eye + grin, looking at the water.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(head.x + 13, head.y + 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3a22';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(head.x + 11, head.y + 7, 7, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();

  // Rod geometry: butt in the hands, tip bent by tension.
  const grip = { x: shoulder.x + 34, y: shoulder.y + 34 };
  const rodLen = 318;
  const ang = pose.rodAngle;
  const straightTip = { x: grip.x + Math.cos(ang) * rodLen, y: grip.y + Math.sin(ang) * rodLen };
  const bend = pose.bend || 0;
  const tip = {
    x: straightTip.x - bend * 92,
    y: straightTip.y + bend * 112,
  };
  const ctrl = {
    x: grip.x + Math.cos(ang) * rodLen * 0.55 - bend * 8,
    y: grip.y + Math.sin(ang) * rodLen * 0.55 + bend * 20,
  };

  // Arms to the grip (sleeve then forearm), front arm longer.
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + 14, shoulder.y + 8);
  ctx.lineTo(shoulder.x + 40, shoulder.y + 30);
  ctx.stroke();
  ctx.strokeStyle = '#9a663f';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + 40, shoulder.y + 30);
  ctx.lineTo(grip.x + 26, grip.y - 8);
  ctx.stroke();
  ctx.strokeStyle = '#d94f1e';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 12, shoulder.y + 10);
  ctx.lineTo(shoulder.x + 12, shoulder.y + 44);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + 12, shoulder.y + 44);
  ctx.lineTo(grip.x - 8, grip.y + 8);
  ctx.stroke();

  // Rod blank, guides, cork butt.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(grip.x - Math.cos(ang) * 44, grip.y - Math.sin(ang) * 44);
  ctx.lineTo(grip.x + Math.cos(ang) * 30, grip.y + Math.sin(ang) * 30);
  ctx.stroke();
  ctx.strokeStyle = '#26343a';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c9d4d8';
  for (const k of [0.34, 0.58, 0.8, 0.97]) {
    const gx = (1 - k) * (1 - k) * grip.x + 2 * (1 - k) * k * ctrl.x + k * k * tip.x;
    const gy = (1 - k) * (1 - k) * grip.y + 2 * (1 - k) * k * ctrl.y + k * k * tip.y;
    ctx.beginPath();
    ctx.arc(gx, gy + 4, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Reel under the grip, handle spinning while reeling.
  const reel = { x: grip.x + 14, y: grip.y + 17 };
  ctx.fillStyle = '#33454e';
  ctx.beginPath(); ctx.arc(reel.x, reel.y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4d8';
  ctx.beginPath(); ctx.arc(reel.x, reel.y, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(reel.x, reel.y, 3.4, 0, Math.PI * 2); ctx.fill();
  const handleAng = pose.reeling ? t * 16 : 0.8;
  ctx.strokeStyle = '#26343a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(reel.x, reel.y);
  ctx.lineTo(reel.x + Math.cos(handleAng) * 19, reel.y + Math.sin(handleAng) * 19);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.arc(reel.x + Math.cos(handleAng) * 21, reel.y + Math.sin(handleAng) * 21, 5, 0, Math.PI * 2);
  ctx.fill();

  // Hands over the grip.
  ctx.fillStyle = '#9a663f';
  ctx.beginPath(); ctx.arc(grip.x + 24, grip.y - 7, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 7, 9, 0, Math.PI * 2); ctx.fill();

  // The line: taut and straight under tension, sagging when slack.
  if (pose.target) {
    const sag = (1 - (pose.tension01 || 0)) * 46;
    ctx.strokeStyle = 'rgba(255,252,240,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(
      (tip.x + pose.target.x) / 2,
      (tip.y + pose.target.y) / 2 + sag,
      pose.target.x, pose.target.y);
    ctx.stroke();
  }
  return tip;
}

export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y - 4 + Math.sin(t * 3.4) * 2.4 + (dip || 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 5, 22 + Math.sin(t * 3.4) * 3, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff6df';
  ctx.beginPath(); ctx.arc(x, bobY, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d93a2e';
  ctx.beginPath(); ctx.arc(x, bobY, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#26343a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, bobY - 10);
  ctx.lineTo(x, bobY - 24);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(x, bobY - 26, 4, 0, Math.PI * 2); ctx.fill();
}
