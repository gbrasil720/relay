import { useEffect, useRef } from "react";
import { paint, STRIP_COLS, STRIP_ROWS, stripPixels } from "./pixels";

type PixelArtProps = {
  pixels: string[];
  cols: number;
  size: number;
  gap?: number;
};

export function PixelArt({ pixels, cols, size, gap = 0 }: PixelArtProps) {
  return (
    <span
      aria-hidden="true"
      className="grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, ${size}px)`,
        gridAutoRows: size,
        gap,
      }}
    >
      {pixels.map((color, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static bitmap
        <span key={i} style={{ background: color }} />
      ))}
    </span>
  );
}

export function StripField({ className = "opacity-60" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    paint(ctx, stripPixels(frame), STRIP_COLS);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    observer.observe(ctx.canvas);

    const frames = setInterval(() => {
      if (!onScreen) return;
      frame += 1;
      paint(ctx, stripPixels(frame), STRIP_COLS);
    }, 160);
    return () => {
      observer.disconnect();
      clearInterval(frames);
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className={`rl-pixelated pointer-events-none absolute right-0 bottom-[-3vw] left-0 h-[10vw] w-full ${className}`}
      height={STRIP_ROWS}
      ref={ref}
      width={STRIP_COLS}
    />
  );
}
