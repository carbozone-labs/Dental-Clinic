import { AlignHorizontalSpaceAround, Anchor, ArrowRight, Baby, ClipboardCheck, ShieldPlus, Sparkles, type LucideIcon } from "lucide-react";
import { treatments, type TreatmentName } from "@/lib/bookings";
import BookButton from "./BookButton";
import SectionHeading from "./SectionHeading";

const icons: Record<TreatmentName, LucideIcon> = {
  "Root Canal Treatment": ShieldPlus,
  "Dental Implants": Anchor,
  "Braces & Aligners": AlignHorizontalSpaceAround,
  "Teeth Whitening": Sparkles,
  "Pediatric Dentistry": Baby,
  "Routine Checkups & Cleaning": ClipboardCheck,
};

export default function ServicesGrid() {
  return (
    <section id="services" className="band-light py-16 lg:py-24">
      <div className="container-page">
        <SectionHeading eyebrow="Services" title="Care for every smile">
          Not sure what you need? Start with a checkup and we will guide you.
        </SectionHeading>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.map(({ name: title, benefit }) => {
            const Icon = icons[title];
            return (
            <li key={title} className="flex flex-col liquid-glass liquid-lift rounded-3xl p-6">
              <span className="liquid-orb grid size-12 place-items-center rounded-full">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{benefit}</p>
              <BookButton service={title} aria-label={`Book ${title}`}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-primary-hover hover:text-ink">
                Book <ArrowRight className="size-4" aria-hidden="true" />
              </BookButton>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
