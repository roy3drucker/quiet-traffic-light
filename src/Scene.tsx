import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, Mesh } from "three";
import { model } from "./model";
type Props = {
  active: boolean;
  paused: boolean;
  ready: () => void;
  fail: () => void;
};
function Rig({ paused, ready, fail }: Props) {
  const { root, lights } = useMemo(model, []);
  const { size, gl } = useThree();
  const angle = useRef(0),
    time = useRef(0),
    first = useRef(true);
  useEffect(() => {
    const el = gl.domElement;
    let last = 0;
    const start = (e: PointerEvent) => {
      last = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (el.hasPointerCapture(e.pointerId)) {
        angle.current += (e.clientX - last) * 0.009;
        last = e.clientX;
      }
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("webglcontextlost", fail);
    return () => {
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("webglcontextlost", fail);
      root.traverse((obj) => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
    };
  }, [gl, root, fail]);
  useFrame(({ pointer, camera }, dt) => {
    if (first.current) {
      first.current = false;
      requestAnimationFrame(ready);
    }
    if (!paused) time.current += Math.min(dt, 0.05);
    const t = time.current;
    root.rotation.y = MathUtils.damp(
      root.rotation.y,
      angle.current + Math.sin(t * 0.36) * 0.09,
      9,
      dt,
    );
    camera.position.x = MathUtils.damp(
      camera.position.x,
      170 + (paused ? 0 : pointer.x * 16),
      4,
      dt,
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      275 + (paused ? 0 : pointer.y * 12),
      4,
      dt,
    );
    camera.lookAt(12, 56, 0);
    lights.forEach(
      (l, i) => (l.material.opacity = i === Math.floor(t / 3) % 3 ? 1 : 0.07),
    );
  });
  return (
    <>
      <OrthographicCamera
        makeDefault
        position={[170, 275, 400]}
        zoom={Math.min(size.width / 316, size.height / 254)}
        near={1}
        far={1000}
      />
      <hemisphereLight intensity={1.85} color="#fffdfa" groundColor="#aaa8aa" />
      <directionalLight position={[-240, 400, 140]} intensity={2.05} />
      <directionalLight position={[300, 100, -150]} intensity={1.1} />
      <primitive object={root} />
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "never"}
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <Rig {...props} />
    </Canvas>
  );
}
