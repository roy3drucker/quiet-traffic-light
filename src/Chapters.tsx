import { useState } from "react";
import { FilmStripIcon } from "@phosphor-icons/react";
import { photo } from "./Hero";
type Props = { he: boolean };
export const colors = ["#30A46C", "#FFB224", "#E5484D"];
export function Wave({ red = false }: { red?: boolean }) {
  return (
    <svg viewBox="0 0 640 160" aria-hidden="true" className="wave">
      {Array.from({ length: 157 }, (_, i) => {
        const t = i / 157;
        const amp = red
          ? Math.pow(Math.sin(t * 9), 8) * 0.88 + 0.07
          : Math.sin(t * 14) ** 2 * 0.6 + 0.15;
        const h = 1 + amp * (24 + 48 * Math.sin(i * 7.897) ** 2);
        return (
          <path
            key={i}
            stroke={red ? colors[2] : "#111"}
            strokeWidth="2"
            d={"M" + (i * 4 + 6) + " " + (80 - h) + "v" + 2 * h}
          />
        );
      })}
    </svg>
  );
}
export function Problem({ he }: Props) {
  return (
    <div className="split">
      <div>
        <h2>{he ? "השורה שמאחוריי" : "The row behind me"}</h2>
        <p>
          {he
            ? "כשמדברים מאחוריי, קשה לי להתרכז בהרצאה. להסתובב ולבקש שקט באמצע השיעור זה מביך."
            : "When people talk behind me, I lose track of the lecture. Turning around to ask for quiet feels awkward."}
        </p>
        <p>
          {he
            ? "סימן על המסך יכול להעביר את הבקשה בלי לקטוע את השיעור."
            : "A light can ask for quiet without interrupting the class."}
        </p>
      </div>
      <figure className="chart parallax">
        <figcaption className="mono">
          {he ? "קול המרצה" : "Lecturer"} / 01
        </figcaption>
        <Wave />
        <figcaption className="mono">
          {he ? "שיחות מאחור" : "Conversation behind"} / 02
        </figcaption>
        <Wave red />
      </figure>
    </div>
  );
}
export function Idea({ he }: Props) {
  const states = he
    ? ["שקט", "רעש מתגבר", "נא להנמיך את הקול"]
    : ["Quiet", "Getting louder", "Please lower your voice"];
  return (
    <>
      <h2>{he ? "שני מיקרופונים. סימן אחד." : "Two mics. One signal."}</h2>
      <div className="split idea">
        <div className="micPair parallax" dir="ltr">
          <div className="flex justify-between">
            {["Front", "Rear"].map((v, i) => (
              <div key={v}>
                <div className="mic">
                  {["SD", "VDD", "GND", "SCK", "WS", "L/R"].map((n) => (
                    <small key={n}>{n}</small>
                  ))}
                  <b />
                </div>
                <span className="mono">{he ? ["קדמי", "אחורי"][i] : v}</span>
              </div>
            ))}
          </div>
          <div className="measure mono">20.3 mm</div>
        </div>
        <div>
          <p>
            {he
              ? "שני מיקרופונים מוצבים זה מאחורי זה. הלוח מפחית את קול המרצה שמגיע מלפנים ומודד את הרעש שמגיע מאחור."
              : "Two microphones sit front to back. The FPGA suppresses the lecturer’s voice from the front and measures noise from behind."}
          </p>
          <p>
            {he
              ? "המסך פונה לשורה שמאחוריי. אין צורך ללבוש דבר."
              : "The screen faces the row behind me. Nobody has to wear a thing."}
          </p>
          <ul>
            {states.map((v, i) => (
              <li key={v}>
                <i style={{ background: colors[i] }} />
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
export function Path({ he }: Props) {
  const steps = he
    ? [
        "זוג מיקרופונים",
        "עיבוד מקבילי",
        "השהיית הערוץ הקדמי",
        "הפחתת קול המרצה",
        "מדידת עוצמה",
        "השוואה לספים",
        "יציאת וידאו",
        "תצוגת רמזור",
      ]
    : [
        "Microphone pair",
        "Digital processing",
        "Delay front input",
        "Cancel front sound",
        "Measure loudness",
        "Compare levels",
        "Video output",
        "Monitor",
      ];
  const specs = [
    "2 × INMP441 · I²S",
    "DE10-Lite FPGA",
    "3 samples",
    "Rear − Front",
    "RMS / 125 ms",
    "2 thresholds",
    "VGA",
    "",
  ];
  return (
    <>
      <h2>{he ? "מסלול האות" : "Signal path"}</h2>
      <ol className="flow">
        {steps.map((s, i) => (
          <li key={s}>
            <span className="mono">0{i + 1}</span>
            <strong>{s}</strong>
            <bdi dir="ltr">
              {i === 7
                ? colors.map((c) => <i key={c} style={{ background: c }} />)
                : he
                  ? (
                      { 2: "3 דגימות", 5: "שני ספים" } as Record<number, string>
                    )[i] || specs[i]
                  : specs[i]}
            </bdi>
            {i < 7 && (
              <div className="pipe">
                <b />
              </div>
            )}
          </li>
        ))}
      </ol>
      <p>
        {he
          ? "במרווח של 20.3 מ״מ, השהיה של שלוש דגימות מיישרת את הקול שמגיע מלפנים לפני החיסור."
          : "At 20.3 mm spacing, a three-sample delay aligns sound arriving from the front before subtraction."}
      </p>
    </>
  );
}
export function Hardware({ he }: Props) {
  const [part, set] = useState(0);
  const parts = [
    "Terasic DE10-Lite",
    "2 × INMP441",
    "MB-102",
    he ? "חוטי דופונט" : "Dupont wires",
    he ? "כבל VGA" : "VGA cable",
    he ? "מסך" : "Monitor",
  ];
  const detail = he
    ? [
        "Intel MAX 10 FPGA",
        "מיקרופוני MEMS דיגיטליים · I²S",
        "מטריצה עם 830 נקודות חיבור",
        "שישה חוטי זכר–נקבה באורך 20 ס״מ",
        "מחבר וידאו בעל 15 פינים",
        "פונה לשורה האחורית",
      ]
    : [
        "Intel MAX 10 FPGA",
        "Digital MEMS microphones · I²S",
        "830-point solderless breadboard",
        "6 male–female jumpers · 20 cm",
        "15-pin video connection",
        "Faces the row behind",
      ];
  return (
    <>
      <h2>{he ? "חומרה וחיבורים" : "Hardware"}</h2>
      <div className="hardware">
        <div>
          {parts.map((p, i) => (
            <button
              className="part"
              key={i}
              onClick={() => set(i)}
              onFocus={() => set(i)}
              onMouseEnter={() => set(i)}
              aria-pressed={i === part}
            >
              <span className="mono">0{i + 1}</span>
              <bdi>{p}</bdi>
            </button>
          ))}
          <p aria-live="polite">{detail[part]}</p>
        </div>
        <figure className="parallax">
          <img
            loading="lazy"
            fetchPriority="low"
            width="650"
            height="480"
            src={photo}
            alt={
              he ? "לוח הפיתוח של טרסיק" : "Terasic DE10-Lite development board"
            }
          />
          <figcaption className="mono">Terasic / DE10-Lite</figcaption>
        </figure>
        <div>
          <table dir="ltr">
            <thead>
              <tr>
                <th>{he ? "פין JP1" : "JP1 pin"}</th>
                <th>{he ? "אות" : "Signal"}</th>
              </tr>
            </thead>
            <tbody>
              {["SCK", "WS", "SD-Front", "SD-Rear", "3.3 V", "GND"].map(
                (s, i) => (
                  <tr key={s}>
                    <td>{[1, 2, 3, 4, 29, 30][i]}</td>
                    <td>{s}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          <p>
            {he
              ? "שני המיקרופונים חולקים SCK ו־WS. לכל אחד קו SD נפרד. חברו L/R ל־GND."
              : "Share SCK and WS. Use separate SD lines. Tie both L/R pins to GND."}
          </p>
          <strong>
            {he ? "אין להשתמש בפין 11 (5V)." : "Never use pin 11 (5 V)."}
          </strong>
        </div>
      </div>
    </>
  );
}
export function Results({ he }: Props) {
  const [level, set] = useState(24);
  const state = level < 35 ? 0 : level < 70 ? 1 : 2;
  const msg = (
    he
      ? ["ירוק · שקט", "צהוב · רעש בינוני", "אדום · רועש"]
      : ["Green · Quiet", "Yellow · Moderate", "Red · Loud"]
  )[state];
  return (
    <>
      <h2>{he ? "תוצאות והדגמה" : "Results & demo"}</h2>
      <div className="split results">
        <div>
          <div className="counter" dir="ltr">
            <bdi dir="ltr">
              −<span>22</span>
            </bdi>{" "}
            <bdi>{he ? "עד" : "to"}</bdi>{" "}
            <bdi dir="ltr">
              −<span>26</span> dB
            </bdi>
          </div>
          <p>{he ? "הנחתת קול המרצה" : "Lecturer rejection"}</p>
          <div className="film mono">
            <FilmStripIcon size={25} />
            {he ? "סרטון הדגמה יתווסף בהמשך" : "Demo video coming soon"}
          </div>
        </div>
        <div className="demo">
          <div className="lights" dir="ltr">
            {colors.map((c, i) => (
              <i key={c} style={{ background: i === state ? c : "#383838" }} />
            ))}
          </div>
          <output htmlFor="noise">{msg}</output>
          <label htmlFor="noise">
            {he ? "עוצמת רעש בהדמיה" : "Simulated noise level"}{" "}
            <bdi>{level}%</bdi>
          </label>
          <input
            id="noise"
            type="range"
            value={level}
            aria-valuetext={level + "% " + msg}
            onChange={(e) => set(+e.target.value)}
          />
        </div>
      </div>
      <footer>
        {he
          ? "מערכות ספרתיות · המכללה האקדמית ספיר · 2026 · רועי דרוקר"
          : "Digital Systems · Sapir Academic College · 2026 · Roy Drucker"}
      </footer>
    </>
  );
}
