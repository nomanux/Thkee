import { useEffect, useMemo, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Calendar03Icon, FilterHorizontalIcon, Tick02Icon, UserGroupIcon, PlayCircleIcon, Video01Icon } from "@hugeicons/core-free-icons";
import { consultations, type Consultation, type Slot } from "../consultations";
import { fontBold, fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { useApp } from "../store";

// "Book a consultation", modelled on thkee.com/en/consultations: one-to-one calls with open times,
// a day and field filter, sorting, and a detail card with time slots on hover, focus or tap.

const SORTS = ["Recommended", "Soonest time", "Lowest price", "Highest price"] as const;
type Sort = (typeof SORTS)[number];

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const slotDate = (s: Slot) => {
  const d = startOfToday();
  const [h, m] = s.time.split(":").map(Number);
  d.setDate(d.getDate() + s.day);
  d.setHours(h, m);
  return d;
};

const dayLabel = (day: number) => (day === 0 ? "Today" : day === 1 ? "Tomorrow" : slotDate({ day, time: "00:00" }).toLocaleDateString("en", { weekday: "long" }));
const timeLabel = (s: Slot) => slotDate(s).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
const slotLabel = (s: Slot) => `${dayLabel(s.day)} ${timeLabel(s)}`;
const usd = (n: number) => `$${n.toFixed(2)}`;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

const fields = [...new Set(consultations.map((c) => c.field))].sort();
const dayOptions = [-1, 0, 1, 2, 3, 4, 5, 6]; // -1 = any day

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-13 transition ${fontMedium} ${
        active ? "border-primary-700 bg-primary-50 text-primary-700" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function Details({ c, onClose, flip }: { c: Consultation; onClose: () => void; flip: boolean }) {
  const { bookExpert } = useApp();
  const [slot, setSlot] = useState(0);
  const picked = c.slots[slot];
  return (
    <section
      role="dialog"
      aria-label={c.title}
      /* Phones: a sheet pinned to the bottom. Desktop: a card beside the hovered card, flipped near the right edge. */
      className={`pop-in fixed inset-x-3 bottom-3 z-50 flex max-h-dvh flex-col gap-3 overflow-y-auto lg:overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl lg:absolute lg:inset-x-auto lg:bottom-auto lg:top-0 lg:z-30 lg:w-80 ${flip ? "lg:right-full lg:mr-3 lg:before:-right-3" : "lg:left-full lg:ml-3 lg:before:-left-3"} lg:before:absolute lg:before:inset-y-0 lg:before:w-3`}
    >
      <p className={`text-base leading-snug text-slate-900 ${fontSemi}`}>{c.title}</p>
      <p className={`text-13 leading-5 text-slate-600 ${fontRegular}`}>{c.description}</p>
      <div>
        <p className={`text-13 text-slate-900 ${fontSemi}`}>What you'll get</p>
        <ul className="mt-1.5 flex flex-col gap-1.5">
          {c.outcomes.map((o) => (
            <li key={o} className={`flex gap-2 text-13 leading-5 text-slate-700 ${fontRegular}`}>
              <HugeiconsIcon icon={Tick02Icon} size={16} className="mt-0.5 shrink-0 text-primary-700" />
              {o}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className={`text-13 text-slate-900 ${fontSemi}`}>Next available</p>
        <div role="radiogroup" aria-label="Pick a time" className="mt-1.5 flex flex-wrap gap-1.5">
          {c.slots.map((s, i) => (
            <button
              key={`${s.day}-${s.time}`}
              type="button"
              role="radio"
              aria-checked={slot === i}
              onClick={() => setSlot(i)}
              className={`rounded-lg border px-2.5 py-1.5 text-13 transition ${fontMedium} ${
                slot === i ? "border-primary-700 bg-primary-50 text-primary-700" : "border-slate-200 text-slate-700 hover:border-slate-300"
              }`}
            >
              {slotLabel(s)}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          bookExpert({ expertId: `consult:${c.id}`, date: slotDate(picked).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" }), time: timeLabel(picked) });
          onClose();
        }}
        className={`flex h-11 items-center justify-between rounded-xl bg-primary-700 px-4 text-sm text-white shadow-primary-button transition hover:bg-primary-800 ${fontSemi}`}
      >
        <span>
          Book a call <span className="text-white/70">· {slotLabel(picked)}</span>
        </span>
        <span>{usd(c.price)}</span>
      </button>
    </section>
  );
}

function ConsultationCard({ c, open, onOpen, onClose }: { c: Consultation; open: boolean; onOpen: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [flip, setFlip] = useState(false);
  const next = c.slots[0];
  useEffect(() => {
    if (!open || !ref.current) return;
    setFlip(ref.current.getBoundingClientRect().right + 340 > window.innerWidth);
  }, [open]);
  return (
    <div ref={ref} className="relative h-full" onMouseEnter={onOpen} onMouseLeave={onClose}>
      <button
        type="button"
        onClick={() => {
          // Mouse users already opened it on hover, so a click keeps it open. Touch users tap to toggle.
          if (window.matchMedia("(hover: hover)").matches) onOpen();
          else if (open) onClose();
          else onOpen();
        }}
        onFocus={onOpen}
        aria-expanded={open}
        className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${open ? "border-primary-700/40 shadow-xl" : "border-slate-200"}`}
      >
        <div className="relative flex aspect-video items-center justify-center" style={{ backgroundImage: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}>
          <span className={`flex size-16 items-center justify-center rounded-full bg-white/20 text-2xl text-white ring-2 ring-white/40 backdrop-blur-sm ${fontSemi}`}>{initials(c.expert)}</span>
          <span className={`absolute bottom-2.5 left-2.5 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs text-white ${fontSemi}`}>{slotLabel(next)}</span>
          <span className={`absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-11 text-slate-800 ${fontSemi}`}>
            <HugeiconsIcon icon={Video01Icon} size={12} />
            1:1 call
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <p className={`line-clamp-2 text-15 leading-snug text-slate-900 transition-colors group-hover:text-primary-700 ${fontSemi}`}>{c.title}</p>
          <p className={`truncate text-13 text-slate-500 ${fontRegular}`}>
            {c.expert} · {c.field}
          </p>
          <p className={`text-13 text-primary-700 ${fontSemi}`}>Next slot: {slotLabel(next)}</p>
          <p className={`mt-auto pt-2 text-base text-slate-900 ${fontBold}`}>{usd(c.price)}</p>
        </div>
      </button>
      {open && <Details c={c} onClose={onClose} flip={flip} />}
    </div>
  );
}

export default function ConsultationsPage() {
  const { openSearch } = useApp();
  const [day, setDay] = useState(-1);
  const [field, setField] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("Recommended");
  const [panel, setPanel] = useState<"filter" | "sort" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) return;
    const away = (e: MouseEvent) => !toolsRef.current?.contains(e.target as Node) && setPanel(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [panel]);

  const filtered = (d: number, f: string | null) => consultations.filter((c) => (d < 0 || c.slots.some((s) => s.day === d)) && (!f || c.field === f));

  const list = useMemo(() => {
    const out = filtered(day, field);
    const soonest = (c: Consultation) => slotDate(c.slots[0]).getTime();
    if (sort === "Soonest time") out.sort((a, b) => soonest(a) - soonest(b));
    if (sort === "Lowest price") out.sort((a, b) => a.price - b.price);
    if (sort === "Highest price") out.sort((a, b) => b.price - a.price);
    return out;
  }, [day, field, sort]);

  const expertCount = new Set(list.map((c) => c.expert)).size;
  const fromPrice = Math.min(...consultations.map((c) => c.price));
  const filtersOn = day >= 0 || !!field;

  const modes = [
    { title: "I want to talk to an expert", sub: "One-to-one call", icon: Video01Icon, active: true, go: () => {} },
    { title: "I want to learn with a group", sub: "Live programmes with a group", icon: UserGroupIcon, active: false, go: () => openSearch({ live: true }) },
    { title: "I want to learn at my own pace", sub: "Video and articles · start whenever you like", icon: PlayCircleIcon, active: false, go: () => openSearch({}) },
  ];

  const toolButton = (key: "filter" | "sort", icon: typeof Calendar03Icon, label: string, on: boolean) => (
    <button
      type="button"
      aria-label={label}
      aria-expanded={panel === key}
      onClick={() => setPanel((p) => (p === key ? null : key))}
      className={`relative flex size-10 items-center justify-center rounded-xl border transition ${panel === key ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}
    >
      <HugeiconsIcon icon={icon} size={18} />
      {on && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-secondary-500 ring-2 ring-white" />}
    </button>
  );

  return (
    <main className="w-full bg-white pt-14">
      <section className="w-full border-b border-slate-200 bg-slate-25 px-4 pb-6 pt-6 md:px-8">
        <div className="mx-auto flex max-w-310 flex-col gap-5">
          {/* What do you want to do? The same three paths as the live site. */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {modes.map((m) => (
              <button
                key={m.title}
                type="button"
                aria-current={m.active ? "page" : undefined}
                onClick={m.go}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  m.active ? "border-primary-700 bg-primary-700 text-white shadow-primary-button" : "border-slate-200 bg-white text-slate-900 hover:border-primary-700/40"
                }`}
              >
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${m.active ? "bg-white/15" : "bg-primary-50 text-primary-700"}`}>
                  <HugeiconsIcon icon={m.icon} size={18} />
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm ${fontSemi}`}>{m.title}</span>
                  <span className={`block truncate text-xs ${m.active ? "text-secondary-500" : "text-slate-500"} ${fontMedium}`}>{m.sub}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <h1 className={`m-0 text-3xl leading-tight tracking-tight text-slate-900 md:text-4xl ${fontHeading}`}>I want to talk to an expert</h1>
            <p className={`text-sm text-slate-600 ${fontRegular}`}>One-to-one video consultation inside Thkee · from {usd(fromPrice)}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-310 flex-col gap-4 px-4 py-6 md:px-8 xl:px-0">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={`text-base text-slate-900 ${fontSemi}`}>
              {expertCount} {expertCount === 1 ? "expert" : "experts"} with open times
            </p>
            <p className={`text-13 text-slate-500 ${fontRegular}`}>Hover over any card to see the details</p>
          </div>
          <div ref={toolsRef} className="relative flex gap-2">
            {toolButton("filter", FilterHorizontalIcon, "Filter", filtersOn)}
            {toolButton("sort", ArrowDown01Icon, "Sort", sort !== "Recommended")}

            {panel === "filter" && (
              <div className="pop-in absolute right-0 top-full z-40 mt-2 flex w-80 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
                <div>
                  <p className={`mb-2 text-13 text-slate-900 ${fontSemi}`}>Day</p>
                  <div className="flex flex-wrap gap-1.5">
                    {dayOptions.map((d) => (
                      <Chip key={d} active={day === d} onClick={() => setDay(d)}>
                        {d < 0 ? "Any day" : dayLabel(d)}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className={`mb-2 text-13 text-slate-900 ${fontSemi}`}>Field</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Chip active={!field} onClick={() => setField(null)}>
                      All fields
                    </Chip>
                    {fields.map((f) => (
                      <Chip key={f} active={field === f} onClick={() => setField(f)}>
                        {f}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-150 pt-3">
                  <button type="button" onClick={() => (setDay(-1), setField(null))} className={`text-13 text-slate-700 underline underline-offset-2 hover:text-primary-700 ${fontMedium}`}>
                    Clear
                  </button>
                  <button type="button" onClick={() => setPanel(null)} className={`rounded-xl bg-primary-700 px-4 py-2 text-13 text-white transition hover:bg-primary-800 ${fontSemi}`}>
                    Show {filtered(day, field).length}
                  </button>
                </div>
              </div>
            )}

            {panel === "sort" && (
              <div role="menu" className="pop-in absolute right-0 top-full z-40 mt-2 flex w-52 flex-col rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl">
                {SORTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="menuitemradio"
                    aria-checked={sort === s}
                    onClick={() => (setSort(s), setPanel(null))}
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

        {list.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((c) => (
              <ConsultationCard key={c.id} c={c} open={openId === c.id} onOpen={() => setOpenId(c.id)} onClose={() => setOpenId((id) => (id === c.id ? null : id))} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-12 text-center">
            <p className={`text-base text-slate-900 ${fontSemi}`}>No open times match</p>
            <p className={`text-sm text-slate-500 ${fontRegular}`}>Try another day or field.</p>
            <button type="button" onClick={() => (setDay(-1), setField(null))} className={`mt-2 rounded-xl bg-primary-700 px-4 py-2 text-sm text-white hover:bg-primary-800 ${fontSemi}`}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
