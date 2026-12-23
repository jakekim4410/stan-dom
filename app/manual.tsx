import { useState } from "react";
import { branches, nodes, points, ready, needs } from "./doctrine";
import { names, type Fort } from "./siege";
import { styles } from "./moves";
import type { Command } from "./engine";
export function Manual({
  f,
  change,
}: {
  f: Fort;
  change: (a: Command) => void;
}) {
  const [i, set] = useState(() =>
    Math.max(
      0,
      nodes.findIndex((_, x) => ready(f, x)),
    ),
  );
  const known = (n: number) => f.learned.includes(n);
  const group = Math.floor(i / 4);
  const who = f.towers
    .filter(Boolean)
    .filter(
      (v) => group === 2 || [0, 0, 0, 0, 1, 2][styles[v - 1].role] === group,
    );
  return (
    <div className="manual">
      <h3>
        병법점 {points(f)}　·　습득 {f.learned.length}/16
      </h3>
      <p>
        전투별 첫 승리와 첫 패배에 1점씩 획득합니다. 같은 병종에 계속 적용되며
        경쟁전에는 적용되지 않습니다.
      </p>
      <div className="paths">
        {branches.map((s, b) => (
          <div key={s}>
            <strong>{s}</strong>
            {[0, 1, 2, 3].map((j) => {
              const n = b * 4 + j;
              return (
                <button
                  key={n}
                  aria-pressed={i === n}
                  className={known(n) ? "studied" : ready(f, n) ? "open" : ""}
                  onClick={() => set(n)}
                >
                  {known(n) ? "✓ " : ready(f, n) ? "✦ " : ""}
                  {nodes[n][0]}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <h3>
        {nodes[i][0]} · {nodes[i][1]}
      </h3>
      <p>
        {group === 3
          ? "성문 방어"
          : group === 2 && i !== 9
            ? "전 장수"
            : who
                .filter((v) => i !== 9 || styles[v - 1].role === 5)
                .map((v) => names[v - 1])
                .join(" · ") || "해당 병종 미편성"}
      </p>
      <div className="duo">
        <button
          className="goldbtn"
          disabled={!ready(f, i) || points(f) < 1}
          onClick={() => change(["learn", i])}
        >
          {known(i)
            ? "습득 완료"
            : !ready(f, i)
              ? needs(i)
                  .filter((n) => !known(n))
                  .map((n) => nodes[n][0])
                  .join(" + ") + " 필요"
              : points(f)
                ? "습득 · 1점"
                : "병법점 부족"}
        </button>
        <button
          disabled={!f.learned.length}
          onClick={() => change(["refund", 0])}
        >
          전체 회수 · 무료
        </button>
      </div>
    </div>
  );
}
