import { useState } from "react";
import { Users } from "lucide-react";
import { formationOrder, positionName, grade, quality, tier } from "./heroes";
import { type Fort, names, bonds } from "./siege";
import { strength, concord, recommend } from "./growth";
import { Portrait } from "./portrait";
import type { Command } from "./engine";
export function Formation({
  f,
  start,
  smart,
  change,
  done,
}: {
  f: Fort;
  start: number;
  smart: boolean;
  change: (c: Command) => void;
  done: (saved: boolean) => void;
}) {
  const [slots, set] = useState(() =>
      smart ? recommend(f) : f.towers.slice(),
    ),
    [pos, focus] = useState(start),
    [manual, lock] = useState(f.manualRewards);
  const next = { ...f, towers: slots },
    count = slots.filter(Boolean).length,
    dirty = manual !== f.manualRewards || slots.join() !== f.towers.join();
  const links = (team: Fort) => bonds(team).linked.filter(Boolean).length;
  function put(id: number, to: number) {
    if (!f.owned[id] || to < 0 || to >= 6) return;
    const draft = slots.slice(),
      from = draft.indexOf(id + 1);
    if (from >= 0) draft[from] = draft[to];
    draft[to] = id + 1;
    set(draft);
    focus(to);
  }
  function drag(e: React.DragEvent, id: number) {
    e.dataTransfer.setData("application/x-officer", String(id));
  }
  return (
    <div className="deploy draft">
      <div className="deployHead">
        <b>자리 선택 · {count}/6</b>
        <span>적군 방향 →</span>
      </div>
      <div className="positions">
        {formationOrder.map((i) => {
          const id = slots[i] - 1;
          return (
            <button
              key={i}
              aria-pressed={pos === i}
              onClick={() => focus(i)}
              draggable={id >= 0}
              onDragStart={(e) => drag(e, id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const data = e.dataTransfer.getData("application/x-officer");
                if (data) put(+data, i);
              }}
            >
              {id >= 0 ? <Portrait id={id} asc={f.asc[id]} /> : <Users />}
              <span>
                <small>
                  {i + 1} · {positionName[i]}
                </small>
                {id < 0 ? "빈자리" : names[id]}
              </span>
            </button>
          );
        })}
      </div>
      <div className="draftTools">
        <button onClick={() => set(recommend(f))}>추천 미리보기</button>
        <button
          disabled={!slots[pos] || count < 2}
          onClick={() => set(slots.map((v, i) => (i === pos ? 0 : v)))}
        >
          대기 전환
        </button>
        <button
          disabled={!dirty}
          onClick={() => {
            set(f.towers.slice());
            lock(f.manualRewards);
          }}
        >
          되돌리기
        </button>
      </div>
      <div className="deployHead">
        <b>{pos + 1}번에 놓을 장수</b>
        <span>출전 중이면 자리 교환</span>
      </div>
      <div className="reserves">
        {f.owned
          .map((v, n) => (v ? n : -1))
          .filter((n) => n >= 0)
          .sort((a, b) => tier(b) - tier(a))
          .map((n) => {
            const i = slots.indexOf(n + 1);
            return (
              <button
                key={n}
                draggable
                onDragStart={(e) => drag(e, n)}
                onClick={() => put(n, pos)}
                aria-pressed={pos === i}
              >
                <Portrait id={n} asc={f.asc[n]} />
                <b>{names[n]}</b>
                <small>
                  <span style={{ color: quality[tier(n)] }}>
                    {grade[tier(n)]}
                  </span>{" "}
                  · Lv.{f.levels[n]} · {i < 0 ? "대기" : i + 1 + "번"}
                </small>
              </button>
            );
          })}
      </div>
      <label className="autoRewards">
        <input
          type="checkbox"
          checked={!manual}
          onChange={(e) => lock(!e.target.checked)}
        />
        첫 승리 보상 장수로 빈자리 자동 채우기
      </label>
      <details>
        <summary>진형 저장 · 불러오기</summary>
        {Array.from({ length: f.paid.includes("lord") ? 5 : 1 }, (_, i) => (
          <div key={i}>
            <div className="savedFaces">
              {f.formations[i]?.some(Boolean)
                ? f.formations[i].map((v, k) => (
                    <span key={k}>
                      {v ? (
                        <>
                          <Portrait id={v - 1} />
                          {names[v - 1]}
                        </>
                      ) : (
                        "—"
                      )}
                    </span>
                  ))
                : "빈 진형"}
            </div>
            <div className="duo">
              <button onClick={() => change(["lineup", i + 1, slots.join()])}>
                {i + 1}번에 저장
              </button>
              <button
                disabled={
                  !f.formations[i]?.some(Boolean) ||
                  f.formations[i]?.some((v) => v && !f.owned[v - 1])
                }
                onClick={() => set(f.formations[i].slice())}
              >
                불러오기
              </button>
            </div>
          </div>
        ))}
      </details>
      <div className="draftBar">
        <b>
          전투력 {strength(f)} → {strength(next)}
        </b>
        <small>
          인연 {links(f)} → {links(next)}　전우 {concord(f).length} →{" "}
          {concord(next).length}
        </small>
        <div className="duo">
          <button onClick={() => done(false)}>취소</button>
          <button
            className="primary"
            disabled={!dirty}
            onClick={() => {
              change([manual ? "manualLineup" : "lineup", 0, slots.join()]);
              done(true);
            }}
          >
            진형 적용
          </button>
        </div>
      </div>
    </div>
  );
}
