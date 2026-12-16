import { usePointerGaze } from "./usePointerGaze";
import type { Signal } from "./audio";
import { drawDisplay, faceAnimator } from "./display";
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowCounterClockwiseIcon,
  ArrowsOutSimpleIcon,
  CheckIcon,
  PlusIcon,
  MinusIcon,
  PlayIcon,
  StopIcon,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  SlidersHorizontalIcon,
  TrashIcon,
  ArrowsClockwiseIcon,
  LinkIcon,
  CubeIcon,
  ChalkboardTeacherIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  XIcon,
  CaretDownIcon,
  SidebarSimpleIcon,
  HandGrabbingIcon,
} from "@phosphor-icons/react";
import "@fontsource-variable/assistant";
import "./style.css";
import { useMeter } from "./audio";
const Scene = lazy(() => import("./Scene"));
const assets = import.meta.env.BASE_URL + "images/";
const names = [
  "לוח פיתוח",
  "מטריצה",
  "זוג מיקרופונים",
  "מסך",
  "חוטי חיבור",
  "כבל וידאו",
];
const details = [
  "DE10-Lite",
  "MB-102",
  "INMP441 × 2",
  "VGA",
  "Dupont × 6",
  "VGA",
];
const full = names.map(() => true);
const needs = [[], [], [1], [], [0, 1, 2], [0, 3]];
const states = ["שקט", "רעש בינוני", "רעש חזק"];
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

function FlatMonitor({
  level,
  signal,
  room = false,
}: {
  room?: boolean;
  level: number;
  signal: Signal;
}) {
  const pointer = usePointerGaze();
  const canvas = useRef<HTMLCanvasElement>(null);
  const value = useRef({ level, signal });
  useEffect(() => {
    value.current = { level, signal };
  }, [level, signal]);
  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    if (!room)
      ctx.setTransform(
        610.2 / 810,
        102.8 / 810,
        0,
        345.72 / 490,
        458.14,
        97.47,
      );
    ctx.beginPath();
    ctx.rect(0, 0, 810, 490);
    ctx.clip();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0,
      prev = performance.now();
    const animate = faceAnimator();
    function draw(time: number) {
      const { level, signal } = value.current;
      const p = pointer.current;
      const box = ctx.canvas.getBoundingClientRect();
      const scale = room ? 0 : Math.min(box.width / 1360, box.height / 1080);
      const dx = p.active
        ? (p.x - box.left - box.width / 2 - 83 * scale) /
          (room ? innerWidth * 0.75 : box.width)
        : 0;
      const dy = p.active
        ? (p.y - box.top - box.height / 2 + 206 * scale) /
          (room ? innerHeight * 0.75 : box.height)
        : 0;
      const pose = animate(
        level,
        signal,

        dx,
        dy,
        (time - prev) / 1000,
        reduced.matches,
      );
      if (pose) drawDisplay(ctx, ...pose);
      prev = time;
      id = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(id);
  }, [room]);
  if (room) return <canvas width={810} height={490} ref={canvas} />;
  return (
    <>
      <img src={assets + "screen.webp"} alt="" />
      <canvas width={1360} height={1080} ref={canvas} />
    </>
  );
}
function App() {
  const [room, setRoom] = useState(false);
  const [closeUp, setCloseUp] = useState(false);
  const overview = room && !closeUp;
  function toggleDetail() {
    clear();
    setCloseUp(!closeUp);
    requestAnimationFrame(() =>
      document.getElementById("room-zoom")?.focus({ preventScroll: true }),
    );
  }
  function switchView(next: boolean) {
    if (next === room) return;
    clear();
    if (!next && !parts.every(Boolean)) stop();
    setCloseUp(false);
    setRoom(next);
  }

  const [parts, setParts] = useState(full),
    [selected, select] = useState<number | null>(null),
    [hover, highlight] = useState<number | null>(null);
  const visibleParts = room ? full : parts;
  const [zoom, scale] = useState(1),
    [home, center] = useState(0),
    [rotate, spin] = useState(false);
  const [live, show] = useState(false),
    [failed, disable] = useState(false),
    [settings, configure] = useState(false),
    [panel, expand] = useState(false);
  const [sizes, setSizes] = useState([1, 1, 1, 1]);
  const resize = useCallback((index: number, factor: number) => {
    setSizes((old) =>
      old.map((size, i) =>
        i === index
          ? Math.max(0.52, Math.min(i === 3 ? 1.4 : 2.25, size * factor))
          : size,
      ),
    );
  }, []);
  function magnify(increase: boolean) {
    if (selected !== null) resize(selected, increase ? 1.15 : 1 / 1.15);
    else
      scale((z) =>
        Math.max(0.55, Math.min(1.6, z + (increase ? 0.15 : -0.15))),
      );
  }
  const [collapsed, collapse] = useState(false);
  const [hint, say] = useState("");
  const timer = useRef<number>(0);
  const {
    mode,
    signal,
    level,

    start,
    stop,
    error,
    sensitivity,
    adjust,
  } = useMeter();
  const complete = room || parts.every(Boolean),
    running = mode === "live",
    waiting = mode === "waiting";
  const ready = useCallback(() => show(true), []);
  const fail = useCallback(() => {
    show(false);
    disable(true);
  }, []);
  const clear = () => {
    select(null);
    configure(false);
    expand(false);
    say("");
  };
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") clear();
    };
    window.addEventListener("keydown", escape);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  function note(s: string) {
    clearTimeout(timer.current);
    say(s);
    timer.current = window.setTimeout(() => say(""), 3000);
  }
  function update(next: boolean[]) {
    stop();
    select(null);
    say("");
    setParts(next.map((v, i) => v && needs[i].every((k) => next[k])));
  }
  function toggle(i: number) {
    const missing = needs[i].filter((n) => !parts[n]);
    if (!parts[i] && missing.length) {
      note("תחילה יש להוסיף " + missing.map((n) => names[n]).join(" ו"));
      return;
    }
    const next = [...parts];
    next[i] = !next[i];
    if (!next[1]) next[2] = false;
    update(next);
  }

  const trace = useRef<SVGPathElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    index: number;
    moved: boolean;
  } | null>(null);
  const suppress = useRef(false);
  function connect(a: number, b: number) {
    const pair = [a, b];
    if (pair.includes(0)) {
      toggle(pair.includes(3) ? 5 : 4);
      return;
    }
    if (pair.includes(1) && pair.includes(2)) {
      select(null);
      note("המיקרופונים מותקנים על המטריצה");
      return;
    }
    select(null);
    note("החיבור למסך עובר דרך לוח הפיתוח");
  }
  function pick(i: number) {
    say("");
    if (room) {
      select(selected === i ? null : i);
      return;
    }
    if (i >= 4 || !parts[i]) {
      toggle(i);
      return;
    }
    if (selected === null || selected === i) {
      select(selected === i ? null : i);
      return;
    }
    connect(selected, i);
  }
  function begin(e: React.PointerEvent<HTMLButtonElement>, index: number) {
    if (room || e.button !== 0) return;
    suppress.current = false;
    drag.current = { x: e.clientX, y: e.clientY, index, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (
      !d ||
      !trace.current ||
      Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6
    )
      return;
    d.moved = true;
    const box = trace.current.ownerSVGElement!.getBoundingClientRect(),
      x = d.x - box.left,
      y = d.y - box.top,
      u = e.clientX - box.left,
      v = e.clientY - box.top;
    trace.current.setAttribute(
      "d",
      "M" +
        x +
        " " +
        y +
        " C" +
        x +
        " " +
        (y - 65) +
        " " +
        u +
        " " +
        (v - 65) +
        " " +
        u +
        " " +
        v,
    );
  }
  function finish(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    drag.current = null;
    trace.current?.removeAttribute("d");
    if (!d?.moved) return;
    suppress.current = true;
    if (e.type === "pointercancel") return;
    const dest = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-terminal]")?.dataset.terminal;
    if (dest !== undefined && +dest !== d.index) connect(d.index, +dest);
    else select(d.index);
  }
  function resetView() {
    setSizes([1, 1, 1, 1]);
    scale(1);
    spin(false);
    center((v) => v + 1);
  }
  function reset() {
    clear();
    if (room) {
      stop();
      adjust(50);
      setCloseUp(false);
      return;
    }
    resetView();
    update(full);
    adjust(50);
  }
  function play() {
    if (mode !== "idle") {
      stop();
      return;
    }
    if (!complete) {
      collapse(false);
      expand(true);
      note("חסרים במערכת: " + names.filter((_, i) => !parts[i]).join(", "));
      return;
    }
    clear();
    void start();
  }
  const connection =
    room || selected === null
      ? ""
      : selected !== 0 && !parts[0]
        ? "יש להוסיף לוח פיתוח"
        : selected === 0
          ? "בחרו במיקרופונים או במסך לחיבור או לניתוק"
          : "בחרו בלוח הפיתוח לחיבור או לניתוק";
  const status = running
    ? states[signal] || "שקט"
    : waiting
      ? "ממתין להרשאה"
      : complete
        ? "מוכן להפעלה"
        : "חיבור חלקי";
  const row = (i: number) => (
    <div
      className={
        "row " + (parts[i] ? "added " : "") + (selected === i ? "selected" : "")
      }
      key={i}
      onMouseEnter={() => highlight(i)}
      onMouseLeave={() => highlight(null)}
    >
      <button
        className="choose"
        onClick={() => pick(i)}
        aria-pressed={i < 4 ? selected === i : parts[i]}
      >
        <img
          width="72"
          height="54"
          src={assets + "part" + i + ".webp"}
          alt=""
        />
        <span>
          {names[i]}
          <small dir="ltr">{details[i]}</small>
        </span>
      </button>
      <button
        className="check"
        title={(parts[i] ? "הסרת " : "הוספת ") + names[i]}
        aria-label={(parts[i] ? "הסרת " : "הוספת ") + names[i]}
        onClick={() => toggle(i)}
      >
        <span>
          {parts[i] ? <CheckIcon weight="bold" /> : <PlusIcon weight="bold" />}
        </span>
      </button>
    </div>
  );
  return (
    <>
      <header>
        <div className="brand">
          <img
            src={import.meta.env.BASE_URL + "signal.svg"}
            alt=""
            width="42"
            height="42"
          />
          <h1>רמזור שקט</h1>
        </div>
        <div
          role="tablist"
          aria-label="תצוגה"
          className="tabs"
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
              e.preventDefault();
              const next =
                e.key === "Home" ? false : e.key === "End" ? true : !room;
              switchView(next);
              document.getElementById(next ? "room-tab" : "lab-tab")?.focus();
            }
          }}
        >
          {["מעבדה", "ממשק בכיתה"].map((label, i) => (
            <button
              key={label}
              role="tab"
              id={i ? "room-tab" : "lab-tab"}
              aria-controls="surface"
              aria-selected={room === !!i}
              tabIndex={room === !!i ? 0 : -1}
              onClick={() => switchView(!!i)}
            >
              {i ? <ChalkboardTeacherIcon /> : <CubeIcon />}
              {label}
            </button>
          ))}
        </div>
        <div className="actions">
          <span className="status" data-signal={signal} role="status">
            <i />
            {status}
          </span>
          <button
            className="reset"
            title="איפוס המערכת"
            aria-label="איפוס המערכת"
            onClick={reset}
          >
            <ArrowCounterClockwiseIcon />
            <span>איפוס</span>
          </button>
          <button
            className={"start " + (mode !== "idle" ? "stop" : "")}
            onClick={play}
          >
            {mode === "idle" ? (
              <PlayIcon weight="fill" />
            ) : (
              <StopIcon weight="fill" />
            )}
            {running ? "עצירה" : waiting ? "ביטול" : "הפעלה"}
          </button>
        </div>
      </header>
      <main
        id="surface"
        aria-labelledby={room ? "room-tab" : "lab-tab"}
        role="tabpanel"
        className={
          overview
            ? "classroom"
            : room
              ? "wide detail"
              : collapsed
                ? "wide"
                : ""
        }
      >
        <aside id="parts" className={panel ? "expanded" : ""}>
          <div className="panelHeading">
            <h2>
              <CubeIcon />
              רכיבים
            </h2>
            <button
              className="empty"
              aria-label="ניקוי משטח העבודה"
              title="ניקוי משטח העבודה"
              onClick={() => {
                update(full.map(() => false));
                resetView();
              }}
            >
              <TrashIcon />
            </button>
            <button
              className="fold"
              title="הסתרת רכיבים"
              aria-label="הסתרת רכיבים"
              aria-controls="parts"
              aria-expanded="true"
              onClick={() => {
                collapse(true);
                highlight(null);
              }}
            >
              <SidebarSimpleIcon />
            </button>
            <button
              className="close"
              onClick={() => expand(false)}
              aria-label="סגירה"
            >
              <CaretDownIcon />
            </button>
          </div>
          <div className="list">
            {[0, 1, 2, 3].map(row)}
            <h2>
              <LinkIcon />
              חיבורים
            </h2>
            {[4, 5].map(row)}
          </div>
        </aside>
        <section className="bench" aria-label="משטח עבודה">
          {!room && collapsed && (
            <button
              className="restore"
              title="הצגת רכיבים"
              aria-label="הצגת רכיבים"
              aria-controls="parts"
              aria-expanded="false"
              onClick={() => collapse(false)}
            >
              <SidebarSimpleIcon />
            </button>
          )}
          <div className="workspace" onPointerDown={() => configure(false)}>
            {!live && (
              <div className="fallback">
                {[5, 3, 1, 0, 2, 4].map(
                  (i) =>
                    visibleParts[i] &&
                    (i === 3 ? (
                      <FlatMonitor
                        key={i}
                        level={level}

                        signal={signal}
                      />
                    ) : (
                      <img
                        key={i}
                        src={assets + ("layer" + i) + ".webp"}
                        alt=""
                      />
                    )),
                )}
              </div>
            )}
            {!failed && (
              <Boundary fail={fail}>
                <Suspense fallback={null}>
                  <Scene
                    paused={overview}
                    parts={visibleParts}
                    level={level}

                    signal={signal}
                    selected={selected}
                    hover={hover}
                    pick={pick}
                    rotate={rotate}
                    sizes={sizes}
                    resize={resize}
                    zoom={zoom}
                    wide={
                      (room || collapsed) &&
                      matchMedia("(min-width:761px)").matches
                    }
                    home={home}
                    ready={ready}
                    fail={fail}
                  />
                </Suspense>
              </Boundary>
            )}
            {[3, 2, 0].map((n, j) => (
              <div
                key={n}
                className={"pin pin" + j + (selected === n ? " chosen" : "")}
                hidden={!visibleParts[n] || !live || rotate}
              >
                <span data-terminal={n} onClick={() => pick(n)} />
                <button
                  data-terminal={n}
                  onPointerDown={(e) => begin(e, n)}
                  onPointerMove={move}
                  onPointerUp={finish}
                  onPointerCancel={finish}
                  aria-pressed={selected === n}
                  onClick={(e) => {
                    if (!suppress.current || e.detail === 0) pick(n);
                    suppress.current = false;
                  }}
                >
                  {["מסך", "מיקרופונים", "DE10-Lite"][j]}
                </button>
              </div>
            ))}
            <svg className="trace" aria-hidden="true">
              <path
                ref={trace}
                fill="none"
                stroke="#255af5"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            {!visibleParts.some(Boolean) && (
              <button className="blank" onClick={reset}>
                <PlusIcon />
                הוספת כל הרכיבים
              </button>
            )}
          </div>
          {live && (
            <div className="view" role="group" aria-label="תצוגת המודל">
              <button
                title={selected === null ? "הגדלה" : "הגדלת " + names[selected]}
                aria-label="הגדלה"
                disabled={
                  selected === null
                    ? zoom >= 1.6
                    : sizes[selected] >= (selected === 3 ? 1.4 : 2.25)
                }
                onClick={() => magnify(true)}
              >
                <PlusIcon />
              </button>
              <button
                title={selected === null ? "הקטנה" : "הקטנת " + names[selected]}
                aria-label="הקטנה"
                disabled={
                  selected === null ? zoom <= 0.55 : sizes[selected] <= 0.52
                }
                onClick={() => magnify(false)}
              >
                <MinusIcon />
              </button>
              <button title="מרכוז" aria-label="מרכוז" onClick={resetView}>
                <ArrowsOutSimpleIcon />
              </button>
              <button
                title="סיבוב אוטומטי"
                aria-label="סיבוב אוטומטי"
                aria-pressed={rotate}
                onClick={() => spin(!rotate)}
              >
                <ArrowsClockwiseIcon />
              </button>
            </div>
          )}
          <button
            className="open"
            onClick={() => {
              collapse(false);
              expand(true);
            }}
          >
            <CubeIcon />
            רכיבים
          </button>
          {room && closeUp && (
            <button id="room-zoom" className="back-room" onClick={toggleDetail}>
              <MagnifyingGlassMinusIcon />
              חזרה לכיתה
            </button>
          )}
          {overview && (
            <div className="room-stage" onPointerDown={() => configure(false)}>
              <button
                id="room-zoom"
                className="room-view"
                onClick={toggleDetail}
                aria-label="הגדלת מסך הכיתה"
              >
                <span className="room-photo">
                  <img
                    src={assets + "classroom.webp"}
                    alt="כיתה 43 עם מערכת רמזור שקט על שולחן המרצה"
                  />
                  <FlatMonitor room level={level} signal={signal} />
                </span>
                <span className="zoom-icon">
                  <MagnifyingGlassPlusIcon />
                </span>
              </button>
            </div>
          )}
          <div className="lower">
            {error || hint || connection ? (
              <div className="notice" role="alert">
                {error || hint || connection}
                <button
                  aria-label="סגירת הודעה"
                  onClick={() => {
                    clear();
                    if (error) stop();
                  }}
                >
                  <XIcon />
                </button>
              </div>
            ) : (
              !room &&
              live &&
              parts.some(Boolean) && (
                <div className="drag">
                  <HandGrabbingIcon />
                  גררו רכיב להזזה <span>·</span> בחרו רכיב והשתמשו ב־
                  <bdi dir="ltr">+ / −</bdi> לשינוי גודל <span>·</span> גררו
                  ברקע לסיבוב
                </div>
              )
            )}
            <div className="sound">
              <div className="mic">
                {running ? (
                  <MicrophoneIcon weight="fill" />
                ) : (
                  <MicrophoneSlashIcon />
                )}
                <span>עוצמת קול</span>
              </div>
              <div
                className="meter"
                role="meter"
                aria-label="עוצמת קול יחסית"
                aria-valuenow={level}
                aria-valuemin={0}
                aria-valuemax={100}
                dir="ltr"
              >
                {Array.from({ length: 36 }, (_, i) => (
                  <i key={i} data-signal={i * 100 < level * 36 ? signal : -1} />
                ))}
              </div>
              <output dir="ltr">{level}%</output>
              <button
                className="settings"
                title="רגישות המיקרופון"
                aria-label="רגישות המיקרופון"
                aria-expanded={settings}
                onClick={() => configure(!settings)}
              >
                <SlidersHorizontalIcon />
              </button>
              {settings && (
                <div className="controls">
                  <label htmlFor="gain">
                    רגישות המיקרופון <bdi>{sensitivity}%</bdi>
                  </label>
                  <input
                    type="range"
                    id="gain"
                    value={sensitivity}
                    onChange={(e) => adjust(+e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
