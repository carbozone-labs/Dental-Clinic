import { Star } from "lucide-react";
import SectionHeading from "./SectionHeading";

// Placeholder copy only. Replace with real reviews, used with permission, before launch.
const samples = [
  { topic: "Root canal", text: "Sample text: a patient's comment about how comfortable the treatment felt goes here." },
  { topic: "Child's checkup", text: "Sample text: a parent's comment about their child's first visit goes here." },
  { topic: "Cleaning", text: "Sample text: a patient's comment about booking and waiting time goes here." },
];

export default function Testimonials() {
  return (
    <section id="reviews" className="band-light py-16 lg:py-24">
      <div className="container-page">
        <SectionHeading eyebrow="Reviews" title="What patients say">
          Sample review cards for demonstration only.
        </SectionHeading>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {samples.map((s) => (
            <li key={s.topic} className="liquid-glass rounded-3xl !border-dashed !border-slate-300 p-6">
              <div className="flex gap-1" aria-label="Sample rating: 5 out of 5 stars" role="img">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed">{s.text}</p>
              <p className="mt-5 text-sm font-semibold text-ink">{s.topic}</p>
              <p className="mt-2 inline-block rounded-full bg-surface px-2.5 py-1 text-xs">Sample demo layout</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
