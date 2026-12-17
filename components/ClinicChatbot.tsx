"use client";

import { CalendarCheck, MessageCircle, Phone, Send, TriangleAlert, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buildWhatsAppUrl } from "@/lib/bookings";
import { clinic } from "@/lib/clinic";
import { type ClinicReply, getClinicReply, welcomeReply } from "@/lib/clinicFaq";
import { useBooking } from "./BookingProvider";

const typingDelay = () => 400 + Math.random() * 200;

type Message = { id: number; from: "user"; text: string } | ({ id: number; from: "bot" } & ClinicReply);

export default function ClinicChatbot() {
  const { openBooking } = useBooking();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(0);
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: "bot", ...welcomeReply }]);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const pendingTimers = timers.current;
    return () => pendingTimers.forEach(window.clearTimeout);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight });
  }, [messages, pending, open]);

  useEffect(() => {
    // Only auto-focus the input with a mouse, so phones don't pop up the keyboard over the chips.
    if (open && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    if (!open && wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text }]);
    setInput("");
    setPending((n) => n + 1);
    timers.current.push(
      window.setTimeout(() => {
        const reply = getClinicReply(text);
        setMessages((m) => [...m, { id: nextId.current++, from: "bot", ...reply }]);
        setPending((n) => n - 1);
      }, typingDelay()),
    );
  };

  const book = (service?: string) => {
    setOpen(false);
    openBooking(service);
  };

  // The patient assistant has no place on the staff screens.
  if (pathname === "/reception" || pathname === "/doctor") return null;

  return (
    <div className="chat-root fixed right-4 z-50" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {open ? (
        <section role="dialog" aria-label="Clinic Assistant"
          className="chat-panel liquid-glass liquid-glass-strong flex w-[92vw] flex-col overflow-hidden rounded-3xl sm:w-[370px]">
          <header className="flex items-center justify-between gap-2 bg-gradient-to-r from-primary to-[#0e7490] py-2 pl-4 pr-2 text-white">
            <p className="text-sm font-semibold">Clinic Assistant • Instant Help</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"
              className="grid size-11 place-items-center rounded-xl hover:bg-primary-hover">
              <X className="size-5" />
            </button>
          </header>

          <div ref={listRef} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-tint/40 p-3">
            {messages.map((m) =>
              m.from === "user" ? (
                <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-white [overflow-wrap:anywhere]">
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="max-w-[92%]">
                  <div className={`rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed text-ink ${m.urgent ? "border-red-300 bg-red-50" : "border-mint-100 bg-mint-50"}`}>
                    {m.urgent && (
                      <p className="mb-1 flex items-center gap-1.5 font-bold text-red-700">
                        <TriangleAlert className="size-4" aria-hidden="true" /> Urgent care notice
                      </p>
                    )}
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                  {(m.book || m.whatsapp) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.whatsapp && (
                        <a href={buildWhatsAppUrl(m.whatsapp.message)} target="_blank" rel="noopener noreferrer"
                          className={`btn min-h-11 px-3.5 text-sm ${m.urgent ? "bg-red-600 text-white hover:bg-red-700" : "border border-line bg-white text-ink hover:border-whatsapp"}`}>
                          <MessageCircle className={`size-4 ${m.urgent ? "" : "text-whatsapp"}`} aria-hidden="true" /> {m.whatsapp.label}
                        </a>
                      )}
                      {m.urgent && (
                        <a href={clinic.tel} className="btn min-h-11 border border-line bg-white px-3.5 text-sm text-ink">
                          <Phone className="size-4" aria-hidden="true" /> Call Clinic
                        </a>
                      )}
                      {m.book && (
                        <button type="button" onClick={() => book(m.book?.service)} className="btn liquid-btn min-h-11 px-3.5 text-sm">
                          <CalendarCheck className="size-4" aria-hidden="true" /> Book Appointment
                        </button>
                      )}
                    </div>
                  )}
                  {m.chips && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.chips.map((chip) => (
                        <button key={chip} type="button" onClick={() => send(chip)}
                          className="min-h-9 rounded-full border border-primary/30 bg-white px-3 text-xs font-semibold text-primary hover:bg-mint-50">
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
            {pending > 0 && (
              <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm border border-mint-100 bg-mint-50 px-3.5 py-3" aria-label="Assistant is typing">
                {[0, 150, 300].map((delay) => (
                  <span key={delay} className="size-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </div>
            )}
          </div>

          <form className="flex gap-2 border-t border-line p-2.5" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={300}
              aria-label="Type your question" placeholder="Type your question…" enterKeyHint="send"
              className="min-w-0 flex-1 rounded-xl border border-line px-3 text-base text-ink focus:border-primary" />
            <button type="submit" disabled={!input.trim()} aria-label="Send"
              className="grid size-11 shrink-0 liquid-btn place-items-center rounded-xl disabled:opacity-40">
              <Send className="size-4" />
            </button>
          </form>
          <p className="px-3 pb-2 text-center text-[11px]">Automated answers, not medical advice.</p>
        </section>
      ) : (
        <button ref={launcherRef} type="button" onClick={() => setOpen(true)} aria-label="Ask Clinic AI"
          className="liquid-btn flex size-14 items-center justify-center gap-2 !overflow-visible rounded-full after:rounded-full after:!hidden md:w-auto md:px-5">
          <MessageCircle className="size-6" aria-hidden="true" />
          <span className="hidden text-sm font-semibold md:inline">Ask Clinic AI</span>
          <span className="absolute right-0.5 top-0.5 flex size-3" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-3 rounded-full border-2 border-white bg-green-500" />
          </span>
        </button>
      )}
    </div>
  );
}
