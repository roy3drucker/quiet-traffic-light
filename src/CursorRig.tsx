import { usePointerGaze } from "./usePointerGaze";
import { Vector3 } from "three";
import { useEffect, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import type { Signal } from "./audio";
import { faceAnimator, type Pose } from "./display";
type Props = {
  children: ReactNode;
  head: Group;
  level: number;

  signal: Signal;
  manual: boolean;
  paint: (...pose: Pose) => void;
};
const ease = (v: number) => 2 * MathUtils.smoothstep(v, -1, 1) - 1;
export function CursorRig({
  children,
  head,
  level,

  signal,
  manual,
  paint,
}: Props) {
  const pointer = usePointerGaze();
  const center = useRef(new Vector3());
  const pivot = useRef<Group>(null);
  const target = useRef({
    x: 0,
    y: 0,
    reduced: false,
    touch: false,
    held: false,
  });
  const motion = useRef({
    x: 0,
    y: 0,
    bodyX: 0,
    bodyY: 0,

    phase: 0,
  });
  const animate = useRef(faceAnimator());
  useEffect(() => {
    const t = target.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(hover: none), (pointer: coarse)");
    const reset = () => {
      t.x = t.y = 0;
      t.held = false;
    };
    const sync = () => {
      reset();
      t.reduced = reduce.matches;
      t.touch = coarse.matches;
    };
    const move = (e: PointerEvent) => {
      if (
        (e.target instanceof Element && e.target.closest(".pin")) ||
        t.reduced ||
        t.held ||
        e.buttons ||
        e.pointerType === "touch"
      )
        return;
      t.touch = false;
      t.x = (e.clientX / window.innerWidth) * 2 - 1;
      t.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const down = (e: PointerEvent) => {
      t.held = true;
      if (e.pointerType === "touch") t.touch = true;
    };
    const up = () => {
      t.held = false;
    };
    sync();
    reduce.addEventListener("change", sync);
    coarse.addEventListener("change", sync);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      reduce.removeEventListener("change", sync);
      coarse.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);
  // Run before the scene projects its clickable labels into screen coordinates.
  useFrame(({ camera, size }, elapsed) => {
    const dt = Math.min(elapsed, 0.075),
      t = target.current,
      s = motion.current;
    const still = t.reduced || manual;
    if (!still && !t.held) s.phase += dt;
    const x = still ? 0 : t.touch ? 0.52 * Math.sin(s.phase * 0.61) : ease(t.x);
    const y = still ? 0 : t.touch ? 0.22 * Math.sin(s.phase * 0.83) : ease(t.y);
    const follow = (a: number, b: number, speed: number) =>
      t.reduced ? b : MathUtils.damp(a, b, speed, dt);
    if (!t.held || still) {
      s.x = follow(s.x, x, 7);
      s.y = follow(s.y, y, 7);
      s.bodyX = follow(s.bodyX, x, 3.6);
      s.bodyY = follow(s.bodyY, y, 3.6);
    }
    pivot.current!.rotation.set(
      0.058 * s.bodyY,
      0.15 * s.bodyX,
      -0.012 * s.bodyX,
      "YXZ",
    );
    head.rotation.set(0.095 * s.y, 0.21 * s.x, -0.024 * s.x, "YXZ");
    const p = pointer.current;
    const face = head
      .localToWorld(center.current.set(0, 10, 6))
      .project(camera);
    const dx = p.active ? (p.x - size.left) / size.width - (face.x + 1) / 2 : 0;
    const dy = p.active ? (p.y - size.top) / size.height - (1 - face.y) / 2 : 0;
    const pose = animate.current(level, signal, dx, dy, dt, t.reduced);
    if (pose) paint(...pose);
  }, -1);
  return (
    <group ref={pivot} position={[8, 54, 0]}>
      <group position={[-8, -54, 0]}>{children}</group>
    </group>
  );
}
