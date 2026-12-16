import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Brain01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ComputerIcon,
  FavouriteIcon,
  FilterHorizontalIcon,
  GridViewIcon,
  Megaphone01Icon,
  Menu01Icon,
  MoneyBag02Icon,
  Mortarboard01Icon,
  PlayIcon,
  Search01Icon,
  Tick02Icon,
  UserGroupIcon,
  Video01Icon,
  VolumeHighIcon,
  VolumeMute02Icon,
} from "@hugeicons/core-free-icons";
import { browseExperts, type BrowseExpert, type Topic } from "../browseExperts";
import { fontBold, fontFor, fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { useApp } from "../store";
import { buttonClass } from "./Button";
import SectionHeading from "./SectionHeading";
import ExpertStories from "./ExpertStories";
import { HoverVideo, introVideo, Reel, SAMPLE_LENGTH } from "./ExpertVideo";

// "Browse experts", opened from the navbar Experts tab. Data from thkee.com/en/browse-experts.
// Layout: hero with search, topic tiles, a "free today" rail, the sticky filter bar with the results
// (grid or list), how booking works, and a call to join as an expert.

const PAGE = 12;
const SORTS = ["Recommended", "Highest rated", "Available soonest", "Price: low to high", "Price: high to low"] as const;
type Sort = (typeof SORTS)[number];
type When = "any" | "today" | "week" | "later";
type Price = "any" | "free" | "under50" | "50to150" | "over150";
type View = "grid" | "list";

const WHEN: { id: When; label: string }[] = [
  { id: "any", label: "Any time" },
  { id: "today", label: "Today" },
  { id: "week", label: "Next 7 days" },
  { id: "later", label: "Later" },
];
const PRICES: { id: Price; label: string }[] = [
  { id: "any", label: "Any price" },
  { id: "free", label: "Free" },
  { id: "under50", label: "Under $50" },
  { id: "50to150", label: "$50 to $150" },
  { id: "over150", label: "$150 and up" },
];
const TOPICS: { id: Topic; label: string; icon: typeof Briefcase01Icon }[] = [
  { id: "business", label: "Business and product", icon: Briefcase01Icon },
  { id: "tech", label: "Tech and networks", icon: ComputerIcon },
  { id: "careers", label: "Careers and HR", icon: UserGroupIcon },
  { id: "finance", label: "Finance and banking", icon: MoneyBag02Icon },
  { id: "marketing", label: "Marketing", icon: Megaphone01Icon },
  { id: "health", label: "Psychology and wellbeing", icon: Brain01Icon },
  { id: "training", label: "Training and education", icon: Mortarboard01Icon },
];
const topicLabel = (t?: Topic) => TOPICS.find((x) => x.id === t)?.label;

// Brand-led gradients for experts without a photo, picked per expert so each keeps its colour.
const PALETTE: [string, string][] = [
  ["#0d5c4b", "#12b981"],
  ["#b45309", "#ffb20d"],
  ["#1d4ed8", "#39aeeb"],
  ["#0f766e", "#2dd4bf"],
  ["#064e3b", "#0d5c4b"],
  ["#0b4c3e", "#39aeeb"],
];
const colorsFor = (id: string) => PALETTE[[...id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % PALETTE.length];

const initials = (name: string) =>
  name
    .replace(/^(Dr\.|Prof\.)\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const slotDate = (s: { day: number; time: string }) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + s.day);
  const [h, m] = s.time.split(":").map(Number);
  d.setHours(h, m);
  return d;
};
const timeLabel = (s: { day: number; time: string }) => slotDate(s).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
const dayLabel = (s: { day: number; time: string }) =>
  s.day === 0 ? "Today" : s.day === 1 ? "Tomorrow" : slotDate(s).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
const slotLabel = (s: { day: number; time: string }) => `${dayLabel(s)} · ${timeLabel(s)}`;
const priceLabel = (e: BrowseExpert) => (e.from === undefined ? null : e.from === 0 ? "Free" : `$${e.from.toFixed(2)}`);

/* ---------- Small pieces ---------- */

function Avatar({ e, size = "size-12" }: { e: BrowseExpert; size?: string }) {
  const [a, b] = colorsFor(e.id);
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full text-sm text-white ring-2 ring-white ${size} ${fontSemi}`} style={{ backgroundImage: `linear-gradient(140deg, ${a}, ${b})` }}>
      {e.photo ? <img src={e.photo} alt="" loading="lazy" className="size-full object-cover object-top" /> : initials(e.name)}
    </span>
  );
}

function Rating({ e, light = false }: { e: BrowseExpert; light?: boolean }) {
  if (!e.rating) return <span className={`shrink-0 whitespace-nowrap text-xs ${light ? "text-white/70" : "text-slate-400"} ${fontRegular}`}>New expert</span>;
  return (
    <span className={`flex shrink-0 items-center gap-1 whitespace-nowrap text-13 ${light ? "text-white" : "text-slate-900"} ${fontSemi}`}>
      <span className="text-secondary-500">★</span>
      {e.rating.toFixed(1)}
      <span className={`${light ? "text-white/70" : "text-slate-500"} ${fontRegular}`}>({e.reviews})</span>
    </span>
  );
}

function LiveDot() {
  return (
    <span className="relative flex size-2">
      <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
      <span className="relative size-2 rounded-full bg-emerald-500" />
    </span>
  );
}

function SaveButton({ e, saved, onSave, className = "" }: { e: BrowseExpert; saved: boolean; onSave: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onSave}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${e.name} from saved` : `Save ${e.name}`}
      className={`flex size-9 items-center justify-center rounded-full backdrop-blur transition ${saved ? "bg-white text-red-500" : "bg-white/80 text-slate-700 hover:bg-white hover:text-red-500"} ${className}`}
    >
      <HugeiconsIcon icon={FavouriteIcon} size={16} className={saved ? "fill-current" : ""} />
    </button>
  );
}

function Media({ e }: { e: BrowseExpert }) {
  const [a, b] = colorsFor(e.id);
  return (
    <span className="absolute inset-0 block" style={{ backgroundImage: `linear-gradient(150deg, ${a}, ${b})` }}>
      {e.photo ? (
        <img src={e.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top transition duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none" />
      ) : (
        <>
          <span aria-hidden="true" className="board-dots absolute inset-0 opacity-20" />
          <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center text-7xl tracking-tighter text-white/90 transition duration-500 group-hover:scale-110 ${fontHeading}`}>
            {initials(e.name)}
          </span>
        </>
      )}
    </span>
  );
}

function SlotBadge({ e }: { e: BrowseExpert }) {
  if (!e.next) return null;
  const today = e.next.day === 0;
  return (
    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-11 shadow-sm backdrop-blur ${today ? "bg-white text-primary-700" : "bg-white/85 text-slate-700"} ${fontSemi}`}>
      {today ? <LiveDot /> : <HugeiconsIcon icon={Calendar03Icon} size={12} />}
      {today ? `Free today · ${timeLabel(e.next)}` : slotLabel(e.next)}
    </span>
  );
}

type CardProps = { e: BrowseExpert; saved: boolean; onSave: () => void; onBook: () => void; onProfile: () => void };

function Actions({ e, onBook, onProfile, wide = false }: { e: BrowseExpert; onBook: () => void; onProfile: () => void; wide?: boolean }) {
  return e.bookable ? (
    <button type="button" onClick={onBook} className={`${buttonClass("primary", "md")} ${wide ? "w-full" : ""}`}>
      Book a session
    </button>
  ) : (
    <button type="button" onClick={onProfile} className={`${buttonClass("secondary", "md")} ${wide ? "w-full" : ""}`}>
      View profile
    </button>
  );
}

/* ---------- Expert card (grid) ---------- */

const WARM_UP = 1200; // ms of hover before the intro starts

// Futuristic card: the photo or intro video fills the card. A slim glass panel holds the details,
// and on hover HUD corner brackets, a scan line and a neon ring light up while the intro plays.
function ExpertCard({ e, saved, onSave, onBook, onProfile }: CardProps) {
  const price = priceLabel(e);
  const topic = topicLabel(e.topic);
  // Hover has three steps: idle, a short wind-up while a ring fills around the play button
  // (the video loads meanwhile), then the intro plays. Leaving the card resets everything.
  const [phase, setPhase] = useState<"idle" | "warm" | "play">("idle");
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(true);
  const timer = useRef(0);
  const hover = phase !== "idle";
  const playing = phase === "play";
  const enter = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase("warm");
    setPhase("warm");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPhase("play"), WARM_UP);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    setPhase("idle");
    setMuted(true);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const corner = "pointer-events-none absolute size-5 border-emerald-300 opacity-0 transition duration-300 group-hover:opacity-100";
  return (
    <article
      onMouseEnter={enter}
      onMouseLeave={leave}
      className="group relative aspect-3/5 overflow-hidden rounded-3xl bg-slate-950 shadow-card ring-1 ring-slate-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-neon hover:ring-emerald-400/70 motion-reduce:transition-none"
    >
      <button type="button" onClick={onProfile} aria-label={`Watch ${e.name}'s intro`} className="absolute inset-0 block">
        <Media e={e} />
        <HoverVideo src={introVideo(e.id)} active={playing} warm={hover} muted={muted} onProgress={setProgress} />
        <span aria-hidden="true" className={`hud-grid absolute inset-0 transition duration-500 ${phase === "warm" ? "opacity-100" : "opacity-0"}`} />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-slate-950 via-slate-950/70 to-transparent" />
        {phase === "warm" && <span aria-hidden="true" className="scan-line absolute inset-x-0 h-px bg-emerald-300/80 shadow-neon" />}

        {/* Wind-up: a ring fills around the play button, then the button hands over to the video */}
        <span
          className={`absolute left-1/2 top-2/5 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/30 backdrop-blur-md transition duration-500 ${
            phase === "warm" ? "scale-100 opacity-100" : playing ? "scale-150 opacity-0" : "scale-90 opacity-0"
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
            {phase === "warm" && (
              <motion.circle cx="32" cy="32" r="30" fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-emerald-300" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: WARM_UP / 1000, ease: "linear" }} />
            )}
          </svg>
          <HugeiconsIcon icon={PlayIcon} size={22} />
        </span>
      </button>

      {/* While the intro plays: a thin progress line along the top and a sound switch */}
      <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/15 transition-opacity ${playing ? "opacity-100" : "opacity-0"}`}>
        <span className="block h-full bg-emerald-300 shadow-neon" style={{ width: `${progress * 100}%` }} />
      </span>
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        tabIndex={playing ? 0 : -1}
        className={`absolute right-4 top-14 flex size-8 items-center justify-center rounded-full bg-slate-950/50 text-white ring-1 ring-white/20 backdrop-blur-md transition duration-300 hover:bg-slate-950/70 ${playing ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <HugeiconsIcon icon={muted ? VolumeMute02Icon : VolumeHighIcon} size={15} />
      </button>

      {/* HUD corners */}
      <span aria-hidden="true" className={`${corner} left-3 top-3 rounded-tl-lg border-l-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} right-3 top-3 rounded-tr-lg border-r-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} bottom-3 left-3 rounded-bl-lg border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${corner} bottom-3 right-3 rounded-br-lg border-b-2 border-r-2`} />

      {/* Top: status and save */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        {e.next ? (
          <span className={`flex items-center gap-1.5 rounded-full bg-slate-950/50 px-2.5 py-1 font-mono text-10 uppercase tracking-wider text-white ring-1 ring-white/15 backdrop-blur-md ${fontMedium}`}>
            {e.next.day === 0 ? <LiveDot /> : <span className="size-1.5 rounded-full bg-white/60" />}
            {e.next.day === 0 ? `Live today ${timeLabel(e.next)}` : slotLabel(e.next)}
          </span>
        ) : (
          <span className={`rounded-full bg-slate-950/50 px-2.5 py-1 font-mono text-10 uppercase tracking-wider text-white/70 ring-1 ring-white/15 backdrop-blur-md ${fontMedium}`}>Profile</span>
        )}
        <button
          type="button"
          onClick={onSave}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${e.name} from saved` : `Save ${e.name}`}
          className={`pointer-events-auto flex size-8 items-center justify-center rounded-full ring-1 backdrop-blur-md transition ${saved ? "bg-white text-red-500 ring-white" : "bg-slate-950/40 text-white ring-white/20 hover:bg-white hover:text-red-500"}`}
        >
          <HugeiconsIcon icon={FavouriteIcon} size={15} className={saved ? "fill-current" : ""} />
        </button>
      </div>

      {/* Bottom: compact glass panel */}
      <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2.5 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-xl transition duration-300 group-hover:bg-slate-950/50 group-hover:ring-emerald-400/40">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {topic && <p className={`truncate font-mono text-10 uppercase tracking-wider text-emerald-300 ${fontMedium}`}>// {topic}</p>}
            <button type="button" onClick={onProfile} className={`block max-w-full truncate text-left text-base leading-6 text-white ${fontSemi}`}>
              {e.name}
            </button>
            <p className={`grid text-xs text-white/60 transition-all duration-500 ${playing ? "grid-rows-collapsed opacity-0" : "grid-rows-expanded opacity-100"} ${fontRegular}`}>
              <span className="min-h-0 truncate">{e.headline || "Profile coming soon"}</span>
            </p>
          </div>
          {e.rating ? (
            <span className={`flex shrink-0 items-center gap-1 font-mono text-xs text-white ${fontMedium}`}>
              <span className="text-secondary-500">★</span>
              {e.rating.toFixed(1)}
            </span>
          ) : (
            <span className={`shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-10 uppercase text-emerald-300 ${fontMedium}`}>New</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
          <p className={`font-mono text-sm text-white ${fontSemi}`}>
            {price ?? <span className="text-white/50">--</span>}
            {price && price !== "Free" && <span className={`text-10 text-white/50 ${fontRegular}`}> /session</span>}
          </p>
          {e.bookable ? (
            <button type="button" onClick={onBook} className={`h-8 rounded-full bg-emerald-400 px-3.5 text-xs text-slate-950 transition hover:bg-emerald-300 hover:shadow-neon ${fontSemi}`}>
              Book now
            </button>
          ) : (
            <button type="button" onClick={onProfile} className={`h-8 rounded-full px-3.5 text-xs text-white ring-1 ring-white/30 transition hover:bg-white hover:text-slate-950 ${fontSemi}`}>
              View profile
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------- Expert row (list) ---------- */

function ExpertRow({ e, saved, onSave, onBook, onProfile }: CardProps) {
  const price = priceLabel(e);
  const topic = topicLabel(e.topic);
  return (
    <article className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-primary-300 hover:shadow-primary-tile sm:flex-row sm:items-center">
      <button type="button" onClick={onProfile} aria-label={`View ${e.name}`} className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl sm:w-28">
        <Media e={e} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button type="button" onClick={onProfile} className={`truncate text-left text-17 text-slate-900 hover:text-primary-700 ${fontSemi}`}>
            {e.name}
          </button>
          <Rating e={e} />
          <button type="button" onClick={onProfile} className={`flex items-center gap-1 text-xs text-primary-700 hover:underline ${fontMedium}`}>
            <HugeiconsIcon icon={Video01Icon} size={14} />
            Watch intro · {e.intro ?? SAMPLE_LENGTH}
          </button>
        </div>
        <p className={`m-0 line-clamp-2 text-sm text-slate-600 ${fontRegular}`}>{e.headline || "Profile coming soon."}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {topic && <span className={`rounded-full bg-primary-100 px-2.5 py-1 text-11 text-primary-700 ${fontSemi}`}>{topic}</span>}
          {e.next && (
            <span className={`flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-11 text-slate-700 ${fontSemi}`}>
              {e.next.day === 0 ? <LiveDot /> : <HugeiconsIcon icon={Calendar03Icon} size={12} />}
              {slotLabel(e.next)}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-150 pt-3 sm:w-52 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
        <div className="sm:text-right">
          <p className={`text-lg text-slate-900 ${fontBold}`}>
            {price && price !== "Free" && <span className={`text-xs text-slate-500 ${fontRegular}`}>from </span>}
            {price ?? "No price"}
          </p>
          <p className={`text-xs text-slate-500 ${fontRegular}`}>{price && price !== "Free" ? "per session" : price ? "First session" : "No sessions on sale"}</p>
        </div>
        <div className="flex items-center gap-2">
          <SaveButton e={e} saved={saved} onSave={onSave} className="border border-slate-200" />
          <Actions e={e} onBook={onBook} onProfile={onProfile} />
        </div>
      </div>
    </article>
  );
}

/* ---------- Intro viewer ---------- */

// "Meet N experts": vertical intro videos, one expert at a time like reels. Moves on when a video
// ends, with arrows, keys and story bars on top.
function IntroViewer({ list, start, onClose, onBook }: { list: BrowseExpert[]; start: number; onClose: () => void; onBook: (e: BrowseExpert) => void }) {
  const [i, setI] = useState(start);
  const [progress, setProgress] = useState(0);
  const e = list[i];
  const go = (d: number) => {
    setProgress(0);
    setI((x) => (x + d + list.length) % list.length);
  };
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
      if (ev.key === "ArrowRight") go(1);
      if (ev.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  });
  const price = priceLabel(e);
  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center gap-4 p-4" role="dialog" aria-modal="true" aria-label="Meet the experts">
      <div className="overlay-fade absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      <button type="button" onClick={() => go(-1)} aria-label="Previous expert" className="relative hidden size-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white sm:flex">
        <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
      </button>

      <div key={e.id} className="modal-in relative aspect-9/16 w-reel overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
        <Reel src={introVideo(e.id)} onProgress={setProgress} onEnded={() => go(1)} className="absolute inset-0" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/60 to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-slate-950/90 via-slate-950/50 to-transparent" />

        <div className="absolute inset-x-3 top-3 flex gap-0.5" aria-hidden="true">
          {list.map((x, n) => (
            <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <span className="block h-full bg-white" style={{ width: n < i ? "100%" : n === i ? `${Math.round(progress * 100)}%` : "0%" }} />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-3 top-6 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar e={e} size="size-8 text-11 ring-white/40" />
            <span className={`truncate text-sm text-white ${fontSemi}`}>{e.name}</span>
            <span className={`shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-10 uppercase tracking-label text-white ${fontSemi}`}>Sample</span>
          </span>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur hover:bg-slate-950/70">
            <HugeiconsIcon icon={Cancel01Icon} size={18} />
          </button>
        </div>

        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-3 text-white">
          <div className="flex flex-col gap-1">
            <p className={`text-2xl leading-tight ${fontSemi}`}>{e.name}</p>
            {e.nameAr !== e.name && (
              <p dir="auto" className={`text-left text-sm text-white/70 ${fontFor(e.nameAr, fontRegular, "font-normal")}`}>
                {e.nameAr}
              </p>
            )}
            {e.headline && <p className={`line-clamp-2 text-sm text-white/85 ${fontRegular}`}>{e.headline}</p>}
            <Rating e={e} light />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur">
            <div className="min-w-0">
              <p className={`truncate text-sm ${fontBold}`}>{price ? (price === "Free" ? "Free" : `from ${price}`) : "Profile only"}</p>
              <p className={`truncate text-xs text-white/70 ${fontRegular}`}>{e.next ? `Next: ${slotLabel(e.next)}` : "No open times yet"}</p>
            </div>
            {e.bookable && (
              <button type="button" onClick={() => onBook(e)} className={buttonClass("yellow", "md")}>
                Book a session
              </button>
            )}
          </div>
          <div className="flex items-center justify-between sm:hidden">
            <button type="button" onClick={() => go(-1)} className={`text-xs text-white/80 ${fontSemi}`}>
              ← Previous
            </button>
            <span className={`text-xs text-white/60 ${fontMedium}`}>
              {i + 1} / {list.length}
            </span>
            <button type="button" onClick={() => go(1)} className={`text-xs text-white/80 ${fontSemi}`}>
              Next →
            </button>
          </div>
        </div>
      </div>

      <button type="button" onClick={() => go(1)} aria-label="Next expert" className="relative hidden size-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white sm:flex">
        <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
      </button>
    </div>
  );
}

/* ---------- Popover helper ---------- */

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (ev: MouseEvent) => !ref.current?.contains(ev.target as Node) && setOpen(false);
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className={`text-xs uppercase tracking-label text-slate-500 ${fontSemi}`}>{title}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-13 transition ${fontMedium} ${on ? "border-primary-700 bg-primary-700 text-white" : "border-slate-200 text-slate-700 hover:border-primary-700/40"}`}
    >
      {children}
    </button>
  );
}

function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex w-full items-center justify-between gap-4 rounded-xl px-1 py-1 text-left">
      <span>
        <span className={`block text-sm text-slate-900 ${fontSemi}`}>{label}</span>
        <span className={`block text-xs text-slate-500 ${fontRegular}`}>{hint}</span>
      </span>
      <span className={`relative h-6 w-10 shrink-0 rounded-full transition ${on ? "bg-primary-700" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${on ? "left-4.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}

/* ---------- Page ---------- */

export default function ExpertsPage() {
  const { bookExpert, setOverlay } = useApp();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [when, setWhen] = useState<When>("any");
  const [price, setPrice] = useState<Price>("any");
  const [bookableOnly, setBookableOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("Recommended");
  const [view, setView] = useState<View>("grid");
  const [shown, setShown] = useState(PAGE);
  const [saved, setSaved] = useState<string[]>([]);
  const [intro, setIntro] = useState<number | null>(null);
  const filters = usePopover();
  const sorter = usePopover();
  const resultsRef = useRef<HTMLElement>(null);

  const toResults = () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const matches = (e: BrowseExpert) => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hay = `${e.name} ${e.nameAr} ${e.headline} ${topicLabel(e.topic) ?? ""}`.toLowerCase();
    if (!words.every((x) => hay.includes(x))) return false;
    if (topic !== "all" && e.topic !== topic) return false;
    if (when === "today" && e.next?.day !== 0) return false;
    if (when === "week" && !(e.next && e.next.day <= 7)) return false;
    if (when === "later" && !(e.next && e.next.day > 7)) return false;
    const p = e.from;
    if (price === "free" && p !== 0) return false;
    if (price === "under50" && !(p !== undefined && p > 0 && p < 50)) return false;
    if (price === "50to150" && !(p !== undefined && p >= 50 && p <= 150)) return false;
    if (price === "over150" && !(p !== undefined && p > 150)) return false;
    if (bookableOnly && !e.bookable) return false;
    if (savedOnly && !saved.includes(e.id)) return false;
    return true;
  };

  const list = useMemo(() => {
    const out = browseExperts.filter(matches);
    const soon = (e: BrowseExpert) => (e.next ? slotDate(e.next).getTime() : Infinity);
    const cost = (e: BrowseExpert, none: number) => e.from ?? none;
    if (sort === "Highest rated") out.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0));
    if (sort === "Available soonest") out.sort((a, b) => soon(a) - soon(b));
    if (sort === "Price: low to high") out.sort((a, b) => cost(a, Infinity) - cost(b, Infinity));
    if (sort === "Price: high to low") out.sort((a, b) => cost(b, -1) - cost(a, -1));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, topic, when, price, bookableOnly, savedOnly, saved, sort]);

  const freeToday = useMemo(() => browseExperts.filter((e) => e.next?.day === 0 && e.bookable).sort((a, b) => slotDate(a.next!).getTime() - slotDate(b.next!).getTime()), []);
  const topicCount = (t: Topic) => browseExperts.filter((e) => e.topic === t).length;

  const book = (e: BrowseExpert) => {
    if (!e.next) return bookExpert({ expertId: `expert:${e.id}`, date: "next open date", time: "to be confirmed" });
    const d = slotDate(e.next);
    bookExpert({ expertId: `expert:${e.id}`, date: d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" }), time: d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }) });
  };
  const toggleSave = (id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    setQuery(draft);
    setShown(PAGE);
    toResults();
  };
  const clearAll = () => {
    setTopic("all");
    setWhen("any");
    setPrice("any");
    setBookableOnly(false);
    setSavedOnly(false);
    setQuery("");
    setDraft("");
    setShown(PAGE);
  };
  const pickTopic = (t: Topic | "all") => {
    setTopic(t);
    setShown(PAGE);
  };

  const panelCount = (when !== "any" ? 1 : 0) + (price !== "any" ? 1 : 0) + (bookableOnly ? 1 : 0) + (savedOnly ? 1 : 0);
  // Pills for everything that narrows the list, each with its own remove button.
  const pills: { label: string; clear: () => void }[] = [
    ...(query ? [{ label: `“${query}”`, clear: () => (setQuery(""), setDraft("")) }] : []),
    ...(topic !== "all" ? [{ label: topicLabel(topic)!, clear: () => setTopic("all") }] : []),
    ...(when !== "any" ? [{ label: WHEN.find((w) => w.id === when)!.label, clear: () => setWhen("any") }] : []),
    ...(price !== "any" ? [{ label: PRICES.find((p) => p.id === price)!.label, clear: () => setPrice("any") }] : []),
    ...(bookableOnly ? [{ label: "Bookable now", clear: () => setBookableOnly(false) }] : []),
    ...(savedOnly ? [{ label: "Saved", clear: () => setSavedOnly(false) }] : []),
  ];

  const chip = (id: Topic | "all", label: string, count: number) => (
    <button
      key={id}
      type="button"
      aria-pressed={topic === id}
      onClick={() => pickTopic(id)}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-13 transition ${fontMedium} ${topic === id ? "border-primary-700 bg-primary-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-primary-700/40 hover:text-primary-700"}`}
    >
      {label}
      <span className={`text-11 ${topic === id ? "text-white/75" : "text-slate-400"}`}>{count}</span>
    </button>
  );

  return (
    <main className="w-full bg-white pt-14">
      {/* Hero */}
      <section className="w-full border-b border-slate-200 bg-slate-25 px-4 pb-6 pt-6 md:px-8">
        <div className="mx-auto flex max-w-310 flex-col gap-2">
          <p className={`text-xs uppercase tracking-label text-primary-700 ${fontSemi}`}>Book an expert · 1:1 & group</p>
          <h1 className={`m-0 text-3xl leading-tight tracking-tight text-slate-900 md:text-4xl ${fontHeading}`}>Browse experts</h1>
          <p className={`text-sm text-slate-600 ${fontRegular}`}>Vetted practitioners and industry names. Find someone, see when they are free, and book by the session.</p>
          <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center">
            <form onSubmit={submit} role="search" className="flex w-full max-w-xl gap-2">
              <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-700/15">
                <HugeiconsIcon icon={Search01Icon} size={18} className="shrink-0 text-slate-400" />
                <input
                  value={draft}
                  onChange={(ev) => {
                    setDraft(ev.target.value);
                    if (!ev.target.value) setQuery("");
                  }}
                  placeholder="Search by name, topic or what they do"
                  aria-label="Search experts"
                  className={`min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${fontRegular}`}
                />
              </label>
              <button type="submit" className={`h-11 rounded-xl bg-primary-700 px-5 text-sm text-white shadow-primary-button transition hover:bg-primary-800 ${fontSemi}`}>
                Search
              </button>
            </form>
            <button type="button" onClick={() => setIntro(0)} className="flex items-center gap-3 self-start rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-primary-700/40 hover:shadow-md lg:self-auto">
              <span className="flex -space-x-2">
                {browseExperts.slice(0, 4).map((e) => (
                  <Avatar key={e.id} e={e} size="size-8 text-11" />
                ))}
              </span>
              <span className="text-left">
                <span className={`block text-sm leading-4 text-slate-900 ${fontSemi}`}>Meet {browseExperts.length} experts</span>
                <span className={`block text-xs text-slate-500 ${fontRegular}`}>Watch their intro videos</span>
              </span>
              <span className="flex size-6 items-center justify-center rounded-full bg-primary-700 text-white">
                <HugeiconsIcon icon={PlayIcon} size={12} />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Browse by topic */}
      <section className="w-full px-4 pt-10 md:px-8">
        <div className="mx-auto flex max-w-310 flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className={`m-0 text-2xl tracking-tight text-slate-900 ${fontHeading}`}>Browse by topic</h2>
              <p className={`text-sm text-slate-500 ${fontRegular}`}>Pick a field to see the experts who work in it.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 xl:grid-cols-7">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => (pickTopic(t.id), toResults())}
                className={`group flex items-center gap-3 rounded-2xl border p-3 sm:flex-col sm:items-start sm:p-4 text-left transition hover:-translate-y-0.5 hover:shadow-primary-tile ${topic === t.id ? "border-primary-700 bg-primary-50" : "border-slate-200 bg-white hover:border-primary-300"}`}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700 transition group-hover:bg-primary-700 group-hover:text-white">
                  <HugeiconsIcon icon={t.icon} size={20} />
                </span>
                <span>
                  <span className={`block text-sm leading-5 text-slate-900 ${fontSemi}`}>{t.label}</span>
                  <span className={`block text-xs text-slate-500 ${fontRegular}`}>
                    {topicCount(t.id)} {topicCount(t.id) === 1 ? "expert" : "experts"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Free today */}
      {freeToday.length > 0 && (
        <section className="w-full px-4 pt-10 md:px-8">
          <div className="mx-auto flex max-w-310 flex-col gap-4 rounded-3xl bg-primary-900 p-5 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={`flex items-center gap-2 text-xs uppercase tracking-label text-green-300 ${fontSemi}`}>
                  <LiveDot />
                  Open slots today
                </p>
                <h2 className={`m-0 mt-1 text-2xl tracking-tight text-white ${fontHeading}`}>Talk to someone tonight</h2>
              </div>
              <button type="button" onClick={() => (setWhen("today"), setShown(PAGE), toResults())} className={`text-sm text-green-300 hover:text-white ${fontSemi}`}>
                See all free today →
              </button>
            </div>
            <div className="scrollbar-none -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
              {freeToday.map((e) => (
                <div key={e.id} className="flex w-72 shrink-0 snap-start items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 transition hover:bg-white/10">
                  <button type="button" onClick={() => setIntro(browseExperts.indexOf(e))} aria-label={`View ${e.name}`}>
                    <Avatar e={e} size="size-14 text-base ring-white/20" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm text-white ${fontSemi}`}>{e.name}</p>
                    <p className={`truncate text-xs text-white/60 ${fontRegular}`}>{e.headline || "Expert"}</p>
                    <p className={`mt-1 text-xs text-white ${fontMedium}`}>
                      {timeLabel(e.next!)} · <span className="text-secondary-500">{priceLabel(e)}</span>
                    </p>
                  </div>
                  <button type="button" onClick={() => book(e)} className={buttonClass("yellow", "md")}>
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Results with the sticky filter bar */}
      <section ref={resultsRef} className="w-full scroll-mt-14 pt-10">
        <div className="sticky top-14 z-30 w-full border-y border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="mx-auto flex max-w-310 items-center gap-2 py-2.5">
            <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
              {chip("all", "All experts", browseExperts.length)}
              {TOPICS.map((t) => chip(t.id, t.label, topicCount(t.id)))}
            </div>
            <span className="mx-1 hidden h-6 w-px shrink-0 bg-slate-200 md:block" />

            <div ref={filters.ref} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={filters.open}
                onClick={() => filters.setOpen((o) => !o)}
                className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition ${fontSemi} ${filters.open || panelCount ? "border-primary-700 bg-primary-50 text-primary-700" : "border-slate-200 text-slate-700 hover:border-slate-300"}`}
              >
                <HugeiconsIcon icon={FilterHorizontalIcon} size={16} />
                <span className="hidden sm:inline">Filters</span>
                {panelCount > 0 && <span className="rounded-full bg-primary-700 px-1.5 text-xs text-white">{panelCount}</span>}
              </button>
              {filters.open && (
                <div className="pop-in absolute right-0 top-full z-40 mt-2 flex w-80 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-popover">
                  <FilterGroup title="When are they free">
                    {WHEN.map((w) => (
                      <Choice key={w.id} on={when === w.id} onClick={() => (setWhen(w.id), setShown(PAGE))}>
                        {w.label}
                      </Choice>
                    ))}
                  </FilterGroup>
                  <FilterGroup title="Session price">
                    {PRICES.map((p) => (
                      <Choice key={p.id} on={price === p.id} onClick={() => (setPrice(p.id), setShown(PAGE))}>
                        {p.label}
                      </Choice>
                    ))}
                  </FilterGroup>
                  <div className="flex flex-col gap-2 border-t border-slate-150 pt-3">
                    <Toggle on={bookableOnly} onClick={() => setBookableOnly((v) => !v)} label="Bookable now" hint="Hide profile-only experts" />
                    <Toggle on={savedOnly} onClick={() => setSavedOnly((v) => !v)} label={`Saved (${saved.length})`} hint="Experts you marked with the heart" />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-150 pt-3">
                    <button type="button" onClick={clearAll} className={`text-13 text-slate-600 hover:text-primary-700 ${fontSemi}`}>
                      Clear all
                    </button>
                    <button type="button" onClick={() => filters.setOpen(false)} className={buttonClass("primary", "md")}>
                      Show {list.length} {list.length === 1 ? "expert" : "experts"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div ref={sorter.ref} className="relative shrink-0">
              <button type="button" aria-expanded={sorter.open} onClick={() => sorter.setOpen((o) => !o)} className={`flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 transition hover:border-slate-300 ${fontRegular}`}>
                <span className="hidden lg:inline">Sort:</span>
                <span className={`text-slate-900 ${fontSemi}`}>{sort.replace("Price: ", "Price ")}</span>
                <HugeiconsIcon icon={ArrowDown01Icon} size={16} className={`transition-transform ${sorter.open ? "rotate-180" : ""}`} />
              </button>
              {sorter.open && (
                <div role="menu" className="pop-in absolute right-0 top-full z-40 mt-2 flex w-56 flex-col rounded-xl border border-slate-200 bg-white p-1.5 shadow-popover">
                  {SORTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="menuitemradio"
                      aria-checked={sort === s}
                      onClick={() => (setSort(s), sorter.setOpen(false))}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-100 ${sort === s ? `bg-primary-50 text-primary-700 ${fontSemi}` : `text-slate-700 ${fontMedium}`}`}
                    >
                      {s}
                      {sort === s && <HugeiconsIcon icon={Tick02Icon} size={16} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden shrink-0 items-center rounded-lg border border-slate-200 p-0.5 sm:flex" role="group" aria-label="Layout">
              {(["grid", "list"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  aria-label={v === "grid" ? "Grid view" : "List view"}
                  onClick={() => setView(v)}
                  className={`flex size-8 items-center justify-center rounded-md transition ${view === v ? "bg-primary-700 text-white" : "text-slate-500 hover:bg-slate-100"}`}
                >
                  <HugeiconsIcon icon={v === "grid" ? GridViewIcon : Menu01Icon} size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-310 flex-col gap-5 px-4 py-6 md:px-8 xl:px-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className={`mr-1 text-sm text-slate-900 ${fontSemi}`}>
              {list.length} {list.length === 1 ? "expert" : "experts"}
            </p>
            {pills.map((p) => (
              <span key={p.label} className={`flex items-center gap-1 rounded-full bg-slate-100 py-1 pl-3 pr-1 text-13 text-slate-700 ${fontMedium}`}>
                {p.label}
                <button type="button" onClick={p.clear} aria-label={`Remove ${p.label}`} className="flex size-5 items-center justify-center rounded-full text-slate-500 hover:bg-white hover:text-slate-900">
                  <HugeiconsIcon icon={Cancel01Icon} size={12} />
                </button>
              </span>
            ))}
            {pills.length > 1 && (
              <button type="button" onClick={clearAll} className={`text-13 text-primary-700 hover:underline ${fontSemi}`}>
                Clear all
              </button>
            )}
          </div>

          {list.length ? (
            <>
              {view === "grid" ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {list.slice(0, shown).map((e) => (
                    <ExpertCard key={e.id} e={e} saved={saved.includes(e.id)} onSave={() => toggleSave(e.id)} onBook={() => book(e)} onProfile={() => setIntro(browseExperts.indexOf(e))} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {list.slice(0, shown).map((e) => (
                    <ExpertRow key={e.id} e={e} saved={saved.includes(e.id)} onSave={() => toggleSave(e.id)} onBook={() => book(e)} onProfile={() => setIntro(browseExperts.indexOf(e))} />
                  ))}
                </div>
              )}
              {shown < list.length && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <p className={`text-xs text-slate-500 ${fontRegular}`}>
                    Showing {Math.min(shown, list.length)} of {list.length}
                  </p>
                  <button type="button" onClick={() => setShown((n) => n + PAGE)} className={buttonClass("secondary", "lg")}>
                    Show more experts
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-12 text-center">
              <p className={`text-base text-slate-900 ${fontSemi}`}>No experts match</p>
              <p className={`text-sm text-slate-500 ${fontRegular}`}>Try another name or topic, or clear the filters.</p>
              <button type="button" onClick={clearAll} className={`mt-2 ${buttonClass("primary", "md")}`}>
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How booking works */}
      <section className="w-full bg-primary-100 px-4 py-14 md:px-8">
        <div className="mx-auto flex max-w-310 flex-col gap-8">
          <SectionHeading eyebrow="How it works" title="From search to session in three steps" subtitle="No calls to arrange and no back and forth. Pick a time that suits you and meet online." />
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { icon: Search01Icon, title: "Find your expert", text: "Search by name or topic. Watch their intro and check their rating." },
              { icon: Calendar03Icon, title: "Pick a time", text: "See their open slots. Book 1:1 or join a group session." },
              { icon: Video01Icon, title: "Meet online", text: "Join from your browser. You get a summary of the session afterwards." },
            ].map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 rounded-2xl border border-white bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary-700 text-white">
                    <HugeiconsIcon icon={s.icon} size={20} />
                  </span>
                  <span className={`text-4xl text-primary-300 ${fontHeading}`}>0{i + 1}</span>
                </div>
                <p className={`text-17 text-slate-900 ${fontSemi}`}>{s.title}</p>
                <p className={`text-sm leading-5.5 text-slate-600 ${fontRegular}`}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ExpertStories onPickTopic={(t) => (pickTopic(t), toResults())} />

      {/* Join as an expert */}
      <section className="w-full px-4 py-14 md:px-8">
        <div className="relative mx-auto flex max-w-310 flex-col items-start gap-5 overflow-hidden rounded-3xl bg-primary-700 p-8 md:flex-row md:items-center md:justify-between md:p-10">
          <span aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-10" />
          <div className="relative flex max-w-xl flex-col gap-2">
            <p className={`text-xs uppercase tracking-label text-green-300 ${fontSemi}`}>For experts</p>
            <h2 className={`m-0 text-3xl leading-tight tracking-tight text-white ${fontHeading}`}>Share what you know. Set your price and hours.</h2>
            <p className={`text-sm text-white/75 ${fontRegular}`}>Open your calendar to learners across the region. Thkee handles the booking and the payment.</p>
          </div>
          <button type="button" onClick={() => setOverlay({ type: "instructor" })} className={`relative ${buttonClass("yellow", "lg")}`}>
            Start as an expert
          </button>
        </div>
      </section>

      {intro !== null && (
        <IntroViewer
          list={browseExperts}
          start={intro}
          onClose={() => setIntro(null)}
          onBook={(e) => {
            book(e);
            setIntro(null);
          }}
        />
      )}
    </main>
  );
}
