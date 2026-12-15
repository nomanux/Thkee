import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon, Cancel01Icon, FavouriteIcon, FilterHorizontalIcon, PlayIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { browseExperts, type BrowseExpert } from "../browseExperts";
import { fontBold, fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { useApp } from "../store";

// "Browse experts", modelled on thkee.com/en/browse-experts: search, quick filters, a "when are they free"
// filter, sorting, expert cards with their next open time, and a swipeable intro viewer.

const PAGE = 12;
const SORTS = ["Recommended", "Highest rated", "Available soonest"] as const;
type Sort = (typeof SORTS)[number];
type When = "any" | "today" | "week" | "later";
const WHEN: { id: When; label: string }[] = [
  { id: "any", label: "Any time" },
  { id: "today", label: "Today" },
  { id: "week", label: "Next 7 days" },
  { id: "later", label: "Later" },
];

// Brand-led gradients for the portrait tiles, picked per expert so each keeps its colour.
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
const slotLabel = (s: { day: number; time: string }) => {
  const d = slotDate(s);
  const day = s.day === 0 ? "Today" : s.day === 1 ? "Tomorrow" : d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
  return `${day} · ${d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}`;
};
const priceLabel = (e: BrowseExpert) => (e.from === undefined ? null : e.from === 0 ? "Free" : `from $${e.from.toFixed(2)}`);

function Portrait({ e, className = "" }: { e: BrowseExpert; className?: string }) {
  const [a, b] = colorsFor(e.id);
  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundImage: `linear-gradient(140deg, ${a}, ${b})` }}>
      {e.photo ? (
        <img src={e.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top" />
      ) : (
        <span aria-hidden="true" className={`flex size-20 -translate-y-6 select-none items-center justify-center rounded-full bg-white/15 text-3xl tracking-tight text-white ring-2 ring-white/30 backdrop-blur-sm ${fontHeading}`}>
          {initials(e.name)}
        </span>
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-slate-950/85 to-transparent" />
    </div>
  );
}

function Rating({ e, light = false }: { e: BrowseExpert; light?: boolean }) {
  if (!e.rating) return null;
  return (
    <span className={`flex items-center gap-1 text-13 ${light ? "text-white" : "text-slate-900"} ${fontSemi}`}>
      <span className="text-secondary-500">★</span>
      {e.rating.toFixed(1)}
      <span className={`${light ? "text-white/70" : "text-slate-500"} ${fontRegular}`}>({e.reviews})</span>
    </span>
  );
}

// Team-page style card: a tall portrait in black and white that turns to colour on hover,
// a big name under it, and the booking bar sliding up over the photo.
function ExpertMedia({ e }: { e: BrowseExpert }) {
  const [a, b] = colorsFor(e.id);
  if (e.photo)
    return (
      <>
        <img
          src={e.photo}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover object-top transition duration-700 ease-out group-hover:scale-105 lg:grayscale lg:group-hover:grayscale-0 motion-reduce:transition-none"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-slate-950/60 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
      </>
    );
  // No photo: the initials set large, like a type specimen, filling with the expert's colour on hover.
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100" style={{ backgroundImage: `linear-gradient(150deg, ${a}, ${b})` }} />
      <span aria-hidden="true" className="board-dots absolute inset-0 opacity-40" />
      <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center text-8xl tracking-tighter text-slate-300 transition duration-500 group-hover:scale-110 group-hover:text-white/90 ${fontHeading}`}>
        {initials(e.name)}
      </span>
    </>
  );
}

function ExpertCard({ e, index, saved, onSave, onBook, onProfile }: { e: BrowseExpert; index: number; saved: boolean; onSave: () => void; onBook: () => void; onProfile: () => void }) {
  const price = priceLabel(e);
  // On the photo the button is yellow; under the card on phones it is the full-width green button.
  const cta = (under = false, wide = false) =>
    e.bookable ? (
      <button type="button" onClick={onBook} className={`h-11 shrink-0 rounded-full px-4 text-13 shadow-popover transition ${wide || under ? "w-full" : ""} ${under ? "bg-primary-700 text-white shadow-none hover:bg-primary-800" : "bg-secondary-500 text-slate-900 hover:bg-secondary-400"} ${fontSemi}`}>
        Book a session
      </button>
    ) : (
      <button type="button" onClick={onProfile} className={`h-11 shrink-0 rounded-full px-4 text-13 transition ${wide || under ? "w-full" : ""} ${under ? "border border-slate-200 bg-white text-slate-900 hover:border-slate-300" : "bg-white text-slate-900 shadow-popover hover:bg-slate-100"} ${fontSemi}`}>
        View profile
      </button>
    );
  const slot = e.next ? (
    <span className="flex items-center gap-1.5">
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
      {slotLabel(e.next)}
    </span>
  ) : (
    <span>No open times yet</span>
  );

  return (
    <article className="group flex flex-col gap-4">
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-slate-100">
        <button type="button" onClick={onProfile} aria-label={`View ${e.name}`} className="absolute inset-0 block">
          <ExpertMedia e={e} />
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
          <span className="flex gap-1.5">
            <span className={`rounded-full bg-white/85 px-2 py-0.5 font-mono text-11 tracking-wider text-slate-900 backdrop-blur ${fontMedium}`}>{String(index).padStart(2, "0")}</span>
            {e.intro && (
              <span className={`flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-0.5 text-11 text-white backdrop-blur ${fontSemi}`}>
                <HugeiconsIcon icon={PlayIcon} size={11} />
                {e.intro}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onSave}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${e.name} from saved` : `Save ${e.name}`}
            className={`pointer-events-auto flex size-9 items-center justify-center rounded-full backdrop-blur transition ${saved ? "bg-white text-red-500" : "bg-white/70 text-slate-700 hover:bg-white hover:text-red-500"}`}
          >
            <HugeiconsIcon icon={FavouriteIcon} size={16} className={saved ? "fill-current" : ""} />
          </button>
        </div>

        {/* Desktop: next time and the action slide up over the photo */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-4 opacity-0 transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 lg:block motion-reduce:transition-none">
          {cta(false, true)}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 px-1">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={onProfile} className={`flex min-w-0 items-center gap-1 text-left text-xl leading-7 tracking-tight text-slate-900 ${fontHeading}`}>
            <span className="truncate">{e.name}</span>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={2.2} className="shrink-0 -translate-x-1 text-primary-700 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
          </button>
          <Rating e={e} />
        </div>
        <p className={`m-0 line-clamp-1 min-h-5 text-sm text-slate-500 ${fontRegular}`}>{e.headline}</p>
        <div className={`mt-1 flex items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 ${fontMedium}`}>
          {slot}
          {price && <span className={`shrink-0 text-sm text-slate-900 ${fontSemi}`}>{price}</span>}
        </div>
        {/* Touch and small screens: the action sits under the card */}
        <div className="mt-2 lg:hidden">{cta(true)}</div>
      </div>
    </article>
  );
}

// "Meet N experts": one expert at a time, with arrows, keys and dots, over a blurred page.
function IntroViewer({ list, start, onClose, onBook }: { list: BrowseExpert[]; start: number; onClose: () => void; onBook: (e: BrowseExpert) => void }) {
  const [i, setI] = useState(start);
  const e = list[i];
  const go = (d: number) => setI((x) => (x + d + list.length) % list.length);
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
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Meet the experts">
      <div className="overlay-fade absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={onClose} />
      <div key={e.id} className="modal-in relative flex w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <Portrait e={e} className="aspect-4/5" />
        <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
          {list.map((x, n) => (
            <span key={x.id} className={`h-1 flex-1 rounded-full ${n <= i ? "bg-white" : "bg-white/35"}`} />
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-6 flex size-9 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur hover:bg-slate-950/70">
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>
        <div className="absolute inset-x-5 bottom-24 flex flex-col gap-1 text-white">
          <p className={`text-2xl ${fontSemi}`}>{e.name}</p>
          <p dir="auto" className={`text-left text-sm text-white/70 ${fontRegular}`}>{e.nameAr}</p>
          {e.headline && <p className={`text-sm text-white/85 ${fontRegular}`}>{e.headline}</p>}
          <Rating e={e} light />
        </div>
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className={`truncate text-sm text-slate-900 ${fontBold}`}>{price ?? "Profile only"}</p>
            <p className={`truncate text-xs text-slate-500 ${fontRegular}`}>{e.next ? `Next: ${slotLabel(e.next)}` : "No open times yet"}</p>
          </div>
          {e.bookable && (
            <button type="button" onClick={() => onBook(e)} className={`shrink-0 rounded-xl bg-primary-700 px-4 py-2.5 text-sm text-white hover:bg-primary-800 ${fontSemi}`}>
              Book a session
            </button>
          )}
        </div>
        <button type="button" onClick={() => go(-1)} aria-label="Previous expert" className="absolute left-3 top-1/3 flex size-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white">
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next expert" className="absolute right-3 top-1/3 flex size-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white">
          <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
        </button>
      </div>
    </div>
  );
}

export default function ExpertsPage() {
  const { bookExpert } = useApp();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [today, setToday] = useState(false);
  const [bookableOnly, setBookableOnly] = useState(false);
  const [when, setWhen] = useState<When>("any");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<Sort>("Recommended");
  const [sortOpen, setSortOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [saved, setSaved] = useState<string[]>([]);
  const [intro, setIntro] = useState<number | null>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const away = (ev: MouseEvent) => !sortRef.current?.contains(ev.target as Node) && setSortOpen(false);
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && setSortOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [sortOpen]);

  const matches = (e: BrowseExpert, w: When) => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hay = `${e.name} ${e.nameAr} ${e.headline}`.toLowerCase();
    if (!words.every((x) => hay.includes(x))) return false;
    if (today && e.next?.day !== 0) return false;
    if (bookableOnly && !e.bookable) return false;
    if (w === "today" && e.next?.day !== 0) return false;
    if (w === "week" && !(e.next && e.next.day <= 7)) return false;
    if (w === "later" && !(e.next && e.next.day > 7)) return false;
    return true;
  };

  const list = useMemo(() => {
    const out = browseExperts.filter((e) => matches(e, when));
    const soon = (e: BrowseExpert) => (e.next ? slotDate(e.next).getTime() : Infinity);
    if (sort === "Highest rated") out.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0));
    if (sort === "Available soonest") out.sort((a, b) => soon(a) - soon(b));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, today, bookableOnly, when, sort]);

  const book = (e: BrowseExpert) => {
    if (!e.next) return bookExpert({ expertId: `expert:${e.id}`, date: "next open date", time: "to be confirmed" });
    const d = slotDate(e.next);
    bookExpert({ expertId: `expert:${e.id}`, date: d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" }), time: d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }) });
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    setQuery(draft);
    setShown(PAGE);
  };
  const clearAll = () => {
    setWhen("any");
    setToday(false);
    setBookableOnly(false);
    setQuery("");
    setDraft("");
  };

  const quick = (label: string, on: boolean, toggle: () => void) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => (toggle(), setShown(PAGE))}
      className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition ${fontMedium} ${on ? "border-primary-700 bg-primary-50 text-primary-700" : "border-transparent text-slate-700 hover:bg-slate-100"}`}
    >
      {on && <HugeiconsIcon icon={Tick02Icon} size={14} />}
      {label}
    </button>
  );

  const activeFilters = (when !== "any" ? 1 : 0) + (today ? 1 : 0) + (bookableOnly ? 1 : 0);

  return (
    <main className="w-full bg-white pt-14">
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
                  placeholder="Search by name or what they do"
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
                {browseExperts.slice(0, 4).map((e) => {
                  const [a, b] = colorsFor(e.id);
                  return (
                    <span key={e.id} className={`flex size-8 items-center justify-center overflow-hidden rounded-full text-11 text-white ring-2 ring-white ${fontSemi}`} style={{ backgroundImage: `linear-gradient(140deg, ${a}, ${b})` }}>
                      {e.photo ? <img src={e.photo} alt="" className="size-full object-cover object-top" /> : initials(e.name)}
                    </span>
                  );
                })}
              </span>
              <span className="text-left">
                <span className={`block text-sm leading-4 text-slate-900 ${fontSemi}`}>Meet {browseExperts.length} experts</span>
                <span className={`block text-xs text-slate-500 ${fontRegular}`}>Swipe through their intros</span>
              </span>
              <span className="flex size-6 items-center justify-center rounded-full bg-primary-700 text-white">
                <HugeiconsIcon icon={PlayIcon} size={12} />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Toolbar: stays under the navbar while the list scrolls. */}
      <div className="sticky top-14 z-30 w-full border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-310 items-center gap-2 py-2.5">
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((o) => !o)}
            className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition ${fontSemi} ${filtersOpen ? "border-primary-700 bg-primary-700 text-white" : "border-primary-700/40 text-primary-700 hover:bg-primary-50"}`}
          >
            <HugeiconsIcon icon={FilterHorizontalIcon} size={16} />
            Filters
            {activeFilters > 0 && <span className={`rounded-full px-1.5 text-xs ${filtersOpen ? "bg-white text-primary-700" : "bg-primary-700 text-white"}`}>{activeFilters}</span>}
          </button>
          <span className="mx-1 h-5 w-px bg-slate-200" />
          {quick("Available today", today, () => setToday((v) => !v))}
          {quick("Bookable now", bookableOnly, () => setBookableOnly((v) => !v))}
          <div ref={sortRef} className="relative ml-auto">
            <button type="button" aria-expanded={sortOpen} onClick={() => setSortOpen((o) => !o)} className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-slate-600 transition hover:bg-slate-100 ${fontRegular}`}>
              <span className="hidden sm:inline">Sort:</span>
              <span className={`text-slate-900 ${fontSemi}`}>{sort}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={16} className={`transition-transform ${sortOpen ? "rotate-180" : ""}`} />
            </button>
            {sortOpen && (
              <div role="menu" className="pop-in absolute right-0 top-full z-40 mt-1.5 flex w-52 flex-col rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl">
                {SORTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="menuitemradio"
                    aria-checked={sort === s}
                    onClick={() => (setSort(s), setSortOpen(false))}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-100 ${sort === s ? `bg-primary-50 text-primary-700 ${fontSemi}` : `text-slate-700 ${fontMedium}`}`}
                  >
                    {s}
                    {sort === s && <HugeiconsIcon icon={Tick02Icon} size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {filtersOpen && (
          <div className="fade-up mx-auto flex max-w-310 flex-col gap-3 border-t border-slate-150 py-3">
            <div>
              <p className={`mb-2 text-xs uppercase tracking-label text-slate-500 ${fontSemi}`}>When are they free</p>
              <div className="flex flex-wrap gap-1.5">
                {WHEN.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={when === w.id}
                    onClick={() => setWhen(w.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-13 transition ${fontMedium} ${when === w.id ? "border-primary-700 bg-primary-700 text-white" : "border-slate-200 text-slate-700 hover:border-primary-700/40"}`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-slate-150 pt-3">
              <p className={`text-13 text-slate-500 ${fontRegular}`}>{browseExperts.filter((e) => matches(e, when)).length} experts available</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={clearAll} className={`px-2 text-13 text-slate-700 hover:text-primary-700 ${fontSemi}`}>
                  Clear all
                </button>
                <button type="button" onClick={() => (setFiltersOpen(false), setShown(PAGE))} className={`rounded-lg bg-primary-700 px-4 py-2 text-13 text-white hover:bg-primary-800 ${fontSemi}`}>
                  Show results
                </button>
                <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
                  <HugeiconsIcon icon={Cancel01Icon} size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto flex max-w-310 flex-col gap-4 px-4 py-6 md:px-8 xl:px-0">
        <p className={`text-sm text-slate-600 ${fontMedium}`}>
          {list.length} {list.length === 1 ? "expert" : "experts"} available{query && <> for “{query}”</>}
        </p>
        {list.length ? (
          <>
            <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.slice(0, shown).map((e, i) => (
                <ExpertCard
                  key={e.id}
                  e={e}
                  index={i + 1}
                  saved={saved.includes(e.id)}
                  onSave={() => setSaved((s) => (s.includes(e.id) ? s.filter((x) => x !== e.id) : [...s, e.id]))}
                  onBook={() => book(e)}
                  onProfile={() => setIntro(browseExperts.indexOf(e))}
                />
              ))}
            </div>
            {shown < list.length && (
              <button type="button" onClick={() => setShown((n) => n + PAGE)} className={`mx-auto mt-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm text-slate-800 transition hover:border-primary-700 hover:text-primary-700 ${fontSemi}`}>
                Show more experts
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-12 text-center">
            <p className={`text-base text-slate-900 ${fontSemi}`}>No experts match</p>
            <p className={`text-sm text-slate-500 ${fontRegular}`}>Try another name, or clear the filters.</p>
            <button type="button" onClick={clearAll} className={`mt-2 rounded-xl bg-primary-700 px-4 py-2 text-sm text-white hover:bg-primary-800 ${fontSemi}`}>
              Clear all
            </button>
          </div>
        )}
      </div>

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
