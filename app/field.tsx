import { useEffect, useRef } from "react";
import { paint } from "./paint";
import type { Match } from "./march";

export default function Field({
  match,
  selected,
  preview,
}: {
  selected: number;
  match: Match;
  preview: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null),
    current = useRef({ match, preview, selected });
  useEffect(() => {
    current.current = { match, preview, selected };
  }, [match, preview, selected]);
  useEffect(() => {
    return mount(stage.current!, current);
  }, []);
  return <div className="theatre" ref={stage} />;
}

function mount(
  host: HTMLDivElement,
  current: { current: { match: Match; selected: number; preview: boolean } },
) {
  const low = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastBanner = -1,
    changed = 0;
  function render(ctx: CanvasRenderingContext2D, time: number) {
    const { match: g, preview } = current.current;
    if (lastBanner !== g.banner || g.freeze) {
      changed = time;
      lastBanner = g.banner;
    }
    paint(
      ctx,
      g,
      preview ? time / 50 : g.tick,
      preview,
      low || document.documentElement.classList.contains("lowMotion"),
      Math.max(
        0,
        Math.min(
          0.98,
          (time - changed) /
            (g.banner > 12 || (g.banner < 12 && g.banner >= 6) ? 100 : 50),
        ),
      ),
      current.current.selected,
    );
  }
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 480;
  host.append(canvas);
  const ctx = canvas.getContext("2d")!;
  let raf = 0,
    last = -100;
  function frame(time: number) {
    if (!document.hidden && (!current.current.preview || time - last >= 32)) {
      render(ctx, time);
      last = time;
    }
    raf = requestAnimationFrame(frame);
  }
  frame(0);
  return () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}
