"use client";

import { Menu, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { navLinks } from "@/lib/clinic";
import BookButton from "./BookButton";
import ToothIcon from "./ToothIcon";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export default function Navbar() {
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 8, () => false);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 -mb-20 h-20 px-3 pt-3"
      onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className={`liquid-glass mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 rounded-full pl-3 pr-2 transition-shadow duration-300 sm:pl-4 ${scrolled ? "liquid-glass-strong !shadow-[0_16px_36px_-14px_rgb(11_19_43/0.28)]" : ""}`}>
        <Link href="/" onClick={close} className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
            <ToothIcon className="size-5" />
          </span>
          <span className="font-heading leading-tight">
            <span className="block text-[15px] font-bold tracking-tight text-ink">Demo</span>
            <span className="block text-xs font-medium text-body">Dental Clinic</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium hover:text-primary">{l.label}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <BookButton
            className="btn liquid-btn min-h-11 whitespace-nowrap rounded-full px-4">Book Visit</BookButton>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 place-items-center shrink-0 rounded-full border border-line text-ink md:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" className="liquid-glass liquid-glass-strong mt-2 rounded-2xl md:hidden" aria-label="Mobile">
          <div className="px-5 py-2">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={close}
                className="block border-b border-line py-3.5 font-medium text-ink last:border-0">{l.label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
