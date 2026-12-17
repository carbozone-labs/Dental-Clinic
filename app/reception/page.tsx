"use client";

import { CalendarDays, Clock, MessageCircle, Plus, RotateCcw, Search, UserCheck, BellRing } from "lucide-react";
import { useState } from "react";
import StaffHeader from "@/components/StaffHeader";
import { useBookings } from "@/components/useBookings";
import WalkInModal from "@/components/WalkInModal";
import {
  type Booking, type BookingStatus, bookingStatuses, buildPatientWhatsAppUrl, type FollowUpStatus, followUpMessage,
  formatDate, reminderMessage, resetBookings, timeSlots, toDateKey, updateBookingStatus, updateFollowUpStatus,
} from "@/lib/bookings";

const filters = ["All", ...bookingStatuses] as const;
const statusStyle: Record<BookingStatus, string> = {
  Pending: "border-amber-300 bg-amber-50 text-amber-800",
  Confirmed: "border-teal-300 bg-mint-50 text-primary-hover",
  "Checked-In": "border-sky-300 bg-sky-50 text-sky-800",
  Done: "border-slate-300 bg-slate-100 text-slate-700",
};
const followUpStyle: Record<FollowUpStatus, string> = {
  Scheduled: "bg-amber-50 text-amber-800",
  "Reminder Sent": "bg-sky-50 text-sky-800",
  Confirmed: "bg-mint-100 text-primary-hover",
};
const sourceLabel = { WEB: "Website", WALK_IN: "Walk-in / Phone", FOLLOW_UP: "Follow-up" } as const;
const whatsappButton = "btn liquid-glass min-h-11 px-3 text-sm text-ink hover:!border-whatsapp";

export default function ReceptionPage() {
  const bookings = useBookings();
  const [tab, setTab] = useState<"queue" | "followups">("queue");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  const all = bookings ?? [];
  const today = bookings ? toDateKey(new Date()) : "";
  // Open follow-ups: anything whose linked visit is not finished yet.
  const followUps = all
    .filter((b) => b.followUpDate && !all.some((c) => c.parentId === b.id && c.date === b.followUpDate && c.status === "Done"))
    .sort((a, b) => a.followUpDate!.localeCompare(b.followUpDate!));
  const due = followUps.filter((b) => b.followUpDate! <= today && b.followUpStatus !== "Confirmed");

  const kpis = [
    { label: "Today's Visits", value: all.filter((b) => b.date === today).length, icon: CalendarDays },
    { label: "Pending", value: all.filter((b) => b.status === "Pending").length, icon: Clock },
    { label: "Checked-In", value: all.filter((b) => b.status === "Checked-In").length, icon: UserCheck },
    { label: "Follow-Ups Due", value: due.length, icon: BellRing },
  ];

  const q = query.trim().toLowerCase();
  const digits = /^[\d\s+-]+$/.test(q) ? q.replace(/\D/g, "") : "";
  // Today and upcoming first (soonest at the top), then past visits (latest at the top).
  const order = (a: Booking, b: Booking) => {
    const pa = a.date < today, pb = b.date < today;
    if (pa !== pb) return pa ? 1 : -1;
    return (pa ? -1 : 1) * a.date.localeCompare(b.date) || timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time);
  };
  const rows = all
    .filter((b) => filter === "All" || b.status === filter)
    .filter((b) => !q || b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q) || (!!digits && `91${b.phone}`.includes(digits)))
    .sort(order);

  const reset = () => {
    if (window.confirm("Replace all records in this browser with the sample data?")) {
      resetBookings();
      setNotice("");
    }
  };

  return (
    <div className="band-tint min-h-dvh pb-12">
      <StaffHeader title="Reception Dashboard (Demo)" switchHref="/doctor" switchLabel="Doctor View">
        <button type="button" onClick={reset} className="btn liquid-glass min-h-11 text-sm text-ink">
          <RotateCcw className="size-4" aria-hidden="true" /> Reset Demo Data
        </button>
      </StaffHeader>

      <main className="container-page pt-4">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map(({ label, value, icon: Icon }) => (
            <li key={label} className="liquid-glass rounded-2xl p-4">
              <span className="liquid-orb grid size-9 place-items-center rounded-full"><Icon className="size-4" aria-hidden="true" /></span>
              <p className="mt-2 font-heading text-2xl font-bold text-ink">{bookings ? value : "–"}</p>
              <p className="text-xs sm:text-sm">{label}</p>
            </li>
          ))}
        </ul>

        <div role="tablist" aria-label="Reception sections" className="liquid-glass mt-5 grid grid-cols-2 gap-1 rounded-full p-1">
          {([["queue", "Appointments Queue"], ["followups", `Follow-Ups Due${bookings ? ` (${due.length})` : ""}`]] as const).map(([key, label]) => (
            <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={tab === key} aria-controls="panel"
              onClick={() => setTab(key)}
              className={`min-h-11 rounded-full px-2 text-sm font-semibold ${tab === key ? "liquid-btn" : "text-ink"}`}>
              {label}
            </button>
          ))}
        </div>

        <p role="status" className="mt-3 text-sm font-medium text-primary-hover">{notice}</p>

        <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === "queue" && (
            <>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                  {filters.map((f) => (
                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                      className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${filter === f ? "border-primary bg-primary text-white" : "border-line bg-white/80 text-ink"}`}>
                      {f}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="relative block sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-3.5 size-4" aria-hidden="true" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search appointments"
                      placeholder="Name, phone or ID" className="min-h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-base text-ink focus:border-primary" />
                  </label>
                  <button type="button" onClick={() => setAdding(true)} className="btn liquid-btn min-h-11 text-sm">
                    <Plus className="size-4" aria-hidden="true" /> Add Walk-In / Phone Booking
                  </button>
                </div>
              </div>

              <ul className="mt-3 space-y-3">
                {rows.map((b) => (
                  <li key={b.id} data-id={b.id} className="liquid-glass grid gap-3 rounded-2xl p-4 text-sm [overflow-wrap:anywhere] md:grid-cols-[1.2fr_1.4fr_auto] md:items-center">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{b.name}</p>
                      <p>+91 {b.phone}</p>
                      <p className="text-xs">{b.id} · {sourceLabel[b.source ?? "WEB"]}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-ink">{b.treatment}</p>
                      <p>{formatDate(b.date)} • {b.time || (b.source === "WALK_IN" ? "Walk-in" : "Time to be fixed")}</p>
                      {b.note && <p className="text-xs">Note: {b.note}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 md:justify-end">
                      <select value={b.status} aria-label={`Status for ${b.id}`}
                        onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingStatus)}
                        className={`min-h-11 rounded-xl border px-2.5 text-sm font-semibold ${statusStyle[b.status]}`}>
                        {bookingStatuses.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      {(b.status === "Pending" || b.status === "Confirmed") && b.date >= today && (
                        <a href={buildPatientWhatsAppUrl(b.phone, reminderMessage(b))} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
                          <MessageCircle className="size-4 text-whatsapp" aria-hidden="true" /> WhatsApp Reminder
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {rows.length === 0 && <p className="liquid-glass mt-3 rounded-2xl p-8 text-center text-sm">{bookings ? "No appointments match this view." : "Loading…"}</p>}
            </>
          )}

          {tab === "followups" && (
            <>
              <ul className="grid gap-3 md:grid-cols-2">
                {followUps.map((b) => {
                  const status = b.followUpStatus ?? "Scheduled";
                  const when = b.followUpDate! < today ? "Overdue" : b.followUpDate === today ? "Due today" : "Upcoming";
                  return (
                    <li key={b.id} data-followup={b.id} className="liquid-glass rounded-2xl p-4 text-sm [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{b.name}</p>
                          <p>+91 {b.phone}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${followUpStyle[status]}`}>{status}</span>
                      </div>
                      <p className="mt-2 text-ink">{b.followUpReason}</p>
                      <p>{formatDate(b.followUpDate!)} • {b.followUpSlot || "No preferred time"}</p>
                      <p className={`text-xs font-semibold ${when === "Overdue" ? "text-red-700" : "text-primary-hover"}`}>{when}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a href={buildPatientWhatsAppUrl(b.phone, followUpMessage(b))} target="_blank" rel="noopener noreferrer"
                          onClick={() => status === "Scheduled" && updateFollowUpStatus(b.id, "Reminder Sent")} className={whatsappButton}>
                          <MessageCircle className="size-4 text-whatsapp" aria-hidden="true" /> Send WhatsApp Reminder
                        </a>
                        {status !== "Confirmed" && (
                          <button type="button" onClick={() => updateFollowUpStatus(b.id, "Confirmed")} className="btn liquid-glass min-h-11 px-3 text-sm text-ink">
                            Mark Confirmed
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {followUps.length === 0 && <p className="liquid-glass rounded-2xl p-8 text-center text-sm">{bookings ? "No follow-ups scheduled." : "Loading…"}</p>}
            </>
          )}
        </div>
      </main>

      {adding && <WalkInModal onClose={() => setAdding(false)} onAdded={(id) => { setAdding(false); setNotice(`Added ${id} to the queue.`); }} />}
    </div>
  );
}
