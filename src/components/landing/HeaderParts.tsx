"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { focusRing } from "./ui";

export type NavLink = { href: string; label: string; external?: boolean };

/** The dark announcement bar. Shown on the home page only, so full-height pages like the playground keep their size. */
export function AnnouncementGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <>{children}</>;
}

export function NavAnchor({ link, className, onClick }: { link: NavLink; className: string; onClick?: () => void }) {
  return link.external ? (
    <a href={link.href} className={className} onClick={onClick}>
      {link.label}
    </a>
  ) : (
    <Link href={link.href} className={className} onClick={onClick}>
      {link.label}
    </Link>
  );
}

/** Phone and tablet menu: a 44px button that opens the links below the header. Escape closes it and returns focus. */
export function MobileMenu({ links, actions }: { links: NavLink[]; actions: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Close when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const item = `flex h-11 items-center rounded-[10px] px-3 text-[15px] text-foreground hover:bg-foreground/5 ${focusRing}`;

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`grid size-11 place-items-center rounded-[11px] border border-border bg-background text-foreground hover:bg-foreground/5 ${focusRing}`}
      >
        {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
        <span className="sr-only">{open ? "Close menu" : "Menu"}</span>
      </button>
      <nav
        id={id}
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-background px-3 pb-3 pt-2 shadow-[0_18px_30px_-20px_rgba(0,0,0,0.25)]"
      >
        <ul className="grid gap-0.5">
          {[...links, ...actions].map((l) => (
            <li key={l.label}>
              <NavAnchor link={l} className={item} onClick={() => setOpen(false)} />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
