const rows = [
  ".....kkkkkk",
  "....kyyyyyyk",
  "...kywwyyyyyk",
  "...kyyyyyyyok",
  "..krrrrrrrrrrk",
  ".kyyyyyyyyyyyyk",
  ".kkkkkkkkkkkkkk",
  "..kbbbbbbsbbbk",
  "..kbksksskskbk",
  "..kbksksskskbk",
  "...kssssssssk",
  "..kkksssssskkk",
  "..krwrrrrrrwrk",
  ".kssrwwrrwwrssk",
  ".kssrrrrrrrrssk",
  "..kkddddddddkk",
  "...kdddk.kddk",
  "...kbbkk.kbbk",
  "...kkkk..kkkk",
];
export const colors = ["#ff5741", "#56cbff", "#85d746", "#ce86ff", "#ffac3b"];
export default function Pixel({ tone = 0 }) {
  const palette: Record<string, string> = {
    k: "#271931",
    y: "#ffcf57",
    o: "#d37b30",
    r: colors[tone],
    s: "#ffd39b",
    b: "#69372e",
    d: "#395283",
    w: "#fff8d7",
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 16 19" shapeRendering="crispEdges">
      {rows.map((row, y) =>
        Array.from(
          row,
          (c, x) =>
            palette[c] && (
              <rect
                key={x}
                x={x}
                y={y}
                width="1"
                height="1"
                fill={palette[c]}
              />
            ),
        ),
      )}
    </svg>
  );
}
