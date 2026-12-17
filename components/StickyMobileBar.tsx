"use client";

import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { clinic } from "@/lib/clinic";
import BookButton from "./BookButton";

export default function StickyMobileBar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/85 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-2xl md:hidden"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {open && (
        <div id="contact-choices" className="mb-3 grid grid-cols-2 gap-3">
          <a href={clinic.tel} onClick={() => setOpen(false)} className="btn border border-line text-ink">
            <Phone className="size-5 text-primary" aria-hidden="true" /> Call
          </a>
          <a href={clinic.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}
            className="btn border border-line text-ink">
            <MessageCircle className="size-5 text-whatsapp" aria-hidden="true" /> WhatsApp
          </a>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="contact-choices"
          className="btn border border-line px-2 text-sm text-ink">
          <Phone className="size-4 text-primary" aria-hidden="true" /> Call / WhatsApp
        </button>
        <BookButton className="btn liquid-btn px-2 text-sm">
          <CalendarCheck className="size-4" aria-hidden="true" /> Book Appointment
        </BookButton>
      </div>
    </div>
  );
}
