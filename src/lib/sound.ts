// Optional sound, off until the visitor turns it on. Everything is generated
// in the browser: a low hum and soft clicks, with no audio files to download.
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let on = false;

function build() {
  ctx = new AudioContext();
  out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);

  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 220;
  low.connect(out);
  for (const [freq, level] of [[55, 0.05], [82.5, 0.028], [110.4, 0.016]]) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.value = level;
    osc.connect(g).connect(low);
    osc.start();
  }
  // slow swell, so the hum breathes
  const lfo = ctx.createOscillator(), depth = ctx.createGain();
  lfo.frequency.value = 0.07;
  depth.gain.value = 70;
  lfo.connect(depth).connect(low.frequency);
  lfo.start();
}

function click() {
  if (!ctx || !out) return;
  const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
  osc.frequency.setValueAtTime(1100, t);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.05);
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.08);
}

const onPress = (e: PointerEvent) => { if ((e.target as Element).closest?.('a, button, summary')) click(); };
const onHide = () => { if (ctx) void (document.hidden ? ctx.suspend() : on && ctx.resume()); };

export const soundOn = () => on;

export function toggleSound() {
  on = !on;
  if (on && !ctx) build();
  if (ctx && out) {
    if (on) void ctx.resume();
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 0.6 : 0.08);
    if (!on) setTimeout(() => { if (!on) void ctx?.suspend(); }, 600);
  }
  const listen = on ? 'addEventListener' : 'removeEventListener';
  document[listen]('pointerdown', onPress as EventListener);
  document[listen]('visibilitychange', onHide);
  window.dispatchEvent(new Event('soundchange'));
}
