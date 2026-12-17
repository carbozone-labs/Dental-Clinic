import { MapPin, MessageSquare, Star, Stethoscope } from "lucide-react";

const stats = [
  { icon: Star, value: "Demo ★", label: "Sample Rating" },
  { icon: MessageSquare, value: "Demo", label: "Sample Reviews" },
  { icon: Stethoscope, value: "10+", label: "Treatments" },
  { icon: MapPin, value: "Demo Area", label: "Easy to reach location" },
];

export default function TrustStats() {
  return (
    <section aria-label="Clinic highlights" className="band-tint py-6">
      <ul className="container-page grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label }) => (
          <li key={label} className="liquid-glass flex min-w-0 items-center gap-2.5 rounded-2xl p-3 sm:p-4">
            <span className="liquid-orb grid size-9 shrink-0 place-items-center rounded-full">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <p>
              <span className="block font-heading text-lg font-bold tracking-tight text-ink sm:text-xl">{value}</span>
              <span className="block text-xs sm:text-sm">{label}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
