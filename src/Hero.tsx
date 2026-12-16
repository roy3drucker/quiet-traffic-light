import {
  Component,
  lazy,
  Suspense,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import {
  ArrowsClockwiseIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react";
const Scene = lazy(() => import("./Scene"));
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
export const photo = import.meta.env.BASE_URL + "images/DE10-Lite_45.jpg";
export function Hero({
  he,
  active,
  reduced,
}: {
  he: boolean;
  active: boolean;
  reduced: boolean;
}) {
  const [paused, pause] = useState(false),
    [live, show] = useState(false),
    [error, setError] = useState(false),
    [enabled, enable] = useState(false);
  const fail = useCallback(() => {
    show(false);
    setError(true);
  }, []);
  const ready = useCallback(() => show(true), []);
  useEffect(() => {
    setError(false);
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (
      reduced ||
      n.connection?.saveData ||
      (n.deviceMemory ?? 8) <= 2 ||
      n.hardwareConcurrency <= 2
    ) {
      enable(false);
      fail();
      return;
    }
    if (!window.WebGL2RenderingContext) {
      fail();
      return;
    }
    const desktop = matchMedia("(min-width:768px)").matches;
    // Yield to the typography sequence. A visitor approaching the model can start it immediately.
    const target = document.querySelector(".stage")!;
    let timer: number | undefined;
    const load = () => {
      clearTimeout(timer);
      enable(true);
    };
    target.addEventListener("pointerenter", load, { once: true });
    target.addEventListener("pointerdown", load, { once: true });
    if (desktop) timer = window.setTimeout(load, 2400);
    return () => {
      clearTimeout(timer);
      target.removeEventListener("pointerenter", load);
      target.removeEventListener("pointerdown", load);
    };
  }, [reduced, fail]);
  return (
    <figure
      className="stage"
      aria-label={he ? "מערכת רמזור שקט" : "Quiet Traffic Light prototype"}
    >
      <div
        className={"model " + (live ? "live" : "")}
        role="img"
        aria-label={
          he
            ? "לוח פיתוח, זוג מיקרופונים ומסך רמזור"
            : "DE10-Lite wired to two microphones and a traffic light monitor"
        }
      >
        {!live && (
          <picture>
            {!error && (
              <source
                media="(max-width:767px)"
                srcSet={
                  import.meta.env.BASE_URL + "images/prototype-small.webp"
                }
              />
            )}
            <img
              className={error ? "" : "poster"}
              width="1240"
              height="1000"
              alt=""
              fetchPriority="high"
              src={
                error
                  ? photo
                  : import.meta.env.BASE_URL + "images/prototype.webp"
              }
            />
          </picture>
        )}
        {enabled && !error && (
          <Suspense fallback={null}>
            <Boundary fail={fail}>
              <Scene
                active={active}
                paused={paused || !active}
                fail={fail}
                ready={ready}
              />
            </Boundary>
          </Suspense>
        )}
      </div>
      <figcaption className="mono flex items-center justify-center gap-3">
        {live ? (
          <>
            <ArrowsClockwiseIcon size={18} />
            {he ? "גררו לסיבוב" : "Drag to rotate"}
            <button
              className="pause"
              aria-label={
                paused
                  ? he
                    ? "הפעלה"
                    : "Resume animation"
                  : he
                    ? "השהיה"
                    : "Pause animation"
              }
              onClick={() => pause(!paused)}
            >
              {paused ? (
                <PlayIcon weight="fill" />
              ) : (
                <PauseIcon weight="fill" />
              )}
            </button>
          </>
        ) : error ? (
          "Terasic DE10-Lite"
        ) : (
          <button className="activate" onClick={() => enable(true)}>
            {he ? "הפעלת תלת־ממד" : "Explore in 3D"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
