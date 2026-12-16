import type { Signal } from "./audio";

// A small idle movement only previews the mechanism before microphone access.
export function needleTarget(
  level: number,
  signal: Signal,
  seconds: number,
  reduced: boolean,
) {
  if (signal !== -1) return level;
  return reduced
    ? 9
    : 9 + 5 * Math.sin(seconds * 2.3) + 2 * Math.sin(seconds * 4.8);
}
const colors = ["#61ff8b", "#ffb439", "#ff414e"];
const scale = [
  "#44ff19",
  "#50ff16",
  "#62ff14",
  "#88ff11",
  "#c8ff0b",
  "#fff10c",
  "#ffbc08",
  "#ff8808",
  "#ff4b0b",
  "#ff2011",
  "#ff1018",
];
export function drawDisplay(
  c: CanvasRenderingContext2D,
  level: number,
  signal: Signal = -1,
  x = 0,
  y = 0,
) {
  const state = Math.max(0, signal);
  const color = colors[state];
  c.save();
  c.fillStyle = "#030405";
  c.fillRect(0, 0, 810, 490);
  c.translate(405, 0);
  c.lineJoin = "round";
  c.lineCap = "round";
  const stroke = (path: Path2D, width = 10, ink = color) => {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.shadowColor = color;
    c.shadowBlur = 19;
    c.stroke(path);
    c.shadowBlur = 4;
    c.stroke(path);
    c.shadowBlur = 0;
  };
  // Bezel, headphones and binary eyes.
  c.save();
  c.translate(26 * x, 14 * y);
  const frame = new Path2D();
  frame.roundRect(-199, 40, 398, 195, 49);
  stroke(frame, 8);
  for (const side of [-1, 1]) {
    const ear = new Path2D();
    ear.roundRect(side * 222 - 8, 99, 16, 79, 8);
    c.fillStyle = color;
    c.shadowColor = color;
    c.shadowBlur = 19;
    c.fill(ear);
    c.shadowBlur = 0;
    c.save();
    c.translate(side * 93 + x * 14, 137 + y * 8);
    const digit = new Path2D();
    if (state === 0 || (state === 1 && side === -1)) {
      digit.moveTo(-24, -23);
      digit.lineTo(5, -43);
      digit.lineTo(5, 42);
      digit.moveTo(-24, 42);
      digit.lineTo(31, 42);
    } else
      digit.ellipse(
        0,
        state === 2 ? 11 : 0,
        29,
        state === 2 ? 34 : 44,
        0,
        0,
        Math.PI * 2,
      );
    stroke(
      digit,
      13,
      state === 2 ? "#ff9190" : state === 1 ? "#ffdc85" : "#abffbf",
    );
    if (state === 2) {
      const brow = new Path2D();
      brow.moveTo(-side * 53, -25);
      brow.lineTo(side * 58, -74);
      stroke(brow, 14);
    }
    c.restore();
  }
  c.fillStyle = "#030405";
  c.fillRect(-66, 214, 132, 42);
  const mouth = new Path2D();
  if (state === 0) {
    mouth.moveTo(-33, 218);
    mouth.lineTo(33, 218);
    mouth.bezierCurveTo(33, 270, -33, 270, -33, 218);
    mouth.closePath();
  } else if (state === 1) {
    mouth.moveTo(-46, 237);
    mouth.bezierCurveTo(-24, 187, -10, 267, 12, 229);
    mouth.quadraticCurveTo(30, 204, 48, 237);
  } else {
    mouth.roundRect(-46, 213, 92, 41, 11);
    for (const x of [-21, 8, 31]) {
      mouth.moveTo(x, 214);
      mouth.lineTo(x, 230);
    }
    for (const x of [-31, -4, 21]) {
      mouth.moveTo(x, 253);
      mouth.lineTo(x, 241);
    }
  }
  stroke(mouth, 8);
  c.restore();
  // The arc runs from green to red. The needle uses the full continuous level.
  c.translate(0, 438);
  const sweep = 1.06;
  scale.forEach((ink, i) => {
    c.save();
    c.rotate(-sweep + (i * 2 * sweep) / (scale.length - 1));
    c.fillStyle = ink;
    c.shadowColor = ink;
    c.shadowBlur = 11;
    const block = new Path2D();
    block.roundRect(-13, -157, 26, 33, 3);
    c.fill(block);
    c.restore();
  });
  c.rotate((level / 50 - 1) * sweep);
  c.shadowColor = "#ffffffaa";
  c.shadowBlur = 9;
  c.fillStyle = "#fff";
  c.beginPath();
  c.moveTo(-7, 0);
  c.lineTo(-3, -115);
  c.lineTo(3, -115);
  c.lineTo(7, 0);
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = "#81858b";
  c.beginPath();
  c.arc(0, 0, 20, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
