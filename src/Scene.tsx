import { partOf, placement } from "./placement";
import { CursorRig } from "./CursorRig";
import type { Signal } from "./audio";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, Mesh, Vector3 } from "three";
import { model } from "./model";

export type SceneProps = {
  paused: boolean;
  parts: boolean[];
  level: number;

  signal: Signal;
  selected: number | null;
  hover: number | null;
  pick: (n: number) => void;
  rotate: boolean;
  sizes: number[];
  resize: (i: number, factor: number) => void;
  zoom: number;
  wide: boolean;
  home: number;
  ready: () => void;
  fail: () => void;
};
const anchors = [
  [-75, 12, 6],
  [0, 16, 0],
  [8, 5, 12],
];
function Rig({
  parts: shown,
  level,

  signal,
  selected,
  hover,
  pick,
  rotate,
  sizes,
  resize,
  zoom,
  wide,
  home,
  ready,
  fail,
}: SceneProps) {
  const lab = useMemo(model, []);
  const { root, head, paintFace, parts } = lab;
  const held = useRef(false);
  const { size, gl, camera: activeCamera } = useThree();
  const angle = useRef(0),
    tilt = useRef(0),
    first = useRef(true),
    drag = useRef(false);
  useEffect(() => {
    sizes.forEach((size, i) => {
      const p = parts[i];
      p.scale.setScalar(size);
      p.position.y = i === 2 ? 4 * (1 - size) : [9, 4, 0, 0][i] * size;
    });
    lab.refresh();
  }, [lab, parts, sizes]);
  const points = useMemo(() => anchors.map(() => new Vector3()), []);
  const pins = useRef<HTMLElement[]>([]);
  useEffect(() => {
    angle.current = 0;
    tilt.current = 0;
    lab.restore();
  }, [home, lab]);
  useEffect(() => {
    const el = gl.domElement;
    pins.current = Array.from(document.querySelectorAll<HTMLElement>(".pin"));
    const place = placement(el, activeCamera, lab, resize);
    const end = () => {
      held.current = false;
    };
    let x = 0,
      y = 0;
    const start = (e: PointerEvent) => {
      held.current = true;
      place.begin(e);
      x = e.clientX;
      y = e.clientY;
      drag.current = false;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (!drag.current && Math.hypot(dx, dy) < 4) return;
      drag.current = true;
      if (place.move(e)) return;
      angle.current += dx * 0.008;
      tilt.current = MathUtils.clamp(tilt.current + dy * 0.003, -0.27, 0.45);
      x = e.clientX;
      y = e.clientY;
    };
    el.addEventListener("lostpointercapture", end);
    el.addEventListener("wheel", place.wheel, { passive: false });
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("webglcontextlost", fail);
    return () => {
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("webglcontextlost", fail);
      el.removeEventListener("lostpointercapture", end);
      el.removeEventListener("wheel", place.wheel);
    };
  }, [gl, lab, activeCamera, fail, resize]);
  useEffect(
    () => () => {
      root.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
    },
    [root],
  );
  useEffect(() => {
    parts.forEach((part, i) => {
      part.visible = shown[i];
      const highlight = i === hover || i === selected;
      [...part.children, ...(i === 3 ? head.children : [])].forEach((obj) => {
        if (obj instanceof Mesh && obj.material.emissive)
          obj.material.emissive.setHex(highlight ? 0x102958 : 0);
      });
    });
  }, [head, parts, shown, selected, hover]);

  useFrame(({ camera }, dt) => {
    if (first.current) {
      first.current = false;
      requestAnimationFrame(ready);
    }
    const delta = Math.min(dt, 0.08);
    if (rotate && !held.current) angle.current += delta * 0.26;
    root.rotation.y = MathUtils.damp(root.rotation.y, angle.current, 13, delta);
    camera.position.y = MathUtils.damp(
      camera.position.y,
      285 + tilt.current * 500,
      13,
      delta,
    );
    camera.lookAt(8, wide ? 60 : 54, 0);
    camera.updateMatrixWorld();
    root.updateWorldMatrix(true, true);
    const gap = Math.min(112, size.width * 0.125);
    pins.current.forEach((pin, i) => {
      const point = points[i]
        .set(...(anchors[i] as [number, number, number]))
        .applyMatrix4((i === 0 ? head : parts[i === 1 ? 2 : 0]).matrixWorld)
        .project(camera);
      const x = ((1 + point.x) * size.width) / 2,
        y = ((1 - point.y) * size.height) / 2;
      const left = x < size.width * 0.5;
      const dx = MathUtils.clamp(
        (left ? -1 : 1) * gap * (i === 0 ? 1.08 : i === 1 ? 1.36 : 1.2),
        56 - x,
        size.width - 56 - x,
      );
      const dy = MathUtils.clamp(
        (i === 0 ? -1 : 1) * gap * (i === 1 ? 0.68 : 0.85),
        24 - y,
        size.height - 24 - y,
      );
      pin.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      pin.style.setProperty("--dx", dx + "px");
      pin.style.setProperty("--dy", dy + "px");
      pin.style.setProperty("--length", Math.hypot(dx, dy) + "px");
      pin.style.setProperty("--angle", Math.atan2(dy, dx) + "rad");
      pin.style.visibility =
        x < 0 || x > size.width || y < 0 || y > size.height
          ? "hidden"
          : "visible";
    });
  });
  function click(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    if (drag.current || e.delta > 5) return;
    const i = partOf(e.object);
    if (i !== undefined) pick(i);
  }
  return (
    <>
      <OrthographicCamera
        makeDefault
        position={[110, 285, 420]}
        zoom={
          Math.min(
            size.width / (wide ? 311 : 340),
            size.height / (wide ? 252 : 275),
          ) * zoom
        }
        near={0.1}
        far={1600}
      />
      <hemisphereLight intensity={1.85} color="#fffdfa" groundColor="#aaa8aa" />
      <directionalLight position={[-240, 400, 140]} intensity={2.05} />
      <directionalLight position={[300, 100, -150]} intensity={1.1} />
      <CursorRig
        head={head}
        level={level}

        signal={signal}
        manual={rotate}
        paint={paintFace}
      >
        <primitive object={root} onClick={click} raycast={() => null} />
      </CursorRig>
    </>
  );
}
export default function Scene(props: SceneProps) {
  return (
    <Canvas
      frameloop={props.paused ? "never" : "always"}
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <Rig {...props} />
    </Canvas>
  );
}
