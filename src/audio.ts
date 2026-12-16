import { useCallback, useEffect, useRef, useState } from "react";
export type Signal = -1 | 0 | 1 | 2;
export function useMeter() {
  const [mode, modeSet] = useState<"idle" | "waiting" | "live">("idle");
  const [error, setError] = useState("");
  const [signal, light] = useState<Signal>(-1);
  const [level, setLevel] = useState(0);
  const [sensitivity, change] = useState(50);
  const gain = useRef(50);
  const current = useRef(0),
    cleanup = useRef(() => {});
  const stop = useCallback(() => {
    current.current++;
    cleanup.current();
    cleanup.current = () => {};
    modeSet("idle");
    light(-1);
    setLevel(0);
    setError("");
  }, []);
  useEffect(() => {
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [stop]);
  async function start() {
    stop();
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setError("המיקרופון דורש דפדפן תומך וחיבור מאובטח");
      return;
    }
    const id = current.current;
    modeSet("waiting");
    try {
      const audio = new AudioContext();
      let stream: MediaStream | undefined,
        raf = 0;
      cleanup.current = () => {
        cancelAnimationFrame(raf);
        stream?.getTracks().forEach((t) => t.stop());
        void audio.close().catch(() => {});
      };
      const resume = audio.resume();
      const input = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
        },
        video: false,
      });
      if (id !== current.current) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = input;
      await resume;
      if (id !== current.current) return;
      const track = input.getAudioTracks()[0];
      const lost = () => {
        if (id === current.current) {
          stop();
          setError("המיקרופון נותק. יש לחבר אותו ולהפעיל שוב");
        }
      };
      track.addEventListener("ended", lost, { once: true });
      const analyser = audio.createAnalyser();
      analyser.fftSize = 2048;
      audio.createMediaStreamSource(input).connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      let smoothed = 0,
        last = -Infinity,
        state: Signal = 0;
      modeSet("live");
      light(0);
      function frame(time: number) {
        if (id !== current.current) return;
        raf = requestAnimationFrame(frame);
        if (time - last < 45) return;
        last = time;
        analyser.getFloatTimeDomainData(buffer);
        let power = 0;
        for (const value of buffer) power += value * value;
        const db = 10 * Math.log10(power / buffer.length + 1e-12);
        // Map digital RMS to a relative level. Faster attack and hysteresis keep speech readable.
        const raw = Math.min(
          100,
          Math.max(0, ((db + 66 + (gain.current - 50) * 0.52) * 100) / 60),
        );
        smoothed += (raw - smoothed) * (raw > smoothed ? 0.6 : 0.16);
        state =
          smoothed >= 70
            ? 2
            : state === 2 && smoothed > 63
              ? 2
              : smoothed >= 35
                ? 1
                : state >= 1 && smoothed > 29
                  ? 1
                  : 0;
        setLevel(Math.round(smoothed));
        light(state);
      }
      raf = requestAnimationFrame(frame);
    } catch (e) {
      if (id !== current.current) return;
      stop();
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "יש לאפשר גישה למיקרופון בהגדרות האתר ולנסות שוב"
          : name === "NotFoundError"
            ? "לא נמצא מיקרופון. יש לחבר מיקרופון ולנסות שוב"
            : "לא ניתן להפעיל את המיקרופון. בדקו שהוא זמין ונסו שוב",
      );
    }
  }
  return {
    mode,
    error,
    signal,
    level,
    start,
    stop,
    sensitivity,
    adjust: (n: number) => {
      gain.current = n;
      change(n);
    },
  };
}
