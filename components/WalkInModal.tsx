"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  addWalkInBooking, getBookings, isSlotPast, timeSlots, toDateKey, type TreatmentName, treatments,
} from "@/lib/bookings";

const field = "mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base text-ink focus:border-primary";

export default function WalkInModal({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const today = toDateKey(new Date());
  const [here, setHere] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [treatment, setTreatment] = useState<TreatmentName>("Routine Checkups & Cleaning");
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const booked = new Set(getBookings().filter((b) => b.date === date).map((b) => b.time));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, "");
    if (name.trim().length < 2) return setError("Enter the patient's name.");
    if (!/^[6-9]\d{9}$/.test(digits)) return setError("Enter a valid 10-digit Indian mobile number.");
    if (!here) {
      if (!date || date < today) return setError("Choose today or a later date.");
      if (new Date(`${date}T12:00`).getDay() === 0) return setError("The clinic is closed on Sundays.");
      if (!time) return setError("Choose a time.");
      if (booked.has(time) || isSlotPast(date, time, new Date())) return setError("That slot is not available.");
    }
    const added = addWalkInBooking({
      name: name.trim(), phone: digits, treatment, note: note.trim() || undefined,
      date: here ? today : date, time: here ? "" : time, status: here ? "Checked-In" : "Confirmed",
    });
    onAdded(added.id);
  };

  return (
    <dialog ref={ref} aria-labelledby="walk-in-title" onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="liquid-glass liquid-glass-strong m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-3xl p-5 text-body backdrop:bg-ink/55">
      <div className="flex items-center justify-between gap-3">
        <h2 id="walk-in-title" className="text-lg font-bold">Add Walk-In / Phone Booking</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-xl text-ink">
          <X className="size-5" />
        </button>
      </div>
      <form onSubmit={submit} noValidate className="mt-3 space-y-3 text-sm font-semibold text-ink">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" className="size-4 accent-primary" checked={here} onChange={(e) => setHere(e.target.checked)} />
          Patient is at the clinic now
        </label>
        <label className="block">Patient Name
          <input className={field} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">Mobile Number
          <input className={field} type="tel" inputMode="numeric" value={phone} maxLength={16} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="block">Treatment
          <select className={field} value={treatment} onChange={(e) => setTreatment(e.target.value as TreatmentName)}>
            {treatments.map((t) => <option key={t.name}>{t.name}</option>)}
          </select>
        </label>
        {!here && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block min-w-0">Date
              <input className={field} type="date" min={today} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} />
            </label>
            <label className="block min-w-0">Time
              <select className={field} value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="">Select</option>
                {timeSlots.map((s) => <option key={s} disabled={booked.has(s) || (!!date && isSlotPast(date, s, new Date()))}>{s}</option>)}
              </select>
            </label>
          </div>
        )}
        <label className="block">Note <span className="font-normal text-body">(optional)</span>
          <input className={field} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
        </label>
        {error && <p role="alert" className="font-medium text-red-700">{error}</p>}
        <button type="submit" className="btn liquid-btn w-full">Add to Queue</button>
      </form>
    </dialog>
  );
}
