"use client";

/** Tiny synthesized audio (no files). Nothing here ever plays without a user gesture. */
let ctx: AudioContext | null = null;
let rain: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

function ac() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Soft two-note chime for growth and timer events. */
export function chime(kind: "growth" | "done" = "growth") {
  const a = ac();
  if (!a) return;
  const notes = kind === "growth" ? [523.25, 783.99] : [659.25, 523.25];
  notes.forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sine";
    o.frequency.value = f;
    const t0 = a.currentTime + i * 0.16;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.06, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + 1.2);
  });
}

/** Gentle rain: filtered brown noise, looped. */
export function startRain() {
  const a = ac();
  if (!a || rain) return;
  const len = a.sampleRate * 4;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.02 * w) / 1.02;
    d[i] = last * 3.2;
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 500;
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 5200;
  const gain = a.createGain();
  gain.gain.setValueAtTime(0, a.currentTime);
  gain.gain.linearRampToValueAtTime(0.16, a.currentTime + 1.5);
  src.connect(hp).connect(lp).connect(gain).connect(a.destination);
  src.start();
  rain = { src, gain };
}

export function stopRain() {
  if (!rain || !ctx) return;
  const r = rain;
  rain = null;
  r.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  setTimeout(() => r.src.stop(), 700);
}

export const rainPlaying = () => !!rain;
