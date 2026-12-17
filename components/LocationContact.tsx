import { MapPin, MessageCircle, Phone } from "lucide-react";
import { clinic } from "@/lib/clinic";
import LiquidBackdrop from "./LiquidBackdrop";
import SectionHeading from "./SectionHeading";

const hours = [
  { day: "Monday – Saturday", time: "10 AM – 8 PM" },
  { day: "Sunday", time: "Closed" },
];

export default function LocationContact() {
  return (
    <section id="contact" className="relative isolate overflow-hidden bg-tint py-16 lg:py-24">
      <LiquidBackdrop />
      <div className="container-page">
        <SectionHeading eyebrow="Contact" title="Visit our demo clinic" />
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="liquid-glass rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold">{clinic.name}</h3>
            <address className="mt-2 not-italic">{clinic.area}</address>
            <table className="mt-6 w-full text-sm">
              <caption className="mb-2 text-left font-semibold text-ink">Clinic hours</caption>
              <tbody className="divide-y divide-line border-y border-line">
                {hours.map((h) => (
                  <tr key={h.day}>
                    <th scope="row" className="py-3 text-left font-normal">{h.day}</th>
                    <td className="py-3 text-right font-semibold text-ink">{h.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href={clinic.tel} className="btn liquid-btn">
                <Phone className="size-5" aria-hidden="true" /> Call Clinic
              </a>
              <a href={clinic.whatsapp} target="_blank" rel="noopener noreferrer"
                className="btn liquid-glass text-ink hover:!border-whatsapp">
                <MessageCircle className="size-5 text-whatsapp" aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>

          <a href={clinic.mapsSearch} target="_blank" rel="noopener noreferrer"
            className="relative grid min-h-72 place-items-center overflow-hidden liquid-glass rounded-3xl p-6 text-center">
            <span className="absolute inset-0 bg-[linear-gradient(#ccfbf1_1px,transparent_1px),linear-gradient(90deg,#ccfbf1_1px,transparent_1px)] bg-[size:40px_40px]" aria-hidden="true" />
            <span className="relative liquid-glass liquid-glass-strong rounded-2xl px-6 py-5">
              <MapPin className="mx-auto size-7 text-primary" aria-hidden="true" />
              <span className="mt-2 block font-semibold text-ink">{clinic.area}</span>
              <span className="mt-1 block text-sm">Map preview placeholder · Open in Google Maps</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
