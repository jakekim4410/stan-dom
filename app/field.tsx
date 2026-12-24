import { useEffect, useRef } from "react";
import { paint } from "./paint";
import type { Match } from "./march";

export default function Field({
  match,
  preview,
}: {
  match: Match;
  preview: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null),
    current = useRef({ match, preview });
  useEffect(() => {
    current.current = { match, preview };
  }, [match, preview]);
  useEffect(() => {
    return mount(stage.current!, current);
  }, []);
  return <div className="theatre" ref={stage} />;
}

function mount(
  host: HTMLDivElement,
  current: { current: { match: Match; preview: boolean } },
) {
  let disposed = false,
    finish = () => {};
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
        Math.min(0.98, (time - changed) / (g.banner > 12 ? 100 : 65)),
      ),
    );
  }
  const fallback = document.createElement("canvas");
  fallback.width = 960;
  fallback.height = 480;
  host.append(fallback);
  const ctx = fallback.getContext("2d")!;
  let raf = 0;
  function frame(time: number) {
    render(ctx, time);
    raf = requestAnimationFrame(frame);
  }
  frame(0);
  import("phaser")
    .then(({ default: P }) => {
      if (disposed) return;
      let tex: Phaser.Textures.CanvasTexture;
      const game = new P.Game({
        parent: host,
        type: P.AUTO,
        width: 960,
        height: 480,
        transparent: true,
        banner: false,
        audio: { noAudio: true },
        input: {
          keyboard: false,
          mouse: false,
          touch: false,
          gamepad: false,
        },
        render: { pixelArt: true, transparent: true },
        fps: { target: 60 },
        scene: {
          create(this: Phaser.Scene) {
            if (disposed) return;
            tex = this.textures.createCanvas("actors", 960, 480)!;
            this.add.image(0, 0, "actors").setOrigin(0);
            cancelAnimationFrame(raf);
            fallback.remove();
          },
          update(this: Phaser.Scene, time: number) {
            if (!tex || disposed) return;
            render(tex.context, time);
            if (this.game.renderer.type === P.WEBGL) tex.refresh();
          },
        },
      });
      finish = () => game.destroy(true);
    })
    .catch(() => {});
  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    fallback.remove();
    finish();
  };
}
