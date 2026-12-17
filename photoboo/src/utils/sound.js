let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playClick(muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.045);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export function playCountdownBeep(muted = false, final = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(final ? 1040 : 760, now);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (final ? 0.16 : 0.1));

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + (final ? 0.17 : 0.11));
}

export function playShutterClick(muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Short noise burst for mechanical shutter snap
  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Subtle film advance whir right after click
  const whir = ctx.createOscillator();
  const whirGain = ctx.createGain();
  whir.type = "sawtooth";
  whir.frequency.setValueAtTime(110, now + 0.06);
  whir.frequency.linearRampToValueAtTime(155, now + 0.16);
  whir.frequency.linearRampToValueAtTime(95, now + 0.28);

  const whirFilter = ctx.createBiquadFilter();
  whirFilter.type = "lowpass";
  whirFilter.frequency.setValueAtTime(420, now + 0.06);

  whirGain.gain.setValueAtTime(0.001, now + 0.06);
  whirGain.gain.linearRampToValueAtTime(0.035, now + 0.09);
  whirGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  whir.connect(whirFilter);
  whirFilter.connect(whirGain);
  whirGain.connect(ctx.destination);
  whir.start(now + 0.06);
  whir.stop(now + 0.31);
}

export function playPrintWhir(muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.linearRampToValueAtTime(185, now + 0.25);
  osc.frequency.linearRampToValueAtTime(160, now + 0.55);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(380, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.04, now + 0.05);
  gain.gain.setValueAtTime(0.04, now + 0.45);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.65);
}
