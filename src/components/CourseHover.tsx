import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, Cancel01Icon, Clock01Icon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { Course } from "../data";
import { fontBold, fontFor, fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { formatPrice, useApp } from "../store";
import { CourseThumb } from "./Overlays";

// A quick look at any course card.
// Desktop: hover a card and a panel grows out of its side. Card and panel are drawn as one
// outline with one shadow, so it is always clear which course the panel belongs to.
// Touch and small screens: tapping a card opens the same details in a bottom sheet.

type Side = "left" | "right";
const PW = 340; // panel width
const R = 16; // card radius (rounded-2xl), also the size of the curves where card and panel meet
const EDGE = 8;
const canHover = () => window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;
const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact" }).format(n);
const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

/* ---------- The details, shared by the panel and the sheet ---------- */

// Opening is kept simple: the panel and its text fade in together, once, without movement.
const list = {};
const item = {};
const row = {};
const small = {};

function Details({ course, onView, onDone, dense = false }: { course: Course; onView: () => void; onDone?: () => void; dense?: boolean }) {
  const { addToCart, enrolledIds } = useApp();
  const reduce = useReducedMotion();
  const enrolled = enrolledIds.includes(course.id);
  const pill = `rounded-full px-2.5 py-1 text-11 ${fontSemi}`;
  const stats = [
    { icon: null, value: course.rating.toFixed(1), label: "Rating" },
    { icon: UserGroupIcon, value: compact(course.students), label: "Learners" },
    { icon: Clock01Icon, value: course.duration ?? `${course.hours}h`, label: `${course.lessons} lessons` },
  ];

  return (
    <motion.div variants={list} initial={reduce ? false : "hidden"} animate="show" className={`flex h-full flex-col ${dense ? "gap-3.5" : "gap-4"}`}>
      <motion.div variants={item} className="flex flex-wrap items-center gap-1.5">
        <span className={`${pill} bg-primary-50 text-primary-700`}>{course.category}</span>
        <span className={`${pill} bg-slate-100 text-slate-700`}>{course.level}</span>
        {course.live ? (
          <span className={`${pill} flex items-center gap-1.5 bg-red-50 text-red-600`}>
            <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
            Live
          </span>
        ) : (
          <span className={`${pill} bg-slate-100 text-slate-700`}>Recorded</span>
        )}
      </motion.div>

      <motion.div variants={item} className="flex flex-col gap-2.5">
        <h3 dir="auto" className={`m-0 text-17 leading-snug text-slate-900 ${fontFor(course.title, fontHeading)}`}>
          {course.title}
        </h3>
        <div className="flex items-center gap-2">
          <span className={`flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-11 text-primary-800 ${fontSemi}`}>{initials(course.instructor)}</span>
          <span dir="auto" className={`truncate text-13 text-slate-600 ${fontFor(course.instructor, fontMedium)}`}>
            {course.instructor}
          </span>
        </div>
        <p dir="auto" className={`m-0 text-13 leading-5 ${dense ? "line-clamp-2" : "line-clamp-3"} text-slate-600 ${fontFor(course.description, fontRegular, "font-normal")}`}>
          {course.description}
        </p>
      </motion.div>

      <motion.dl variants={row} className="m-0 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <motion.div variants={small} key={s.label} className="flex flex-col gap-0.5 rounded-xl border border-slate-100 bg-slate-25 px-2.5 py-2">
            <dt className="sr-only">{s.label}</dt>
            <dd className={`m-0 flex items-center gap-1 text-sm text-slate-900 ${fontSemi}`}>
              {s.icon ? <HugeiconsIcon icon={s.icon} size={14} strokeWidth={2} className="text-slate-500" /> : <span className="text-secondary-500">★</span>}
              {s.value}
            </dd>
            <dd className={`m-0 truncate text-11 text-slate-500 ${fontRegular}`}>{s.label}</dd>
          </motion.div>
        ))}
      </motion.dl>

      {course.outcomes.length > 0 && (
        <motion.div variants={row}>
          <motion.p variants={small} className={`m-0 text-13 text-slate-900 ${fontSemi}`}>What you'll learn</motion.p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
            {course.outcomes.slice(0, 3).map((o) => (
              <motion.li variants={small} key={o} dir="auto" className={`flex gap-2.5 text-13 leading-5 text-slate-700 ${fontFor(o, fontRegular, "font-normal")}`}>
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                  <HugeiconsIcon icon={Tick02Icon} size={10} strokeWidth={3} />
                </span>
                {o}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.div variants={item} className="mt-auto flex flex-col gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-baseline gap-2">
          <span className={`text-xl text-slate-900 ${fontBold}`}>{formatPrice(course.price)}</span>
          {course.originalPrice && <span className={`text-13 text-slate-400 line-through ${fontRegular}`}>{formatPrice(course.originalPrice)}</span>}
        </div>
        <div className="flex gap-2">
          {enrolled ? (
            <span className={`flex h-11 flex-1 items-center justify-center rounded-xl bg-primary-50 text-sm text-primary-700 ${fontSemi}`}>Enrolled ✓</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                addToCart(course);
                onDone?.();
              }}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl bg-primary-700 text-sm text-white shadow-primary-button transition hover:bg-primary-800 ${fontSemi}`}
            >
              Add to cart
            </button>
          )}
          <button type="button" onClick={onView} className={`group flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm text-slate-800 transition hover:border-slate-300 hover:bg-slate-25 ${fontSemi}`}>
            View course
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Desktop: card and panel as one shape ---------- */

type Geo = { left: number; top: number; w: number; h: number; cw: number; cy: number; ch: number; py: number; ph: number };

// The outline of card + panel, drawn as if the panel is on the right. The left side is the mirror image.
function outline({ cw, cy, ch, py, ph, w }: Geo) {
  const arc = (x: number, y: number, sweep = 1) => `A ${R} ${R} 0 0 ${sweep} ${x} ${y}`;
  const cb = cy + ch;
  const pb = py + ph;
  let d = `M 0 ${cy + R} ${arc(R, cy)}`;
  if (py < cy) d += ` L ${cw - R} ${cy} ${arc(cw, cy - R, 0)} L ${cw} ${py + R} ${arc(cw + R, py)}`;
  d += ` L ${w - R} ${py} ${arc(w, py + R)} L ${w} ${pb - R} ${arc(w - R, pb)}`;
  if (pb > cb) d += ` L ${cw + R} ${pb} ${arc(cw, pb - R)} L ${cw} ${cb + R} ${arc(cw - R, cb, 0)}`;
  d += ` L ${R} ${cb} ${arc(0, cb - R)} Z`;
  return d;
}

// The card area, cut out of the white fill so the real card shows through.
function hole({ cw, cy, ch }: Geo) {
  const i = 1;
  const r = R - i;
  return `M ${i} ${cy + R} A ${r} ${r} 0 0 1 ${R} ${cy + i} L ${cw} ${cy + i} L ${cw} ${cy + ch - i} L ${R} ${cy + ch - i} A ${r} ${r} 0 0 1 ${i} ${cy + ch - R} Z`;
}

function Panel({ course, anchor, side, onEnter, onLeave, onClose }: { course: Course; anchor: HTMLElement; side: Side; onEnter: () => void; onLeave: () => void; onClose: () => void }) {
  const { setOverlay } = useApp();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  useLayoutEffect(() => {
    const card = anchor.getBoundingClientRect();
    const natural = ref.current?.offsetHeight ?? card.height;
    const ct = card.top;
    const cb = card.bottom;
    // The panel starts level with the card. Its bottom either matches the card or clears it by a full curve.
    let pt = ct;
    let ph = Math.max(natural, card.height);
    if (ph > card.height && ph < card.height + 2 * R) ph = card.height + 2 * R;
    // Too tall for the window: slide it up, never down, and leave room for the top curve.
    const maxBottom = window.innerHeight - EDGE;
    if (pt + ph > maxBottom) {
      pt = Math.min(ct, Math.max(EDGE, maxBottom - ph));
      if (ct - pt > 0 && ct - pt < 2 * R) pt = ct - 2 * R;
    }
    if (pt + ph < cb) ph = cb - pt;
    if (pt + ph > cb && pt + ph < cb + 2 * R) ph = cb + 2 * R - pt;
    const top = Math.min(ct, pt);
    setGeo({
      left: side === "right" ? card.left : card.left - PW,
      top,
      w: card.width + PW,
      h: pt + ph - top,
      cw: card.width,
      cy: ct - top,
      ch: card.height,
      py: pt - top,
      ph,
    });
  }, [anchor, side]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const mirror = geo && side === "left" ? `translate(${geo.w} 0) scale(-1 1)` : undefined;
  const id = `hover-hole-${course.id}`;

  return createPortal(
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={geo ? { opacity: 1 } : undefined}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="pointer-events-none fixed z-250"
      style={geo ? { left: geo.left, top: geo.top, width: geo.w, height: geo.h } : { left: 0, top: 0, width: PW, visibility: "hidden" }}
    >
      {geo && (
        <motion.svg
          aria-hidden="true"
          width={geo.w}
          height={geo.h}
          overflow="visible"
          className="absolute inset-0 overflow-visible"
          initial={false}
        >
          <defs>
            <mask id={id} maskUnits="userSpaceOnUse" x={-80} y={-80} width={geo.w + 160} height={geo.h + 160}>
              <rect x={-80} y={-80} width={geo.w + 160} height={geo.h + 160} fill="white" />
              <path d={hole(geo)} fill="black" transform={mirror} />
            </mask>
          </defs>
          <g mask={`url(#${id})`}>
            <g style={{ filter: "drop-shadow(0 24px 40px rgb(15 23 42 / 0.16)) drop-shadow(0 4px 10px rgb(15 23 42 / 0.06))" }}>
              <path d={outline(geo)} transform={mirror} className="fill-white stroke-slate-200" strokeWidth={1} />
            </g>
          </g>
        </motion.svg>
      )}

      <section
        ref={ref}
        role="dialog"
        aria-label={course.title}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        className="pointer-events-auto absolute p-5"
        style={geo ? { left: side === "right" ? geo.cw : 0, top: geo.py, width: PW, height: geo.ph } : { width: PW }}
      >
        <motion.div
          className="h-full"
          initial={false}
        >
          <Details
            dense
            course={course}
            onView={() => {
              onClose();
              setOverlay({ type: "course", id: course.id });
            }}
          />
        </motion.div>
      </section>
    </motion.div>,
    document.body,
  );
}

/* ---------- Touch and small screens: bottom sheet ---------- */

function Sheet({ course, onClose }: { course: Course; onClose: () => void }) {
  const { setOverlay } = useApp();
  const drag = useDragControls();
  const reduce = useReducedMotion();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-250 flex items-end justify-center">
      <motion.button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={course.title}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 500) && onClose()}
        initial={reduce ? { opacity: 0 } : { y: "100%" }}
        animate={reduce ? { opacity: 1 } : { y: 0 }}
        exit={reduce ? { opacity: 0 } : { y: "100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
        className="relative flex max-h-11/12 w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl"
      >
        {/* Drag the handle down to close */}
        <div onPointerDown={(e) => drag.start(e)} className="flex shrink-0 cursor-grab touch-none items-center justify-between px-5 pb-2 pt-3">
          <span className="size-9" />
          <span className="h-1.5 w-12 rounded-full bg-slate-200" />
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200">
            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <CourseThumb course={course} showTitle={false} className="mb-5 aspect-video rounded-2xl" />
          <Details
            course={course}
            onDone={onClose}
            onView={() => {
              onClose();
              setOverlay({ type: "course", id: course.id });
            }}
          />
        </div>
      </motion.section>
    </div>,
    document.body,
  );
}

/* ---------- The wrapper every course card sits in ---------- */

export default function CourseHover({ course, children }: { course: Course; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<Side>("right");
  const [sheet, setSheet] = useState(false);

  const show = () => {
    if (!canHover()) return;
    window.clearTimeout(timer.current);
    // A short delay keeps panels from flashing open while the pointer sweeps across a row.
    timer.current = window.setTimeout(() => {
      const r = ref.current?.getBoundingClientRect();
      if (r) setSide(r.right + PW + EDGE > window.innerWidth ? "left" : "right");
      setOpen(true);
    }, 160);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 120);
  };
  const keep = () => window.clearTimeout(timer.current);
  const close = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div
      ref={ref}
      data-side={open ? side : undefined}
      // While open the card drops its own border and shadow (the shared outline draws them),
      // squares the edge that meets the panel and stops lifting, so everything lines up.
      className="h-full data-side:*:translate-y-0! data-side:*:border-transparent! data-side:*:shadow-none! data-[side=left]:*:rounded-l-none data-[side=right]:*:rounded-r-none"
      onMouseEnter={show}
      onMouseLeave={hide}
      onClickCapture={(e) => {
        // Clicks inside the panel or the sheet also pass through here (they are portals of this
        // component). Leave those alone so their own buttons work.
        if (!ref.current?.contains(e.target as Node)) return;
        close();
        if (canHover()) return;
        // On touch, a tap opens the sheet. "Add to cart" on the card still works straight away.
        const btn = (e.target as HTMLElement).closest("button, a");
        if (btn && /add to cart|enrolled/i.test(btn.textContent ?? "")) return;
        e.preventDefault();
        e.stopPropagation();
        setSheet(true);
      }}
    >
      {children}
      {open && ref.current && <Panel course={course} anchor={ref.current} side={side} onEnter={keep} onLeave={hide} onClose={close} />}
      <AnimatePresence>{sheet && <Sheet course={course} onClose={() => setSheet(false)} />}</AnimatePresence>
    </div>
  );
}
