import { side } from "./heroes";
import { hue } from "./siege";
export function Portrait({ id, asc = 0 }: { id: number; asc?: number }) {
  return (
    <span
      className="portrait"
      data-asc={asc}
      style={{
        backgroundImage: "url(/ascend" + Math.floor(id / 12) + ".webp)",
        backgroundSize: "400% 300%",
        backgroundPosition:
          ((id % 4) * 100) / 3 + "% " + Math.floor((id % 12) / 4) * 50 + "%",
        borderColor: asc ? "#ffcb61" : hue[side(id)],
      }}
    />
  );
}
export function Classic({ id }: { id: number }) {
  const big = id >= 12,
    n = big ? id - 12 : id,
    x = big ? 8 : 4,
    y = big ? 6 : 3;
  return (
    <span
      className="portrait"
      style={{
        backgroundImage: "url(/" + (big ? "generals" : "heroes") + ".png)",
        backgroundSize: x * 100 + "% " + y * 100 + "%",
        backgroundPosition:
          ((n % x) * 100) / (x - 1) +
          "% " +
          (Math.floor(n / x) * 100) / (y - 1) +
          "%",
        borderColor: hue[side(id)],
      }}
    />
  );
}
