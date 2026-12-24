import { compact } from "./mobileArt";
import { recordings } from "./recordings";
import { cancelLine, sayKorean, warmVoices } from "./localSpeech";
let talking = false;
export const defaults = {
  dialogue: "text",
  speechVersion: 2,
  reader: "",
  pace: 100,
  music: 46,
  effect: 66,
  voice: 90,
  vibration: false,
  quiet: false,
  large: false,
};
export type Mix = typeof defaults;
export function loadMix(saved: Partial<Mix> | null): Mix {
  // Earlier versions saved "cast" even when the player never opted into speech.
  const mode = saved?.dialogue;
  return {
    ...defaults,
    ...saved,
    speechVersion: defaults.speechVersion,
    dialogue:
      saved?.speechVersion === defaults.speechVersion &&
      (mode === "device" || mode === "cast")
        ? mode
        : "text",
  };
}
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
  return (
    ((talking || (spoken && !spoken.paused) ? 0.22 : 0.68) * mix.music) / 100
  );
}
const fades = new WeakMap<HTMLAudioElement, ReturnType<typeof setInterval>>();
function release(a: HTMLAudioElement) {
  clearInterval(fades.get(a));
  a.pause();
  a.removeAttribute("src");
  a.load();
}
function fade(a: HTMLAudioElement) {
  clearInterval(fades.get(a));
  let count = 0;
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
    if (++count >= 26 || Math.abs(a.volume - v) < 0.001) {
      clearInterval(t);
      if (a !== current) release(a);
      else if (!v) a.pause();
    }
  }, 32);
  fades.set(a, t);
}
export function configure(m: Mix) {
  if (
    m.dialogue !== mix.dialogue ||
    !m.voice ||
    mix.reader !== m.reader ||
    mix.pace !== m.pace
  )
    hush();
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
  if (current) {
    if (compact) release(current);
    else fade(current);
  }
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
  if (mix.dialogue === "device") warmVoices();
  score(desired);
}
export function hush() {
  cancelLine();
  talking = false;
  spoken?.pause();
  spoken = undefined;
  if (current) current.volume = target();
}
const cues = new Map<number, HTMLAudioElement>();
function lineClip(id: number) {
  let a = cues.get(id);
  if (!a) {
    a = clip("cast/" + id);
    a.preload = "auto";
    cues.set(id, a);
  }
  return a;
}
export function canHear(id: number) {
  return (
    id !== 42 &&
    (mix.dialogue === "device" ||
      (mix.dialogue === "cast" && recordings.includes(id)))
  );
}
export function prepareSpeech(ids: number[]) {
  if (!mix.voice) return;
  if (mix.dialogue === "device") warmVoices();
  if (mix.dialogue === "cast")
    for (const id of ids) if (canHear(id)) lineClip(id);
}

export function speak(i: number, force = false) {
  const now = performance.now();
  if (
    mix.dialogue === "text" ||
    !mix.voice ||
    document.hidden ||
    (!force && now - voiceAt < 3300)
  )
    return false;
  if (i !== -1 && !canHear(i)) return false;
  hush();
  voiceAt = now;
  if (i !== -1 && mix.dialogue === "device")
    return sayKorean(i, mix, (active) => {
      talking = active;
      if (current) current.volume = target();
    });
  const a = (spoken = i === -1 ? clip("vo60") : lineClip(i));
  a.currentTime = 0;
  talking = true;
  a.volume = mix.voice / 100;
  a.onplaying = () => {
    if (current) current.volume = target();
  };
  a.onended = a.onerror = () => {
    if (a === spoken) hush();
  };
  void a.play().catch(() => {
    if (a === spoken) hush();
  });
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
  a.volume = (mix.effect * gain * (talking ? 0.58 : 1)) / 100;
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
