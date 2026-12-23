import { mix } from "./mixer";
let context: AudioContext | undefined;
export function cue(type: string, volume = 0.7) {
  volume *= mix.effect / 100;
  if (!volume || document.hidden || !window.AudioContext) return;
  const a = (context ??= new AudioContext());
  if (a.state === "suspended") void a.resume();
  const now = a.currentTime;
  function tone(
    at: number,
    freq: number,
    end: number,
    dur: number,
    amp: number,
    kind: OscillatorType = "triangle",
  ) {
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(freq, now + at);
    o.frequency.exponentialRampToValueAtTime(end, now + at + dur);
    g.gain.setValueAtTime(amp * volume, now + at);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(now + at);
    o.stop(now + at + dur);
  }
  if (type === "wind") {
    tone(0, 105, 570, 0.39, 0.09, "sine");
    tone(0.13, 270, 1100, 0.29, 0.04);
  } else if (type === "hit" || type === "skill") {
    const buf = a.createBuffer(
      1,
      Math.round(a.sampleRate * 0.095),
      a.sampleRate,
    );
    const samples = buf.getChannelData(0);
    for (let j = 0; j < samples.length; j++)
      samples[j] =
        (Math.random() - 0.5) *
        Math.exp((-6 * j) / samples.length) *
        volume *
        0.54;
    const crack = a.createBufferSource();
    crack.buffer = buf;
    crack.connect(a.destination);
    crack.start(now);
    const big = type === "skill";
    tone(0, big ? 260 : 185, 40, big ? 0.65 : 0.14, big ? 0.42 : 0.18, "sine");
    tone(0.015, 1500, 210, 0.12, 0.045, "sawtooth");
    if (big) {
      tone(0.08, 90, 900, 0.55, 0.14);
      tone(0.19, 370, 45, 0.65, 0.31);
      tone(0.25, 1420, 330, 0.52, 0.1);
    }
  } else if (type === "summon" || type === "rare" || type === "win") {
    const rare = type === "rare";
    tone(0, 220, 59, 0.55, 0.28, "sine");
    const seq =
      type === "win"
        ? [392, 493, 587, 784, 988]
        : rare
          ? [220, 330, 440, 659, 880, 1109, 1318, 1760]
          : [294, 370, 440, 587];
    seq.forEach((f, i) => tone(0.07 + i * 0.082, f, f * 1.01, 0.55, 0.15));
    if (type !== "win") {
      tone(0.68, 144, 35, 0.7, 0.3);
      tone(0.7, rare ? 1318 : 880, rare ? 1318 : 880, 1.2, 0.12, "sine");
    }
  } else tone(0, 440, 730, 0.1, 0.09);
}
