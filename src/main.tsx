import { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRightIcon, ArrowLeftIcon, PlayIcon } from "@phosphor-icons/react";
import { motion, useSpring } from "motion/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/heebo";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import { Hero } from "./Hero";
import { Problem, Idea, Path, Hardware, Results } from "./Chapters";
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
const ids = [
  "overview",
  "problem",
  "idea",
  "signal-path",
  "hardware",
  "results",
];
const mq = matchMedia("(prefers-reduced-motion: reduce)");
function Action({
  go,
  he,
  reduced,
}: {
  go: () => void;
  he: boolean;
  reduced: boolean;
}) {
  const x = useSpring(0),
    y = useSpring(0);
  return (
    <motion.button
      className="action"
      style={{ x, y }}
      onMouseMove={(e) => {
        if (
          !reduced &&
          matchMedia("(min-width:768px) and (pointer:fine)").matches
        ) {
          const r = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - r.x - r.width / 2) * 0.12);
          y.set((e.clientY - r.y - r.height / 2) * 0.2);
        }
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      onClick={go}
    >
      <PlayIcon size={14} weight="fill" />
      {he ? "להדגמה" : "Try demo"}
    </motion.button>
  );
}
function App() {
  const [he, lang] = useState(false),
    [reduced, reduce] = useState(mq.matches),
    [active, setActive] = useState(0);
  const names = he
    ? ["פתיחה", "הבעיה", "הרעיון", "מסלול האות", "חומרה", "תוצאות"]
    : ["Overview", "Problem", "Idea", "Signal path", "Hardware", "Results"];
  const go = useRef<(i: number, instant?: boolean) => void>(() => {});
  const restore = useRef<number | null>(null);
  const current = useRef(Math.max(0, ids.indexOf(location.hash.slice(1))));
  useEffect(() => {
    const change = () => {
      restore.current = current.current;
      reduce(mq.matches);
    };
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  useGSAP(() => {
    const el = document.querySelector(".loader")!;
    if (reduced) {
      gsap.set(el, { display: "none" });
      return;
    }
    const obj = { n: 0 };
    gsap.to(obj, {
      n: 100,
      duration: 0.46,
      onUpdate: () => {
        el.textContent = Math.round(obj.n) + "%";
      },
      onComplete: () => {
        gsap.to(el, { autoAlpha: 0, duration: 0.24 });
      },
    });
  }, []);
  useGSAP(
    () => {
      document.documentElement.lang = he ? "he" : "en";
      document.documentElement.dir = he ? "rtl" : "ltr";
      const sections = gsap.utils.toArray<HTMLElement>("section");
      const mm = gsap.matchMedia();
      mm.add(
        { wide: "(min-width:768px)", small: "(max-width:767.99px)" },
        (ctx) => {
          const wide = ctx.conditions!.wide && !reduced;
          const dir = he ? -1 : 1;
          const track = document.querySelector<HTMLElement>(".track")!;
          const bar = document.querySelector<HTMLElement>(".progress")!;
          const lenis = wide
            ? new Lenis({ lerp: 0.12, allowNestedScroll: true })
            : null;
          const tick = (t: number) => lenis?.raf(t * 1000);
          if (lenis) {
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);
          }
          function update(i: number, progress: number) {
            current.current = i;
            setActive(i);
            bar.style.transform = "scaleX(" + progress + ")";
          }
          const pan = wide
            ? gsap.to(track, {
                xPercent: (-dir * 500) / 6,
                ease: "none",
                onUpdate() {
                  const p = this.progress();
                  update(Math.round(p * 5), p);
                },
                scrollTrigger: {
                  trigger: ".panorama",
                  pin: true,
                  scrub: 1,
                  start: "top top",
                  end: () => "+=" + track.scrollWidth,
                  invalidateOnRefresh: true,
                },
              })
            : undefined;
          function vertical() {
            const index = sections.reduce(
              (acc, s, i) =>
                s.getBoundingClientRect().top < innerHeight * 0.45 ? i : acc,
              0,
            );
            const p =
              scrollY /
              Math.max(1, document.documentElement.scrollHeight - innerHeight);
            update(p >= 0.999 ? 5 : index, p);
          }
          if (!wide)
            window.addEventListener("scroll", vertical, { passive: true });
          go.current = (i, instant = false) => {
            i = gsap.utils.clamp(0, 5, i);
            const st = pan?.scrollTrigger;
            const top = st
              ? st.start + (i / 5) * (st.end - st.start)
              : sections[i].getBoundingClientRect().top + scrollY - 60;
            if (lenis) {
              lenis.scrollTo(top, { immediate: instant, duration: 0.52 });
              if (instant) {
                ScrollTrigger.update();
                st?.getTween()?.progress(1);
              }
            } else
              window.scrollTo({
                top,
                behavior: reduced || instant ? "instant" : "smooth",
              });
            if (!instant) history.replaceState(null, "", "#" + ids[i]);
          };
          const startIndex = restore.current ?? current.current;
          restore.current = null;
          if (!reduced) {
            sections.forEach((s, i) => {
              const trigger = wide
                ? {
                    trigger: s,
                    containerAnimation: pan,
                    start: he ? "right 10%" : "left 90%",
                    end: he ? "left 90%" : "right 10%",
                    horizontal: true,
                  }
                : { trigger: s, start: "top 85%", end: "bottom 15%" };
              const enter = { ...trigger, once: true };
              const head = s.querySelector("h2");
              if (head)
                SplitText.create(head, {
                  type: "lines",
                  mask: "lines",
                  autoSplit: true,
                  onSplit: (split) =>
                    gsap.from(split.lines, {
                      yPercent: 105,
                      duration: 0.8,
                      ease: "power3.out",
                      scrollTrigger: enter,
                    }),
                });
              else
                gsap.from(".line>span", {
                  yPercent: 110,
                  stagger: 0.08,
                  delay: 0.25,
                  duration: 0.8,
                  ease: "power3.out",
                });
              const img = s.querySelector(".parallax");
              if (img)
                gsap.fromTo(
                  img,
                  { y: 20 },
                  {
                    y: -20,
                    ease: "none",
                    scrollTrigger: { ...trigger, scrub: true },
                  },
                );
              if (i === 5)
                s.querySelectorAll(".counter span").forEach((n) =>
                  gsap.from(n, {
                    innerText: 0,
                    snap: { innerText: 1 },
                    duration: 1.2,
                    scrollTrigger: enter,
                  }),
                );
              if (i === 3)
                gsap.fromTo(
                  ".pipe b",
                  { xPercent: -100 },
                  {
                    xPercent: 300,
                    ease: "none",
                    stagger: 0.22,
                    duration: 0.36,
                    scrollTrigger: { ...trigger, scrub: true },
                  },
                );
            });
          }
          const key = (e: KeyboardEvent) => {
            if (
              e.target instanceof HTMLInputElement ||
              e.altKey ||
              e.ctrlKey ||
              e.metaKey
            )
              return;
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              go.current(
                current.current + (e.key === "ArrowRight" ? dir : -dir),
              );
            }
          };
          const hash = () => go.current(ids.indexOf(location.hash.slice(1)));
          const pointer = (e: PointerEvent) => {
            const cursor = document.querySelector<HTMLElement>(".cursor")!;
            cursor.style.transform =
              "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
            cursor.style.opacity = (e.target as Element).closest(
              "button,input,canvas",
            )
              ? "0"
              : "1";
          };
          window.addEventListener("keydown", key);
          window.addEventListener("hashchange", hash);
          if (wide) window.addEventListener("pointermove", pointer);
          const raf = requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            lenis?.resize();
            go.current(startIndex, true);
            if (!wide) vertical();
          });
          return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", pointer);
            window.removeEventListener("scroll", vertical);
            window.removeEventListener("keydown", key);
            window.removeEventListener("hashchange", hash);
            gsap.ticker.remove(tick);
            lenis?.destroy();
          };
        },
      );
      return () => mm.revert();
    },
    { dependencies: [he, reduced], revertOnUpdate: true },
  );
  const jump = (i: number) => go.current(i);
  return (
    <>
      <div className="loader mono" aria-hidden="true">
        0%
      </div>
      <div className="cursor" aria-hidden="true" />
      <header>
        <button className="brand" onClick={() => jump(0)}>
          <img
            width="36"
            height="36"
            src={import.meta.env.BASE_URL + "signal.svg"}
            alt=""
          />
          {he ? "רמזור שקט" : "Quiet Traffic Light"}
        </button>
        <span className="meta mono">
          {he ? "מערכות ספרתיות" : "Digital Systems"} <span>/</span> 2026
        </span>
        <div className="flex items-center">
          <div className="languages mono" dir="ltr">
            {["EN", "HE"].map((l, i) => (
              <button
                key={l}
                aria-pressed={he === !!i}
                onClick={() => {
                  if (he !== !!i) {
                    restore.current = current.current;
                    lang(!!i);
                  }
                }}
              >
                {l}
              </button>
            ))}
          </div>
          <Action he={he} go={() => jump(5)} reduced={reduced} />
        </div>
      </header>
      <main className="panorama">
        <div className="track">
          {[null, Problem, Idea, Path, Hardware, Results].map((Content, i) => (
            <section
              key={ids[i]}
              aria-label={names[i]}
              className={i === 0 || i === 3 ? ids[i] : "chapter-" + i}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible") && i !== current.current)
                  go.current(i, true);
              }}
            >
              <div className="inside" key={String(he)}>
                <div className="label mono">
                  <bdi>
                    {he ? "פרק " : "CH."}0{i + 1}
                  </bdi>{" "}
                  / {names[i]}
                </div>
                {Content ? (
                  <Content he={he} />
                ) : (
                  <>
                    <h1 className="max-w-5xl">
                      <span className="line">
                        <span>{he ? "רמזור" : "Quiet"}</span>
                      </span>
                      <span className="line">
                        <span>
                          {he ? "שקט" : "Traffic Light"}
                          <em>.</em>
                        </span>
                      </span>
                    </h1>
                    <p>
                      {he
                        ? "מערכת FPGA ששומעת את הכיתה, לא את המרצה."
                        : "An FPGA that hears the class, not the lecturer."}
                    </p>
                    <button className="explore mono" onClick={() => jump(1)}>
                      <span>
                        <ArrowRightIcon size={23} />
                      </span>
                      {he ? "גללו להמשך" : "Scroll to explore"}
                    </button>
                  </>
                )}
              </div>
              {!i && <Hero he={he} active={active === 0} reduced={reduced} />}
            </section>
          ))}
        </div>
      </main>
      <nav aria-label={he ? "פרקים" : "Chapters"}>
        <div className="progress" />
        {names.map((n, i) => (
          <button
            key={i}
            onClick={() => jump(i)}
            aria-current={active === i ? "step" : undefined}
          >
            <span className="mono">0{i + 1}</span>
            <span className="max-md:sr-only">{n}</span>
          </button>
        ))}
        <div className="arrows">
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={
                d === 1 ? (he ? "הבא" : "Next") : he ? "הקודם" : "Previous"
              }
              disabled={active + d < 0 || active + d > 5}
              onClick={() => jump(active + d)}
            >
              {d === 1 ? <ArrowRightIcon /> : <ArrowLeftIcon />}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
