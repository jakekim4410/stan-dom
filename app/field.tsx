import { useEffect, useRef } from "react";
import { compact } from "./mobileArt";
import { paint } from "./paint";
import type { Match } from "./march";

export default function Field({
  match,
  selected,
  preview,
  suspended = false,
}: {
  selected: number;
  match: Match;
  preview: boolean;
  suspended?: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null),
    current = useRef({ match, preview, selected });
  const board = useRef<ReturnType<typeof mount> | null>(null);
  useEffect(() => {
    const changed = current.current.match !== match;
    current.current = { match, preview, selected };
    if (changed) board.current?.restart();
  }, [match, preview, selected]);
  useEffect(() => {
    const b = mount(stage.current!, current);
    board.current = b;
    return () => {
      board.current = null;
      b.dispose();
    };
  }, []);
  useEffect(() => {
    board.current?.pause(suspended);
  }, [suspended]);
  return <div className="theatre" ref={stage} />;
}

function mount(
  host: HTMLDivElement,
  current: { current: { match: Match; selected: number; preview: boolean } },
) {
  let suspended = false,
    slowFrames = 0,
    lean = false;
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
      lean || low || document.documentElement.classList.contains("lowMotion"),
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
  canvas.width = compact ? 720 : 960;
  canvas.height = canvas.width / 2;
  host.append(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(canvas.width / 960, canvas.width / 960);
  let raf = 0,
    last = -Infinity,
    tick = -1,
    lastSeen = -1,
    task = 0;
  function cancel() {
    cancelAnimationFrame(raf);
    window.clearTimeout(task);
  }
  function frame(time: number) {
    if (document.hidden || suspended) return;
    const { match: g, preview } = current.current;
    const wait = preview ? (compact ? 165 : 65) : compact ? 32 : 15;
    if (
      time - last >= wait &&
      (preview || g.tick > 0 || tick < 0) &&
      (preview ||
        tick !== g.tick ||
        lastSeen !== g.banner ||
        !!g.banner ||
        g.end ||
        !g.tick)
    ) {
      const start = performance.now();
      render(ctx, time);
      if (compact && !lean) {
        slowFrames =
          performance.now() - start > 30
            ? slowFrames + 1
            : Math.max(0, slowFrames - 1);
        if (slowFrames >= 4) {
          lean = true;
          canvas.width = 540;
          canvas.height = 270;
          ctx.setTransform(540 / 960, 0, 0, 540 / 960, 0, 0);
        }
      }
      last = time;
      tick = g.tick;
      lastSeen = g.banner;
    }
    if (suspended || (g.end && !g.banner && g.effects.length === 0)) return;
    if (preview)
      task = window.setTimeout(() => {
        raf = requestAnimationFrame(frame);
      }, wait - 8);
    else raf = requestAnimationFrame(frame);
  }
  function restart() {
    cancel();
    if (!document.hidden && !suspended) {
      last = -Infinity;
      tick = -1;
      raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", restart);
  window.addEventListener("pagehide", cancel);
  window.addEventListener("pageshow", restart);
  const restored = () => {
    ctx.setTransform(canvas.width / 960, 0, 0, canvas.width / 960, 0, 0);
    restart();
  };
  canvas.addEventListener("contextrestored", restored);
  restart();
  return {
    restart,
    pause(value: boolean) {
      suspended = value;
      if (value) cancel();
      else restart();
    },
    dispose() {
      canvas.removeEventListener("contextrestored", restored);
      cancel();
      document.removeEventListener("visibilitychange", restart);
      window.removeEventListener("pagehide", cancel);
      window.removeEventListener("pageshow", restart);
      canvas.remove();
    },
  };
}
