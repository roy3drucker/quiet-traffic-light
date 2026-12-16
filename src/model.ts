import type { Signal } from "./audio";
import { drawDisplay } from "./display";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
type V = [number, number, number];
const black = "#16171b",
  metal = "#a6aaaf",
  gold = "#cb973b",
  white = "#f7f6f1";
function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function model() {
  const root = new T.Group(),
    batches = new Map<string, T.BufferGeometry[]>();
  const groups: T.Group[] = [];
  function group(x: number, y: number, z: number, angle = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = angle;
    root.add(g);
    groups.push(g);
    return g;
  }
  function add(
    g: T.Group,
    geo: T.BufferGeometry,
    p: V,
    col: string,
    rot: V = [0, 0, 0],
  ) {
    geo.applyMatrix4(
      new T.Matrix4().compose(
        new T.Vector3(...p),
        new T.Quaternion().setFromEuler(new T.Euler(...rot)),
        new T.Vector3(1, 1, 1),
      ),
    );
    const k = groups.indexOf(g) + "/" + col;
    if (!batches.has(k)) batches.set(k, []);
    batches.get(k)!.push(geo.index ? geo.toNonIndexed() : geo);
  }
  function box(g: T.Group, p: V, s: V, col: string, r = 0) {
    add(
      g,
      r ? new RoundedBoxGeometry(...s, 2, r) : new T.BoxGeometry(...s),
      p,
      col,
    );
  }
  function cyl(
    g: T.Group,
    p: V,
    r: number,
    h: number,
    col: string,
    front = false,
  ) {
    add(
      g,
      new T.CylinderGeometry(r, r, h, 32),
      p,
      col,
      front ? [Math.PI / 2, 0, 0] : [0, 0, 0],
    );
  }
  function plane(
    g: T.Group,
    p: V,
    w: number,
    h: number,
    map: T.Texture,
    front = false,
    opacity = 1,
  ) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    );
    m.position.set(...p);
    if (!front) m.rotation.x = -Math.PI / 2;
    g.add(m);
    return m;
  }
  const shade = paint(256, 256, (c) => {
    let gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "#241e19");
    gr.addColorStop(0.56, "#241e1980");
    gr.addColorStop(1, "#241e1900");
    c.fillStyle = gr;
    c.fillRect(0, 0, 256, 256);
  });
  function shadow(g: T.Group, w: number, h: number, y: number) {
    plane(g, [3, y, 4], w * 1.62, h * 1.58, shade, false, 0.32).raycast =
      () => {};
    plane(g, [6, y - 0.1, 7], w * 2.25, h * 2.05, shade, false, 0.16).raycast =
      () => {};
  }
  const d = group(50, 9, 52, -0.08);
  shadow(d, 110, 87, -9);
  box(d, [0, 0, 0], [100, 1.8, 80], "#073472", 1);
  const pcb = paint(1500, 1200, (c) => {
    c.fillStyle = "#114787";
    c.fillRect(0, 0, 1500, 1200);
    let seed = 19;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 360; i++) {
      const x = rand() * 1500,
        y = rand() * 1200;
      c.strokeStyle = i % 2 ? "#23558e" : "#0f3b76";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 80, y);
      c.lineTo(x + 130, y + 50);
      c.stroke();
      c.fillStyle = "#c1bec2";
      c.fillRect(x, y, 6, 6);
      if (i % 5 === 0) {
        c.strokeStyle = "#b5c9d9";
        c.strokeRect(x, y, 36, 16);
        c.fillStyle = "#172333";
        c.fillRect(x + 4, y + 3, 28, 10);
        c.fillStyle = "white";
        c.font = "12px Arial";
        c.fillText("R" + i, x, y - 4);
      }
    }
    c.fillStyle = "white";
    c.font = "bold 65px Arial";
    c.fillText("DE10-Lite", 513, 880);
    c.font = "bold 38px Arial";
    c.fillText("terasic", 842, 316);
    c.font = "bold 19px Arial";
    c.fillText("JP1", 1130, 130);
    for (let i = 0; i < 10; i++) {
      c.fillText("SW" + (9 - i), 739 + i * 75, 1188);
      c.fillText("LEDR" + (9 - i), 720 + i * 75, 969);
    }
    c.fillText("KEY0", 1400, 895);
    c.fillText("KEY1", 1400, 723);
  });
  plane(d, [0, 0.94, 0], 100, 80, pcb);
  for (const x of [-46, 46])
    for (const z of [-36, 23]) {
      cyl(d, [x, -4.6, z], 2.2, 9, "#c3cbd3");
      cyl(d, [x, 1.6, z], 3, 1.5, gold);
      cyl(d, [x, 2.6, z], 2.1, 1, metal);
      box(d, [x, 3.14, z], [3, 0.1, 0.45], black);
    }
  for (const [x, z, w, h] of [
    [0, 0, 23, 23],
    [-31, 8, 22, 10],
    [-27, -10, 13, 12],
  ]) {
    box(d, [x, 1.8, z], [w, 1.7, h], "#222831", 0.45);
    for (let i = 0; i < w; i++)
      for (const side of [-1, 1])
        box(
          d,
          [x - w / 2 + i + 0.5, 1.35, z + side * (h / 2 + 0.35)],
          [0.45, 0.5, 1.2],
          metal,
        );
  }
  function label(
    g: T.Group,
    p: V,
    w: number,
    h: number,
    txt: string,
    bg: string,
    fg: string,
    front = false,
  ) {
    plane(
      g,
      p,
      w,
      h,
      paint(512, 128, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = fg;
        c.textAlign = "center";
        c.font = "bold 42px Arial";
        c.fillText(txt, 256, 80, 485);
      }),
      front,
    );
  }
  label(d, [0, 2.7, 0], 19, 6, "Intel MAX 10", "#222831", "#a4a9ac");
  label(d, [-31, 2.7, 8], 18, 5, "ISSI   SDRAM", "#222831", "#a4a9ac");
  box(d, [-17, 3.5, -18], [34, 1, 6], white);
  label(d, [-17, 4.1, -18], 34, 6, "Download DE10-Lite CD", white, black);
  for (const [x, z, n] of [
    [0, -34, 20],
    [-15, -26, 10],
    [11, -26, 8],
    [5, 21, 8],
    [24, 21, 6],
    [20, 3, 6],
  ]) {
    const jp = z === -34;
    box(d, [x, 4.7, z], [n * 2.54 + 1, 7.5, jp ? 7 : 2.8], black);
    if (jp) box(d, [x, 8.5, z], [50, 0.1, 5.3], "#080912");
    for (let i = 0; i < n; i++)
      for (const off of jp ? [-1.27, 1.27] : [0])
        box(
          d,
          [x + (i - (n - 1) / 2) * 2.54, 8.6, z + off],
          jp ? [0.55, 1.5, 0.55] : [1.6, 0.15, 1.6],
          jp ? gold : "#040508",
        );
  }
  box(d, [-45, 7, -17], [14, 12, 12], metal, 1);
  box(d, [-52.1, 7, -17], [0.3, 8, 9], black);
  box(d, [-52.4, 7, -17], [0.4, 4, 6], white);
  box(d, [41, 7, -26], [19, 13, 30], black, 1);
  box(d, [42, 7, -40], [27, 12, 2], metal);
  for (let x of [30, 52]) cyl(d, [x, 7, -43], 2, 6, metal, true);
  for (let z of [6, 16]) {
    box(d, [46, 2.5, z], [7, 3, 7], metal);
    cyl(d, [46, 5, z], 2.7, 3, black);
  }
  for (let i = 0; i < 6; i++) {
    const x = -45 + i * 7.2;
    box(d, [x, 5, 33], [7, 8, 13], "#a9afb6", 0.35);
    plane(
      d,
      [x, 9.05, 33],
      6.85,
      12.8,
      paint(70, 128, (c) => {
        c.fillStyle = "#757d85";
        c.fillRect(0, 0, 70, 128);
        c.strokeStyle = "#c1c3c5";
        c.lineWidth = 6;
        c.strokeRect(14, 18, 38, 88);
        c.fillStyle = "#c1c3c5";
        c.fillRect(14, 59, 38, 6);
        c.fillRect(59, 104, 6, 6);
      }),
    );
  }
  for (let i = 0; i < 10; i++) {
    const x = 1 + i * 5;
    box(d, [x, 3.5, 34], [4.5, 5, 8], metal, 0.4);
    box(d, [x, 6, 34], [3, 0.5, 6], black);
    box(d, [x, 8, 35], [2.5, 5, 2.6], black);
    box(d, [x, 2, 26], [2.6, 2, 1.7], "#dc2430");
  }
  const b = group(-64, 4, 12, 0.05);
  shadow(b, 59, 166, -4);
  box(b, [0, 0, 0], [55, 8, 165], "#dad9d4", 1);
  plane(
    b,
    [0, 4.05, 0],
    54,
    164,
    paint(540, 1640, (c) => {
      c.fillStyle = "#f9f8f4";
      c.fillRect(0, 0, 540, 1640);
      for (const x of [10, 97, 443, 530]) {
        c.fillStyle = x === 10 || x === 443 ? "#e44747" : "#216bc1";
        c.fillRect(x, 32, 4, 1576);
      }
      for (const x of [110, 424, 260]) {
        c.fillStyle = "#bababa";
        c.fillRect(x, 0, x === 260 ? 20 : 5, 1640);
      }
      for (let i = 0; i < 63; i++)
        for (let j = 0; j < 14; j++) {
          const x = [
              34, 60, 138, 163, 188, 213, 238, 290, 315, 340, 365, 390, 465,
              491,
            ][j],
            y = 28 + i * 25.4;
          if ((j < 2 || j > 11) && (i % 6 === 0 || i > 59)) continue;
          c.fillStyle = "#bcbab5";
          c.fillRect(x - 2, y - 2, 17, 17);
          c.fillStyle = "#484648";
          c.fillRect(x, y, 12, 12);
          if (j === 2 && i % 5 === 4) {
            c.fillStyle = "#696969";
            c.font = "13px Arial";
            c.fillText(String(i + 1), 113, y + 12);
          }
        }
    }),
  );
  const mics = group(0, 0, 0);
  b.add(mics);
  for (const z of [-10.15, 10.15]) {
    cyl(mics, [0, 16, z], 7, 1.6, "#443998", true);
    box(mics, [0, 16, z + 1.6], [5, 4, 1.8], metal, 0.35);
    cyl(mics, [0, 16, z + 2.6], 0.55, 0.2, black, true);
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = side * 4.6,
          y = 13 + 3 * i;
        cyl(mics, [x, y, z + 1], 1, 1, gold, true);
        box(mics, [x, 9, z - i * 2], [0.65, 10, 0.65], gold);
      }
  }

  // Cables live in the FPGA's coordinate space. Rebuild only when the layout changes.
  const rewire: Array<() => void> = [];
  const bends = [new T.Vector3(), new T.Vector3()];
  function wire(g: T.Group, points: V[], color: string, r = 0.68) {
    const mic = g === jumpers;
    const end = mic ? mics : m;
    const origin = points.map((p) => new T.Vector3(...p));
    const socket = end.worldToLocal(d.localToWorld(origin[5].clone()));
    const mesh = new T.Mesh(
      new T.BufferGeometry(),
      new T.MeshStandardMaterial({ color, roughness: 0.56 }),
    );
    g.add(mesh);
    const terminal = mic
      ? new T.Mesh(
          new T.BoxGeometry(2.2, 9, 2.2),
          new T.MeshStandardMaterial({ color: black }),
        )
      : null;
    if (terminal) g.add(terminal);
    rewire.push(() => {
      const target = d.worldToLocal(end.localToWorld(socket.clone()));
      terminal?.position.copy(target);
      const diff = target.sub(origin[5]);
      const bend = bends[mic ? 0 : 1];
      const curve = origin.map((p, i) =>
        p
          .clone()
          .addScaledVector(diff, [0, 0, 0.27, 0.73, 1, 1][i])
          .addScaledVector(bend, [0, 0, 1, 1, 0, 0][i]),
      );
      mesh.geometry.dispose();
      mesh.geometry = new T.TubeGeometry(
        new T.CatmullRomCurve3(curve),
        40,
        r,
        8,
        false,
      );
    });
  }
  d.updateMatrixWorld();
  b.updateMatrixWorld();
  function rel(x: number, y: number, z: number): V {
    return d.worldToLocal(b.localToWorld(new T.Vector3(x, y, z))).toArray();
  }
  const jumpers = group(0, 0, 0);
  d.add(jumpers);
  ["#df3528", "#ed7f10", "#f0b612", "#148868", "#1558cc", "#442677"].forEach(
    (color, i) => {
      const x = -24 + [0, 0, 2.54, 2.54, 35.56, 35.56][i],
        z = -35.27 + (i % 2) * 2.54;
      const target = rel(-12 + i * 4, 10, i % 2 ? 11 : -11);
      box(jumpers, [x, 12, z], [2.4, 8, 2.4], black);

      wire(
        jumpers,
        [
          [x, 16, z],
          [x, 30 + i, z - 3],
          [-30 - i * 4, 44 + i * 2, -54 - i * 3],
          [-86 - i * 4, 37 + i * 2, -70 + i * 4],
          [target[0], 23, target[2]],
          target,
        ],
        color,
      );
    },
  );
  const m = group(13, 0, -76, -0.105);
  shadow(m, 95, 48, 0);
  box(m, [0, 2, 0], [83, 4, 45], "#292a2d", 1.9);
  box(m, [0, 23, -4], [15, 42, 10], black, 1.8);

  const head = group(0, 80, 0);
  m.add(head);
  box(head, [0, -1, 0], [171, 110, 9], "#191a1d", 3);
  box(head, [0, 0, 4], [168, 105, 2.5], "#303135", 1);
  box(head, [0, 0, 5.3], [163, 99, 1], "#090a0c");
  const screen = paint(810, 490, (c) => drawDisplay(c, 0));
  plane(head, [0, 0, 5.9], 162, 98, screen, true).material.toneMapped = false;
  const paintFace = (
    level: number,
    signal: Signal,
    gaze: number,
    phase: number,
  ) => {
    drawDisplay(screen.image.getContext("2d")!, level, signal, gaze, phase);
    screen.needsUpdate = true;
  };
  box(head, [74, -53.3, 4.6], [2, 0.65, 0.4], white);
  const vga = group(0, 0, 0);
  d.add(vga);
  box(vga, [41, 7, -52], [27, 13, 19], "#17191c", 2);
  for (let i = 0; i < 5; i++)
    box(vga, [41, 7, -62 - i * 2], [12 - i, 9 - i, 1.3], black);
  wire(
    vga,
    [
      [41, 7, -68],
      [53, 0, -92],
      [62, -5, -107],
      [58, -5, -144],
      [3, -5, -150],
      [-13, 28, -149],
    ],
    "#19191b",
    2.45,
  );
  for (const [key, list] of batches) {
    const [id, col] = key.split("/");
    const mesh = new T.Mesh(
      mergeGeometries(list),
      new T.MeshStandardMaterial({
        color: col,
        roughness: 0.59,
        metalness: col === metal || col === gold ? 0.38 : 0.06,
      }),
    );
    groups[Number(id)].add(mesh);
    list.forEach((o) => o.dispose());
  }
  const parts = [d, b, mics, m, jumpers, vga];
  parts.forEach((g, i) => (g.userData.part = i));

  const original = parts.map((p) => p.position.clone());
  function refresh() {
    root.updateWorldMatrix(true, true);
    rewire.forEach((fn) => fn());
  }
  function restore() {
    parts.forEach((p, i) => {
      p.position.copy(original[i]);
      p.scale.setScalar(1);
    });
    bends.forEach((v) => v.set(0, 0, 0));
    refresh();
  }
  restore();
  return { root, head, paintFace, parts, refresh, restore, bends };
}
