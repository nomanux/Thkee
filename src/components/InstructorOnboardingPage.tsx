import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon, BookOpen01Icon, CheckmarkBadge01Icon, Tick02Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../fonts";
import { useApp, useStoredState } from "../store";
import Radio from "./Radio";

const imgLogo = "/assets/9afd8.svg";

const terms: { title: string; text: string; icon: IconSvgElement; card: string }[] = [
  { icon: BookOpen01Icon, card: "bg-primary-50", title: "You own your content", text: "You keep ownership of every course you create. By publishing on Thkee you allow us to host, stream and promote it on the platform. Upload only material you made or have the right to use, including videos, slides, images and music. You can unpublish a course at any time." },
  { icon: CheckmarkBadge01Icon, card: "bg-secondary-50", title: "What we expect from courses", text: "Courses must teach real skills and stay accurate, clear and respectful. Video and sound should be easy to follow. Titles must match the content, and copied material or links that send students to other sites are not allowed. Our team reviews each course before it goes live and may ask for changes." },
  { icon: Wallet01Icon, card: "bg-indigo-50", title: "Students, payments and support", text: "Answer student questions in a reasonable time and treat every student with respect. You set your course price within the marketplace guidelines. Thkee handles payments and shows your earnings in your reports. Refunds follow the Refund Policy. Our support team helps you with setup, recording and publishing." },
];
const introText = "Thkee courses are video-based experiences that give students the chance to learn actionable skills. Whether you have experience teaching, or it's your first time, we'll help you package your knowledge into an online course that improves student lives.";

const termsArt = "/illustrations/fit/course-checklist.svg";

const steps: { title: string; text: string; question: string; options: string[]; art: string }[] = [
  {
    title: "Share your knowledge",
    text: introText,
    question: "What kind of teaching have you done before?",
    options: ["In Person Informally", "In Person Professionally", "Online", "Other"],
    art: "/illustrations/fit/online-class-laptop.svg",
  },
  {
    title: "Create a course",
    text: "Over the years we've helped thousands of instructors learn how to record at home. No matter your experience level, you can become a video pro too. We'll equip you with the latest resources, tips, and support to help you succeed.",
    question: 'How much of a video "pro" are you?',
    options: ["I'm a beginner", "I have some knowledge", "I'm experienced", "I have videos, ready to upload"],
    art: "/illustrations/fit/talking-to-phone-tripod.svg",
  },
  {
    title: "Expand your reach",
    text: "Once you publish your course, you can grow your student audience and make an impact with the support of Thkee's marketplace promotions and also through your own marketing efforts. Together, we'll help the right students discover your course.",
    question: "Do you have an audience to share your course with?",
    options: ["Not at the moment", "I have a small following", "I have a sizeable following", "I have a large community"],
    art: "/illustrations/fit/rocket-launch.svg",
  },
];

// Also used on the Components page.
export function Stepper({ current }: { current: number }) {
  return (
    <ol aria-label={`Step ${current + 1} of ${steps.length}`} className="flex w-full max-w-160 items-center">
      {steps.map((step, i) => (
        <li key={step.title} className={`flex items-center ${i === 0 ? "" : "flex-1"}`}>
          {i > 0 && <span className={`mx-1 h-0 flex-1 border-t ${i <= current ? "border-solid border-emerald-600" : "border-dashed border-slate-300"}`} />}
          {i < current ? (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-200">
              <span className="flex size-4 items-center justify-center rounded-full bg-emerald-600">
                <svg viewBox="0 0 24 24" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              </span>
            </span>
          ) : i === current ? (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-200">
              <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500">
                <span className="size-1.5 rounded-xs bg-white" />
              </span>
            </span>
          ) : (
            <span className="mx-1 size-4 shrink-0 rounded-full border border-slate-500 bg-white" />
          )}
        </li>
      ))}
    </ol>
  );
}

// Three bars that fill as the person moves on. Replaces the dotted line on this page only.
function Progress({ current }: { current: number }) {
  return (
    <ol aria-label={`Step ${current + 1} of ${steps.length}`} className="m-0 flex w-full list-none gap-2 p-0">
      {steps.map((s, i) => (
        <li key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= current ? "bg-primary-700" : "bg-slate-200"}`} />
      ))}
    </ol>
  );
}

const ghostButton = `flex h-12 items-center gap-2 rounded-full px-5 text-15 text-slate-700 transition hover:bg-slate-100 ${fontSemi}`;
const mainButton = `group flex h-12 items-center gap-2 rounded-full bg-slate-900 pl-6 pr-1.5 text-15 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 ${fontSemi}`;

function MainButton({ children, disabled, onClick }: { children: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={mainButton}>
      {children}
      <span className={`flex size-9 items-center justify-center rounded-full transition group-hover:translate-x-0.5 group-disabled:translate-x-0 ${disabled ? "bg-slate-300 text-white" : "bg-secondary-500 text-slate-900"}`}>
        <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
      </span>
    </button>
  );
}

export default function InstructorOnboardingPage() {
  const { notify } = useApp();
  const reduce = useReducedMotion();
  const [, setOnboarded] = useStoredState("thkee.instructor", false);
  const [, setSurvey] = useStoredState<string[]>("thkee.instructorSurvey", []);
  const [step, setStep] = useState(-1);
  const [agreed, setAgreed] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const exit = () => {
    window.location.hash = "#/teach";
  };
  const go = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const complete = () => {
    setSurvey(answers);
    setOnboarded(true);
    // The stored flag is written by an effect, so it is set here too before the dashboard reads it.
    localStorage.setItem("thkee.instructor", "true");
    window.location.hash = "#/instructor";
    notify("Welcome to Thkee, Instructor!");
  };
  const current = steps[step];
  const art = current ? current.art : termsArt;
  const fade = reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.25 } };

  return (
    <div className="grid min-h-dvh w-full grid-cols-1 gap-3 bg-slate-25 p-3 lg:h-dvh lg:grid-cols-12 lg:overflow-hidden">
      {/* Left: where you are and why. Stays put while the questions change. */}
      <aside className="relative flex flex-col overflow-hidden rounded-3xl bg-primary-900 p-6 text-white lg:col-span-4 lg:p-8 xl:p-10">
        <div aria-hidden="true" className="bg-cta-glow absolute inset-0" />
        <div className="relative flex items-center justify-between">
          <img src={imgLogo} alt="Thkee" className="h-8 w-24" />
          <button type="button" onClick={exit} className={`flex items-center gap-1.5 rounded-full border border-white/20 py-1.5 pl-2.5 pr-4 text-sm text-white transition hover:bg-white/10 ${fontMedium}`}>
            <HugeiconsIcon icon={ArrowLeft02Icon} size={16} strokeWidth={2} />
            Exit
          </button>
        </div>

        <div className="relative mt-8 lg:mt-12">
          <AnimatePresence mode="wait">
            <motion.div key={step} {...fade}>
              <h1 className={`m-0 text-32 leading-tight tracking-tight text-balance ${fontHeading}`}>{current ? current.title : "Become an Instructor"}</h1>
              <p className={`m-0 mt-4 text-15 leading-6.5 text-primary-100 ${fontRegular}`}>{current ? current.text : introText}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative mt-8 hidden min-h-0 flex-1 lg:block">
          <div className="relative size-full overflow-hidden rounded-2xl bg-white">
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square h-3/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-50" />
            <AnimatePresence mode="wait">
              <motion.img key={art} src={art} alt="" {...fade} className="absolute inset-8 size-[calc(100%-4rem)] object-contain" />
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* Right: one decision at a time */}
      <main className="flex min-h-0 flex-col rounded-3xl bg-white px-5 py-10 sm:px-10 lg:col-span-8 lg:overflow-y-auto lg:px-10 xl:px-14">
        <div className="m-auto w-full max-w-200">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div key={`q${step}`} {...fade}>
                <Progress current={step} />
                <fieldset className="m-0 mt-10 flex flex-col gap-3 border-0 p-0">
                  <legend className={`mb-6 p-0 text-26 leading-9 tracking-tight text-slate-900 md:text-28 ${fontHeading}`}>{current.question}</legend>
                  {current.options.map((option) => {
                    const checked = answers[step] === option;
                    return (
                      <label key={option} className={`flex h-14 cursor-pointer items-center gap-3 rounded-xl border px-4 text-base text-slate-800 transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700 ${checked ? "border-primary-700 bg-primary-50" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-25"} ${fontMedium}`}>
                        <input type="radio" name={`step-${step}`} checked={checked} onChange={() => setAnswers((a) => Object.assign([...a], { [step]: option }))} className="sr-only" />
                        <Radio checked={checked} className="rounded-full" />
                        {option}
                      </label>
                    );
                  })}
                </fieldset>
                <div className="mt-10 flex items-center justify-between">
                  <button type="button" onClick={() => go(step - 1)} className={ghostButton}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={18} strokeWidth={2} />
                    Previous
                  </button>
                  <MainButton disabled={!answers[step]} onClick={step === steps.length - 1 ? complete : () => go(step + 1)}>
                    {step === steps.length - 1 ? "Complete" : "Continue"}
                  </MainButton>
                </div>
              </motion.div>
            ) : (
              <motion.div key="terms" {...fade}>
                {/* Three equal cards side by side so the whole text is visible without scrolling */}
                <div tabIndex={0} aria-label="Instructor terms" className="grid gap-4 md:grid-cols-3">
                  {terms.map((t) => (
                    <section key={t.title} className={`flex flex-col gap-3 rounded-2xl p-5 ${t.card}`}>
                      <span className="flex size-11 items-center justify-center rounded-xl bg-white text-primary-700 shadow-card">
                        <HugeiconsIcon icon={t.icon} size={22} strokeWidth={1.6} />
                      </span>
                      <h2 className={`m-0 mt-1 text-base leading-6 text-slate-900 ${fontSemi}`}>{t.title}</h2>
                      <p className={`m-0 text-13 leading-5 text-slate-600 ${fontRegular}`}>{t.text}</p>
                    </section>
                  ))}
                </div>
                <label className={`mt-6 flex w-full cursor-pointer items-center gap-3 text-sm leading-5 text-slate-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary-700 ${fontRegular}`}>
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="sr-only" />
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition ${agreed ? "border-primary-700 bg-primary-700 text-white" : "border-slate-300 bg-white text-transparent"}`}>
                    <HugeiconsIcon icon={Tick02Icon} size={13} strokeWidth={3} />
                  </span>
                  I agree to the terms of use, instructor terms and privacy
                </label>
                <div className="mt-8 flex items-center justify-between">
                  <button type="button" onClick={exit} className={ghostButton}>
                    Decline
                  </button>
                  <MainButton disabled={!agreed} onClick={() => go(0)}>
                    Accept
                  </MainButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
