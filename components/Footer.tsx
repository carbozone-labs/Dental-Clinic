import Link from "next/link";
import { clinic, navLinks } from "@/lib/clinic";
import WaterWave from "./WaterWave";

export default function Footer() {
  return (
    <footer className="bg-ink pb-24 text-slate-300 md:pb-0">
      <WaterWave from="tint" to="ink" />
      <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:justify-between">
        <div>
          <p className="font-heading text-lg font-bold text-white">{clinic.name}</p>
          <p className="mt-2 text-sm">{clinic.area}</p>
          <a href={clinic.tel} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-white">
            {clinic.phoneDisplay}
          </a>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 text-sm sm:flex sm:gap-8">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center hover:text-white md:items-start">{l.label}</Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-4 py-2 pr-20 text-xs md:pr-44 text-slate-400">
          <p>Interactive Demo • Built for {clinic.name}</p>
          <div className="flex gap-4">
            <Link href="/reception" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Reception Demo</Link>
            <Link href="/doctor" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Doctor Demo</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
