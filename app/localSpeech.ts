import { lines } from "./lines";
type Bridge = Window & {
  ReactNativeWebView?: { postMessage: (message: string) => void };
  STAN_KO_VOICES?: string[];
};
const bridge = () => window as Bridge;
function post(action: string, extra: object = {}) {
  bridge().ReactNativeWebView?.postMessage(
    JSON.stringify({ type: "STAN_VOICE", action, ...extra }),
  );
}
export function listKorean() {
  if (typeof window === "undefined") return [];
  const local = (window.speechSynthesis?.getVoices() ?? []).filter(
    (v) => v.localService && /^ko(?:[-_]KR)?$/i.test(v.lang),
  );
  return [
    ...new Set([
      ...local.map((v) => v.name),
      ...(bridge().STAN_KO_VOICES ?? []),
    ]),
  ];
}
export function warmVoices() {
  listKorean();
  if (bridge().ReactNativeWebView) post("list");
}
const female = new Set([
  1, 5, 9, 18, 19, 20, 26, 34, 35, 36, 42, 50, 51, 52, 58,
]);
const veterans = new Set([2, 3, 7, 10, 14, 22, 24, 38, 41, 43, 55]);
let ticket = 0,
  web = false,
  native = false;
let deadline: ReturnType<typeof setTimeout> | undefined;
export function cancelLine() {
  ++ticket;
  clearTimeout(deadline);
  if (web) window.speechSynthesis?.cancel();
  if (native) post("stop");
  web = native = false;
}
export function sayKorean(
  id: number,
  options: { voice: number; reader: string; pace: number },
  duck: (playing: boolean) => void,
) {
  if (!lines[id] || id === 42) return false;
  const key = ++ticket;
  const finish = () => {
    if (key !== ticket) return;
    cancelLine();
    duck(false);
  };
  const play = () => {
    if (key !== ticket || document.hidden) return false;
    const names = listKorean();
    const girl = female.has(id);
    const candidates = names.filter((n) =>
      girl
        ? /female|여성|Heami|Yuna|SunHi|Sora|Seoyeon/i.test(n)
        : /\bmale\b|남성|InJoon|HyunSu|Minho/i.test(n),
    );
    const pool = candidates.length ? candidates : names;
    const voice = names.includes(options.reader)
      ? options.reader
      : pool[id % pool.length];
    if (!voice) return false;
    const line = lines[id],
      volume = options.voice / 100;
    const pitch =
      (girl ? 1.02 : veterans.has(id) ? 0.81 : 0.91) +
      (((id * 7) % 5) - 2) * 0.017;
    const rate =
      (options.pace / 100) * (veterans.has(id) ? 0.95 : 1) +
      (((id * 11) % 7) - 3) * 0.011;
    const v = window.speechSynthesis
      ?.getVoices()
      .find(
        (s) =>
          s.localService && /^ko(?:[-_]KR)?$/i.test(s.lang) && s.name === voice,
      );
    duck(true);
    if (v) {
      const a = new SpeechSynthesisUtterance(line);
      a.lang = "ko-KR";
      a.voice = v;
      a.rate = rate;
      a.pitch = pitch;
      a.volume = volume;
      a.onend = a.onerror = finish;
      web = true;
      deadline = setTimeout(finish, 7000);
      window.speechSynthesis.speak(a);
    } else if (bridge().STAN_KO_VOICES?.includes(voice)) {
      native = true;
      post("say", { line, voice, volume, pitch, rate });
      deadline = setTimeout(finish, 1400 + (line.length * 245) / rate);
    } else {
      finish();
      return false;
    }
    return true;
  };
  if (play()) return true;
  warmVoices();
  deadline = setTimeout(() => {
    if (!play()) finish();
  }, 400);
  return false;
}
