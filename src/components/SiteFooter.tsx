import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { fontMedium, fontRegular } from "../fonts";

const imgLogo = "/assets/13bd6.svg";
const imgNelc = "/assets/05dd6.svg";
const social = [
  { name: "Facebook", href: "https://www.facebook.com", icon: "/assets/67989.svg" },
  { name: "X", href: "https://x.com", icon: "/assets/54db1.svg" },
  { name: "LinkedIn", href: "https://www.linkedin.com", icon: "/assets/1e3a3.svg" },
  { name: "YouTube", href: "https://www.youtube.com", icon: "/assets/a4c73.svg" },
];

type Props = {
  /** The language picker, which lives in App.tsx because it reads the app state. */
  language: ReactNode;
  /** The payment method badges. */
  payments: ReactNode;
  onInfo: (page: string) => void;
  onTeach: () => void;
  onFaq: () => void;
};

const linkClass = `group flex w-fit items-center gap-1 text-left text-sm text-slate-300 transition-colors hover:text-white ${fontRegular}`;

function FooterLink({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={linkClass}>
      {children}
      <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} className="-translate-x-1 text-secondary-500 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none" />
    </button>
  );
}

function Heading({ children }: { children: string }) {
  return <p className={`m-0 mb-5 text-xs uppercase tracking-widest text-slate-500 ${fontMedium}`}>{children}</p>;
}

export default function SiteFooter({ language, payments, onInfo, onTeach, onFaq }: Props) {
  return (
    <footer className="w-full shrink-0 bg-white p-3 md:p-4">
      <div className="relative mx-auto w-full max-w-440 overflow-hidden rounded-3xl bg-slate-900">
        <div aria-hidden="true" className="bg-cta-glow absolute inset-0 opacity-60" />
        {/* The logo again, very large and faint, cropped by the bottom edge */}
        <img aria-hidden="true" alt="" src={imgLogo} className="pointer-events-none absolute -bottom-24 left-1/2 w-2/3 max-w-4xl -translate-x-1/2 opacity-5" />

        <div className="relative mx-auto w-full max-w-320 px-6 pb-8 pt-14 md:px-10 lg:pt-20">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
            <div className="col-span-2 flex flex-col items-start gap-6 lg:col-span-5">
              <img alt="Thkee" src={imgLogo} className="h-9 w-auto" />
              <p className={`m-0 max-w-96 text-base leading-7 text-slate-300 ${fontRegular}`}>Founded to Innovate: Thkee transforms e-learning with personalized paths and interactive content, aiming to make quality education accessible worldwide.</p>
              {language}
            </div>

            <nav aria-label="Company" className="lg:col-span-2 lg:col-start-6">
              <Heading>Company</Heading>
              <div className="flex flex-col gap-3.5">
                <FooterLink onClick={() => onInfo("About us")}>About us</FooterLink>
                <FooterLink onClick={() => onInfo("Our Vision")}>Our Vision</FooterLink>
                <FooterLink onClick={() => onInfo("Career")}>Career</FooterLink>
                <FooterLink onClick={() => onInfo("Company")}>Company</FooterLink>
              </div>
            </nav>

            <nav aria-label="Services" className="lg:col-span-2">
              <Heading>Services</Heading>
              <div className="flex flex-col gap-3.5">
                <FooterLink onClick={onFaq}>Help & support</FooterLink>
                <FooterLink onClick={onTeach}>Teach on Thkee</FooterLink>
                <FooterLink onClick={() => onInfo("Blog")}>Blog</FooterLink>
              </div>
            </nav>

            <div className="col-span-2 flex flex-col gap-5 sm:col-span-1 lg:col-span-3 lg:col-start-10">
              <div>
                <Heading>Follow us on</Heading>
                <div className="flex gap-2.5">
                  {social.map((s) => (
                    <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={`Thkee on ${s.name}`} className="flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:-translate-y-0.5 hover:border-secondary-500 hover:bg-white/10 motion-reduce:transition-none">
                      <img alt="" src={s.icon} className="size-5" />
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex h-24 w-fit items-center rounded-2xl border border-white/10 bg-white/5 px-5">
                <img alt="National eLearning Center" src={imgNelc} className="h-16 w-auto" />
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 md:flex-row">
            <div className="flex">{payments}</div>
            <p className={`m-0 text-xs uppercase tracking-wide text-slate-500 ${fontMedium}`}>Copyright © 2025 Thkee. All rights reserved.</p>
            <div className="flex items-center gap-5">
              {[
                ["Terms of Service", () => onInfo("Terms of Service")],
                ["Privacy Policy", () => onInfo("Privacy Policy")],
                ["FAQ", onFaq],
              ].map(([label, fn]) => (
                <button key={label as string} type="button" onClick={fn as () => void} className={`text-xs text-slate-400 transition-colors hover:text-white ${fontMedium}`}>
                  {label as string}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
