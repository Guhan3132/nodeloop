import Link from "next/link";
import { lead, PATTERNS_HREF } from "./content";
import { btnLg } from "./ui";

/*
 * The closing call to action on a painted sky, as on canvas board 13: soft clouds drift on the right, a few petals
 * fall, and the Nodeloop mark flies as a small kite. The sky is drawn in SVG (no stock image), decorative only.
 * The drift and petals are CSS in globals.css (.sky-*), off with reduced motion.
 */

const navy = "#141c3d";

export function SkyCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden border-t border-border/60 bg-[linear-gradient(180deg,#86b6dd_0%,#a9cbe8_38%,#cfdcf2_72%,#e9e6f5_100%)]"
    >
      <svg aria-hidden viewBox="0 0 1440 400" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 -z-10 size-full">
        <defs>
          <filter id="sky-paint" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={7} />
            <feDisplacementMap in="SourceGraphic" scale={34} />
            <feGaussianBlur stdDeviation={1.4} />
          </filter>
          <filter id="sky-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
          <radialGradient id="sky-warm" cx="50%" cy="30%" r="70%">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset=".55" stopColor="#fbeef0" />
            <stop offset="1" stopColor="#e9d5ea" />
          </radialGradient>
          <radialGradient id="sky-cool" cx="50%" cy="25%" r="75%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".6" stopColor="#eef2fb" />
            <stop offset="1" stopColor="#cdd8ef" />
          </radialGradient>
          <radialGradient id="sky-sun">
            <stop offset="0" stopColor="#fff7ea" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff7ea" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity=".55" filter="url(#sky-soft)">
          <ellipse cx="900" cy="330" rx="420" ry="70" fill="#fff" />
          <ellipse cx="200" cy="360" rx="300" ry="60" fill="#fff" />
        </g>

        <g className="sky-drift-a" filter="url(#sky-paint)">
          <g fill="url(#sky-cool)">
            <circle cx="980" cy="330" r="70" />
            <circle cx="1060" cy="290" r="92" />
            <circle cx="1150" cy="250" r="110" />
            <circle cx="1260" cy="210" r="120" />
            <circle cx="1370" cy="180" r="130" />
            <circle cx="1440" cy="230" r="140" />
          </g>
          <g fill="url(#sky-warm)">
            <circle cx="900" cy="390" r="80" />
            <circle cx="1010" cy="380" r="100" />
            <circle cx="1130" cy="350" r="115" />
            <circle cx="1250" cy="320" r="125" />
            <circle cx="1360" cy="300" r="130" />
            <circle cx="1460" cy="320" r="120" />
            <rect x="880" y="380" width="600" height="60" />
          </g>
        </g>

        <g className="sky-drift-b" filter="url(#sky-paint)" opacity=".9">
          <g fill="url(#sky-cool)">
            <circle cx="760" cy="300" r="46" />
            <circle cx="810" cy="270" r="58" />
            <circle cx="870" cy="285" r="50" />
            <circle cx="905" cy="315" r="40" />
            <rect x="730" y="300" width="200" height="40" rx="20" />
          </g>
        </g>

        <g className="sky-drift-b" filter="url(#sky-paint)">
          <g fill="url(#sky-warm)">
            <circle cx="-10" cy="350" r="90" />
            <circle cx="80" cy="380" r="70" />
            <circle cx="140" cy="400" r="60" />
          </g>
        </g>

        <circle cx="1180" cy="60" r="220" fill="url(#sky-sun)" />

        {/* The Nodeloop mark as a kite, with its string. */}
        <g transform="translate(1086 66) rotate(-8)" className="max-sm:hidden">
          <path d="M22 50 C 8 88, 48 108, 18 158" fill="none" stroke={navy} strokeWidth="1.2" opacity=".5" />
          <svg x="0" y="0" width="50" height="50" viewBox="12 11 42 42" fill="none">
            <path d="M32 17A15 15 0 1 0 47 32" stroke={navy} strokeWidth="5" strokeLinecap="round" />
            <circle cx="47" cy="17" r="4" fill="#2563EB" />
            <circle cx="32" cy="32" r="4" fill={navy} />
          </svg>
        </g>

        <g fill="#f6d7e4">
          <ellipse className="sky-petal" cx="1320" cy="40" rx="7" ry="3.5" />
          <ellipse className="sky-petal" style={{ animationDelay: "-3s" }} cx="1240" cy="120" rx="6" ry="3" />
          <ellipse className="sky-petal" style={{ animationDelay: "-6s" }} cx="1400" cy="100" rx="8" ry="4" />
          <ellipse className="sky-petal" style={{ animationDelay: "-1.5s" }} cx="980" cy="60" rx="5" ry="2.5" />
          <ellipse className="sky-petal" style={{ animationDelay: "-4.5s" }} cx="700" cy="40" rx="6" ry="3" />
        </g>
      </svg>

      <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-10 sm:py-[72px] lg:px-14">
        <div className="max-w-[540px]">
          <h2 data-reveal id="cta-title" className="text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]" style={{ color: navy }}>
            Start with {lead.label}.
          </h2>
          <p data-reveal className="mt-3 max-w-[460px] text-base leading-[1.55] text-[#3b4466]">
            Try every state in Patterns, then copy the card into your app.
          </p>
          <div data-reveal className="mt-[22px] grid gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
            <Link href={PATTERNS_HREF} className={`${btnLg} border-[#141c3d] bg-[#141c3d] text-white hover:bg-[#141c3d]/85`}>
              Browse patterns
            </Link>
            <Link
              href={`${PATTERNS_HREF}#sb-guidance`}
              className={`${btnLg} border-white/90 bg-white/85 text-[#141c3d] hover:bg-white`}
            >
              Read the guidance
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
