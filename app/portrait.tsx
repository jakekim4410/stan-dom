import { quality, tier } from "./heroes";

export function Portrait({ id, asc = 0 }: { id: number; asc?: number }) {
  return (
    <span
      className="portrait"
      data-asc={asc}
      style={{
        backgroundImage:
          id >= 60
            ? "url(/lite/legends.webp)"
            : "url(/lite/ascend" + Math.floor(id / 12) + ".webp)",
        backgroundSize: id >= 60 ? "500% 200%" : "400% 300%",
        backgroundPosition:
          id >= 60
            ? (id % 5) * 25 + "% " + (id >= 65 ? 100 : 0) + "%"
            : ((id % 4) * 100) / 3 +
              "% " +
              Math.floor((id % 12) / 4) * 50 +
              "%",
        borderColor: quality[tier(id)],
      }}
    />
  );
}
export function Classic({ id }: { id: number }) {
  if (id >= 60) return <Portrait id={id} />;
  const big = id >= 12,
    n = big ? id - 12 : id,
    x = big ? 8 : 4,
    y = big ? 6 : 3;
  return (
    <span
      className="portrait"
      style={{
        backgroundImage: "url(/lite/" + (big ? "generals" : "heroes") + ".webp)",
        backgroundSize: x * 100 + "% " + y * 100 + "%",
        backgroundPosition:
          ((n % x) * 100) / (x - 1) +
          "% " +
          (Math.floor(n / x) * 100) / (y - 1) +
          "%",
        borderColor: quality[tier(id)],
      }}
    />
  );
}
