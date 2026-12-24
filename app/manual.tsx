import { useText } from "./lang";
import { Skills } from "./chronicle";
import { paths, depth } from "./rewards";
import { useState } from "react";
import { Swords, Shield, Heart, Brain } from "lucide-react";
import {
  attributes,
  branches,
  effects,
  points,
  ranks,
  passive,
} from "./doctrine";
import { names, type Fort } from "./siege";
import { Portrait } from "./portrait";
import type { Command } from "./engine";
export function Manual({
  f,
  change,
}: {
  f: Fort;
  change: (a: Command) => void;
}) {
  const tr = useText();
  const [selected, set] = useState(f.towers.find(Boolean) ?? 1);
  const id = selected - 1,
    levels = ranks(f),
    left = points(f);
  function values(f: Fort) {
    const a = attributes(f, id);
    return [a.attack, a.defense + "%", a.hp, a.mind + "%"];
  }
  const now = values(f);
  return (
    <div className="manual">
      <h3>전군 훈련　·　남은 점수 {left}</h3>
      <p>
        1점으로 출전 장수 전원을 강화합니다. 장수를 눌러 전후 수치를 비교하세요.
      </p>
      <div className="inspectors">
        {f.towers.filter(Boolean).map((v) => (
          <button key={v} onClick={() => set(v)} aria-pressed={selected === v}>
            <Portrait id={v - 1} />
            {names[v - 1]}
          </button>
        ))}
      </div>
      <p>
        {names[id]}　{passive(id)}
      </p>
      <h3>전군 특화 · 한 계열 선택</h3>
      <p>
        1·5·10전 돌파 시 다음 단계가 열립니다. 교체는 무료이며 가장 높은 단계
        하나가 적용됩니다.
      </p>
      <div className="pathTree">
        {paths.map(([name, ...steps], i) => (
          <button
            key={name}
            disabled={!depth(f)}
            aria-pressed={f.route === i}
            onClick={() => change(["path", f.route === i ? 3 : i])}
          >
            <b>{name}</b>
            {steps.map((x, k) => (
              <span key={x} data-open={k < depth(f)}>
                {[1, 5, 10][k]}전<br />
                {x}
              </span>
            ))}
            <em>{f.route === i ? "적용 중" : depth(f) ? "선택" : "잠김"}</em>
          </button>
        ))}
      </div>
      <h3>기본 능력치 · {left}점</h3>
      <Skills f={f} change={change} />
      <div className="training">
        {branches.map((label, i) => {
          const Icon = [Swords, Shield, Heart, Brain][i],
            n = levels[i] * 4 + i,
            max = levels[i] >= 40;
          const next = values({ ...f, learned: [...f.learned, n] })[i];
          return (
            <div key={i}>
              <Icon size={23} />
              <span>
                <b>
                  {tr(label)}　<small>Lv.{levels[i]}</small>
                </b>
                <small>{effects[i]}</small>
              </span>
              <strong>
                {now[i]}
                {!max && (
                  <>
                    {" "}
                    → <span className="after">{next}</span>
                  </>
                )}
              </strong>
              <button
                aria-label={label + " 강화"}
                disabled={max || left < 1}
                onClick={() => change(["learn", n])}
              >
                {max ? "최대" : "+1"}
              </button>
            </div>
          );
        })}
      </div>
      <p>
        각 전투 첫 승리와 첫 패배에 1점씩, 최대 160점. 경쟁전은 동일 조건으로
        진행됩니다.
      </p>
      <button
        className="study"
        disabled={!f.learned.length}
        onClick={() => change(["refund", 0])}
      >
        점수 전부 돌려받기 · 무료
      </button>
    </div>
  );
}
