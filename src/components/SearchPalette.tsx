import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, BookOpen01Icon, Calendar03Icon, ChartIncreaseIcon, Clock01Icon, DashboardSquare01Icon, PlayCircleIcon, Search01Icon, UserGroupIcon, Video01Icon } from "@hugeicons/core-free-icons";
import { categoryColors } from "../data";
import { fontFor, fontMedium, fontRegular, fontSemi } from "../fonts";
import { useApp } from "../store";
import {
  popularSearches,
  programTypeLabel,
  searchCategories,
  searchCourses,
  searchExperts,
  trendingIds,
  type CatalogCategory,
  type CatalogCourse,
  type CatalogExpert,
  type ProgramType,
} from "../searchCatalog";

// Command-palette search, modelled on the live thkee.com search (Ctrl+K).
// Empty query: category chips and a trending list. Typed query: grouped results with a preview panel.

type Item =
  | { kind: "course"; course: CatalogCourse }
  | { kind: "expert"; expert: CatalogExpert }
  | { kind: "category"; category: CatalogCategory }
  | { kind: "query"; text: string };

const TYPE_ICON: Record<ProgramType, typeof Video01Icon> = {
  recorded: PlayCircleIcon,
  "multi-session": Calendar03Icon,
  "single-session": Video01Icon,
  bookable: Clock01Icon,
};

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[ً-ٟـ]/g, "") // Arabic diacritics and tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

function score(fields: { text: string; weight: number }[], words: string[]) {
  let total = 0;
  for (const w of words) {
    let best = 0;
    for (const f of fields) {
      const t = normalise(f.text);
      if (!t.includes(w)) continue;
      const atStart = t.startsWith(w) || t.includes(` ${w}`);
      best = Math.max(best, f.weight * (atStart ? 2 : 1));
    }
    if (!best) return 0; // every word must match somewhere
    total += best;
  }
  return total;
}

function rank<T>(list: T[], words: string[], fields: (x: T) => { text: string; weight: number }[], limit: number) {
  return list
    .map((x) => ({ x, s: score(fields(x), words) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((r) => r.x);
}

function Thumb({ course, size = "size-12" }: { course: CatalogCourse; size?: string }) {
  const [a, b] = categoryColors(course.category);
  return (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full text-white shadow-sm`} style={{ backgroundImage: `linear-gradient(135deg, ${a}, ${b})` }}>
      <HugeiconsIcon icon={TYPE_ICON[course.type]} size={20} strokeWidth={1.8} />
    </span>
  );
}

function Initials({ name, size = "size-12" }: { name: string; size?: string }) {
  const letters = name
    .replace(/^(Dr\.|Prof\.)\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm text-white ${fontSemi}`}>{letters}</span>;
}

function StarRow({ value }: { value: number }) {
  return (
    <span className="relative inline-flex text-base leading-none" aria-hidden="true">
      <span className="text-slate-300">★★★★★</span>
      <span className="absolute inset-y-0 left-0 overflow-hidden text-secondary-500" style={{ width: `${(value / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

function SectionLabel({ icon, children }: { icon: typeof BookOpen01Icon; children: string }) {
  return (
    <p className={`flex items-center gap-2 px-5 pb-2 pt-4 text-xs uppercase tracking-wider text-slate-500 ${fontSemi}`}>
      <HugeiconsIcon icon={icon} size={15} strokeWidth={1.8} />
      {children}
    </p>
  );
}

export default function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openSearch } = useApp();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const q = query.trim();
  const words = useMemo(() => normalise(q).split(/\s+/).filter(Boolean), [q]);

  const results = useMemo(() => {
    if (!words.length) return { courses: [], experts: [], categories: [], queries: [] };
    return {
      courses: rank(searchCourses, words, (c) => [
        { text: c.title, weight: 5 },
        { text: c.titleAr, weight: 5 },
        { text: c.instructor ?? "", weight: 3 },
        { text: c.category, weight: 2 },
        { text: programTypeLabel[c.type], weight: 2 },
        { text: c.subtitle, weight: 1 },
      ], 8),
      experts: rank(searchExperts, words, (x) => [
        { text: x.name, weight: 5 },
        { text: x.nameAr, weight: 5 },
        { text: x.headline, weight: 1 },
      ], 4),
      categories: rank(searchCategories, words, (x) => [{ text: x.name, weight: 3 }], 3),
      queries: rank(popularSearches, words, (x) => [{ text: x.text, weight: 1 }], 2),
    };
  }, [words]);

  const trending = useMemo(() => trendingIds.map((id) => searchCourses.find((c) => c.id === id)).filter((c): c is CatalogCourse => !!c), []);

  const items: Item[] = q
    ? [
        ...results.courses.map((course) => ({ kind: "course" as const, course })),
        ...results.experts.map((expert) => ({ kind: "expert" as const, expert })),
        ...results.categories.map((category) => ({ kind: "category" as const, category })),
        ...results.queries.map((x) => ({ kind: "query" as const, text: x.text })),
      ]
    : trending.map((course) => ({ kind: "course" as const, course }));

  const current = items[active];

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const viewAll = () => {
    openSearch(q ? { q } : {});
    onClose();
  };

  const select = (item: Item | undefined) => {
    if (!item) return viewAll();
    if (item.kind === "course") openSearch({ category: item.course.category });
    else if (item.kind === "expert") openSearch({ q: item.expert.name });
    else if (item.kind === "category") openSearch({ category: item.category.name });
    else return setQuery(item.text);
    onClose();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (items.length ? (a + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(current);
    }
  };

  const rowClass = (i: number) =>
    `relative flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors ${
      active === i ? "bg-secondary-50 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-secondary-500" : "hover:bg-slate-50"
    }`;

  const arrow = (i: number) => (
    <HugeiconsIcon icon={ArrowRight02Icon} size={18} className={`shrink-0 text-secondary-600 transition-opacity ${active === i ? "opacity-100" : "opacity-0"}`} />
  );

  const courseRow = (course: CatalogCourse, i: number, meta: string, live = false) => (
    <button key={course.id} type="button" role="option" aria-selected={active === i} data-index={i} className={rowClass(i)} onMouseEnter={() => setActive(i)} onClick={() => select(items[i])}>
      <Thumb course={course} />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-15 text-slate-900 ${fontMedium}`}>{course.title}</span>
        <span className={`block truncate text-13 text-slate-500 ${fontRegular}`}>{meta}</span>
      </span>
      {live && (
        <span className={`flex shrink-0 items-center gap-1.5 text-13 text-red-600 ${fontMedium}`}>
          <span className="size-2 rounded-full bg-red-600" />
          Live
        </span>
      )}
      {arrow(i)}
    </button>
  );

  let index = -1;
  const next = () => ++index;
  const total = items.length;

  return (
    <div className="fixed inset-0 z-200 flex items-start justify-center sm:px-4 sm:pt-16" role="presentation">
      <div className="overlay-fade absolute inset-0 bg-slate-900/45 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search for courses"
        onKeyDown={onKeyDown}
        className="modal-in relative flex h-dvh w-full max-w-4xl flex-col overflow-hidden border-t-4 border-secondary-500 bg-white shadow-2xl sm:h-auto sm:max-h-palette sm:rounded-2xl"
      >
        {/* Search field */}
        <div className="flex items-center gap-3 border-b border-slate-200 p-4 sm:px-5">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border-2 border-secondary-200 bg-white px-4 focus-within:border-secondary-500">
            <HugeiconsIcon icon={Search01Icon} size={20} className="shrink-0 text-slate-500" />
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded="true"
              aria-controls="search-palette-list"
              aria-autocomplete="list"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder="Search for courses, topics, or instructors..."
              className={`min-w-0 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none ${fontRegular}`}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => (setQuery(""), setActive(0), inputRef.current?.focus())} className="text-slate-400 transition hover:text-slate-700">
                ✕
              </button>
            )}
          </label>
          <button type="button" onClick={onClose} className={`shrink-0 px-2 text-base text-slate-900 transition hover:text-primary-700 ${fontSemi}`}>
            Cancel
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          {/* Result list */}
          <div ref={listRef} id="search-palette-list" role="listbox" aria-label="Search suggestions" className="min-h-0 flex-1 overflow-y-auto pb-2">
            {!q && (
              <>
                <p className={`px-5 pt-5 text-sm text-slate-600 ${fontMedium}`}>Explore categories</p>
                <div className="flex flex-wrap gap-2 px-5 pt-3">
                  {searchCategories.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => select({ kind: "category", category: cat })}
                      className={`rounded-full bg-slate-100 px-4 py-2.5 text-sm text-slate-800 transition hover:bg-primary-700 hover:text-white ${fontMedium}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                  <button type="button" onClick={viewAll} className={`flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 px-4 py-2.5 text-sm text-slate-700 transition hover:border-primary-700 hover:text-primary-700 ${fontMedium}`}>
                    All categories
                    <HugeiconsIcon icon={ArrowRight02Icon} size={16} />
                  </button>
                </div>
                <SectionLabel icon={ChartIncreaseIcon}>Trending</SectionLabel>
                {trending.map((course, i) => courseRow(course, next(), course.instructor ?? course.category, i === 0))}
              </>
            )}

            {q && total === 0 && (
              <div className="px-5 py-12 text-center">
                <p className={`text-base text-slate-900 ${fontSemi}`}>No results for "{q}"</p>
                <p className={`mt-1 text-sm text-slate-500 ${fontRegular}`}>Try a different word, a category or an instructor's name.</p>
              </div>
            )}

            {q && results.courses.length > 0 && (
              <>
                <SectionLabel icon={BookOpen01Icon}>Courses</SectionLabel>
                {results.courses.map((course) => courseRow(course, next(), course.category))}
              </>
            )}

            {q && results.experts.length > 0 && (
              <>
                <SectionLabel icon={UserGroupIcon}>Experts</SectionLabel>
                {results.experts.map((expert) => {
                  const i = next();
                  return (
                    <button key={expert.id} type="button" role="option" aria-selected={active === i} data-index={i} className={rowClass(i)} onMouseEnter={() => setActive(i)} onClick={() => select(items[i])}>
                      <Initials name={expert.name} />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-15 text-slate-900 ${fontMedium}`}>{expert.name}</span>
                        {expert.headline && <span className={`block truncate text-13 text-slate-500 ${fontRegular}`}>{expert.headline}</span>}
                      </span>
                      {arrow(i)}
                    </button>
                  );
                })}
              </>
            )}

            {q && results.categories.length > 0 && (
              <>
                <SectionLabel icon={DashboardSquare01Icon}>Categories</SectionLabel>
                {results.categories.map((cat) => {
                  const i = next();
                  return (
                    <button key={cat.name} type="button" role="option" aria-selected={active === i} data-index={i} className={rowClass(i)} onMouseEnter={() => setActive(i)} onClick={() => select(items[i])}>
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <HugeiconsIcon icon={DashboardSquare01Icon} size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-15 text-slate-900 ${fontMedium}`}>{cat.name}</span>
                        <span className={`block text-13 text-slate-500 ${fontRegular}`}>{cat.count} courses</span>
                      </span>
                      {arrow(i)}
                    </button>
                  );
                })}
              </>
            )}

            {q && results.queries.length > 0 && (
              <>
                <SectionLabel icon={Search01Icon}>Popular searches</SectionLabel>
                {results.queries.map((x) => {
                  const i = next();
                  return (
                    <button key={x.text} type="button" role="option" aria-selected={active === i} data-index={i} className={rowClass(i)} onMouseEnter={() => setActive(i)} onClick={() => select(items[i])}>
                      <HugeiconsIcon icon={Search01Icon} size={18} className="shrink-0 text-slate-400" />
                      <span className={`flex-1 truncate text-15 text-slate-800 ${fontMedium}`}>{x.text}</span>
                      {arrow(i)}
                    </button>
                  );
                })}
              </>
            )}
          </div>

          {/* Preview panel: shown for the highlighted course or expert while typing, as on the live site. */}
          {q && current && (current.kind === "course" || current.kind === "expert") && (
            <aside className="hidden w-80 shrink-0 flex-col border-l border-slate-200 bg-slate-50 p-5 md:flex" aria-live="polite">
              {current.kind === "course" ? (
                <>
                  <div
                    className="flex aspect-video items-end rounded-xl p-4 text-white shadow-sm"
                    style={{ backgroundImage: `linear-gradient(135deg, ${categoryColors(current.course.category)[0]}, ${categoryColors(current.course.category)[1]})` }}
                  >
                    <span className={`flex items-center gap-1.5 rounded-md bg-white/20 px-2 py-1 text-xs backdrop-blur ${fontMedium}`}>
                      <HugeiconsIcon icon={TYPE_ICON[current.course.type]} size={14} />
                      {programTypeLabel[current.course.type]}
                    </span>
                  </div>
                  <p className={`mt-4 line-clamp-3 text-base leading-6 text-slate-900 ${fontSemi}`}>{current.course.title}</p>
                  {current.course.instructor && <p className={`mt-1 text-13 text-slate-600 ${fontRegular}`}>By {current.course.instructor}</p>}
                  <p className={`mt-2 line-clamp-3 text-13 leading-5 text-slate-500 ${fontRegular}`}>{current.course.subtitle}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <StarRow value={current.course.rating ?? 0} />
                    <span className={`text-sm text-slate-900 ${fontSemi}`}>{(current.course.rating ?? 0).toFixed(1)}</span>
                    <span className={`text-sm text-slate-500 ${fontRegular}`}>
                      ({current.course.reviews} {current.course.reviews === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className={`rounded-full bg-white px-3 py-1 text-xs text-slate-700 ring-1 ring-slate-200 ${fontMedium}`}>
                      {current.course.students} {current.course.students === 1 ? "student" : "students"}
                    </span>
                    <span className={`rounded-full bg-white px-3 py-1 text-xs text-slate-700 ring-1 ring-slate-200 ${fontMedium}`}>{current.course.category}</span>
                  </div>
                </>
              ) : (
                <>
                  <Initials name={current.expert.name} size="size-20" />
                  <p className={`mt-4 text-lg text-slate-900 ${fontSemi}`}>{current.expert.name}</p>
                  <p dir="auto" className={`text-13 text-slate-500 ${fontFor(current.expert.nameAr, fontRegular, "font-normal")}`}>
                    {current.expert.nameAr}
                  </p>
                  {current.expert.headline && <p className={`mt-2 text-sm leading-5 text-slate-600 ${fontRegular}`}>{current.expert.headline}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <StarRow value={current.expert.rating} />
                    <span className={`text-sm text-slate-900 ${fontSemi}`}>{current.expert.rating.toFixed(1)}</span>
                    <span className={`text-sm text-slate-500 ${fontRegular}`}>({current.expert.reviews} reviews)</span>
                  </div>
                </>
              )}
              <button type="button" onClick={() => select(current)} className={`mt-auto h-12 rounded-xl bg-primary-700 text-base text-white shadow-md transition hover:bg-primary-800 ${fontSemi}`}>
                View details
              </button>
            </aside>
          )}
        </div>

        {/* Footer */}
        <div className={`hidden items-center gap-4 border-t border-slate-200 bg-slate-50 px-5 py-3 text-13 text-slate-500 sm:flex ${fontRegular}`}>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-sm border border-slate-300 bg-white px-1.5 text-xs">↑</kbd>
            <kbd className="rounded-sm border border-slate-300 bg-white px-1.5 text-xs">↓</kbd>
            to navigate
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-sm border border-slate-300 bg-white px-1.5 text-xs">↵</kbd>
            to select
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-sm border border-slate-300 bg-white px-1.5 text-xs">ESC</kbd>
            to close
          </span>
          {q && (
            <button type="button" onClick={viewAll} className={`ml-auto text-secondary-700 transition hover:text-secondary-800 ${fontMedium}`}>
              View all results →
            </button>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {q ? `${total} ${total === 1 ? "result" : "results"} available.` : ""}
        </p>
      </div>
    </div>
  );
}
