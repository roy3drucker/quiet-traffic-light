import { useEffect, useRef } from "react";

// Keep pointer sampling outside React renders, including during drag.
export function usePointerGaze() {
  const pointer = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const p = pointer.current;
      p.x = e.clientX;
      p.y = e.clientY;
      p.active = true;
    };
    const reset = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);
  return pointer;
}
