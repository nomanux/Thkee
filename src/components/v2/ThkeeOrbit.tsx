// Landing v2 copy of components/ThkeeOrbit.tsx. Edit freely: the live landing page does not use this file.
import { useId } from "react";
import { useReducedMotion } from "motion/react";

/*
  The Thkee mark in orbit.

  Idea: the yellow chevron is the Thkee "k", the learner moving forward.
  One circular arrow travels around it without stopping: learning is a loop
  you keep coming back to (learn, practise, review). The violet sparkles are
  the AI guide working beside the learner. The small dots are the people and
  ideas around you.

  Depth trick: the arrow is drawn twice, cut in half. The top half is clipped
  to sit behind the chevron and the bottom half sits in front of it, so the
  arrow looks as if it really wraps around the mark. Both halves move in sync.
*/

// Orbit geometry, before the tilt.
const CX = 290;
const CY = 268;
const RX = 270;
const RY = 112;
const TILT = -18;
const DUR = "7s";
const ARC = 0.72; // how much of the orbit the arrow covers

const f = (n: number) => n.toFixed(2);

// Closed ellipse that starts at the right point and travels over the top first.
const ORBIT = `M${CX + RX} ${CY} A${RX} ${RY} 0 1 0 ${CX - RX} ${CY} A${RX} ${RY} 0 1 0 ${CX + RX} ${CY} Z`;

// Arc-length table along the same direction, used for the dash size and the still pose.
const samples = (() => {
  const pts: { x: number; y: number; s: number; a: number }[] = [];
  let s = 0;
  let prev = { x: CX + RX, y: CY };
  for (let i = 0; i <= 720; i++) {
    const t = (-i * Math.PI) / 360;
    const x = CX + RX * Math.cos(t);
    const y = CY + RY * Math.sin(t);
    s += Math.hypot(x - prev.x, y - prev.y);
    pts.push({ x, y, s, a: (Math.atan2(y - prev.y, x - prev.x) * 180) / Math.PI });
    prev = { x, y };
  }
  return pts;
})();
const LENGTH = samples[samples.length - 1].s;
const DASH = LENGTH * ARC;

// Still pose for reduced motion: arrow tip on the top right.
const STILL_HEAD = samples[40];
const STILL_OFFSET = -(STILL_HEAD.s - DASH);

const CHEVRON =
  "M111.684 153.86C109.679 151.099 109.679 148.474 111.684 146.071L215.454 25.7371C219.894 20.5726 220.637 14.965 217.597 8.9824C214.556 2.9998 209.804 0 203.308 0H159.612C141.211 0 125.489 5.79509 112.409 17.4023C109.368 20.0783 106.483 23.027 103.77 26.3337L28.8021 116.226L27.9209 117.334L0 150.349L27.9209 186.176L104.392 284.352C118.543 302.317 136.978 311.299 159.612 311.299H203.308C210.167 311.299 215.16 308.3 218.201 302.317C221.242 296.334 220.724 290.573 216.663 284.949L111.684 153.843V153.86Z";
const SPARK_BIG =
  "M56.0481 4.92206C57.5431 4.92206 58.8386 5.95816 59.1672 7.41664L61.4637 17.6118C63.1403 25.0549 68.9528 30.8674 76.3958 32.5441L86.591 34.8406C88.0498 35.1692 89.0857 36.4646 89.0857 37.9597C89.0857 39.4547 88.0498 40.7502 86.591 41.0787L76.3958 43.3753C68.9528 45.0519 63.1403 50.8644 61.4637 58.3075L59.1672 68.5027C58.8386 69.9614 57.5431 70.9973 56.0481 70.9973C54.553 70.9973 53.2575 69.9614 52.9289 68.5027L50.6324 58.3075C48.9558 50.8644 43.1433 45.0519 35.7003 43.3753L25.505 41.0787C24.0465 40.7502 23.0104 39.4547 23.0104 37.9597C23.0104 36.4646 24.0465 35.1692 25.505 34.8406L35.7003 32.5441C43.1433 30.8674 48.9558 25.0549 50.6324 17.6118L52.9289 7.41664C53.2575 5.95816 54.553 4.92206 56.0481 4.92206Z";
const SPARK_SMALL =
  "M21.9326 56.1972C22.9008 56.1972 23.7397 56.868 23.9525 57.8127L25.0148 62.5288C25.7402 65.7489 28.2549 68.2636 31.4749 68.9889L36.191 70.0512C37.1357 70.264 37.8066 71.103 37.8066 72.0712C37.8066 73.0393 37.1357 73.8783 36.191 74.0912L31.4749 75.1535C28.2549 75.8787 25.7402 78.3934 25.0148 81.6135L23.9525 86.3296C23.7397 87.2743 22.9008 87.9452 21.9326 87.9452C20.9644 87.9452 20.1254 87.2743 19.9127 86.3296L18.8504 81.6135C18.125 78.3934 15.6103 75.8787 12.3901 75.1535L7.6741 74.0912C6.72958 73.8783 6.05859 73.0393 6.05859 72.0712C6.05859 71.103 6.72958 70.264 7.6741 70.0512L12.3901 68.9889C15.6103 68.2636 18.125 65.7489 18.8504 62.5288L19.9127 57.8127C20.1254 56.868 20.9644 56.1972 21.9326 56.1972Z";

// Arrowhead drawn pointing right, with its tip at 0,0.
const HEAD = "M-15 -11 L0 0 L-15 11";

export default function ThkeeOrbit({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const ring = `ring-${id}`;
  const spark = `spark-${id}`;
  const shadow = `shadow-${id}`;
  const back = `back-${id}`;
  const front = `front-${id}`;
  const tilt = `rotate(${TILT} ${CX} ${CY})`;
  const h = DASH / LENGTH;

  // One half of the arrow. Both halves share the same timing, so they line up.
  const arrowHalf = (clip: string) => (
    <g clipPath={`url(#${clip})`}>
      <path d={ORBIT} fill="none" stroke={`url(#${ring})`} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${f(DASH)} ${f(LENGTH - DASH)}`} strokeDashoffset={reduce ? f(STILL_OFFSET) : 0}>
        {!reduce && <animate attributeName="stroke-dashoffset" from="0" to={f(-LENGTH)} dur={DUR} repeatCount="indefinite" />}
      </path>
      {reduce ? (
        <path d={HEAD} transform={`translate(${f(STILL_HEAD.x)} ${f(STILL_HEAD.y)}) rotate(${f(STILL_HEAD.a)})`} fill="none" stroke="#0f7a65" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={HEAD} fill="none" stroke="#0f7a65" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <animateMotion path={ORBIT} dur={DUR} repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints={`${f(h)};1;0;${f(h)}`} keyTimes={`0;${f(1 - h)};${f(1 - h)};1`} />
        </path>
      )}
    </g>
  );

  return (
    <svg viewBox="0 30 600 490" className={`thkee-orbit ${className}`} role="img" aria-label="Thkee logo with a circular arrow travelling around it and AI sparkles">
      <defs>
        <linearGradient id={ring} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d5c4b" />
          <stop offset="1" stopColor="#0f7a65" />
        </linearGradient>
        <linearGradient id={spark} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#7d40ff" />
          <stop offset="1" stopColor="#330ff9" />
        </linearGradient>
        <filter id={shadow} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        {/* Halves of the orbit, in the tilted space */}
        <clipPath id={back}>
          <rect x="-200" y="-400" width="1000" height={CY + 400} />
        </clipPath>
        <clipPath id={front}>
          <rect x="-200" y={CY} width="1000" height="600" />
        </clipPath>
      </defs>

      <style>{`
        .thkee-orbit .to-float { animation: to-float 6s ease-in-out infinite; }
        .thkee-orbit .to-shadow { animation: to-shadow 6s ease-in-out infinite; transform-origin: 300px 486px; transform-box: view-box; }
        .thkee-orbit .to-twinkle { animation: to-twinkle 3.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .thkee-orbit .to-twinkle-late { animation-delay: 1.1s; }
        .thkee-orbit .to-dot { animation: to-dot 5s ease-in-out infinite; }
        .thkee-orbit .to-dot-late { animation-delay: 2s; }
        @keyframes to-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes to-shadow { 0%, 100% { transform: scaleX(1); } 50% { transform: scaleX(0.86); } }
        @keyframes to-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.82); opacity: 0.75; } }
        @keyframes to-dot { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @media (prefers-reduced-motion: reduce) {
          .thkee-orbit * { animation: none !important; }
        }
      `}</style>

      {/* Ground shadow */}
      <ellipse className="to-shadow" cx="300" cy="486" rx="120" ry="13" fill="#d48700" fillOpacity="0.14" filter={`url(#${shadow})`} />

      <g className="to-float">
        {/* One faint circle to frame the mark */}
        <circle cx="300" cy="270" r="150" fill="none" stroke="#e2e8f0" strokeWidth="1" />

        {/* Arrow, top half: behind the chevron */}
        <g transform={tilt}>{arrowHalf(back)}</g>

        {/* The Thkee chevron */}
        <path d={CHEVRON} transform="translate(164 91) scale(1.148)" fill="#f5a623" />

        {/* AI sparkles */}
        <g transform="translate(330 168) scale(1.45)">
          <path className="to-twinkle" d={SPARK_BIG} fill={`url(#${spark})`} />
          <path className="to-twinkle to-twinkle-late" d={SPARK_SMALL} fill={`url(#${spark})`} />
        </g>

        {/* Arrow, bottom half: in front of the chevron */}
        <g transform={tilt}>{arrowHalf(front)}</g>

        {/* People and ideas around the learner */}
        <circle className="to-dot" cx="180" cy="186" r="7" fill="#fbbf24" />
        <circle className="to-dot to-dot-late" cx="452" cy="368" r="6" fill="#34d399" />
        <circle className="to-dot to-dot-late" cx="96" cy="300" r="11" fill="none" stroke="#d5cdff" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
