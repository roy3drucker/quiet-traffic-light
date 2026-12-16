import {
  Camera,
  Group,
  MathUtils,
  Mesh,
  Object3D,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import type { model } from "./model";
type Lab = ReturnType<typeof model>;
export function partOf(obj: Object3D | null) {
  while (obj && obj.userData.part === undefined) obj = obj.parent;
  return obj?.userData.part as number | undefined;
}
export function placement(
  canvas: HTMLCanvasElement,
  camera: Camera,
  lab: Lab,
  resize: (i: number, factor: number) => void,
) {
  const ray = new Raycaster();
  const pointer = new Vector2();
  const plane = new Plane();
  const normal = new Vector3();
  const start = new Vector3(),
    origin = new Vector3();
  let parent: Group,
    index = -1;
  function aim(e: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      1 - ((e.clientY - box.top) / box.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
  }
  function hit(e: MouseEvent) {
    aim(e);
    const meshes: Mesh[] = [];
    lab.root.traverseVisible((o) => {
      if (o instanceof Mesh) meshes.push(o);
    });
    const obj = ray.intersectObjects(meshes, false)[0]?.object;
    return obj ? (partOf(obj) ?? -1) : -1;
  }
  function position(i: number) {
    return i >= 4 ? lab.bends[i - 4] : lab.parts[i].position;
  }
  function begin(e: PointerEvent) {
    index = hit(e);
    if (index < 0) return;
    const part = lab.parts[index];
    parent = part.parent as Group;
    origin.copy(position(index));
    normal.set(0, 1, 0).transformDirection(parent.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(
      normal,
      part.getWorldPosition(new Vector3()),
    );
    if (!ray.ray.intersectPlane(plane, start)) {
      index = -1;
      return;
    }
    parent.worldToLocal(start);
  }
  function move(e: PointerEvent) {
    if (index < 0) return false;
    aim(e);
    const p = ray.ray.intersectPlane(plane, new Vector3());
    if (!p) return true;
    const next = parent.worldToLocal(p).sub(start).add(origin);
    // The microphone pair slides on its breadboard. Dragging a lead reshapes its loop.
    const [x, z] = index === 2 ? [16, 64] : index >= 4 ? [90, 90] : [150, 145];
    const pos = position(index);
    pos.x = MathUtils.clamp(next.x, -x, x);
    pos.z = MathUtils.clamp(next.z, -z, z);
    lab.refresh();
    return true;
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) return;
    const i = hit(e);
    if (i < 0 || i >= 4) return;
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    const factor = Math.exp(-MathUtils.clamp(delta, -180, 180) * 0.0016);
    resize(i, factor);
  }
  return { begin, move, wheel };
}
