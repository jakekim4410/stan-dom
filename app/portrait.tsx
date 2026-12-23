import { side } from "./heroes";
import { hue } from "./siege";
export function Portrait({ id }: { id: number }) {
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
