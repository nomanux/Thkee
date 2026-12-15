import sys, re
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    assert old in s, old[:80]
    s=s.replace(old,new,count)

rep('import ExpertStories from "./ExpertStories";','import ExpertStories from "./ExpertStories";\nimport { HoverVideo, introVideo, Reel, SAMPLE_LENGTH } from "./ExpertVideo";')
rep('const introLen = ','const introLen = ') if 'const introLen = ' in s else None

# Card: hover video, taller media, watch button
rep('''function ExpertCard({ e, saved, onSave, onBook, onProfile }: CardProps) {
  const price = priceLabel(e);
  const topic = topicLabel(e.topic);
  return (
    <article className="group''','''function ExpertCard({ e, saved, onSave, onBook, onProfile }: CardProps) {
  const price = priceLabel(e);
  const topic = topicLabel(e.topic);
  const [hover, setHover] = useState(false);
  return (
    <article onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="group''')
rep('''      <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
        <button type="button" onClick={onProfile} aria-label={`View ${e.name}`} className="absolute inset-0 block">
          <Media e={e} />
        </button>''','''      <div className="relative aspect-4/5 overflow-hidden bg-slate-100">
        <button type="button" onClick={onProfile} aria-label={`Watch ${e.name}'s intro`} className="absolute inset-0 block">
          <Media e={e} />
          <HoverVideo src={introVideo(e.id)} active={hover} />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-slate-950/60 to-transparent" />
          <span className={`absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 py-1 pl-1 pr-3 text-xs text-slate-900 shadow-sm backdrop-blur transition group-hover:bg-white ${fontSemi}`}>
            <span className="flex size-6 items-center justify-center rounded-full bg-primary-700 text-white">
              <HugeiconsIcon icon={PlayIcon} size={11} />
            </span>
            {hover ? "Playing intro" : `Watch intro · ${e.intro ?? SAMPLE_LENGTH}`}
          </span>
        </button>''')
rep('''            <SlotBadge e={e} />
            {e.intro && (
              <span className={`flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-1 text-11 text-white backdrop-blur ${fontSemi}`}>
                <HugeiconsIcon icon={PlayIcon} size={11} />
                {e.intro}
              </span>
            )}
          </span>''','''            <SlotBadge e={e} />
          </span>''')
# list row: always intro
s=re.sub(r'\{e\.intro && \(\n(\s*)<span className=\{`flex items-center gap-1 text-xs text-slate-500 \$\{fontMedium\}`\}>\n\s*<HugeiconsIcon icon=\{Video01Icon\} size=\{14\} />\n\s*Intro \{e\.intro\}\n\s*</span>\n\s*\)\}',
 lambda m: '''<button type="button" onClick={onProfile} className={`flex items-center gap-1 text-xs text-primary-700 hover:underline ${fontMedium}`}>
            <HugeiconsIcon icon={Video01Icon} size={14} />
            Watch intro · {e.intro ?? SAMPLE_LENGTH}
          </button>''', s, count=1)
assert 'Watch intro · {e.intro ?? SAMPLE_LENGTH}' in s.split('function ExpertRow')[1]

# drop "Has intro video" filter: every expert has a video now
rep('''                    <Toggle on={introOnly} onClick={() => setIntroOnly((v) => !v)} label="Has intro video" hint="Watch before you book" />\n''','')
rep('    if (introOnly && !e.intro) return false;\n','')
rep('  const [introOnly, setIntroOnly] = useState(false);\n','')
rep('    setIntroOnly(false);\n','')
rep(' + (introOnly ? 1 : 0)','')
rep('''    ...(introOnly ? [{ label: "Has intro video", clear: () => setIntroOnly(false) }] : []),\n''','')
rep('bookableOnly, introOnly, savedOnly','bookableOnly, savedOnly')

# Intro viewer -> vertical reels
a=s.index('/* ---------- Intro viewer ---------- */'); b=s.index('/* ---------- Popover helper ---------- */')
s=s[:a]+'''/* ---------- Intro viewer ---------- */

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

'''+s[b:]
# hero pill text
rep('Swipe through their intros','Watch their intro videos')
open(p,'w',encoding='utf-8').write(s)
