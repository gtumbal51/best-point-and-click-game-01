// Procedural WebAudio: soft music-box loop and story sound effects.
// No audio files; everything is synthesised so the game stays offline.
let ctx = null, muted = false, musicTimer = null;
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  startMusicBox();
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', vol = .12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + .015);
  gain.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + .05);
}
function noiseBurst(dur, vol, freq, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination); src.start(t0);
}
const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440, 523.25,
                493.88, 587.33, 659.25, 587.33, 523.25, 440, 392, 440];
function startMusicBox() {
  let step = 0;
  const play = () => {
    if (!muted) {
      tone(MELODY[step % MELODY.length], 1.4, 'sine', .045);
      if (step % 4 === 0) tone(MELODY[step % MELODY.length] / 2, 2.2, 'triangle', .03);
    }
    step++;
    musicTimer = setTimeout(play, 620);
  };
  play();
}
export function playSound(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'pickup': tone(880, .18, 'triangle', .1); tone(1318, .3, 'triangle', .09, null, .09); break;
    case 'clink': tone(1568, .22, 'square', .035); tone(2093, .3, 'sine', .05, null, .05); break;
    case 'clunk': tone(140, .28, 'triangle', .2, 70); noiseBurst(.12, .12, 500); break;
    case 'splash': noiseBurst(.5, .16, 900); tone(660, .3, 'sine', .06, 990, .15); break;
    case 'unlock': tone(740, .12, 'square', .05); tone(1108, .35, 'triangle', .1, null, .12); break;
    case 'squeak': tone(1200, .35, 'sawtooth', .025, 700); tone(900, .3, 'sawtooth', .02, 1300, .2); break;
    case 'flutter': for (let i = 0; i < 5; i++) noiseBurst(.07, .05, 2400, i * .09); break;
    case 'purr': for (let i = 0; i < 6; i++) tone(72, .16, 'triangle', .14, 60, i * .17); break;
    case 'hoot': tone(392, .3, 'sine', .1, 349); tone(392, .45, 'sine', .1, 311, .36); break;
    case 'step': noiseBurst(.05, .025, 420); break;
    case 'chime':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.6, 'sine', .11, null, i * .22));
      tone(261.63, 2.6, 'triangle', .12, null, .1); break;
    case 'tick': tone(1800, .05, 'square', .03); break;
  }
}
