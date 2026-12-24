import { Art } from "./strategy";
import { listKorean, warmVoices } from "./localSpeech";
import { useState, useEffect, useEffectEvent } from "react";
import { useText, Language, useLocale } from "./lang";
import { Wish } from "./chronicle";
import { Portrait } from "./portrait";
import { styles } from "./moves";
import { camp, hue, names, type Fort } from "./siege";
import {
  configure,
  loadMix,
  canHear,
  mix,
  defaults,
  unlock,
  score,
  speak,
  visibility,
  hush,
  type Mix,
} from "./mixer";
import { lines } from "./lines";
import { attendance, feats } from "./rewards";
import {
  firstOfficers,
  formationOrder,
  positionName,
  side,
  grade,
  tier,
  today,
} from "./heroes";
import type { Command } from "./engine";
export function useStage(
  loaded: boolean,
  f: Fort,
  member: boolean,
  track: string,
  change: (a: Command) => void,
) {
  const [intro, set] = useState(-1),
    [options, update] = useState(defaults);
  function save(m: Mix) {
    configure(m);
    update(m);
  }
  useEffect(() => {
    try {
      configure(loadMix(JSON.parse(localStorage.getItem("stan.mix") || "{}")));
    } catch {}
    const id = requestAnimationFrame(() => update({ ...mix }));
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!loaded || intro !== -1) return;
    const id = requestAnimationFrame(() =>
      set(
        !f.choosingFirst
          ? 3
          : member || localStorage.getItem("stan.intro") || location.search
            ? 2
            : 0,
      ),
    );
    return () => cancelAnimationFrame(id);
  }, [loaded, member, f.choosingFirst, intro]);
  useEffect(() => {
    if (intro === 3) score(track);
  }, [intro, track]);
  function done() {
    hush();
    localStorage.setItem("stan.intro", "1");
    set(3);
  }
  const id = (f.towers.find(Boolean) || 1) - 1;
  const [listen, selectVoice] = useState<number | null>(null);
  const sample = canHear(listen ?? id) ? (listen ?? id) : 3;
  const [voices, setVoices] = useState<string[]>([]);
  useEffect(() => {
    if (options.dialogue !== "device") return;
    const refresh = () => setVoices(listKorean());
    window.speechSynthesis?.addEventListener("voiceschanged", refresh);
    window.addEventListener("stanVoices", refresh);
    window.addEventListener("playReady", warmVoices);
    window.addEventListener("pagehide", hush);
    const init = setTimeout(() => {
      warmVoices();
      refresh();
    }, 120);
    const delayed = setTimeout(() => {
      warmVoices();
      refresh();
    }, 2200);
    return () => {
      clearTimeout(init);
      clearTimeout(delayed);
      window.speechSynthesis?.removeEventListener("voiceschanged", refresh);
      window.removeEventListener("stanVoices", refresh);
      window.removeEventListener("playReady", warmVoices);
      window.removeEventListener("pagehide", hush);
      hush();
    };
  }, [options.dialogue]);
  return {
    intro,
    overlay:
      intro >= 0 && intro < 3 ? (
        <Prologue
          step={intro}
          set={set}
          finish={() => {
            if (f.choosingFirst) {
              hush();
              set(2);
              score("oath");
            } else done();
          }}
          choose={(n, slot) => {
            change(["firstOfficer", n, String(slot)]);
            done();
          }}
        />
      ) : null,
    settings: (
      <div className="mixPanel">
        <Language />
        <QuickStart />
        <h3>
          <Art tile={44} /> 음량 조절
        </h3>
        {(["music", "effect", "voice"] as const).map((k, i) => (
          <label key={k}>
            {["배경 음악", "전투 효과음", "장수 음성"][i]}
            <input
              type="range"
              min="0"
              max="100"
              value={options[k]}
              onChange={(e) => save({ ...options, [k]: +e.target.value })}
            />
            {options[k]}
          </label>
        ))}
        {!options.effect && (
          <div className="muteNotice">
            <span>전투 효과음 꺼짐 · 음량 0</span>
            <button
              type="button"
              onClick={() => save({ ...options, effect: defaults.effect })}
            >
              효과음 켜기 · {defaults.effect}
            </button>
          </div>
        )}
        <div className="voiceChoice">
          <strong>대사 음성</strong>
          <select
            aria-label="장수 대사 방식"
            value={options.dialogue}
            onChange={(e) => save({ ...options, dialogue: e.target.value })}
          >
            <option value="text">자막만 · 기본</option>
            <option value="cast">장수별 합성 음성</option>
            <option value="device">기기 한국어 음성</option>
          </select>
          {options.dialogue === "text" && (
            <p>
              장수와 내레이터의 목소리를 끕니다. 전투 효과음과 배경 음악은
              유지됩니다.
            </p>
          )}
          {options.dialogue !== "text" && !options.voice && (
            <div className="muteNotice">
              <span>장수 음량이 0이라 대사와 미리듣기가 들리지 않습니다.</span>
              <button
                type="button"
                onClick={() => save({ ...options, voice: 60 })}
              >
                장수 음성 켜기 · 60
              </button>
            </div>
          )}
          {options.dialogue === "cast" && (
            <p>음성이 없는 장수는 자막으로 표시합니다.</p>
          )}
          {options.dialogue === "device" &&
            (voices.length ? (
              <>
                <select
                  aria-label="한국어 음성 선택"
                  value={voices.includes(options.reader) ? options.reader : ""}
                  onChange={(e) => save({ ...options, reader: e.target.value })}
                >
                  <option value="">장수별 자동 선택</option>
                  {voices.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <label>
                  말하기 속도
                  <input
                    type="range"
                    min={85}
                    max={115}
                    step={5}
                    value={options.pace}
                    onChange={(e) =>
                      save({ ...options, pace: +e.target.value })
                    }
                  />
                  {options.pace}%
                </label>
              </>
            ) : (
              <p>
                한국어 음성이 없어 자막으로 표시합니다. 기기의 음성 설정에서
                한국어를 설치하고 다시 열어 주세요.
              </p>
            ))}
          {options.dialogue !== "text" && (
            <select
              aria-label="대사 미리듣기 장수"
              value={sample}
              onChange={(e) => {
                selectVoice(+e.target.value);
                hush();
              }}
            >
              {names.map(
                (n, i) =>
                  canHear(i) && (
                    <option key={i} value={i}>
                      {n} · {lines[i]}
                    </option>
                  ),
              )}
            </select>
          )}
        </div>
        <button
          className="row"
          disabled={
            options.dialogue === "text" ||
            (options.dialogue === "device" && !voices.length) ||
            !options.voice
          }
          onClick={() => speak(sample, true)}
        >
          {options.dialogue === "text"
            ? "자막만 표시 중"
            : !options.voice
              ? "장수 음량 0 · 미리듣기 꺼짐"
              : options.dialogue === "device" && !voices.length
                ? "한국어 음성 설치 필요"
                : "▷ " + names[sample] + " 대사 미리듣기"}
        </button>
        {(["vibration", "quiet", "large"] as const).map((k, i) => (
          <button
            className="row"
            aria-pressed={options[k]}
            key={k}
            onClick={() => save({ ...options, [k]: !options[k] })}
          >
            {["궁극기 진동 · 지원 기기", "화면 움직임 줄이기", "글자 크게"][i]}
            <b>{options[k] ? "켜짐" : "꺼짐"}</b>
          </button>
        ))}
        <button
          className="row"
          onClick={() => {
            set(1);
            unlock();
            score("overture");
            speak(-1, true);
          }}
        >
          서막 다시 보기
        </button>
      </div>
    ),
  };
}
function QuickStart() {
  const [idx, choose] = useState(useLocale());
  return (
    <details className="guide">
      <summary>게임 안내 · 日本語 · 中文 · EN</summary>
      <div className="tabs">
        {["한국어", "日本語", "简体", "繁體", "EN", "VI"].map((name, i) => (
          <button key={name} aria-pressed={i === idx} onClick={() => choose(i)}>
            {name}
          </button>
        ))}
      </div>
      <p>
        {
          [
            "전투 시작을 누르면 자동으로 교전합니다. 금색 기력이 가득 찬 장수를 눌러 궁극기를 사용하세요. 낙뢰 전에 사수를 누르면 반격합니다. 저장에서 계정을 연결할 수 있습니다.",
            "「전투 시작」で自動戦闘を開始。金色のゲージが満タンになった武将をタップして奥義を発動。落雷の直前に「사수」で反撃。「저장」でアカウントを連携できます。",
            "点击「전투 시작」自动开战。金色能量满时点击武将释放绝技。落雷前点击「사수」反击。点击「저장」绑定账号。",
            "點擊「전투 시작」自動開戰。金色能量滿時點擊武將施放絕技。落雷前點擊「사수」反擊。點擊「저장」綁定帳號。",
            "Tap Battle to start combat. Tap a general with a full gold bar to unleash their ultimate. Use Guard before lightning strikes. Tap Save to link your account.",
            "Nhấn Xuất trận để bắt đầu. Khi thanh vàng đầy, chạm vào tướng để dùng tuyệt kỹ. Dùng Phòng thủ trước khi sét đánh. Chọn Lưu để liên kết tài khoản.",
          ][idx]
        }
      </p>
    </details>
  );
}
function Prologue({
  step,
  set,
  finish,
  choose,
}: {
  step: number;
  set: (n: number) => void;
  finish: () => void;
  choose: (id: number, slot: number) => void;
}) {
  const tr = useText();
  const [line, caption] = useState(0);
  const endStory = useEffectEvent(finish);
  useEffect(() => {
    if (step !== 1) return;
    const timers = [
      setTimeout(() => caption(1), 3000),
      setTimeout(() => caption(2), 7980),
      setTimeout(endStory, 13000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [step]);
  if (step === 2) return <FirstOfficer choose={choose} />;
  return (
    <div className={"prologue scene" + step} role="dialog" aria-label="서막">
      <div
        className="vista"
        key={line}
        style={{
          backgroundImage:
            "url(/lite/" +
            (line === 1 ? "yellow" : line === 2 ? "palace" : "palace") +
            ".webp)",
        }}
      />
      {step === 0 && <Language />}
      <button className="skipStory" onClick={finish}>
        {tr("건너뛰기")} ›
      </button>
      <div className="storyText">
        {step === 0 ? (
          <>
            <div className="dragonMark" aria-hidden="true" />
            <h1 className="dragonTitle">
              <small>삼국지</small>용장난무
            </h1>
            <p>제1장　·　황건적의 난</p>
            <button
              className="storyGo"
              onClick={() => {
                unlock();
                score("overture");
                speak(-1, true);
                set(1);
              }}
            >
              {tr("이야기 시작")}　▷
            </button>
            <small>소리와 함께 재생됩니다</small>
          </>
        ) : (
          <>
            <small>後漢　·　184년</small>
            <h2 key={line}>
              {
                [
                  "서기 184년.",
                  "황건의 깃발 아래, 온 천하가 불길에 휩싸였다.",
                  "이제, 그대의 손으로 난세를 평정하라.",
                ][line]
              }
            </h2>
            <div className="storyProgress" />
          </>
        )}
      </div>
    </div>
  );
}

function FirstOfficer({
  choose,
}: {
  choose: (id: number, slot: number) => void;
}) {
  const [officer, pick] = useState(firstOfficers[0]);
  const [slot, place] = useState(officer.slot);
  const { id, tip } = officer;
  return (
    <div
      className="prologue firstDraft"
      role="dialog"
      aria-modal="true"
      aria-label="함께할 첫 장수"
    >
      <div className="draftPanel">
        <small>황건적의 난　·　의용군 결성</small>
        <h1>함께할 첫 장수</h1>
        <p>일반 장수 1명 선택 · 첫 승리 시 희귀 장수 합류</p>
        <div className="draftOfficers">
          {firstOfficers.map((o) => (
            <button
              key={o.id}
              aria-pressed={o.id === id}
              onClick={() => {
                pick(o);
                place(o.slot);
              }}
              style={{ "--camp": hue[side(o.id)] } as React.CSSProperties}
            >
              <Portrait id={o.id} />
              <b>
                <span>{camp[side(o.id)]}</span> {names[o.id]}
              </b>
              <small>{o.role}</small>
            </button>
          ))}
        </div>
        <div className="draftTip">
          <b>{styles[id].name}</b> {tip}
        </div>
        <div className="draftLabel">
          <b>첫 진형 선택</b>
          <span>적군은 오른쪽에서 옵니다 ←</span>
        </div>
        <div className="draftMap">
          <b>후열 · 원거리</b>
          <b>전열 · 근접</b>
          {formationOrder.map((i) => (
            <button
              key={i}
              aria-label={positionName[i]}
              aria-pressed={slot === i}
              onClick={() => place(i)}
            >
              {slot === i && <Portrait id={id} />}
              {positionName[i]}
              {i === officer.slot && <small>추천</small>}
            </button>
          ))}
        </div>
        <p>
          전열이 먼저 맞붙고 후열이 뒤에서 지원합니다.
          <br />
          {camp[side(id)]} 장수 2명 편성 시 {camp[side(id)]} 장수 공격력 +10% ·
          출전 전 위치 변경 가능
        </p>
        <button className="confirmPick" onClick={() => choose(id, slot)}>
          {names[id]} · {positionName[slot]} 확정　›
        </button>
      </div>
    </div>
  );
}
export function Mail({
  f,
  now,
  change,
}: {
  f: Fort;
  now: number;
  change: (a: Command) => void;
}) {
  const day = today(now);
  return (
    <>
      <button
        className="row"
        disabled={
          !(f.cleared && f.days.length < 7 && !f.days.includes(day)) &&
          !feats(f).some(([, n, t], i) => n >= t && !f.claims.includes(i)) &&
          f.loginDay >= day &&
          !(f.missionDay === day && f.sorties >= 3 && !f.dailyPaid)
        }
        onClick={() => {
          if (f.loginDay < day) change(["daily", day]);
          if (f.cleared && f.days.length < 7 && !f.days.includes(day))
            change(["checkin", day]);
          if (f.missionDay === day && f.sorties >= 3 && !f.dailyPaid)
            change(["mission", 0]);
          feats(f).forEach(([, n, t], i) => {
            if (n >= t && !f.claims.includes(i)) change(["feat", i]);
          });
        }}
      >
        출석 · 공적 · 3승 보상 한 번에 받기
      </button>
      <h3>출정 지원 · 누적 7일</h3>
      <p>
        첫 승리부터 하루 한 번, 놓친 날이 있어도 이어집니다. 자정 기준은 한국
        시간입니다.
      </p>
      <div className="week">
        {attendance.map((gift, i) => (
          <span key={i} data-active={i === f.days.length}>
            <Art tile={i === 6 ? 37 : 6} />
            {i + 1}일<b>{i < f.days.length ? "✓" : gift || "3장"}</b>
          </span>
        ))}
      </div>
      <button
        className="primary"
        disabled={!f.cleared || f.days.length >= 7 || f.days.includes(day)}
        onClick={() => change(["checkin", day])}
      >
        {f.days.length === 7
          ? "지원 완료"
          : !f.cleared
            ? "1전 돌파 후 받기"
            : f.days.includes(day)
              ? "오늘 수령 완료"
              : f.days.length === 6
                ? "모집권 3장 받기"
                : "군량 " + attendance[f.days.length] + " 받기"}
      </button>
      <h3>공적 보상</h3>
      {feats(f).map(([title, n, goal, gift], i) => (
        <button
          className="row"
          disabled={n < goal || f.claims.includes(i)}
          key={title}
          onClick={() => change(["feat", i])}
        >
          <Art tile={[34, 7, 33, 39, 43, 32][i]} />
          {title}　{Math.min(n, goal)}/{goal}
          <b>{f.claims.includes(i) ? "완료" : "군량 " + gift}</b>
        </button>
      ))}
    </>
  );
}
export function Recruit({
  change,
  f,
  draw,
  cost,
  can,
}: {
  f: Fort;
  change: (c: Command) => void;
  draw: (n: number) => void;
  cost: number;
  can: number;
}) {
  return (
    <>
      <Wish f={f} change={change} />
      <div className="recruitBanner">
        <Art tile={27} />
        <small>인재를 찾아 천하로</small>
        <h2>군웅 모집</h2>
        <p>전설 이상 확정까지 {10 - f.pity}회</p>
        <progress max={10} value={f.pity} />
        <p>신화 확정까지 {80 - f.mythPity}회</p>
        <progress max={80} value={f.mythPity} />
        <small>
          5각 장수 중복 모집 시 인장 +5 · 국가 변경 시에도 누적 유지
        </small>
      </div>
      <p>
        군량 {f.coins} · 모집권 {f.free}장부터 사용
      </p>
      <div className="duo">
        {[1, 10].map((n) => (
          <button
            className="goldbtn"
            key={n}
            disabled={can < n}
            onClick={() => draw(n)}
          >
            {n}회 ·{" "}
            {n <= f.free ? "무료" : "군량 " + Math.max(0, n - f.free) * cost}
          </button>
        ))}
      </div>
      <p>
        일반 45% · 희귀 30% · 영웅 18% · 전설 6% · 신화 1%
        <br />
        9회 연속 전설 미만이면 다음 회차 전설 99% · 신화 1%. 신화 없이 79회 모집
        시 다음은 신화 100%가 우선 적용됩니다. 희귀 이상 모집권은 일반을 희귀로
        바꾸며, 국가 선택 모집권은 선택한 진영 기준입니다. 중복 장수는 자동으로
        승급에 누적됩니다.
      </p>
      <h3>최근 모집 · 최대 30명</h3>
      <div className="historyGrid">
        {f.pulls.map((id, i) => (
          <button
            key={i}
            disabled={!canHear(id)}
            onClick={() => speak(id, true)}
          >
            <Portrait id={id} />
            {names[id]}
            <small>{grade[tier(id)]}</small>
          </button>
        ))}
      </div>
    </>
  );
}
