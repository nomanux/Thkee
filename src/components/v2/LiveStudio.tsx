// Landing v2 copy of components/LiveStudio.tsx. Edit freely: the live landing page does not use this file.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  ChartHistogramIcon,
  ComputerScreenShareIcon,
  Cursor01Icon,
  Eraser01Icon,
  HandIcon,
  Message01Icon,
  Mic01Icon,
  PenTool02Icon,
  PlayCircleIcon,
  RecordIcon,
  ShapesIcon,
  TextFontIcon,
  Tick02Icon,
  UserCheck01Icon,
  Video01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../../fonts";
import { useApp } from "../../store";

type StepId = "board" | "poll" | "hands" | "wrap";

// One real class, told in four moments. Each moment changes what the studio mock shows.
const steps: { id: StepId; minute: string; title: string; body: string }[] = [
  { id: "board", minute: "Min 05", title: "Explain it on the whiteboard", body: "Draw, write or share your screen. Students watch the idea take shape as you draw it." },
  { id: "poll", minute: "Min 20", title: "Check who is following", body: "Ask a quick poll question. Answers come in live, so you know when to move on and when to slow down." },
  { id: "hands", minute: "Min 35", title: "Take questions in order", body: "Students raise a hand instead of talking over each other. Bring the next person on mic with one click." },
  { id: "wrap", minute: "Min 60", title: "End class, nothing to upload", body: "The recording goes into the course and attendance is marked for you. Anyone who missed class catches up later." },
];

const STEP_MS = 6500;

// Colour wheel for the whiteboard sketch. Angles run clockwise from the top.
const CX = 130;
const CY = 100;
const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)].map((n) => n.toFixed(2));
};
const segment = (i: number) => {
  const a0 = i * 30 - 14;
  const a1 = i * 30 + 14;
  const [x0, y0] = point(78, a0);
  const [x1, y1] = point(78, a1);
  const [x2, y2] = point(32, a1);
  const [x3, y3] = point(32, a0);
  return `M${x0} ${y0} A78 78 0 0 1 ${x1} ${y1} L${x2} ${y2} A32 32 0 0 0 ${x3} ${y3} Z`;
};
const [splitX0, splitY0] = point(94, 285);
const [splitX1, splitY1] = point(94, 105);

const people = [
  { initials: "AK", tone: "bg-sky-500" },
  { initials: "JT", tone: "bg-amber-500" },
  { initials: "SR", tone: "bg-rose-500" },
  { initials: "RH", tone: "bg-emerald-600" },
];

const pollOptions = [
  { label: "Teal", swatch: "bg-teal-500", value: 68, correct: true },
  { label: "Orange", swatch: "bg-orange-500", value: 14, correct: false },
  { label: "Red", swatch: "bg-red-500", value: 11, correct: false },
  { label: "Yellow", swatch: "bg-yellow-400", value: 7, correct: false },
];

const hands = [
  { name: "Aman K.", initials: "AK", tone: "bg-sky-500", wait: "1m" },
  { name: "Sofia R.", initials: "SR", tone: "bg-rose-500", wait: "40s" },
  { name: "Junko T.", initials: "JT", tone: "bg-amber-500", wait: "12s" },
];

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Whiteboard() {
  return (
    <svg viewBox="0 0 260 200" className="size-full" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <motion.path
          key={i}
          d={segment(i)}
          fill={`hsl(${i * 30} 72% 56%)`}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + i * 0.07, duration: 0.3 }}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
        />
      ))}
      <motion.line
        x1={splitX0}
        y1={splitY0}
        x2={splitX1}
        y2={splitY1}
        stroke="#0f172a"
        strokeWidth="2"
        strokeDasharray="5 5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.2, duration: 0.7 }}
      />
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.8 }}>
        <text x="206" y="26" fill="#c2410c" fontSize="15" fontStyle="italic" fontWeight="600">
          warm
        </text>
        <path d="M214 32 C 216 44, 210 52, 200 56" stroke="#c2410c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M200 56 l6 -1 M200 56 l2 -6" stroke="#c2410c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <text x="16" y="186" fill="#0f766e" fontSize="15" fontStyle="italic" fontWeight="600">
          cool
        </text>
        <path d="M34 172 C 36 160, 46 152, 58 150" stroke="#0f766e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M58 150 l-6 -1 M58 150 l-3 5" stroke="#0f766e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}

function ToolButton({ icon, label, active, onClick, badge }: { icon: IconSvgElement; label: string; active?: boolean; onClick?: () => void; badge?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`relative flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${active ? "bg-primary-600 text-white ring-2 ring-primary-400/60" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
    >
      <HugeiconsIcon icon={icon} size={18} strokeWidth={1.8} />
      {badge && <span className={`absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-secondary-500 text-10 text-slate-900 ${fontSemi}`}>{badge}</span>}
    </button>
  );
}

function Studio({ active, onPick }: { active: StepId; onPick: (id: StepId) => void }) {
  const [seconds, setSeconds] = useState(24 * 60 + 18);
  const ended = active === "wrap";

  useEffect(() => {
    if (ended) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [ended]);

  const card = "absolute inset-x-3 bottom-3 rounded-2xl bg-white p-4 shadow-popover sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-64";
  const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 }, transition: { duration: 0.25 } };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {ended ? (
            <span className={`shrink-0 rounded-md bg-white/10 px-2 py-0.5 text-11 uppercase tracking-wider text-slate-300 ${fontSemi}`}>Ended</span>
          ) : (
            <span className={`flex shrink-0 items-center gap-1.5 rounded-md bg-red-500 px-2 py-0.5 text-11 uppercase tracking-wider text-white ${fontSemi}`}>
              <span className="size-1.5 animate-pulse rounded-full bg-white" />
              Live
            </span>
          )}
          <p className={`m-0 truncate text-sm text-white ${fontSemi}`}>
            Colour Theory 101 <span className={`hidden text-slate-400 sm:inline ${fontRegular}`}>· Warm and cool colours</span>
          </p>
        </div>
        <div className={`flex shrink-0 items-center gap-3 text-xs text-slate-400 ${fontMedium}`}>
          <span className="flex items-center gap-1.5 tabular-nums">
            <HugeiconsIcon icon={RecordIcon} size={14} className={ended ? "text-slate-500" : "text-red-400"} />
            {ended ? "58:04" : clock(seconds)}
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <HugeiconsIcon icon={ViewIcon} size={14} />
            42
          </span>
        </div>
      </div>

      <div className="flex">
        {/* Stage: the teacher's whiteboard */}
        <div className="board-dots relative h-76 min-w-0 flex-1 overflow-hidden bg-slate-50 sm:h-100">
          {/* Drawing tools */}
          <div className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-card sm:flex">
            {[Cursor01Icon, PenTool02Icon, ShapesIcon, TextFontIcon, Eraser01Icon].map((icon, i) => (
              <span key={i} className={`flex size-8 items-center justify-center rounded-lg ${i === 1 ? "bg-primary-100 text-primary-700" : "text-slate-500"}`}>
                <HugeiconsIcon icon={icon} size={16} strokeWidth={1.8} />
              </span>
            ))}
            <span className="my-1 h-px w-5 bg-slate-200" />
            {["bg-slate-900", "bg-orange-600", "bg-teal-600"].map((c, i) => (
              <span key={c} className={`size-4 rounded-full ${c} ${i === 0 ? "ring-2 ring-slate-300 ring-offset-1" : ""}`} />
            ))}
          </div>

          {/* The sketch */}
          <div className="absolute inset-x-4 top-4 h-52 sm:inset-y-6 sm:left-14 sm:right-48 sm:h-auto">
            <Whiteboard />
          </div>

          {/* Teacher's own cursor, a small sign someone is drawing right now */}
          <motion.div
            className="absolute left-2/3 top-14 hidden items-start gap-1 sm:flex"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1, x: [0, -14, -6], y: [0, 10, 4] }}
            viewport={{ once: true }}
            transition={{ delay: 2, duration: 1.6 }}
            aria-hidden="true"
          >
            <HugeiconsIcon icon={Cursor01Icon} size={16} className="fill-primary-700 text-primary-700" />
            <span className={`mt-3 rounded-md bg-primary-700 px-1.5 py-0.5 text-10 text-white ${fontSemi}`}>Lina</span>
          </motion.div>

          {/* Lesson plan on a sticky note */}
          <div className={`absolute right-4 top-24 hidden w-40 rotate-2 bg-secondary-200 p-3 shadow-card transition-opacity sm:block ${active === "board" ? "opacity-100" : "opacity-0"}`}>
            <p className={`m-0 text-xs uppercase tracking-wider text-secondary-900 ${fontSemi}`}>Today</p>
            <p className={`m-0 mt-1.5 text-13 leading-5 text-slate-800 ${fontMedium}`}>
              <span className="line-through decoration-slate-500">1. Hue and value</span>
              <br />
              2. Warm vs cool
              <br />
              3. Simple palettes
            </p>
          </div>

          {/* Teacher camera */}
          <div className={`absolute right-3 top-3 hidden h-18 w-26 overflow-hidden rounded-xl bg-gradient-to-br from-primary-600 to-primary-900 ring-2 ring-white transition-opacity sm:block ${active === "board" ? "opacity-0" : "opacity-100"}`}>
            <span className={`absolute inset-0 flex items-center justify-center text-lg text-white/90 ${fontSemi}`}>LN</span>
            <span className={`absolute bottom-1 left-1.5 flex items-center gap-1 text-10 text-white ${fontMedium}`}>
              <HugeiconsIcon icon={Mic01Icon} size={10} />
              Lina (you)
            </span>
          </div>

          <AnimatePresence mode="wait">
            {active === "poll" && (
              <motion.div key="poll" {...fade} className={card}>
                <div className="flex items-center justify-between">
                  <p className={`m-0 text-11 uppercase tracking-wider text-primary-700 ${fontSemi}`}>Live poll</p>
                  <p className={`m-0 text-11 text-slate-400 ${fontMedium}`}>31 of 42 answered</p>
                </div>
                <p className={`m-0 mt-1.5 text-sm text-slate-900 ${fontSemi}`}>Which one is a cool colour?</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {pollOptions.map((o, i) => (
                    <li key={o.label}>
                      <div className={`flex items-center justify-between text-xs ${o.correct ? "text-slate-900" : "text-slate-500"} ${fontMedium}`}>
                        <span className="flex items-center gap-1.5">
                          <span className={`size-2.5 rounded-full ${o.swatch}`} />
                          {o.label}
                          {o.correct && <HugeiconsIcon icon={Tick02Icon} size={12} className="text-primary-600" />}
                        </span>
                        <span className="tabular-nums">{o.value}%</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          className={`h-full rounded-full ${o.correct ? "bg-primary-600" : "bg-slate-300"}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${o.value}%` }}
                          transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {active === "hands" && (
              <motion.div key="hands" {...fade} className={card}>
                <div className="flex items-center justify-between">
                  <p className={`m-0 text-sm text-slate-900 ${fontSemi}`}>Raised hands</p>
                  <span className={`rounded-full bg-secondary-100 px-2 py-0.5 text-11 text-secondary-800 ${fontSemi}`}>3 waiting</span>
                </div>
                <ul className="mt-3 flex flex-col gap-2">
                  {hands.map((h, i) => (
                    <motion.li key={h.name} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }} className="flex items-center gap-2.5">
                      <span className={`flex size-7 items-center justify-center rounded-full text-10 text-white ${h.tone} ${fontSemi}`}>{h.initials}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-13 leading-4 text-slate-800 ${fontMedium}`}>{h.name}</span>
                        <span className={`block text-11 text-slate-400 ${fontRegular}`}>Waiting {h.wait}</span>
                      </span>
                      {i === 0 ? (
                        <span className={`rounded-md bg-primary-700 px-2 py-1 text-11 text-white ${fontSemi}`}>Bring on mic</span>
                      ) : (
                        <span className={`text-11 text-slate-400 ${fontMedium}`}>#{i + 1}</span>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}

            {active === "wrap" && (
              <motion.div key="wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
                <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-72 rounded-2xl bg-white p-5 shadow-popover">
                  <p className={`m-0 text-xs text-slate-400 ${fontMedium}`}>Class ended · 58 min</p>
                  <p className={`m-0 mt-1 text-base text-slate-900 ${fontSemi}`}>All saved to your course</p>
                  <ul className="mt-4 flex flex-col gap-3">
                    {[
                      { icon: PlayCircleIcon, title: "Recording", note: "Added to Lesson 4" },
                      { icon: UserCheck01Icon, title: "Attendance", note: "39 of 42 attended" },
                      { icon: Message01Icon, title: "Chat and poll results", note: "Kept with the recording" },
                    ].map((r, i) => (
                      <motion.li key={r.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.15 }} className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                          <HugeiconsIcon icon={r.icon} size={16} strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-13 leading-4.5 text-slate-800 ${fontMedium}`}>{r.title}</span>
                          <span className={`block text-xs text-slate-500 ${fontRegular}`}>{r.note}</span>
                        </span>
                        <HugeiconsIcon icon={Tick02Icon} size={16} className="text-primary-600" />
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Chat */}
        <div className="hidden w-52 shrink-0 flex-col border-l border-white/10 md:flex">
          <div className="flex items-center justify-between px-4 py-3">
            <p className={`m-0 text-sm text-white ${fontSemi}`}>Chat</p>
            <div className="flex items-center">
              {people.map((p) => (
                <span key={p.initials} className={`-ml-1 flex size-6 first:ml-0 items-center justify-center rounded-full text-10 text-white ring-2 ring-slate-900 ${p.tone} ${fontSemi}`}>
                  {p.initials}
                </span>
              ))}
              <span className={`ml-1.5 text-11 text-slate-400 ${fontMedium}`}>+38</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3 px-4 pb-3">
            {[
              { name: "Aman", text: "Is brown warm or cool?" },
              { name: "Junko", text: "Warm I think, it's a dark orange" },
              { name: "Sofia", text: "Will the recording be up later?" },
            ].map((m) => (
              <div key={m.name}>
                <p className={`m-0 text-11 text-slate-500 ${fontSemi}`}>{m.name}</p>
                <p className={`m-0 mt-0.5 text-13 leading-5 text-slate-200 ${fontRegular}`}>{m.text}</p>
              </div>
            ))}
            <div className="ml-auto max-w-48 rounded-xl rounded-br-sm bg-primary-700 px-3 py-2">
              <p className={`m-0 text-13 leading-5 text-white ${fontRegular}`}>Yes, it saves to Lesson 4 after class</p>
            </div>
            <p className={`m-0 mt-auto flex items-center gap-1.5 text-11 text-slate-500 ${fontRegular}`}>
              <span className="flex gap-0.5">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-1 animate-bounce rounded-full bg-slate-500" style={{ animationDelay: `${d * 150}ms` }} />
                ))}
              </span>
              Rafi is typing
            </p>
          </div>
          <div className="border-t border-white/10 px-4 py-3">
            <p className={`m-0 rounded-lg bg-white/5 px-3 py-2 text-13 text-slate-500 ${fontRegular}`}>Message the class</p>
          </div>
        </div>
      </div>

      {/* Controls. The highlighted tool matches the moment picked on the right. */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-1.5">
          <ToolButton icon={Mic01Icon} label="Microphone" />
          <ToolButton icon={Video01Icon} label="Camera" />
          <span className="hidden sm:block">
            <ToolButton icon={ComputerScreenShareIcon} label="Share screen" />
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <ToolButton icon={PenTool02Icon} label="Whiteboard" active={active === "board"} onClick={() => onPick("board")} />
          <ToolButton icon={ChartHistogramIcon} label="Poll" active={active === "poll"} onClick={() => onPick("poll")} />
          <ToolButton icon={HandIcon} label="Raised hands" active={active === "hands"} onClick={() => onPick("hands")} badge="3" />
        </div>
        <button
          type="button"
          onClick={() => onPick("wrap")}
          className={`h-9 rounded-lg px-3 text-13 text-white transition-colors ${active === "wrap" ? "bg-red-600 ring-2 ring-red-400/60" : "bg-red-500 hover:bg-red-600"} ${fontSemi}`}
        >
          End class
        </button>
      </div>
    </div>
  );
}

export default function LiveStudio() {
  const { setOverlay } = useApp();
  const [active, setActive] = useState<StepId>("board");
  const [picked, setPicked] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.45 });
  const reduce = useReducedMotion();
  const autoPlay = inView && !picked && !reduce;
  const activeIndex = steps.findIndex((s) => s.id === active);

  const pick = (id: StepId) => {
    setPicked(true);
    setActive(id);
  };
  const next = () => setActive(steps[(activeIndex + 1) % steps.length].id);

  return (
    <section ref={ref} className="relative w-full overflow-hidden bg-slate-25 px-4 py-16 md:px-8 xl:py-24">
      <div className="mx-auto grid w-full max-w-330 grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <Studio active={active} onPick={pick} />
          <p className={`m-0 mt-3 text-center text-xs text-slate-400 lg:hidden ${fontRegular}`}>Tap the tools to try them.</p>
        </div>

        <div className="order-1 flex flex-col lg:order-2 lg:col-span-5">
          <span className={`flex w-fit items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs uppercase tracking-widest text-red-600 ${fontSemi}`}>
            <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
            Live Studio
          </span>
          <h2 className={`m-0 mt-4 text-34 leading-tight tracking-tight text-slate-900 md:text-44 ${fontHeading}`}>
            A live class that feels like a{" "}
            <span className="relative whitespace-nowrap">
              real one.
              <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-secondary-500">
                <path d="M3 8 C 45 2, 90 3, 115 6 S 172 11, 197 4" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h2>
          <p className={`m-0 mt-4 max-w-120 text-base leading-6.5 text-slate-600 ${fontRegular}`}>
            Live Studio is made for lessons, not meetings. It runs in the browser, so students join from a link. Here is one hour of class, start to finish.
          </p>

          <ol className="relative mt-8 flex flex-col gap-1">
            <span aria-hidden="true" className="absolute bottom-6 left-4.5 top-6 w-px bg-slate-200" />
            {steps.map((s, i) => {
              const isActive = s.id === active;
              const done = i < activeIndex;
              return (
                <li key={s.id} className="relative">
                  <button
                    type="button"
                    onClick={() => pick(s.id)}
                    aria-current={isActive ? "step" : undefined}
                    className={`flex w-full gap-4 rounded-2xl p-2 pr-4 text-left transition-colors ${isActive ? "bg-white shadow-card" : "hover:bg-white/70"}`}
                  >
                    <span
                      className={`relative z-10 flex size-5 shrink-0 translate-x-2 translate-y-3 items-center justify-center rounded-full border-2 transition-colors ${
                        isActive ? "border-primary-700 bg-primary-700" : done ? "border-primary-300 bg-primary-100" : "border-slate-300 bg-slate-25"
                      }`}
                    >
                      {done && <HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={2.5} className="text-primary-700" />}
                      {isActive && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="ml-2 min-w-0 flex-1 py-2">
                      <span className={`block text-11 uppercase tracking-wider ${isActive ? "text-primary-700" : "text-slate-400"} ${fontSemi}`}>{s.minute}</span>
                      <span className={`mt-0.5 block text-base leading-5.5 ${isActive ? "text-slate-900" : "text-slate-600"} ${fontSemi}`}>{s.title}</span>
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.span
                            className="block overflow-hidden"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                          >
                            <span className={`mt-1 block text-sm leading-5.5 text-slate-500 ${fontRegular}`}>{s.body}</span>
                            {autoPlay && (
                              <span className="mt-3 block h-0.5 overflow-hidden rounded-full bg-slate-100">
                                <motion.span
                                  key={s.id}
                                  className="block h-full bg-primary-600"
                                  initial={{ width: "0%" }}
                                  animate={{ width: "100%" }}
                                  transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                                  onAnimationComplete={next}
                                />
                              </span>
                            )}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setOverlay({ type: "catalog", liveOnly: true })}
              className={`group flex h-12.5 items-center gap-2 rounded-full bg-slate-900 pl-6 pr-1.5 text-15 text-white shadow-2xl transition hover:bg-slate-800 ${fontSemi}`}
            >
              See live classes
              <span className="flex size-9.5 items-center justify-center rounded-full bg-secondary-500 text-slate-900 transition group-hover:translate-x-0.5">
                <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
              </span>
            </button>
            <span className={`text-13 text-slate-500 ${fontRegular}`}>No app to install.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
