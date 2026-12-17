import { CalendarCheck, Clock, HeartHandshake, MessageCircle, ShieldCheck, Star, Zap } from "lucide-react";
import { clinic } from "@/lib/clinic";
import BookButton from "./BookButton";
import LiquidBackdrop from "./LiquidBackdrop";
import ToothIcon from "./ToothIcon";

const badges = [
  { icon: HeartHandshake, label: "Painless Care" },
  { icon: Zap, label: "Same-Day Slots" },
  { icon: ShieldCheck, label: "Sterilized Equipment" },
];

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-surface">
      <LiquidBackdrop />
      <div className="container-page grid items-center gap-12 pb-14 pt-28 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-36">
        <div className="min-w-0">
          <p className="liquid-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            Sample Rating • Demo Reviews
          </p>
          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            Gentle, Modern Dental Care in Demo City
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">
            From routine cleanings to implants and aligners, get clear advice and comfortable treatment at our demo clinic.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <BookButton
              className="btn liquid-btn">
              <CalendarCheck className="size-5" aria-hidden="true" /> Book Appointment
            </BookButton>
            <a href={clinic.whatsapp} target="_blank" rel="noopener noreferrer"
              className="btn liquid-glass text-ink hover:!border-whatsapp">
              <MessageCircle className="size-5 text-whatsapp" aria-hidden="true" /> WhatsApp Clinic
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {badges.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-medium text-ink">
                <Icon className="size-4 text-primary" aria-hidden="true" /> {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="liquid-glass min-w-0 rounded-[2rem] p-3">
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-aqua/70 via-tint to-white">
            <div className="absolute -right-16 -top-16 size-64 rounded-full border-[28px] border-white/60" />
            <div className="absolute -bottom-20 -left-12 size-56 rounded-full bg-primary/10" />
            <ToothIcon className="relative size-36 text-primary sm:size-44" />
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="liquid-glass liquid-float flex items-center gap-3 rounded-2xl px-4 py-3">
              <span className="size-2.5 rounded-full bg-whatsapp" aria-hidden="true" />
              <p className="text-sm">
                <span className="block text-xs">Next Available Slot (sample)</span>
                <span className="font-semibold text-ink">Today, 5:30 PM</span>
              </p>
            </div>
            <p className="inline-flex items-center gap-2 self-start rounded-full bg-mint-50/90 px-3.5 py-2 text-xs font-semibold text-primary sm:self-auto">
              <Clock className="size-4" aria-hidden="true" /> Open Mon–Sat • 10 AM – 8 PM
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
