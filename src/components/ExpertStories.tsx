import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, ArrowRight02Icon, QuoteDownIcon } from "@hugeicons/core-free-icons";
import type { Topic } from "../browseExperts";
import { fontBold, fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { buttonClass } from "./Button";
import { introVideo, Reel } from "./ExpertVideo";

// "Learner stories" on the Experts page, after the Design Monks "Success Stories" section, with
// what changed for each learner and a link to book an expert in the same field.

type Story = {
  name: string;
  role: string;
  colors: [string, string];
  topic: Topic;
  topicLabel: string;
  session: string;
  quote: string;
  /** Part of the quote to mark with the yellow pen. Must appear in the quote exactly. */
  highlight: string;
  before: string;
  after: string;
  /** Optional photo, e.g. "/people/omar.jpg". Initials show when there is none. */
  photo?: string;
};

// PLACEHOLDER CONTENT: swap in real learner quotes, names, photos and results before launch.
const STORIES: Story[] = [
  {
    name: "Omar Al-Harbi",
    role: "Product manager, Riyadh",
    colors: ["#0d5c4b", "#12b981"],
    topic: "business",
    topicLabel: "Business and product",
    session: "Three 1:1 sessions",
    quote: "I came with a messy roadmap and left with three clear priorities. My expert asked the questions my team had avoided for months.",
    highlight: "left with three clear priorities",
    before: "Roadmap with 40 open items",
    after: "Plan signed off in two weeks",
  },
  {
    name: "Layla Hassan",
    role: "HR specialist, Jeddah",
    colors: ["#b45309", "#ffb20d"],
    topic: "careers",
    topicLabel: "Careers and HR",
    session: "One 1:1 session",
    quote: "We practised the interview twice and rewrote my CV line by line. I walked into the panel calm for the first time.",
    highlight: "walked into the panel calm",
    before: "Two failed interviews",
    after: "Offer for a senior role",
  },
  {
    name: "Faisal Al-Qahtani",
    role: "Network engineer, Dammam",
    colors: ["#1d4ed8", "#39aeeb"],
    topic: "tech",
    topicLabel: "Tech and networks",
    session: "Group session",
    quote: "The group session covered real cases from the field. I fixed a coverage problem at work the week after.",
    highlight: "fixed a coverage problem at work the week after",
    before: "Stuck on a site survey",
    after: "Coverage issue closed",
  },
  {
    name: "Noura Al-Saud",
    role: "Founder, Madinah",
    colors: ["#0f766e", "#2dd4bf"],
    topic: "finance",
    topicLabel: "Finance and banking",
    session: "Two 1:1 sessions",
    quote: "My expert walked me through a valuation model I now use every month. Investors stopped asking me to redo my numbers.",
    highlight: "a valuation model I now use every month",
    before: "No financial model",
    after: "Model ready for investors",
  },
  {
    name: "Ahmed Mansour",
    role: "Trainer, Cairo",
    colors: ["#064e3b", "#0d5c4b"],
    topic: "training",
    topicLabel: "Training and education",
    session: "Four 1:1 sessions",
    quote: "I learned to plan a course around outcomes, not slides. My first workshop after the sessions sold out.",
    highlight: "My first workshop after the sessions sold out",
    before: "Slide-heavy workshops",
    after: "First workshop sold out",
  },
];

const ROTATE_MS = 7000;
const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

function Face({ s, className = "" }: { s: Story; className?: string }) {
  return (
    <span className={`relative flex items-center justify-center overflow-hidden text-white ${className}`} style={{ backgroundImage: `linear-gradient(140deg, ${s.colors[0]}, ${s.colors[1]})` }}>
      {s.photo ? <img src={s.photo} alt="" className="absolute inset-0 size-full object-cover object-top" /> : initials(s.name)}
    </span>
  );
}

function Marked({ s }: { s: Story }) {
  const i = s.quote.indexOf(s.highlight);
  if (i < 0) return <>{s.quote}</>;
  return (
    <>
      {s.quote.slice(0, i)}
      <mark className="rounded-sm bg-secondary-500/35 px-0.5 text-inherit">{s.highlight}</mark>
      {s.quote.slice(i + s.highlight.length)}
    </>
  );
}

export default function ExpertStories({ onPickTopic }: { onPickTopic: (t: Topic) => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const s = STORIES[i];
  const go = (d: number) => setI((x) => (x + d + STORIES.length) % STORIES.length);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);
  useEffect(() => {
    if (paused || reduced) return;
    const t = window.setTimeout(() => go(1), ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, reduced]);

  return (
    <section className="w-full bg-slate-25 px-4 py-16 md:px-8" aria-roledescription="carousel" aria-label="Learner stories">
      <div className="mx-auto flex max-w-310 flex-col gap-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        {/* Heading */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-180 flex-col gap-3">
            <span className={`inline-flex w-fit items-center gap-2 rounded-full bg-primary-200 px-3 py-1 text-xs uppercase tracking-widest text-primary-700 ${fontSemi}`}>
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Learner stories
            </span>
            <h2 className={`m-0 text-32 leading-tight tracking-tight text-slate-900 md:text-40 xl:text-5xl ${fontHeading}`}>
              Success <em className="font-serif font-normal italic text-primary-700">stories</em> that <em className="font-serif font-normal italic text-primary-700">inspire us</em>
            </h2>
            <p className={`m-0 text-sm leading-5.5 text-slate-600 ${fontRegular}`}>Real problems, one conversation away. See what changed for learners after a session with a Thkee expert.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`mr-2 font-mono text-sm text-slate-500 ${fontMedium}`}>
              {String(i + 1).padStart(2, "0")} / {String(STORIES.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(-1)} aria-label="Previous story" className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition hover:border-primary-700 hover:text-primary-700">
              <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next story" className="flex size-11 items-center justify-center rounded-full bg-primary-700 text-white transition hover:bg-primary-800">
              <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
            </button>
          </div>
        </div>

        {/* Featured story */}
        <div key={i} className="fade-up flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card md:flex-row" aria-live="polite">
          {/* Vertical story video (placeholder clip) */}
          <div className="relative w-full bg-slate-900 p-3 md:w-80 md:shrink-0">
            <div className="relative mx-auto aspect-9/16 w-full max-w-xs overflow-hidden rounded-2xl">
              <Reel src={introVideo(s.name)} className="absolute inset-0" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-slate-950/80 to-transparent" />
              <span className={`absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs text-primary-700 backdrop-blur ${fontSemi}`}>{s.topicLabel}</span>
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center gap-2.5 text-white">
                <Face s={s} className={`size-10 shrink-0 rounded-full text-sm ring-2 ring-white/40 ${fontSemi}`} />
                <span className="min-w-0">
                  <span className={`block truncate text-base ${fontSemi}`}>{s.name}</span>
                  <span className={`block truncate text-xs text-white/80 ${fontRegular}`}>{s.role}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-6 p-6 md:p-10">
            <HugeiconsIcon icon={QuoteDownIcon} size={40} className="text-secondary-500" />
            <blockquote className={`m-0 text-xl leading-normal text-slate-900 md:text-26 ${fontMedium}`}>
              <Marked s={s} />
            </blockquote>

            <div className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-before-after">
              <div className="rounded-2xl bg-slate-100 p-4">
                <p className={`text-xs uppercase tracking-label text-slate-500 ${fontSemi}`}>Before</p>
                <p className={`mt-1 text-sm text-slate-700 ${fontMedium}`}>{s.before}</p>
              </div>
              <span className="hidden items-center justify-center text-primary-700 sm:flex">
                <HugeiconsIcon icon={ArrowRight02Icon} size={22} />
              </span>
              <div className="rounded-2xl bg-primary-100 p-4 ring-1 ring-primary-300">
                <p className={`text-xs uppercase tracking-label text-primary-700 ${fontSemi}`}>After</p>
                <p className={`mt-1 text-sm text-slate-900 ${fontBold}`}>{s.after}</p>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-150 pt-5">
              <p className={`text-sm text-slate-500 ${fontRegular}`}>
                Booked: <span className={`text-slate-900 ${fontSemi}`}>{s.session}</span>
              </p>
              <button type="button" onClick={() => onPickTopic(s.topic)} className={buttonClass("primary", "lg")}>
                Find a {s.topicLabel.split(" ")[0].toLowerCase()} expert
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Story picker with progress */}
        <div className="scrollbar-none -mx-1 flex gap-3 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Choose a story">
          {STORIES.map((x, n) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={n === i}
              onClick={() => setI(n)}
              className={`relative flex min-w-56 flex-1 items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition ${n === i ? "border-primary-700 bg-white shadow-primary-tile" : "border-slate-200 bg-white/60 opacity-70 hover:opacity-100"}`}
            >
              <Face s={x} className={`size-11 shrink-0 rounded-full text-sm ${fontSemi}`} />
              <span className="min-w-0">
                <span className={`block truncate text-sm text-slate-900 ${fontSemi}`}>{x.name}</span>
                <span className={`block truncate text-xs text-slate-500 ${fontRegular}`}>{x.after}</span>
              </span>
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-150">
                {n === i && <span key={`${i}-${paused}`} className={`block h-full bg-primary-700 ${paused || reduced ? "w-full" : "story-progress"}`} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
