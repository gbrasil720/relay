export const ACCENT = "#C81E3A";
const INK = "#0C0C0E";
const WHITE = "#FFFFFF";
const CREAM = "#FFF5F2";

function rgb(hex: string) {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

export function mix(a: string, b: string, t: number) {
  const to = rgb(b);
  const channels = rgb(a).map((v, i) =>
    Math.round(v + ((to[i] as number) - v) * t)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function bayer(row: number, col: number) {
  return (BAYER[row % 4]?.[col % 4] as number) / 16 - 0.5;
}

export function paint(
  ctx: CanvasRenderingContext2D,
  pixels: string[],
  cols: number,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  pixels.forEach((color, i) => {
    if (color === "transparent") return;
    ctx.fillStyle = color;
    ctx.fillRect(i % cols, Math.floor(i / cols), 1, 1);
  });
}

const skyInk = mix(ACCENT, "#000000", 0.74);
const mascotColors: Record<string, string> = {
  o: skyInk,
  w: WHITE,
  f: mix(CREAM, ACCENT, 0.22),
  e: skyInk,
  c: mix(ACCENT, WHITE, 0.36),
};

export const MASCOT = [
  "oooooooooooooooo",
  "offwwwwwwwwwwffo",
  "owfffwwwwwwfffwo",
  "owwwfffwwfffwwwo",
  "owwwwwffffwwwwwo",
  "owwwwwwwwwwwwwwo",
  "owwweewwwwweewwo",
  "owwweewwwwweewwo",
  "owcwwwwwwwwwwcwo",
  "owwwwwwoowwwwwwo",
  "owwwwwwwwwwwwwwo",
  "oooooooooooooooo",
].flatMap((row) => [...row].map((ch) => mascotColors[ch] as string));

export const GLYPH = ["oxxo", "xxxx", "xxxx", "oxxo"].flatMap((row, r) =>
  [...row].map((ch, c) => {
    if (ch !== "x") return "transparent";
    return (r + c) % 2 ? ACCENT : mix(ACCENT, WHITE, 0.3);
  }),
);

const stripPalette = [
  "transparent",
  mix(INK, ACCENT, 0.08),
  mix(INK, ACCENT, 0.16),
  mix(INK, ACCENT, 0.28),
  mix(INK, ACCENT, 0.42),
  mix(INK, ACCENT, 0.6),
];

export const STRIP_COLS = 60;
export const STRIP_ROWS = 6;

export function stripPixels(frame: number) {
  const T = frame * 0.05;
  const pixels: string[] = [];
  for (let r = 0; r < STRIP_ROWS; r++) {
    const y = r / STRIP_ROWS;
    for (let c = 0; c < STRIP_COLS; c++) {
      const n =
        Math.sin(c * 0.21 + T) * Math.sin(r * 0.5 - T * 0.7) +
        Math.sin((c + r) * 0.11 + T * 0.5) * 0.6;
      const v = (0.1 + y * 2.4) * (0.6 + 0.4 * n) * 1.7;
      const index = Math.max(0, Math.min(5, Math.round(v + bayer(r, c))));
      pixels.push(stripPalette[index] as string);
    }
  }
  return pixels;
}
