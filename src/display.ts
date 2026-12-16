import type { Signal } from "./audio";

export type Pose = [number, Signal, number, number, number];
// Exact critically damped response. Preserve velocity on direction changes.
function axis() {
  let position = 0,
    velocity = 0;
  return (target: number, dt: number) => {
    const rate = 28,
      offset = position - target,
      decay = Math.exp(-rate * dt);
    const step = (velocity + rate * offset) * dt;
    position = target + (offset + step) * decay;
    velocity = (velocity - rate * step) * decay;
    if (Math.abs(position - target) < 0.0003 && Math.abs(velocity) < 0.008) {
      position = target;
      velocity = 0;
    }
    return position;
  };
}
export function faceAnimator() {
  const horizontal = axis(),
    vertical = axis();
  let phase = 0,
    previous: Pose | undefined;
  return (
    level: number,
    state: Signal,
    dx: number,
    dy: number,
    dt: number,
    reduced: boolean,
  ): Pose | null => {
    const active = state !== -1 && level > 4;
    const delta = Math.min(dt, 0.1);
    const x = reduced ? 0 : horizontal(Math.tanh(dx * 2.25), delta);
    const y = reduced ? 0 : vertical(Math.tanh(dy * 2.25), delta);
    phase =
      active && !reduced
        ? (phase + delta * (4 + level * 0.05)) % (2 * Math.PI)
        : 0;
    const pose: Pose = [
      active ? level : 0,
      state,
      x,
      y,
      Math.floor(phase * 5) / 5,
    ];
    if (previous && previous.every((v, i) => v === pose[i])) return null;
    previous = pose;
    return pose;
  };
}
const colors = ["#40ff80", "#ffac22", "#ff313e"];
const cores = ["#e1ffea", "#fff1c2", "#ffe1de"];
export function drawDisplay(
  c: CanvasRenderingContext2D,
  level: number,
  signal: Signal = -1,
  gaze = 0,
  vertical = 0,
  phase = 0,
) {
  const mood = Math.max(0, signal),
    color = colors[mood],
    core = cores[mood];
  c.save();
  c.fillStyle = "#030406";
  c.fillRect(0, 0, 810, 490);
  c.translate(405, 0);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 154, 193);
    const halo = c.createRadialGradient(0, 0, 60, 0, 0, 208);
    halo.addColorStop(0, color + "5e");
    halo.addColorStop(1, color + "00");
    c.fillStyle = halo;
    c.fillRect(-210, -202, 420, 408);
    const shape = new Path2D();
    shape.roundRect(-128, -113, 256, 226, 64);
    const fill = c.createLinearGradient(0, -113, 0, 113);
    fill.addColorStop(0, color);
    fill.addColorStop(0.27, core);
    fill.addColorStop(0.65, "#fff");
    fill.addColorStop(1, color);
    c.save();
    if (mood === 2) {
      c.beginPath();
      c.moveTo(-side * 140, -14);
      c.lineTo(side * 140, -118);
      c.lineTo(side * 140, 130);
      c.lineTo(-side * 140, 130);
      c.closePath();
      c.clip();
    }
    c.shadowBlur = 22;
    c.shadowColor = color;
    c.fillStyle = fill;
    c.fill(shape);
    c.shadowBlur = 0;
    c.save();
    c.clip(shape);
    const px = gaze * 65,
      py = 3 + vertical * 29;
    // Glassy dark pupils, with the same catchlight on both sides.
    c.fillStyle = "#071012";
    c.beginPath();
    c.ellipse(px, py, 54, 76, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "white";
    c.beginPath();
    c.ellipse(
      px - 19,
      mood === 1 ? py - 2 : py - 39,
      12,
      16,
      -0.3,
      0,
      Math.PI * 2,
    );
    c.fill();
    if (mood === 1) {
      c.fillStyle = "#ffb337";
      c.fillRect(-130, -114, 260, 79);
      c.fillStyle = "#562608";
      c.fillRect(-130, -37, 260, 10);
    }
    c.fillStyle = color + "40";
    for (let y = -114; y <= 114; y += 9) c.fillRect(-130, y, 260, 2.7);
    c.restore();
    c.restore();
    if (mood === 2) {
      c.save();
      c.scale(side, 1);

      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-125, -20);
      c.lineTo(124, -112);
      c.strokeStyle = "#400409";
      c.lineWidth = 36;
      c.stroke();
      c.shadowColor = color;
      c.shadowBlur = 25;
      c.lineWidth = 20;
      c.strokeStyle = color;
      c.stroke();
      c.lineWidth = 8;
      c.strokeStyle = "#ffb2ab";
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  // A mirrored bank of curved, hollow segments. Silence leaves only the outline.
  const power = signal === -1 || level <= 4 ? 0 : level / 100;
  const arc = [42, 10, -34][mood];
  for (let i = -10; i <= 10; i++) {
    const t = i / 10,
      d = Math.abs(t);
    const wave =
      Math.sin(phase - 5 * d) ** 2 * 0.62 + Math.cos(phase + 9 * d) ** 2 * 0.38;
    const h = 15 + power * (1 - d * 0.72) * (36 + wave * 67);
    const lit = power > 0 && d <= power * 1.04;
    c.save();
    c.translate(t * 181, 371 + arc * (0.52 - t * t));
    c.rotate(Math.atan((-2 * arc * t) / 181));
    c.beginPath();
    c.roundRect(-6, -h / 2, 12, h, 6);
    c.lineWidth = 2.5;
    c.strokeStyle = "#707881";
    if (lit) {
      c.shadowColor = color;
      c.shadowBlur = 16;
      c.fillStyle = color;
      c.fill();
      c.shadowBlur = 5;
      c.strokeStyle = core;
    }
    c.stroke();
    c.restore();
  }
  c.restore();
}
