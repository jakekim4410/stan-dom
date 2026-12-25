import { plans, details } from "./citadel";
import type { Fort } from "./siege";
import type { Command } from "./engine";
export function Art({ tile, alt = "" }: { tile: number; alt?: string }) {
  return (
    <i
      className="warArt"
      aria-hidden={!alt}
      aria-label={alt || undefined}
      style={{
        backgroundImage:
          "url(/lite/atlas" + (1 + Math.floor(tile / 16)) + ".webp)",
        backgroundPosition:
          ((tile % 4) * 100) / 3 +
          "% " +
          (Math.floor((tile % 16) / 4) * 100) / 3 +
          "%",
      }}
    />
  );
}
export function Plans({
  f,
  change,
  archers,
}: {
  f: Fort;
  change: (cmd: Command) => void;
  archers: boolean;
}) {
  return (
    <div className="planBook">
      <div className="planRow">
        {plans.map(
          (name, i) =>
            i > 0 && (
              <button
                type="button"
                key={i}
                title={details[i]}
                aria-pressed={f.plan === i}
                onClick={() => change(["plan", f.plan === i ? 0 : i])}
              >
                <Art tile={7 + i} />
                <b>{name}</b>
                {(archers ? 3 : 5) === i && <em>★</em>}
              </button>
            ),
        )}
      </div>
      <small aria-live="polite">
        {f.plan
          ? details[f.plan] + " · 재선택 시 해제"
          : "무료 계략 1개 선택 · 일반전 유지"}
      </small>
    </div>
  );
}
