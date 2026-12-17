import { BadgeIndianRupee, BellRing, CalendarClock, HeartPulse } from "lucide-react";
import SectionHeading from "./SectionHeading";

const points = [
  { icon: CalendarClock, title: "Instant Online Booking", text: "Send your request in a tap, any time of day." },
  { icon: BellRing, title: "WhatsApp Reminders", text: "Get a nudge before your visit so it does not slip by." },
  { icon: HeartPulse, title: "Pain-Free Protocols", text: "Gentle techniques and local anaesthesia keep you comfortable." },
  { icon: BadgeIndianRupee, title: "Transparent Pricing", text: "Understand your options and costs before treatment begins." },
];

export default function WhyChooseUs() {
  return (
    <section id="about" className="band-tint py-16 lg:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-16">
        <SectionHeading eyebrow="About" title="Modern care, made simple">
          A neighbourhood clinic in Demo City with a digital-first way to plan your visit.
        </SectionHeading>
        <ul className="liquid-glass divide-y divide-line/70 rounded-3xl px-5 sm:px-6">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 py-5">
              <span className="liquid-orb grid size-10 shrink-0 place-items-center rounded-full">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
