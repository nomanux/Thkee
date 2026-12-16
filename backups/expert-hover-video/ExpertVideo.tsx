import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PauseIcon, PlayIcon, VolumeHighIcon, VolumeMute02Icon } from "@hugeicons/core-free-icons";

// PLACEHOLDER VIDEOS: public/videos/expert-intro-1…6.mp4 are 9:16 sample clips. Swap in each
// expert's real intro (e.g. a `video` field on the expert) before launch.
const POOL = 6;
export const introVideo = (key: string) => `/videos/expert-intro-${([...key].reduce((s, c) => s + c.charCodeAt(0), 0) % POOL) + 1}.mp4`;
export const SAMPLE_LENGTH = "0:08";

/** Muted preview that plays only while `active` (card hover). */
export function HoverVideo({ src, active }: { src: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else {
      v.pause();
      v.currentTime = 0;
    }
  }, [active]);
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={`absolute inset-0 size-full object-cover transition duration-500 ${active ? "opacity-100" : "opacity-0"}`}
    />
  );
}

/** Vertical reel player: autoplays muted, tap to pause, sound toggle, reports progress. */
export function Reel({ src, onProgress, onEnded, className = "relative" }: { src: string; onProgress?: (p: number) => void; onEnded?: () => void; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted, src]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  return (
    <div className={`overflow-hidden bg-slate-900 ${className}`}>
      <video
        ref={ref}
        key={src}
        src={src}
        autoPlay
        muted={muted}
        playsInline
        loop={!onEnded}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => onProgress?.(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        onEnded={onEnded}
        onClick={toggle}
        className="absolute inset-0 size-full cursor-pointer object-cover"
      />
      {!playing && (
        <button type="button" onClick={toggle} aria-label="Play video" className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-popover">
          <HugeiconsIcon icon={PlayIcon} size={26} />
        </button>
      )}
      <div className="absolute right-3 top-14 z-10 flex flex-col gap-2">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"} className="flex size-9 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur hover:bg-slate-950/70">
          <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={16} />
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn sound on" : "Turn sound off"} className="flex size-9 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur hover:bg-slate-950/70">
          <HugeiconsIcon icon={muted ? VolumeMute02Icon : VolumeHighIcon} size={16} />
        </button>
      </div>
    </div>
  );
}
