// Input: one action button (SPACE or mouse/touch hold) drives
// cast, twitch, strike and reel; keys pick spot, bait, shop,
// journal, time. Holding state is polled by the fight each frame.

export function isActionPress(code) {
  return code === 'Space' || code === 'Mouse';
}

export function bindInput(canvas, handlers) {
  let holding = false;
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); holding = true; }
    handlers.onPress(e.code);
  });
  window.addEventListener('keyup', e => {
    if (e.code === 'Space') { holding = false; handlers.onRelease(e.code); }
  });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    holding = true;
    handlers.onPress('Mouse');
  });
  window.addEventListener('pointerup', () => {
    if (holding) { holding = false; handlers.onRelease('Mouse'); }
  });
  return { isHolding: () => holding };
}
