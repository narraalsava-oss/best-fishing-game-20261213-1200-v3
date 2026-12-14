// WebAudio synth: every sound is generated, no audio files.
// Cast whoosh, bobber plip, nibble ticks, bite splash, reel clicks,
// line snap, coin chime and dawn birdsong.

const TONES = {
  tick:   [[660, 0.05, 'sine', 0.05]],
  cast:   [[320, 0.16, 'sine', 0.06], [520, 0.14, 'sine', 0.04]],
  plip:   [[880, 0.09, 'sine', 0.09], [590, 0.12, 'sine', 0.06]],
  nibble: [[980, 0.05, 'sine', 0.05]],
  twitch: [[740, 0.07, 'triangle', 0.07]],
  bite:   [[240, 0.18, 'triangle', 0.14], [1200, 0.1, 'sine', 0.08]],
  strike: [[180, 0.2, 'triangle', 0.15]],
  run:    [[300, 0.22, 'sawtooth', 0.035]],
  reel:   [[1400, 0.03, 'square', 0.018]],
  splash: [[420, 0.24, 'sine', 0.1], [260, 0.3, 'sine', 0.08]],
  snap:   [[1600, 0.06, 'square', 0.12], [200, 0.3, 'triangle', 0.1]],
  slip:   [[520, 0.16, 'sine', 0.07], [340, 0.22, 'sine', 0.06]],
  spook:  [[700, 0.1, 'sine', 0.06], [460, 0.16, 'sine', 0.05]],
  catch:  [[659, 0.14, 'triangle', 0.11], [880, 0.18, 'triangle', 0.11], [1175, 0.3, 'triangle', 0.1]],
  coin:   [[1320, 0.09, 'square', 0.05], [1760, 0.16, 'square', 0.045]],
  quest:  [[784, 0.14, 'triangle', 0.1], [988, 0.14, 'triangle', 0.1], [1319, 0.32, 'triangle', 0.1]],
  deny:   [[220, 0.16, 'square', 0.06]],
  bird:   [[1560, 0.09, 'sine', 0.035], [1960, 0.12, 'sine', 0.03], [1560, 0.1, 'sine', 0.025]],
};

export function createAudioSynth() {
  let ctx = null;
  let muted = false;
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  function play(name) {
    if (!ctx || muted) return;
    const notes = TONES[name];
    if (!notes) return;
    let at = ctx.currentTime;
    for (const [freq, dur, type, gain] of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(gain, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + dur + 0.02);
      at += dur * 0.72;
    }
  }
  return {
    unlock, play,
    toggleMute() { muted = !muted; return muted; },
  };
}
