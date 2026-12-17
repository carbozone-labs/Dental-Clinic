"use client";

import { Check, CheckCircle2, ChevronLeft, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  type Booking, type TreatmentName, bookingMessage, buildWhatsAppUrl, formatDate, generateBookingId,
  getBookings, isSlotPast, saveBooking, timeSlots, toDateKey, treatments,
} from "@/lib/bookings";

const steps = ["Treatment", "Date & Slot", "Details"];
const primary = "btn liquid-btn disabled:cursor-not-allowed disabled:opacity-40";
const secondary = "btn border border-line bg-white text-ink hover:border-primary";
const field = "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base text-ink focus:border-primary aria-invalid:border-red-500";

type Errors = { name?: string; phone?: string };

/** Accepts "98765 43210" or "+91 98765-43210" and returns the bare 10 digits. */
function normalisePhone(value: string): string {
  const digits = value.replace(/[\s-]/g, "");
  return digits.replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, "");
}

function validate(name: string, phone: string): Errors {
  const errors: Errors = {};
  if (name.trim().length < 2) errors.name = "Enter the patient's name.";
  if (!/^[6-9]\d{9}$/.test(normalisePhone(phone))) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  return errors;
}

export function BookingFlow({ initialService, onClose }: { initialService?: string; onClose?: () => void }) {
  const preset = treatments.find((t) => t.name === initialService)?.name;
  const [step, setStep] = useState(preset ? 2 : 1);
  const [treatment, setTreatment] = useState<TreatmentName | undefined>(preset);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState<Booking | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  const id = useId();

  // After a step change, bring the top of the flow into view and move focus there.
  useEffect(() => {
    if (!changed.current) return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ block: "nearest" });
  }, [step, done]);

  const go = (next: number) => {
    changed.current = true;
    setStep(next);
  };

  const reset = () => {
    setTreatment(undefined); setDate(""); setTime(""); setName(""); setPhone(""); setNote("");
    setErrors({}); setNotice(""); setDone(null); go(1);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(name, phone);
    setErrors(found);
    const invalid = found.name ? "name" : found.phone ? "phone" : null;
    if (invalid) {
      document.getElementById(`${id}-${invalid}`)?.focus();
      return;
    }
    if (!treatment) return go(1);
    // Re-check: the slot may have passed or been taken while the form was open.
    const taken = getBookings().some((b) => b.date === date && b.time === time);
    if (taken || isSlotPast(date, time, new Date())) {
      setTime("");
      setNotice("That slot is no longer available. Please pick another.");
      return go(2);
    }
    const booking: Booking = {
      id: generateBookingId(), treatment, date, time,
      name: name.trim(), phone: normalisePhone(phone), note: note.trim() || undefined,
      status: "Pending", source: "WEB", createdAt: new Date().toISOString(),
    };
    saveBooking(booking);
    changed.current = true;
    setDone(booking);
  };

  if (done) {
    const rows = [
      ["Treatment", done.treatment], ["Date", formatDate(done.date)], ["Time", done.time],
      ["Patient", done.name], ["Mobile", `+91 ${done.phone}`], ...(done.note ? [["Note", done.note]] : []),
    ];
    return (
      <div ref={topRef} tabIndex={-1} className="text-center outline-none">
        <CheckCircle2 className="mx-auto size-14 text-whatsapp" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-bold">Request ready to send</h3>
        <p className="mt-1 text-sm">Booking ID <strong className="text-ink">{done.id}</strong></p>
        <p className="mt-2 text-sm">Send it on WhatsApp so the clinic receives it. Your slot is confirmed once the clinic replies.</p>
        <dl className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface px-4 text-left text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt>{label}</dt>
              <dd className="min-w-0 text-right font-semibold text-ink [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
        <a href={buildWhatsAppUrl(bookingMessage(done))} target="_blank" rel="noopener noreferrer"
          className="btn mt-5 w-full bg-whatsapp text-white hover:brightness-95">
          <MessageCircle className="size-5" aria-hidden="true" /> Confirm on WhatsApp
        </a>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" onClick={reset} className={secondary}>Book Another</button>
          {onClose
            ? <button type="button" onClick={onClose} className={secondary}>Close</button>
            : <Link href="/" className={secondary}>Close</Link>}
        </div>
      </div>
    );
  }

  // Steps 2 and 3 are only reached on the client, or inside the client-only modal.
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
  const booked = date ? new Set(getBookings().filter((b) => b.date === date).map((b) => b.time)) : new Set<string>();

  return (
    <div ref={topRef} tabIndex={-1} className="outline-none">
      <ol className="grid grid-cols-3 gap-2" aria-label="Booking progress">
        {steps.map((label, i) => (
          <li key={label} aria-current={step === i + 1 ? "step" : undefined}
            className={`border-t-4 pt-2 text-xs font-semibold ${step > i ? "border-primary text-ink" : "border-line text-body"}`}>
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div className="mt-5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {treatments.map((t) => {
              const selected = treatment === t.name;
              return (
                <button key={t.name} type="button" aria-pressed={selected} onClick={() => setTreatment(t.name)}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${selected ? "border-primary bg-mint-50" : "border-line hover:border-primary"}`}>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{t.name}</span>
                    <span className="mt-1 block text-xs leading-relaxed">{t.benefit}</span>
                  </span>
                  {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <button type="button" disabled={!treatment} onClick={() => go(2)} className={`${primary} mt-5 w-full`}>Continue</button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-5">
          <p className="text-sm font-semibold text-ink">{treatment}</p>
          {notice && <p role="alert" className="mt-2 text-sm text-red-600">{notice}</p>}
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold text-ink">Choose a date</legend>
            <p className="text-xs">Closed Sundays</p>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {days.map((d) => {
                const key = toDateKey(d);
                const sunday = d.getDay() === 0;
                const selected = date === key;
                return (
                  <button key={key} type="button" disabled={sunday} aria-pressed={selected}
                    aria-label={`${formatDate(key)}${sunday ? ", closed" : ""}`}
                    onClick={() => { setDate(key); setTime(""); setNotice(""); }}
                    className={`rounded-xl border py-2 text-center disabled:cursor-not-allowed disabled:bg-surface disabled:text-slate-400 ${selected ? "border-primary bg-primary text-white" : "border-line text-ink enabled:hover:border-primary"}`}>
                    <span className="block text-[11px]">{d.toLocaleDateString("en-IN", { weekday: "short" })}</span>
                    <span className="block text-base font-bold">{d.getDate()}</span>
                    <span className="block text-[11px]">{d.toLocaleDateString("en-IN", { month: "short" })}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-ink">Choose a time</legend>
            {!date ? (
              <p className="mt-2 text-sm">Select a date to see available slots.</p>
            ) : (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {timeSlots.map((slot) => {
                  const unavailable = booked.has(slot) || isSlotPast(date, slot, now);
                  return (
                    <button key={slot} type="button" disabled={unavailable} aria-pressed={time === slot}
                      onClick={() => { setTime(slot); setNotice(""); }}
                      className={`min-h-11 rounded-xl border text-sm font-medium disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:line-through ${time === slot ? "border-primary bg-primary text-white" : "border-line text-ink enabled:hover:border-primary"}`}>
                      {slot}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>
          <div className="mt-5 flex gap-3">
            <button type="button" onClick={() => go(1)} className={secondary}>
              <ChevronLeft className="size-4" aria-hidden="true" /> Back
            </button>
            <button type="button" disabled={!date || !time} onClick={() => go(3)} className={`${primary} flex-1`}>Continue</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <form className="mt-5 space-y-4" onSubmit={submit} noValidate>
          <p className="rounded-xl bg-mint-50 px-4 py-3 text-sm text-ink">
            <strong>{treatment}</strong><br />{formatDate(date)} at {time}
          </p>
          <label className="block text-sm font-semibold text-ink">
            Patient Name
            <input id={`${id}-name`} className={field} value={name} onChange={(e) => setName(e.target.value)}
              autoComplete="name" maxLength={60} aria-invalid={!!errors.name}
              aria-describedby={errors.name ? `${id}-name-error` : undefined} />
          </label>
          {errors.name && <p id={`${id}-name-error`} role="alert" className="!mt-1 text-sm text-red-600">{errors.name}</p>}
          <label className="block text-sm font-semibold text-ink">
            Mobile Number
            <input id={`${id}-phone`} className={field} value={phone} onChange={(e) => setPhone(e.target.value)}
              type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder="10-digit number"
              aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-error` : undefined} />
          </label>
          {errors.phone && <p id={`${id}-phone-error`} role="alert" className="!mt-1 text-sm text-red-600">{errors.phone}</p>}
          <label className="block text-sm font-semibold text-ink">
            Note / Concern <span className="font-normal text-body">(optional)</span>
            <textarea className={field} rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={() => go(2)} className={secondary}>
              <ChevronLeft className="size-4" aria-hidden="true" /> Back
            </button>
            <button type="submit" className={`${primary} flex-1`}>Request Booking</button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Native <dialog> gives focus trapping, Escape to close and an inert background. */
export default function BookingModal({ initialService, onClose }: { initialService?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      dialog?.close();
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="booking-dialog m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain liquid-glass liquid-glass-strong rounded-t-3xl p-0 text-body backdrop:bg-ink/55 sm:m-auto sm:max-w-xl sm:rounded-3xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line/70 bg-white/85 px-5 py-3 backdrop-blur-2xl">
        <h2 id={titleId} className="text-lg font-bold">Book an appointment</h2>
        <button type="button" onClick={onClose} aria-label="Close booking"
          className="grid size-11 place-items-center rounded-xl text-ink hover:bg-surface">
          <X className="size-5" />
        </button>
      </div>
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <BookingFlow initialService={initialService} onClose={onClose} />
      </div>
    </dialog>
  );
}
