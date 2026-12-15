import sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
a=s.index('/* ---------- Expert card (grid) ---------- */'); b=s.index('/* ---------- Expert row (list) ---------- */')
card='''/* ---------- Expert card (grid) ---------- */

// Futuristic card: the photo or intro video fills the card. A slim glass panel holds the details,
// and on hover HUD corner brackets, a scan line and a neon ring light up while the intro plays.
function ExpertCard({ e, saved, onSave, onBook, onProfile }: CardProps) {
  const price = priceLabel(e);
  const topic = topicLabel(e.topic);
  const [hover, setHover] = useState(false);
  const corner = "pointer-events-none absolute size-5 border-emerald-300 opacity-0 transition duration-300 group-hover:opacity-100";
  return (
    <article
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="group relative aspect-3/4 overflow-hidden rounded-3xl bg-slate-950 shadow-card ring-1 ring-slate-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-neon hover:ring-emerald-400/70 motion-reduce:transition-none"
    >
      <button type="button" onClick={onProfile} aria-label={`Watch ${e.name}'s intro`} className="absolute inset-0 block">
        <Media e={e} />
        <HoverVideo src={introVideo(e.id)} active={hover} />
        <span aria-hidden="true" className="hud-grid absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-slate-950 via-slate-950/70 to-transparent" />
        {hover && <span aria-hidden="true" className="scan-line absolute inset-x-0 h-px bg-emerald-300/80 shadow-neon" />}
        <span className="absolute left-1/2 top-2/5 flex size-14 -translate-x-1/2 -translate-y-1/2 scale-90 items-center justify-center rounded-full bg-white/10 text-white opacity-0 ring-1 ring-white/40 backdrop-blur-md transition duration-300 group-hover:scale-100 group-hover:opacity-100">
          <HugeiconsIcon icon={PlayIcon} size={20} />
        </span>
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
            <p className={`truncate text-xs text-white/60 ${fontRegular}`}>{e.headline || "Profile coming soon"}</p>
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

'''
s=s[:a]+card+s[b:]
open(p,'w',encoding='utf-8').write(s)
