"use client";

import { CheckCircle2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import StaffHeader from "@/components/StaffHeader";
import { useBookings } from "@/components/useBookings";
import { type Booking, formatDate, openDay, saveDoctorVisitAndFollowUp, timeSlots, toDateKey } from "@/lib/bookings";

const field = "mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-base text-ink focus:border-primary";
const chip = (active: boolean) =>
  `min-h-11 rounded-full border px-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through ${active ? "border-primary bg-primary text-white" : "border-line bg-white text-ink"}`;

function VisitCard({ visit, all, onSaved }: { visit: Booking; all: Booking[]; onSaved: (message: string) => void }) {
  const [treatmentDone, setTreatmentDone] = useState(visit.treatmentDone ?? "");
  const [doctorNotes, setDoctorNotes] = useState(visit.doctorNotes ?? "");
  const [date, setDate] = useState(visit.followUpDate ?? "");
  const [reason, setReason] = useState(visit.followUpReason ?? "");
  const [slot, setSlot] = useState(visit.followUpSlot ?? "");
  const [error, setError] = useState("");

  const today = toDateKey(new Date());
  // Shared family numbers are common, so match the name as well as the phone.
  const history = all
    .filter((b) => b.id !== visit.id && b.phone === visit.phone && b.name.toLowerCase() === visit.name.toLowerCase() && b.status === "Done")
    .sort((a, b) => b.date.localeCompare(a.date));
  const booked = new Set(all.filter((b) => b.date === date && b.parentId !== visit.id).map((b) => b.time));
  const pickDate = (value: string) => { setDate(value); setSlot(""); setError(""); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // An unchanged, already-saved date is allowed even once it has passed.
    if (date && date !== visit.followUpDate) {
      if (date <= today) return setError("Choose a follow-up date after today.");
      if (new Date(`${date}T12:00`).getDay() === 0) return setError("The clinic is closed on Sundays.");
    }
    saveDoctorVisitAndFollowUp(visit.id, { treatmentDone, doctorNotes, followUpDate: date, followUpReason: reason, followUpSlot: slot });
    onSaved(date ? "Saved — Follow-up sent to Reception Queue" : "Saved — visit notes updated");
  };

  return (
    <div className="liquid-glass min-w-0 rounded-3xl p-4 sm:p-6">
      <h2 className="text-xl font-bold">{visit.name}</h2>
      <p className="text-sm">+91 {visit.phone} · {visit.id}</p>
      <p className="mt-1 text-sm text-ink">{visit.treatment} · {formatDate(visit.date)}{visit.time && ` · ${visit.time}`} · <strong>{visit.status}</strong></p>
      {visit.note && <p className="mt-1 text-sm [overflow-wrap:anywhere]">Patient note: {visit.note}</p>}

      <h3 className="mt-5 text-sm font-bold">Past visits</h3>
      {history.length === 0 ? <p className="text-sm">No completed visits on record.</p> : (
        <ul className="mt-1 divide-y divide-line rounded-2xl border border-line bg-white/70 px-3 text-sm [overflow-wrap:anywhere]">
          {history.map((h) => (
            <li key={h.id} className="py-2">
              <p className="font-semibold text-ink">{formatDate(h.date)} · {h.treatmentDone || h.treatment}</p>
              {h.doctorNotes && <p>{h.doctorNotes}</p>}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} noValidate className="mt-5 space-y-4 text-sm font-semibold text-ink">
        <label className="block">Treatment Done
          <input className={field} value={treatmentDone} maxLength={120} placeholder="e.g. RCT Sitting 1 of 2" onChange={(e) => setTreatmentDone(e.target.value)} />
        </label>
        <label className="block">Doctor Notes
          <textarea className={field} rows={4} maxLength={1000} value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} />
        </label>

        <fieldset className="rounded-2xl border border-teal-300 bg-mint-50/70 p-3 sm:p-4">
          <legend className="rounded-full bg-primary px-3 py-1 text-white">Schedule Next Follow-Up</legend>
          <div className="flex flex-wrap gap-2">
            {[7, 14, 30].map((n) => (
              <button key={n} type="button" aria-pressed={date === openDay(n)} onClick={() => pickDate(openDay(n))} className={chip(date === openDay(n))}>
                +{n} days
              </button>
            ))}
            {date && <button type="button" onClick={() => pickDate("")} className={chip(false)}>Clear</button>}
          </div>
          <label className="mt-3 block">Follow-up date
            <input className={field} type="date" min={openDay(1)} value={date} onChange={(e) => pickDate(e.target.value)} />
          </label>
          <p className="mt-1 font-normal">{date ? formatDate(date) : "No follow-up selected."} Sundays move to Monday on the quick options.</p>
          <label className="mt-3 block">Reason
            <input className={field} value={reason} maxLength={120} placeholder="e.g. Crown fitting, Checkup" onChange={(e) => setReason(e.target.value)} />
          </label>
          {date && (
            <div className="mt-3">
              <p>Preferred time <span className="font-normal">(optional)</span></p>
              <div className="mt-1 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                {timeSlots.map((s) => (
                  <button key={s} type="button" disabled={booked.has(s) && slot !== s} aria-pressed={slot === s}
                    onClick={() => setSlot(slot === s ? "" : s)} className={chip(slot === s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
        </fieldset>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button type="submit" className="btn liquid-btn w-full">{date ? "Save & Schedule Follow-Up" : "Save Visit"}</button>
      </form>
    </div>
  );
}

export default function DoctorPage() {
  const bookings = useBookings();
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const all = bookings ?? [];
  const today = bookings ? toDateKey(new Date()) : "";
  const q = query.trim().toLowerCase();
  const digits = /^[\d\s+-]+$/.test(q) ? q.replace(/\D/g, "") : "";
  const byTime = (a: Booking, b: Booking) =>
    Number(b.status === "Checked-In") - Number(a.status === "Checked-In") ||
    a.date.localeCompare(b.date) || timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time);
  const list = q
    ? all.filter((b) => b.name.toLowerCase().includes(q) || (!!digits && `91${b.phone}`.includes(digits)))
        .sort((a, b) => b.date.localeCompare(a.date))
    : all.filter((b) => b.status === "Checked-In" || (b.status === "Confirmed" && b.date >= today)).sort(byTime);
  const visit = all.find((b) => b.id === selected) ?? list[0];
  // Pin the first patient shown, so a change at Reception can't swap the card mid-note.
  if (!selected && !q && list[0]) setSelected(list[0].id);

  return (
    <div className="band-tint min-h-dvh pb-24">
      <StaffHeader title="Doctor Workspace — Dr. Demo" switchHref="/reception" switchLabel="Reception View" />
      <main className="container-page grid items-start gap-4 pt-4 lg:grid-cols-[20rem_1fr]">
        <section aria-label="Patient queue" className="liquid-glass min-w-0 rounded-3xl p-4">
          <h2 className="text-lg font-bold">{q ? "Search results" : "Patient queue"}</h2>
          <label className="relative mt-2 block">
            <Search className="pointer-events-none absolute left-3 top-3.5 size-4" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search patients"
              placeholder="Name or phone" className="min-h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-base text-ink focus:border-primary" />
          </label>
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto lg:max-h-[36rem]">
            {list.map((b) => (
              <li key={b.id}>
                <button type="button" aria-pressed={visit?.id === b.id} onClick={() => setSelected(b.id)}
                  className={`w-full rounded-2xl border p-3 text-left text-sm ${visit?.id === b.id ? "border-primary bg-mint-50" : "border-line bg-white/80"}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-ink">{b.name}</span>
                    <span className={`shrink-0 text-xs font-semibold ${b.status === "Checked-In" ? "text-sky-800" : "text-primary-hover"}`}>{b.status}</span>
                  </span>
                  <span className="block">{b.treatment}</span>
                  <span className="block text-xs">{formatDate(b.date)} {b.time && `· ${b.time}`}</span>
                </button>
              </li>
            ))}
          </ul>
          {list.length === 0 && <p className="text-sm">{bookings ? (q ? "No patients found." : "No one is waiting. Search for a patient.") : "Loading…"}</p>}
        </section>

        {visit
          ? <VisitCard key={visit.id} visit={visit} all={all} onSaved={(message) => { setSelected(visit.id); setToast(message); }} />
          : <p className="liquid-glass rounded-3xl p-8 text-center text-sm">{bookings ? "Select a patient." : "Loading…"}</p>}
      </main>

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {toast && (
          <p className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
            <CheckCircle2 className="size-5 shrink-0 text-aqua" aria-hidden="true" /> {toast}
          </p>
        )}
      </div>
    </div>
  );
}
