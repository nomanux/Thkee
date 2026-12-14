// Landing v2 copy of components/Faq.tsx. Edit freely: the live landing page does not use this file.
import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { faqs } from "../../data";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../../fonts";
import { useApp } from "../../store";

type Audience = "Student" | "Instructor";

const audiences: { id: Audience; label: string; hint: string }[] = [
  { id: "Student", label: "I'm a student", hint: "Classes, certificates, refunds" },
  { id: "Instructor", label: "I'm an instructor", hint: "Earnings, equipment, content" },
];

export default function Faq() {
  const { setOverlay } = useApp();
  const reduce = useReducedMotion();
  const uid = useId();
  const [audience, setAudience] = useState<Audience>("Student");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const items = faqs[audience];

  const pick = (a: Audience) => {
    setAudience(a);
    setOpenIndex(0);
  };

  return (
    <section id="faq" className="scroll-mt-20 w-full bg-white px-4 py-16 md:px-8 xl:py-24">
      <div className="mx-auto grid w-full max-w-330 grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Left: who are you, then the questions change */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className={`m-0 text-34 leading-tight tracking-tight text-balance text-slate-900 md:text-44 ${fontHeading}`}>Questions we get a lot</h2>
            <p className={`m-0 mt-4 text-base leading-6.5 text-slate-600 ${fontRegular}`}>Short answers for the things learners and instructors ask us most.</p>

            <div role="tablist" aria-label="Who is asking" className="mt-8 flex flex-col gap-2">
              {audiences.map((a) => {
                const active = audience === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => pick(a.id)}
                    className={`relative flex flex-col items-start rounded-xl border px-5 py-3.5 text-left transition-colors ${active ? "border-primary-700/30 bg-primary-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
                  >
                    <span className={`text-base ${active ? "text-primary-800" : "text-slate-800"} ${fontSemi}`}>{a.label}</span>
                    <span className={`text-13 ${active ? "text-primary-700/80" : "text-slate-500"} ${fontRegular}`}>{a.hint}</span>
                    {active && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-primary-700" />}
                  </button>
                );
              })}
            </div>

            <p className={`m-0 mt-8 text-sm leading-5.5 text-slate-500 ${fontRegular}`}>
              Money questions?{" "}
              <button type="button" onClick={() => setOverlay({ type: "info", page: "Refund Policy" })} className={`group inline-flex items-center gap-1 text-primary-700 underline decoration-primary-700/30 underline-offset-4 transition hover:decoration-primary-700 ${fontMedium}`}>
                Read the refund policy
                <HugeiconsIcon icon={ArrowRight02Icon} size={14} strokeWidth={2} className="transition group-hover:translate-x-0.5" />
              </button>
            </p>
          </div>
        </div>

        {/* Right: the questions */}
        <motion.ol
          key={audience}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="m-0 list-none border-t border-slate-200 p-0 lg:col-span-8"
        >
          {items.map((item, i) => {
            const open = openIndex === i;
            const panel = `${uid}-${audience}-${i}`;
            return (
              <li key={item.q} className="border-b border-slate-200">
                <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpenIndex(open ? null : i)} className="group flex w-full items-start gap-4 py-6 text-left md:gap-6 md:py-7">
                  <span aria-hidden="true" className={`w-7 shrink-0 pt-1.5 text-13 tabular-nums text-slate-400 ${fontMedium}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`flex-1 text-lg leading-7 transition-colors md:text-xl md:leading-8 ${open ? "text-primary-700" : "text-slate-900 group-hover:text-primary-700"} ${fontHeading}`}>{item.q}</span>
                  <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border transition duration-300 motion-reduce:transition-none ${open ? "rotate-45 border-primary-700 bg-primary-700 text-white" : "border-slate-300 text-slate-700 group-hover:border-primary-700"}`}>
                    <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={2} />
                  </span>
                </button>
                <div id={panel} role="region" className={`grid transition-all duration-300 motion-reduce:transition-none ${open ? "grid-rows-expanded" : "grid-rows-collapsed"}`}>
                  <div className="overflow-hidden">
                    <p className={`m-0 max-w-170 pb-7 pl-11 pr-2 text-base md:pr-14 leading-6.5 text-slate-600 md:pl-13 ${fontRegular}`}>{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
}
