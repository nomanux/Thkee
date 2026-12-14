// Landing v2 copy of components/StartLearning.tsx. Edit freely: the live landing page does not use this file.
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, Certificate01Icon, CheckmarkCircle02Icon, PlayCircleIcon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../../fonts";
import { useApp } from "../../store";

// Three facts that answer "what do I get?" before the visitor clicks.
const perks = [
  { icon: PlayCircleIcon, label: "Short video lessons" },
  { icon: UserGroupIcon, label: "Optional live sessions" },
  { icon: Certificate01Icon, label: "Certificate when you finish" },
];

export default function StartLearning() {
  const { user, openAuth, setOverlay } = useApp();
  const reduce = useReducedMotion();
  const float = (delay: number) => (reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5, delay, repeat: Infinity, ease: "easeInOut" as const } });

  return (
    <section className="w-full bg-white px-4 py-16 md:px-8 xl:py-24">
      <div className="relative mx-auto w-full max-w-330 overflow-hidden rounded-3xl bg-primary-900">
        {/* Background: soft light from the top right, a faint grid fading out to the left */}
        <div aria-hidden="true" className="bg-cta-glow absolute inset-0" />
        <div aria-hidden="true" className="bg-cta-grid absolute inset-0" />

        <div className="relative grid grid-cols-1 items-center lg:grid-cols-2">
          <div className="px-6 pt-10 sm:px-10 sm:pt-12 lg:py-16 lg:pl-14 lg:pr-0">
            <span className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-primary-200 ${fontMedium}`}>
              <span className="size-1.5 rounded-full bg-secondary-500" />
              Ready when you are
            </span>

            <h2 className={`m-0 mt-5 text-34 leading-tight tracking-tight text-white md:text-46 ${fontHeading}`}>
              Start learning
              <br />
              on <span className="text-secondary-400">your terms.</span>
            </h2>

            <p className={`m-0 mt-4 max-w-115 text-base leading-6.5 text-primary-200/80 ${fontRegular}`}>
              Switch careers, earn a certificate or pick up a new skill. Learn at your own pace, on any device, whenever your day allows.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2">
              {perks.map((p) => (
                <li key={p.label} className={`flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-13 text-white/90 ring-1 ring-white/10 ${fontMedium}`}>
                  <HugeiconsIcon icon={p.icon} size={15} strokeWidth={1.8} className="text-secondary-400" />
                  {p.label}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => (user ? setOverlay({ type: "catalog" }) : openAuth())}
                className={`group flex h-12.5 items-center justify-center gap-2 rounded-full bg-secondary-500 pl-6 pr-1.5 text-15 text-slate-900 transition hover:bg-secondary-400 ${fontSemi}`}
              >
                Get started
                <span className="flex size-9.5 items-center justify-center rounded-full bg-slate-900 text-secondary-400 transition group-hover:translate-x-0.5">
                  <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setOverlay({ type: "catalog" })}
                className={`flex h-12.5 items-center justify-center rounded-full px-6 text-15 text-white ring-1 ring-white/25 transition hover:bg-white/10 ${fontSemi}`}
              >
                Browse courses
              </button>
            </div>
          </div>

          {/* Illustration with two small progress cards, to show what learning here feels like */}
          <div className="relative mx-auto h-80 w-full max-w-120 sm:h-96 lg:h-118 lg:max-w-none">
            <img
              src="/illustrations/online-class-laptop.svg"
              alt=""
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto max-w-none"
            />

            <motion.div
              {...float(0)}
              className="absolute left-4 top-10 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-popover sm:left-8 lg:left-4 lg:top-16"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} strokeWidth={1.8} />
              </span>
              <span>
                <span className={`block text-13 leading-4.5 text-slate-900 ${fontSemi}`}>Lesson 3 done</span>
                <span className={`block text-xs text-slate-500 ${fontRegular}`}>Next: Build your first screen</span>
              </span>
            </motion.div>

            <motion.div
              {...float(1.5)}
              className="absolute bottom-8 right-4 w-48 rounded-2xl bg-white p-3.5 shadow-popover sm:right-8 lg:bottom-14 lg:right-16"
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs text-slate-500 ${fontMedium}`}>UI Design Basics</span>
                <span className={`flex items-center gap-1 text-xs text-primary-700 ${fontSemi}`}>
                  <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.5} />
                  67%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-2/3 rounded-full bg-primary-600" />
              </div>
              <span className={`mt-2 block text-11 text-slate-400 ${fontRegular}`}>8 of 12 lessons</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
