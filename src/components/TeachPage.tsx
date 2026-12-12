import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowRight02Icon, Award01Icon, CheckmarkCircle02Icon, Idea01Icon, PencilEdit02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { openInstructorStart } from "../store";

const imgHero = "/assets/6f650.png";

const benefits: { icon: IconSvgElement; title: string; text: string; card: string }[] = [
  { icon: PencilEdit02Icon, title: "Teach Ahead", text: "You always have control over your own content when you publish a course.", card: "border-primary-200 bg-primary-50" },
  { icon: Idea01Icon, title: "Inspire student", text: "Impart Your Knowledge, Foster Interests and Skills, Enhance Career Paths", card: "border-secondary-200 bg-secondary-50" },
  { icon: Award01Icon, title: "Earn Reward", text: "Broaden Connections, Strengthen Expertise, Generate Income through Enrollments", card: "border-indigo-100 bg-indigo-50" },
];

const stats = [
  ["3500+", "Students worldwide"],
  ["3500+", "Students worldwide"],
  ["4960+", "Total course views"],
  ["9870+", "Students community"],
  ["3500+", "Students worldwide"],
];

const steps = [
  {
    label: "Design Your Curriculum",
    art: "/illustrations/course-checklist.svg",
    tone: "bg-primary-50",
    intro: "Brief description about planning and structuring the course content, setting clear learning objectives, and organizing the flow of topics.",
    points: ["Define clear learning outcomes for each module.", "Create engaging and relevant lessons that support those outcomes.", "Use various teaching materials like slides, videos, and quizzes to reinforce learning."],
  },
  {
    label: "Record your course",
    art: "/illustrations/talking-to-phone-tripod.svg",
    tone: "bg-secondary-50",
    intro: "Brief description about recording clear lessons at home with simple equipment, and editing them so students can follow along.",
    points: ["Choose a quiet space with good lighting.", "Record short lessons that each cover one idea.", "Review and edit your videos before uploading them."],
  },
  {
    label: "Publish for everyone",
    art: "/illustrations/course-pricing-card.svg",
    tone: "bg-indigo-50",
    intro: "Brief description about publishing your course on the marketplace and helping the right students discover it.",
    points: ["Write a clear course title and description.", "Set your price and publish your course.", "Share your course with your own audience."],
  },
];

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay }}>
      {children}
    </motion.div>
  );
}

function Title({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`m-0 text-34 leading-tight tracking-tight text-balance text-slate-900 md:text-44 ${fontHeading} ${className}`}>{children}</h2>;
}

// Counts up to the number once it scrolls into view. Keeps the "+" and shows the final number straight away when motion is reduced.
function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\d+)(.*)$/);
  const target = m ? Number(m[1]) : 0;
  const suffix = m ? m[2] : "";
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) return setN(target);
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

function StartButton({ label, onDark = false }: { label: string; onDark?: boolean }) {
  return (
    <button
      type="button"
      onClick={openInstructorStart}
      className={`group flex h-12.5 w-fit items-center gap-2 rounded-full pl-6 pr-1.5 text-15 transition ${fontSemi} ${onDark ? "bg-secondary-500 text-slate-900 hover:bg-secondary-400" : "bg-slate-900 text-white shadow-2xl hover:bg-slate-800"}`}
    >
      {label}
      <span className={`flex size-9.5 items-center justify-center rounded-full transition group-hover:translate-x-0.5 ${onDark ? "bg-slate-900 text-white" : "bg-secondary-500 text-slate-900"}`}>
        <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
      </span>
    </button>
  );
}

const ctaPhotos = [
  { src: "/assets/courses/ai-foundations-sara.jpg", pos: "left-10 top-12 w-56 -rotate-6", delay: 0 },
  { src: "/assets/courses/python-programming.jpg", pos: "left-28 bottom-12 w-44 rotate-3", delay: 1 },
  { src: "/assets/courses/launch-startup-saudi.jpg", pos: "right-10 top-14 w-52 rotate-6", delay: 0.6 },
  { src: "/assets/courses/bank-insurance.jpg", pos: "right-24 bottom-12 w-48 -rotate-3", delay: 1.6 },
];

export default function TeachPage() {
  const reduce = useReducedMotion();
  const bob = (delay: number) => (reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5, delay, repeat: Infinity, ease: "easeInOut" as const } });

  return (
    <main className="w-full bg-white pt-14">
      {/* Hero: one person, one promise, one button */}
      <section className="relative overflow-hidden bg-slate-25 px-4 pb-20 pt-10 md:px-8 lg:pb-24 lg:pt-16">
        <div aria-hidden="true" className="bg-glow-corner absolute inset-0" />
        <div className="relative mx-auto grid w-full max-w-330 grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className={`m-0 max-w-160 text-40 leading-tight tracking-tight text-balance text-slate-900 md:text-52 ${fontHeading}`}>
              Inspiration, Innovation and{" "}
              <span className="relative whitespace-nowrap">
                Discovery
                <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-secondary-500">
                  <path d="M3 8 C 45 2, 90 3, 115 6 S 172 11, 197 4" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className={`m-0 mt-5 max-w-120 text-lg leading-7 text-slate-600 ${fontRegular}`}>Make a difference in the lives of other people - including your own.</p>
            <div className="mt-8">
              <StartButton label="Let's get started." />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:mr-6 lg:ml-auto">
            <span aria-hidden="true" className="absolute inset-0 -rotate-3 rounded-3xl bg-primary-100" />
            <span aria-hidden="true" className="dot-grid absolute -bottom-7 -left-7 size-40" />
            <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-slate-100 shadow-panel">
              <img src={imgHero} alt="An instructor smiling at his phone" fetchPriority="high" className="size-full object-cover object-top" />
            </div>

            <motion.div {...bob(0)} className="absolute -left-3 top-16 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-popover sm:-left-12">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} strokeWidth={1.8} />
              </span>
              <span>
                <span className={`block text-13 leading-4.5 text-slate-900 ${fontSemi}`}>Course published</span>
                <span className={`block text-xs text-slate-500 ${fontRegular}`}>Just now</span>
              </span>
            </motion.div>

            <motion.div {...bob(1.5)} className="absolute -bottom-6 -right-2 w-48 rounded-2xl bg-white p-3.5 shadow-popover sm:-right-10">
              <span className={`block text-xs text-slate-500 ${fontMedium}`}>New students</span>
              <div className="mt-1 flex items-end justify-between">
                <span className={`text-xl leading-6 text-slate-900 ${fontHeading}`}>+12</span>
                <span aria-hidden="true" className="flex items-end gap-1">
                  {["h-2", "h-3", "h-2.5", "h-4", "h-5", "h-6"].map((h, i) => (
                    <span key={i} className={`w-1.5 rounded-full ${h} ${i === 5 ? "bg-primary-700" : "bg-primary-200"}`} />
                  ))}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why teach */}
      <section className="bg-white px-4 py-16 md:px-8 xl:py-24">
        <div className="mx-auto w-full max-w-330">
          <Reveal className="mx-auto flex max-w-150 flex-col items-center gap-3 text-center">
            <Title>Discover your potential.</Title>
            <p className={`m-0 text-base leading-6.5 text-slate-500 ${fontRegular}`}>Here you will find the top featured courses presented by category.</p>
          </Reveal>
          <ul className="m-0 mt-14 grid list-none gap-5 p-0 md:grid-cols-3">
            {benefits.map((b, i) => (
              <li key={b.title} className={i === 1 ? "md:mt-10" : ""}>
                <Reveal delay={i * 0.1} className="h-full">
                  <article className={`h-full rounded-3xl border p-8 transition duration-300 hover:-translate-y-1 hover:shadow-panel motion-reduce:transition-none ${b.card}`}>
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-primary-700 shadow-card">
                      <HugeiconsIcon icon={b.icon} size={26} strokeWidth={1.6} />
                    </span>
                    <h3 className={`m-0 mt-8 text-xl leading-7 text-slate-900 ${fontHeading}`}>{b.title}</h3>
                    <p className={`m-0 mt-2 text-base leading-6.5 text-slate-600 ${fontRegular}`}>{b.text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Numbers */}
      <section className="bg-primary-900 px-4 py-12 md:px-8 md:py-14">
        <ul className="m-0 mx-auto flex max-w-330 list-none flex-wrap justify-center gap-x-4 gap-y-10 p-0">
          {stats.map(([value, label], i) => (
            <li key={i} className="flex w-1/2 flex-col items-center gap-1.5 text-center sm:w-1/3 lg:w-auto lg:flex-1 lg:border-l lg:border-white/10 lg:first:border-l-0">
              <span className={`text-34 leading-none text-white md:text-44 ${fontHeading}`}>
                <CountUp value={value} />
              </span>
              <span className={`text-sm text-primary-200/80 ${fontRegular}`}>{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Three steps, all visible at once */}
      <section className="bg-slate-25 px-4 py-16 md:px-8 xl:py-24">
        <div className="mx-auto w-full max-w-330">
          <Reveal className="mx-auto flex max-w-150 flex-col items-center gap-3 text-center">
            <Title>How to become an Instructor</Title>
            <p className={`m-0 text-base leading-6.5 text-slate-500 ${fontRegular}`}>Here you will find the top featured courses presented by category.</p>
          </Reveal>

          <ol className="m-0 mt-14 grid list-none gap-6 p-0 lg:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.label} className="relative">
                <Reveal delay={i * 0.12} className="h-full">
                  <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-3 shadow-card">
                    <div className={`relative flex h-52 items-center justify-center overflow-hidden rounded-2xl ${s.tone}`}>
                      <img src={s.art} alt="" loading="lazy" className="h-64 w-auto max-w-none" />
                      <span className={`absolute left-4 top-4 flex size-9 items-center justify-center rounded-full bg-white text-sm text-slate-900 shadow-card ${fontSemi}`}>{i + 1}</span>
                    </div>
                    <div className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-6">
                      <h3 className={`m-0 text-xl leading-7 text-slate-900 ${fontHeading}`}>{s.label}</h3>
                      <p className={`m-0 text-sm leading-6.5 text-slate-500 ${fontRegular}`}>{s.intro}</p>
                      <ul className="m-0 mt-auto flex list-none flex-col gap-3 border-t border-slate-100 p-0 pt-5">
                        {s.points.map((p) => (
                          <li key={p} className={`flex gap-3 text-sm leading-6 text-slate-700 ${fontRegular}`}>
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                              <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.5} />
                            </span>
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="absolute -right-7 top-24 z-10 hidden size-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 lg:flex">
                    <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Final call: real instructors from the platform around one clear message */}
      <section className="bg-white px-4 pb-16 md:px-8 xl:pb-24">
        <div className="relative mx-auto w-full max-w-330 overflow-hidden rounded-3xl bg-primary-900">
          <div aria-hidden="true" className="bg-cta-glow absolute inset-0" />
          {ctaPhotos.map((ph) => (
            <motion.img
              key={ph.src}
              src={ph.src}
              alt=""
              loading="lazy"
              {...bob(ph.delay)}
              className={`absolute hidden rounded-xl border-4 border-white object-cover shadow-popover lg:block ${ph.pos}`}
            />
          ))}

          <div className="relative mx-auto flex max-w-150 flex-col items-center px-6 pb-8 pt-16 text-center lg:py-28">
            <h2 className={`m-0 text-40 leading-tight tracking-tight text-balance text-white md:text-52 ${fontHeading}`}>
              Become an Instructor <span className="text-secondary-500">Today</span>
            </h2>
            <p className={`m-0 mt-4 text-lg leading-7 text-primary-100 ${fontRegular}`}>Join the world's largest online learning marketplace.</p>
            <div className="mt-9">
              <StartButton label="Start teaching today" onDark />
            </div>
          </div>

          <div className="relative flex justify-center gap-3 px-6 pb-12 lg:hidden">
            {ctaPhotos.slice(0, 3).map((ph, i) => (
              <img key={ph.src} src={ph.src} alt="" loading="lazy" className={`w-28 rounded-lg border-2 border-white object-cover shadow-popover sm:w-36 ${i === 0 ? "-rotate-6" : i === 1 ? "mt-4" : "rotate-6"}`} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
