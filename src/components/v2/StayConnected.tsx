// Landing v2 copy of components/StayConnected.tsx. Edit freely: the live landing page does not use this file.
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Message01Icon, UserShield01Icon } from "@hugeicons/core-free-icons";
import { fontHeading, fontMedium, fontRegular, fontSemi } from "../../fonts";

const social = [
  { name: "Facebook", href: "https://www.facebook.com", icon: "/assets/67989.svg" },
  { name: "X", href: "https://x.com", icon: "/assets/54db1.svg" },
  { name: "LinkedIn", href: "https://www.linkedin.com", icon: "/assets/1e3a3.svg" },
  { name: "YouTube", href: "https://www.youtube.com", icon: "/assets/a4c73.svg" },
];

const photos = {
  a: "/assets/courses/ai-foundations-sara.jpg",
  b: "/assets/courses/launch-startup-saudi.jpg",
  c: "/assets/courses/python-programming.jpg",
  d: "/assets/courses/arabic-instructor.jpg",
};

/* The last block before the footer. Bright and full of faces, because this is where
   students decide to follow Thkee. The form itself comes from App.tsx. */
export default function StayConnected({ form }: { form: ReactNode }) {
  const reduce = useReducedMotion();
  const bob = (delay: number) => (reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5, delay, repeat: Infinity, ease: "easeInOut" as const } });

  return (
    <section className="w-full bg-white px-3 pb-0 pt-16 md:px-4 xl:pt-24">
      <div className="relative mx-auto w-full max-w-440 overflow-hidden rounded-3xl bg-secondary-500">
        <span aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-secondary-400" />
        <span aria-hidden="true" className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-secondary-600/30" />

        <div className="relative mx-auto grid w-full max-w-320 grid-cols-1 items-center gap-12 px-6 py-12 md:px-10 lg:grid-cols-12 lg:gap-8 lg:py-16">
          <div className="flex flex-col items-start lg:col-span-6">
            <div className="flex items-center" aria-hidden="true">
              {[photos.a, photos.d, photos.b].map((src, i) => (
                <img key={src} src={src} alt="" className={`size-10 rounded-full border-2 border-secondary-500 object-cover object-right ${i > 0 ? "-ml-3" : ""}`} />
              ))}
            </div>
            <h2 className={`m-0 mt-6 max-w-140 text-40 leading-tight tracking-tight text-balance text-slate-900 md:text-52 ${fontHeading}`}>Stay Connected via Thkee</h2>
            <p className={`m-0 mt-4 max-w-120 text-lg leading-7 text-slate-900/80 ${fontRegular}`}>Join us on social media, get in touch with us for support.</p>

            <div className="mt-8 w-full max-w-130">{form}</div>
            <p className={`m-0 mt-4 flex items-center gap-2 text-sm text-slate-900/80 ${fontMedium}`}>
              <HugeiconsIcon icon={UserShield01Icon} size={20} strokeWidth={1.8} />
              We protect your privacy
            </p>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {social.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className={`flex h-11 items-center gap-2 rounded-full bg-slate-900 pl-3.5 pr-4 text-13 text-white transition hover:-translate-y-0.5 hover:bg-slate-800 motion-reduce:transition-none ${fontSemi}`}>
                  <img alt="" src={s.icon} className="size-5" />
                  {s.name}
                </a>
              ))}
            </div>
          </div>

          {/* Faces and a live conversation, so it feels like a place people are already in */}
          <div className="relative hidden h-110 lg:col-span-6 lg:block">
            <img src={photos.a} alt="" loading="lazy" className="absolute left-4 top-0 w-72 rotate-3 rounded-2xl border-4 border-white object-cover shadow-popover" />
            <img src={photos.b} alt="" loading="lazy" className="absolute bottom-0 right-0 w-80 -rotate-3 rounded-2xl border-4 border-white object-cover shadow-popover" />
            <img src={photos.c} alt="" loading="lazy" className="absolute bottom-10 left-0 w-52 -rotate-6 rounded-2xl border-4 border-white object-cover shadow-popover" />

            <motion.div {...bob(0)} className="absolute right-10 top-8 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-popover">
              <img src={photos.d} alt="" className="size-10 rounded-full object-cover object-right" />
              <span className="flex flex-col gap-1.5">
                <span className="h-2 w-28 rounded-full bg-slate-200" />
                <span className="flex gap-1">
                  <span className="size-1.5 rounded-full bg-primary-700" />
                  <span className="size-1.5 rounded-full bg-primary-700/60" />
                  <span className="size-1.5 rounded-full bg-primary-700/30" />
                </span>
              </span>
            </motion.div>

            <motion.span {...bob(1.2)} className="absolute left-60 top-48 flex size-14 items-center justify-center rounded-full bg-white text-red-500 shadow-popover">
              <HugeiconsIcon icon={FavouriteIcon} size={24} strokeWidth={1.8} />
            </motion.span>

            <motion.span {...bob(2.2)} className="absolute bottom-40 right-4 flex size-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-popover">
              <HugeiconsIcon icon={Message01Icon} size={20} strokeWidth={1.8} />
            </motion.span>
          </div>
        </div>
      </div>
    </section>
  );
}
