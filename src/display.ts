import type { Signal } from "./audio";

const palette = [
  "#f7ff16",
  "#d5ff0a",
  "#a9ff08",
  "#82ff04",
  "#5fff00",
  "#43ff04",
  "#3cff06",
  "#48ff00",
  "#67ff00",
  "#92f400",
  "#d4dd00",
  "#ffc000",
  "#ffa000",
  "#ff8500",
  "#ff6a00",
  "#ff5100",
  "#ff3700",
  "#ff2106",
  "#ff0b09",
];
export function segmentCount(level: number) {
  return level < 0
    ? palette.length
    : Math.round((level * palette.length) / 100);
}
export function expression(count: number, signal: Signal) {
  if (signal === -1) return 0;
  const t = count / palette.length;
  return signal === 2
    ? Math.max(0.87, t)
    : signal === 1
      ? 0.3 + t * 0.52
      : t * 0.75;
}
export function drawDisplay(
  ctx: CanvasRenderingContext2D,
  count: number,
  signal: Signal = -1,
  lookX = 0,
  lookY = 0,
  anger = expression(count, signal),
) {
  ctx.save();
  ctx.fillStyle = "#05080d";
  ctx.fillRect(0, 0, 810, 490);
  const hot = signal === 2,
    warn = signal === 1;
  const light = hot
    ? "#ff2824"
    : warn
      ? "#ffb323"
      : signal === 0
        ? "#54ffc0"
        : "#98eeff";
  const core = hot ? "#ff5342" : warn ? "#ffdf73" : "#efffff";
  // Rotate around each eye's center. The inner corners fall as the lids narrow.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(405 + side * 164 + lookX * 49, 196 + lookY * 47 + anger * 12);
    ctx.rotate(-side * anger * anger * 0.44);
    const w = 186 - anger * 16,
      h = 72 - anger * 40;
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 184);
    glow.addColorStop(0, light + "4a");
    glow.addColorStop(1, light + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(-185, -185, 370, 370);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 19 - anger * 13);
    ctx.shadowColor = light;
    ctx.shadowBlur = 36;
    ctx.fillStyle = light;
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.fillStyle = core;
    ctx.fill();
    ctx.clip();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#070e2320";
    for (let y = -40; y < 40; y += 5) ctx.fillRect(-110, y, 220, 1.5);
    ctx.restore();
  }
  // The original 19 segments form a compact level meter below the gaze.
  palette.forEach((color, i) => {
    const x = 405 + (i - 9) * 20;
    ctx.shadowColor = color;
    ctx.shadowBlur = i < count ? 12 : 0;
    ctx.fillStyle = i < count ? color : color + "32";
    ctx.beginPath();
    ctx.roundRect(x - 7, 340, 14, 38, 3);
    ctx.fill();
  });
  ctx.restore();
}
