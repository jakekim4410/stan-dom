export const defaults = {
  music: 46,
  effect: 66,
  voice: 90,
  vibration: false,
  quiet: false,
  large: false,
};
export type Mix = typeof defaults;
export let mix = { ...defaults };
let current: HTMLAudioElement | undefined, spoken: HTMLAudioElement | undefined;
let unlocked = false,
  desired = "",
  last = -1000,
  voiceAt = -5000;
const pool = new Map<string, HTMLAudioElement>();
function clip(id: string) {
  return new Audio("/audio/" + id + ".mp3");
}
function play(a: HTMLAudioElement) {
  if (!document.hidden) void a.play().catch(() => {});
}
function target() {
  return ((spoken && !spoken.paused ? 0.22 : 0.68) * mix.music) / 100;
}
function fade(a: HTMLAudioElement) {
  const t = setInterval(() => {
    const v = current === a ? target() : 0;
    a.volume = Math.max(
      0,
      Math.min(
        1,
        a.volume +
          Math.sign(v - a.volume) * Math.min(0.04, Math.abs(v - a.volume)),
      ),
    );
    if (Math.abs(a.volume - v) < 0.001) {
      clearInterval(t);
      if (a !== current || !v) a.pause();
    }
  }, 32);
}
export function configure(m: Mix) {
  mix = m;
  document.documentElement.classList.toggle("lowMotion", m.quiet);
  document.documentElement.classList.toggle("bigType", m.large);
  try {
    localStorage.setItem("stan.mix", JSON.stringify(m));
  } catch {}
  if (current) {
    current.volume = target();
    if (!m.music) current.pause();
    else if (current.paused) play(current);
  }
  if (spoken) spoken.volume = m.voice / 100;
  for (const a of pool.values()) a.volume = m.effect / 100;
  if (m.music && !current) score(desired);
}
export function score(name: string) {
  desired = name;
  if (!unlocked || !mix.music || !name) return;
  if (current?.dataset.track === name) return;
  if (current) fade(current);
  const a = (current = clip(name));
  a.dataset.track = name;
  a.volume = 0;
  a.loop = !["win", "loss", "legend", "mythic", "overture"].includes(name);
  play(a);
  fade(a);
}
export function unlock() {
  if (unlocked) return;
  unlocked = true;
  score(desired);
}
export function hush() {
  spoken?.pause();
  spoken = undefined;
  if (current) current.volume = target();
}
const cueBank = new Map<number, HTMLAudioElement>();
export function prepareSpeech(ids: number[]) {
  if (!mix.voice) return;
  cueBank.clear();
  for (const id of new Set(ids)) {
    if (id < 0 || id === 42) continue;
    const a = clip("vo" + id);
    a.preload = "auto";
    cueBank.set(id, a);
  }
}
export function speak(i: number, force = false) {
  if (i === 42) return false;
  const now = performance.now();
  if (!mix.voice || document.hidden || (!force && now - voiceAt < 3300))
    return false;
  hush();
  voiceAt = now;
  const a = (spoken = cueBank.get(i) ?? clip("vo" + i));
  a.currentTime = 0;
  a.volume = mix.voice / 100;
  a.onplaying = () => {
    if (current) current.volume = target();
  };
  a.onended = a.onerror = () => {
    if (a === spoken) hush();
  };
  play(a);
  return true;
}
export function fx(id: string, gain = 1) {
  if (!mix.effect || document.hidden || !unlocked) return;
  const now = performance.now();
  if (id.startsWith("hit") && now - last < 135) return;
  last = now;
  const a = pool.get(id) || clip(id);
  pool.set(id, a);
  a.currentTime = 0;
  a.volume = (mix.effect * gain) / 100;
  play(a);
}
export function pulse() {
  if (mix.vibration) navigator.vibrate?.(34);
}
export function visibility() {
  if (document.hidden) {
    current?.pause();
    hush();
    for (const a of pool.values()) a.pause();
  } else if (current && mix.music && !current.ended) play(current);
}
