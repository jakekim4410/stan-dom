// Stable for the lifetime of each page so pixel coordinates always match the asset.
export const compact =
  typeof window !== "undefined" &&
  ("ReactNativeWebView" in window ||
    /Android|iPhone|iPad/i.test(window.navigator?.userAgent ?? "") ||
    (window.navigator?.maxTouchPoints > 0 && window.innerWidth <= 1024));
const reduced = new WeakSet<HTMLImageElement>();
export function artImage(path: string) {
  const img = new Image();
  img.decoding = "async";
  img.fetchPriority = /^\/(units|champions|guard|rebel)/.test(path)
    ? "high"
    : "low";
  if (compact) {
    reduced.add(img);
    img.onerror = () => {
      img.onerror = null;
      reduced.delete(img);
      img.src = path;
    };
    img.src = "/lite" + path.replace(".png", ".webp");
  } else img.src = path;
  return img;
}
export function assetDraw(
  c: CanvasRenderingContext2D,
  img: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const r = reduced.has(img as HTMLImageElement) ? 0.5 : 1;
  c.drawImage(img, x * r, y * r, w * r, h * r, dx, dy, dw, dh);
}
