import Image from "next/image";
import Link from "next/link";
import rooftop from "../../../public/landing/cta-rooftop.webp";
import { lead, PATTERNS_HREF } from "./content";
import { btnLg } from "./ui";

/*
 * The closing call to action on a rooftop city view, as on canvas board 13: the photo sits at 50% over a pale sky base, and a
 * soft wash on the left keeps the words readable. The photo is decorative only (empty alt).
 */

const navy = "#141c3d";

export function SkyCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden border-t border-border/60 bg-[#f3f7fc] sm:min-h-[380px]"
    >
      <Image
        src={rooftop}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        className="-z-10 object-cover object-[50%_72%] opacity-50"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(243,247,252,.9)_0%,rgba(243,247,252,.7)_38%,rgba(243,247,252,0)_64%)]"
      />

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
