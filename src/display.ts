// Top to bottom, matching the physical orientation in the reference.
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
  // Preview the whole scale before the user enables audio.
  return level < 0
    ? palette.length
    : Math.round((level * palette.length) / 100);
}
export function drawDisplay(ctx: CanvasRenderingContext2D, count: number) {
  ctx.save();
  ctx.fillStyle = "#050708";
  ctx.fillRect(0, 0, 810, 490);
  const x = 342,
    w = 126;
  for (let i = 0; i < palette.length; i++) {
    const y = 34 + i * 22.7;
    const color = palette[i];
    if (i < count) {
      const halo = ctx.createRadialGradient(405, y + 6, 0, 405, y + 6, 146);
      halo.addColorStop(0, color + "22");
      halo.addColorStop(0.55, color + "0d");
      halo.addColorStop(1, color + "00");
      ctx.fillStyle = halo;
      ctx.fillRect(255, y - 143, 300, 298);
    }
  }
  palette.forEach((color, i) => {
    ctx.fillStyle = i < count ? color : color + "29";
    ctx.shadowColor = color;
    ctx.shadowBlur = i < count ? 8 : 0;
    ctx.fillRect(x, 34 + i * 22.7, w, 13.4);
  });
  ctx.restore();
}
