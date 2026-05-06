import { useState, useEffect, useRef } from "react";

// ── Brand ──────────────────────────────────────────────────────────────────
const BLUE   = "#0A2443";
const CYBER  = "#0055FF";
const YELLOW = "#FFB706";

// ── Pro scenarios ──────────────────────────────────────────────────────────
const PROS = [
  {
    id: "marcus",
    name: "Marcus",
    program: "Foundations",
    programColor: "#2E7D52",
    programBg: "#F0FFF4",
    tag: "FOUNDATIONS",
    day: 19,
    urgencyLabel: "HIGH",
    urgencyColor: "#92600A",
    urgencyBg: "#FFF8E6",
    urgencyBorder: "#FFE08A",
    urgencyNote: "19 days in. No engagement. Billing issue. The 30 day window is closing.",
    situation: "Marcus enrolled 19 days ago. He has not attended his kickoff call and has not logged into the platform once. You called twice and texted once — no response. His billing card was declined yesterday.",
    prompt: "What is your first move and why? Walk us through your exact outreach plan for today. What does your communication look like, what channel do you use, and at what point do you escalate — and to whom?",
  },
  {
    id: "sandra",
    name: "Sandra",
    program: "Group Plus",
    programColor: "#0055FF",
    programBg: "#EBF5FF",
    tag: "GROUP PLUS  TOP ELITE",
    day: 12,
    urgencyLabel: "CRITICAL",
    urgencyColor: "#742A2A",
    urgencyBg: "#FFF5F5",
    urgencyBorder: "#FC8181",
    urgencyNote: "Her first group session is tomorrow at 10am. This is a live churn moment.",
    situation: 'Sandra enrolled 12 days ago. She attended her kickoff call last week and her first group session is tomorrow at 10am. At 9pm tonight she texted: "Hey, I need to cancel. My husband thinks we jumped into this too fast. Can you process that?"',
    prompt: "It is 9pm. What do you do right now? Walk us through your exact response to her text. Then tell us what you plan to say when you get her on a call. What is your goal and how do you handle it when she pushes back?",
  },
  {
    id: "darnell",
    name: "Darnell",
    program: "Industry Mastermind",
    programColor: "#FFB706",
    programBg: "#FFF8E6",
    tag: "INDUSTRY MASTERMIND  TOP ELITE",
    day: 180,
    urgencyLabel: "DELICATE",
    urgencyColor: "#003ACC",
    urgencyBg: "#EBF5FF",
    urgencyBorder: "#BEE3F8",
    urgencyNote: "Elite member. Presenting Thursday. The relationship matters as much as the invoice.",
    situation: "Darnell is a top performer who has been in the Industry Mastermind for 6 months. His renewal invoice is 45 days past due. He has not responded to two emails. He is presenting at this Thursday's session in 48 hours.",
    prompt: "How do you approach Darnell differently than Marcus or Sandra? What channel do you use and why? How do you bring up the invoice without damaging an elite relationship? What is your plan for Thursday if he still has not responded by then?",
  },
];

// ── Self score dimensions ──────────────────────────────────────────────────
const DIMS = [
  { label: "Triage order",          sub: "How confident are you in how you prioritized the three Pros?" },
  { label: "Sandra response",       sub: "How well do you think you handled the live churn scenario?" },
  { label: "Darnell approach",      sub: "How clearly did you navigate the relationship vs invoice tension?" },
  { label: "Time management",       sub: "How well did you use the 12 minutes?" },
  { label: "Honest self awareness", sub: "How truthful were you with yourself in this exercise?" },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function Inner({ children, narrow = false }) {
  return (
    <div style={{ maxWidth: narrow ? 680 : 860, margin: "0 auto", padding: "0 1.5rem" }}>
      {children}
    </div>
  );
}

function Eyebrow({ children, color = CYBER }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>
      {children}
    </div>
  );
}

function Tag({ children, bg, color, border }) {
  return (
    <span style={{ display: "inline-block", background: bg, border: `1px solid ${border}`, color, borderRadius: 100, padding: "3px 10px", fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
      {children}
    </span>
  );
}

// ── Timer ──────────────────────────────────────────────────────────────────
function Timer({ totalSeconds, onExpire }) {
  const [rem, setRem] = useState(totalSeconds);
  const ref = useRef();

  useEffect(() => {
    ref.current = setInterval(() => {
      setRem(p => {
        if (p <= 1) { clearInterval(ref.current); onExpire(); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(ref.current);
  }, []);

  const mins = Math.floor(rem / 60);
  const secs = rem % 60;
  const pct  = (rem / totalSeconds) * 100;
  const low  = rem < 120;

  return (
    <div style={{ background: low ? "#FFF5F5" : "#F7F9FC", border: `1px solid ${low ? "#FC8181" : "#E2E8F0"}`, borderRadius: 14, padding: "1rem 1.25rem", marginBottom: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: low ? "#742A2A" : "#718096", letterSpacing: "0.08em" }}>
          TIME REMAINING
        </div>
        <div style={{ fontSize: 30, fontWeight: 800, color: low ? "#E53E3E" : BLUE, fontFamily: "monospace" }}>
          {mins}:{secs.toString().padStart(2, "0")}
        </div>
      </div>
      <div style={{ height: 6, background: "#E2E8F0", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: low ? "#E53E3E" : `linear-gradient(90deg,${YELLOW},${CYBER})`, transition: "width 1s linear", borderRadius: 3 }} />
      </div>
      {low && <div style={{ fontSize: 12, color: "#E53E3E", fontWeight: 700, marginTop: 6 }}>Under 2 minutes — wrap up your responses.</div>}
    </div>
  );
}

// ── Pro card ───────────────────────────────────────────────────────────────
function ProCard({ pro, value, onChange, locked }) {
  const charOk = value.trim().length >= 60;
  return (
    <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
      {/* Header */}
      <div style={{ borderTop: `3px solid ${pro.programColor}`, background: pro.programBg, padding: "1.25rem 1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
          <div>
            <Tag bg={pro.programBg} color={pro.programColor} border={pro.programColor}>{pro.tag}</Tag>
            <div style={{ fontSize: 24, fontWeight: 800, color: BLUE, marginTop: 6 }}>{pro.name}</div>
            <div style={{ fontSize: 13, color: "#4A5568", marginTop: 2 }}>{pro.program} &nbsp;·&nbsp; Day {pro.day}</div>
          </div>
          <div style={{ background: pro.urgencyBg, border: `1px solid ${pro.urgencyBorder}`, borderRadius: 10, padding: "8px 12px", maxWidth: 240 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: pro.urgencyColor, letterSpacing: "0.08em", marginBottom: 3 }}>{pro.urgencyLabel}</div>
            <div style={{ fontSize: 12, color: pro.urgencyColor, lineHeight: 1.5 }}>{pro.urgencyNote}</div>
          </div>
        </div>
      </div>

      {/* Situation + response */}
      <div style={{ padding: "1.25rem 1.5rem" }}>
        <div style={{ fontSize: 14, color: "#333", lineHeight: 1.75, background: "#F7F9FC", borderRadius: 10, padding: "1rem 1.1rem", marginBottom: "1.1rem" }}>
          {pro.situation}
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: BLUE, marginBottom: 4 }}>
          Your response <span style={{ color: CYBER }}>*</span>
        </div>
        <div style={{ fontSize: 12, color: "#718096", marginBottom: 8, lineHeight: 1.6 }}>{pro.prompt}</div>
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={locked}
          rows={6}
          placeholder="Write your response here..."
          style={{
            width: "100%", borderRadius: 10,
            border: `1.5px solid ${charOk ? CYBER : "#CBD5E0"}`,
            padding: "11px 13px", fontSize: 13, resize: "vertical", outline: "none",
            color: BLUE, background: locked ? "#F7F9FC" : "#fff",
            lineHeight: 1.65, transition: "border-color 0.2s"
          }}
        />
        <div style={{ fontSize: 11, fontWeight: 600, color: charOk ? "#2E7D52" : "#FC8181", marginTop: 4 }}>
          {charOk ? `${value.trim().length} characters` : `${60 - value.trim().length} more characters needed`}
        </div>
      </div>
    </div>
  );
}

// ── Self score ─────────────────────────────────────────────────────────────
function SelfScore({ scores, setScores }) {
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const high = avg >= 4;
  const mid  = avg >= 3 && avg < 4;

  const verdictBg     = high ? "#F0FFF4" : mid ? "#FFF8E6" : "#EBF5FF";
  const verdictBorder = high ? "#9AE6B4" : mid ? "#FFE08A" : "#BEE3F8";
  const verdictColor  = high ? "#22543D" : mid ? "#92600A" : "#003ACC";
  const verdictText   = high
    ? "Strong self awareness. That is exactly what this role needs."
    : mid
    ? "Honest assessment. Your manager will appreciate that."
    : "Honesty here is a strength. Your manager will compare this to what they observed.";

  return (
    <div style={{ background: "#F7F9FC", borderRadius: 16, padding: "2rem", border: "1px solid #E2E8F0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: "1.75rem" }}>
        <div>
          <div style={{ fontSize: 12, color: "#718096", fontWeight: 600, marginBottom: 4 }}>Your honest average</div>
          <div style={{ fontSize: 42, fontWeight: 800, color: YELLOW }}>
            {avg.toFixed(1)}<span style={{ fontSize: 18, color: "#CBD5E0" }}>/5</span>
          </div>
        </div>
        <div style={{ background: verdictBg, border: `1px solid ${verdictBorder}`, borderRadius: 12, padding: "0.9rem 1.1rem", maxWidth: 300 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: verdictColor, lineHeight: 1.5 }}>{verdictText}</div>
        </div>
      </div>

      {DIMS.map((d, i) => (
        <div key={i} style={{ marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: BLUE }}>{d.label}</span>
              <span style={{ fontSize: 11, color: "#718096", marginLeft: 8 }}>{d.sub}</span>
            </div>
            <span style={{ fontSize: 18, fontWeight: 800, color: YELLOW, minWidth: 20, textAlign: "right" }}>{scores[i]}</span>
          </div>
          <div style={{ position: "relative", height: 6, background: "#E2E8F0", borderRadius: 3, marginBottom: 4 }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: 6, borderRadius: 3, background: `linear-gradient(90deg,${YELLOW},${CYBER})`, width: `${(scores[i] / 5) * 100}%`, transition: "width 0.15s" }} />
          </div>
          <input type="range" min={1} max={5} step={1} value={scores[i]}
            onChange={e => { const n = [...scores]; n[i] = Number(e.target.value); setScores(n); }}
            style={{ width: "100%", accentColor: CYBER }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#CBD5E0", fontWeight: 600, marginTop: 2 }}>
            <span>1  not at all</span><span>5  completely</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Nav ────────────────────────────────────────────────────────────────────
function Nav({ phase }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const steps = ["Briefing", "Triage", "Self score", "Submitted"];
  const idx   = ["intro","triage","selfscore","submitted"].indexOf(phase);

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 100, background: scrolled ? "rgba(255,255,255,0.97)" : "#fff", borderBottom: "1px solid #E2E8F0", transition: "all 0.2s" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0.65rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: CYBER, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 0L14 4V10L7 14L0 10V4L7 0Z" fill="white" opacity=".9"/></svg>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: BLUE }}>Business Coaching <span style={{ color: CYBER }}>&#215;</span> HCP</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontWeight: 700,
                background: i < idx ? CYBER : i === idx ? BLUE : "#E2E8F0",
                color: i <= idx ? "#fff" : "#999"
              }}>
                {i < idx ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: i === idx ? BLUE : "#999", display: "none" /* hidden on mobile */ }}>{s}</span>
              {i < steps.length - 1 && <div style={{ width: 16, height: 1, background: i < idx ? CYBER : "#E2E8F0" }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main app ───────────────────────────────────────────────────────────────
export default function App() {
  const [phase,         setPhase]         = useState("intro");
  const [name,          setName]          = useState("");
  const [responses,     setResponses]     = useState({ marcus: "", sandra: "", darnell: "" });
  const [scores,        setScores]        = useState([3, 3, 3, 3, 3]);
  const [timerExpired,  setTimerExpired]  = useState(false);

  const allAnswered = PROS.every(p => responses[p.id].trim().length >= 60);
  const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);

  function handleSubmit() {
    const subject = encodeURIComponent(`EES Part 2 Case Study  ${name}`);
    const body = encodeURIComponent([
      `PART 2 CASE STUDY SUBMISSION`,
      `Candidate: ${name}`,
      `Submitted: ${new Date().toLocaleString()}`,
      ``,
      `MARCUS (Foundations)`,
      responses.marcus,
      ``,
      `SANDRA (Group Plus)`,
      responses.sandra,
      ``,
      `DARNELL (Industry Mastermind)`,
      responses.darnell,
      ``,
      `SELF SCORE AVERAGE: ${avg} / 5`,
      ...DIMS.map((d, i) => `${d.label}: ${scores[i]} / 5`),
    ].join("\n"));
    window.location.href = `mailto:micheal.gonzalez@housecallpro.com?subject=${subject}&body=${body}`;
    setPhase("submitted");
  }

  return (
    <div style={{ fontFamily: "'Open Sans', sans-serif", background: "#fff", minHeight: "100vh", color: BLUE }}>

      <Nav phase={phase} />

      {/* ════════════════════════════════════════════════════════ INTRO ═══ */}
      {phase === "intro" && (
        <>
          {/* Hero */}
          <div style={{ background: `linear-gradient(135deg,${BLUE} 0%,${CYBER} 100%)`, padding: "4.5rem 1.5rem 4rem" }}>
            <Inner>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,183,6,.15)", borderRadius: 100, padding: "5px 16px", marginBottom: "1.5rem", border: "1px solid rgba(255,183,6,.35)" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: YELLOW }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: YELLOW, letterSpacing: "0.08em" }}>PART 2 OF 2  CASE STUDY</span>
              </div>
              <h1 style={{ fontSize: "clamp(28px,5vw,50px)", color: "#fff", fontWeight: 800, lineHeight: 1.1, marginBottom: "1rem" }}>
                You made it to Part 2.<br /><span style={{ color: YELLOW }}>Now we see you work.</span>
              </h1>
              <p style={{ fontSize: 17, color: "rgba(255,255,255,.75)", lineHeight: 1.75, maxWidth: 560, fontWeight: 400 }}>
                You are three weeks into your role as Early Engagement & Activation Specialist. It is 8:47am on a Tuesday. You just opened Salesforce.
              </p>
            </Inner>
          </div>

          {/* Briefing */}
          <div style={{ padding: "3.5rem 1.5rem" }}>
            <Inner>
              <Eyebrow>Before you start</Eyebrow>
              <h2 style={{ fontSize: "clamp(22px,4vw,32px)", fontWeight: 800, color: BLUE, marginBottom: "0.5rem" }}>Read this carefully.</h2>
              <p style={{ fontSize: 15, color: "#4A5568", lineHeight: 1.75, marginBottom: "2rem" }}>
                You have 12 minutes to read three Pro situations and write your response to each. The timer starts the moment you click begin. When you submit, your responses go directly to your hiring manager. The live role play follows immediately after.
              </p>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginBottom: "2rem" }}>
                {[
                  ["12 min", "Total time for all 3 scenarios"],
                  ["3 Pros", "Marcus, Sandra, and Darnell"],
                  ["Live after", "Role play starts right after you submit"],
                  ["No re-do", "Timer does not pause once started"],
                ].map(([v, l]) => (
                  <div key={v} style={{ background: "#F7F9FC", borderRadius: 12, padding: "1rem", border: "1px solid #E2E8F0" }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: CYBER, marginBottom: 4 }}>{v}</div>
                    <div style={{ fontSize: 12, color: "#718096", lineHeight: 1.5 }}>{l}</div>
                  </div>
                ))}
              </div>

              {/* Programs reminder */}
              <div style={{ background: "#FFF8E6", border: "1px solid #FFE08A", borderRadius: 14, padding: "1.25rem 1.5rem", marginBottom: "2rem" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#92600A", marginBottom: 8 }}>The three programs in your book</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10 }}>
                  {[
                    { name: "Foundations", desc: "Entry level. Early stage businesses. High empathy required.", color: "#2E7D52", bg: "#F0FFF4" },
                    { name: "Group Plus", desc: "Top elite product. Certified Business Coaches. Zero tolerance for dropped balls.", color: CYBER, bg: "#EBF5FF" },
                    { name: "Industry Mastermind", desc: "Top elite product. Curated peer advisory board. Precision and discretion required.", color: "#92600A", bg: "#FFF8E6" },
                  ].map(p => (
                    <div key={p.name} style={{ background: p.bg, borderRadius: 8, padding: "0.75rem 0.9rem", borderLeft: `3px solid ${p.color}` }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: p.color, marginBottom: 3 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: "#444", lineHeight: 1.5 }}>{p.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Name input */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: BLUE, marginBottom: 6 }}>
                  Your name <span style={{ color: CYBER }}>*</span>
                </label>
                <input
                  type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="First and last name"
                  style={{ width: "100%", maxWidth: 420, borderRadius: 10, border: `1.5px solid ${name.trim() ? CYBER : "#CBD5E0"}`, padding: "12px 14px", fontSize: 15, outline: "none", color: BLUE }}
                />
              </div>

              <button
                onClick={() => name.trim() && setPhase("triage")}
                style={{ background: name.trim() ? YELLOW : "#CBD5E0", color: name.trim() ? BLUE : "#fff", padding: "14px 36px", borderRadius: 100, fontSize: 15, fontWeight: 800, border: "none", cursor: name.trim() ? "pointer" : "not-allowed", letterSpacing: "0.01em" }}>
                I am ready — start the timer
              </button>
              {!name.trim() && <div style={{ fontSize: 12, color: "#718096", marginTop: 8 }}>Enter your name to begin.</div>}
            </Inner>
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════════════════ TRIAGE ═══ */}
      {phase === "triage" && (
        <div style={{ padding: "2rem 1.5rem 4rem" }}>
          <Inner>
            <Eyebrow>Your book — Tuesday 8:47am</Eyebrow>
            <h2 style={{ fontSize: "clamp(22px,4vw,32px)", fontWeight: 800, color: BLUE, marginBottom: 8 }}>Three Pros. One morning. What do you do?</h2>
            <p style={{ fontSize: 14, color: "#4A5568", lineHeight: 1.7, marginBottom: "1.5rem" }}>
              Read each situation carefully and write your response. You have 12 minutes total. Be specific — your hiring manager is reading every word.
            </p>

            <Timer totalSeconds={720} onExpire={() => { setTimerExpired(true); setPhase("selfscore"); }} />

            {PROS.map(pro => (
              <ProCard
                key={pro.id}
                pro={pro}
                value={responses[pro.id]}
                onChange={v => setResponses(p => ({ ...p, [pro.id]: v }))}
                locked={false}
              />
            ))}

            <div style={{ marginTop: "1.75rem" }}>
              <button
                onClick={() => allAnswered && setPhase("selfscore")}
                style={{ width: "100%", padding: "14px 0", background: allAnswered ? YELLOW : "#CBD5E0", color: allAnswered ? BLUE : "#fff", border: "none", borderRadius: 100, fontSize: 15, fontWeight: 800, cursor: allAnswered ? "pointer" : "not-allowed" }}>
                I am done — score yourself
              </button>
              {!allAnswered && (
                <div style={{ textAlign: "center", fontSize: 12, color: "#718096", marginTop: 8 }}>
                  Complete all three responses (60+ characters each) to continue.
                </div>
              )}
            </div>
          </Inner>
        </div>
      )}

      {/* ══════════════════════════════════════════════════ SELF SCORE ═══ */}
      {phase === "selfscore" && (
        <div style={{ padding: "2rem 1.5rem 4rem" }}>
          <Inner narrow>
            {timerExpired && (
              <div style={{ background: "#FFF5F5", border: "1px solid #FC8181", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: "1.5rem" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#742A2A", marginBottom: 4 }}>Time is up</div>
                <div style={{ fontSize: 13, color: "#742A2A" }}>Your responses are captured. Complete the self score and submit.</div>
              </div>
            )}

            <Eyebrow>Almost done</Eyebrow>
            <h2 style={{ fontSize: "clamp(22px,4vw,32px)", fontWeight: 800, color: BLUE, marginBottom: 8 }}>How do you think you did?</h2>
            <p style={{ fontSize: 14, color: "#4A5568", lineHeight: 1.75, marginBottom: "1.75rem" }}>
              No wrong answers. Your hiring manager will compare this to what they observed in your responses. Honesty here is a signal of self awareness — exactly what this role requires.
            </p>

            <SelfScore scores={scores} setScores={setScores} />

            <div style={{ marginTop: "1.5rem", background: "#EBF5FF", borderRadius: 14, padding: "1.25rem 1.5rem", border: "1px solid #BEE3F8", marginBottom: "1.5rem" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: BLUE, marginBottom: 6 }}>What happens after you submit</div>
              <div style={{ fontSize: 13, color: "#2C5282", lineHeight: 1.7 }}>
                Your responses and self score go directly to your hiring manager. The live role play begins immediately after. You will be playing yourself. Be ready — Sandra is about to call you.
              </div>
            </div>

            <button
              onClick={handleSubmit}
              style={{ width: "100%", padding: "14px 0", background: YELLOW, color: BLUE, border: "none", borderRadius: 100, fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
              Submit and begin role play
            </button>
          </Inner>
        </div>
      )}

      {/* ══════════════════════════════════════════════════ SUBMITTED ═══ */}
      {phase === "submitted" && (
        <div style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
          <Inner narrow>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✓</div>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: "#22543D", marginBottom: 12 }}>Responses submitted.</h2>
            <p style={{ fontSize: 15, color: "#276749", lineHeight: 1.75, maxWidth: 460, margin: "0 auto 2.5rem" }}>
              Your hiring manager has everything. The role play begins now.
            </p>

            <div style={{ background: "#FFF8E6", border: "1px solid #FFE08A", borderRadius: 14, padding: "1.5rem", textAlign: "left", maxWidth: 460, margin: "0 auto" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#92600A", marginBottom: 8 }}>Your role play scenario: Sandra</div>
              <div style={{ fontSize: 13, color: "#7A5010", lineHeight: 1.75 }}>
                Sandra is a Group Plus Pro. Her first group session is tomorrow at 10am. She texted at 9pm wanting to cancel because her husband pushed back on the investment. Your goal is to keep her enrolled and get her to show up tomorrow morning.
              </div>
              <div style={{ marginTop: 12, fontSize: 13, fontWeight: 700, color: "#92600A" }}>
                You are playing yourself. Sandra will call you now.
              </div>
            </div>
          </Inner>
        </div>
      )}

      {/* Footer */}
      {phase !== "submitted" && (
        <div style={{ background: `linear-gradient(135deg,${BLUE} 0%,${CYBER} 100%)`, padding: "2rem 1.5rem", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,.35)", fontWeight: 400 }}>
            Business Coaching by Housecall Pro &nbsp;·&nbsp; Part 2 of 2 &nbsp;·&nbsp; Confidential
          </div>
        </div>
      )}
    </div>
  );
}
