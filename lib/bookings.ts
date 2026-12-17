import { clinic } from "./clinic";

export type BookingStatus = "Pending" | "Confirmed" | "Checked-In" | "Done";
export const bookingStatuses: BookingStatus[] = ["Pending", "Confirmed", "Checked-In", "Done"];
export type BookingSource = "WEB" | "WALK_IN" | "FOLLOW_UP";
export type FollowUpStatus = "Scheduled" | "Reminder Sent" | "Confirmed";

export const treatments = [
  { name: "Root Canal Treatment", benefit: "Relieve pain and keep your natural tooth." },
  { name: "Dental Implants", benefit: "Replace missing teeth with a stable, natural feel." },
  { name: "Braces & Aligners", benefit: "Straighten your smile at a pace that suits you." },
  { name: "Teeth Whitening", benefit: "Brighten stained teeth under professional care." },
  { name: "Pediatric Dentistry", benefit: "Patient, friendly visits for growing smiles." },
  { name: "Routine Checkups & Cleaning", benefit: "Catch problems early and keep gums healthy." },
] as const;

export type TreatmentName = (typeof treatments)[number]["name"];

export interface Booking {
  id: string;
  treatment: TreatmentName;
  date: string; // YYYY-MM-DD, local time
  time: string; // one of timeSlots, or "" when not fixed yet
  name: string;
  phone: string; // 10 digits, without +91
  note?: string;
  status: BookingStatus;
  createdAt: string; // ISO timestamp
  source?: BookingSource;
  treatmentDone?: string;
  doctorNotes?: string; // clinical: never render on the reception view
  followUpDate?: string; // YYYY-MM-DD, set on the visit that asked for it
  followUpReason?: string;
  followUpSlot?: string;
  followUpStatus?: FollowUpStatus;
  parentId?: string; // on a FOLLOW_UP record: the visit that created it
}

/** Minutes after midnight: every 30 minutes from 10:00 AM to 7:30 PM. */
const slotMinutes = Array.from({ length: 20 }, (_, i) => 600 + i * 30);

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h >= 12 ? "PM" : "AM"}`;
}

export const timeSlots: string[] = slotMinutes.map(formatTime);

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function isSlotPast(dateKey: string, slot: string, now: Date): boolean {
  if (dateKey !== toDateKey(now)) return dateKey < toDateKey(now);
  return slotMinutes[timeSlots.indexOf(slot)] <= now.getHours() * 60 + now.getMinutes();
}

const STORAGE_KEY = "demo-dental-bookings";
let memory: Booking[] | null = null; // used when localStorage is blocked or full

function write(list: Booking[]): void {
  memory = list;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Keep the in-memory copy for this visit.
  }
}

/** Fired on this tab after a change (other tabs get the native "storage" event). */
export const BOOKINGS_CHANGED = "bookings-changed";

/** The nearest day the clinic is open, stepping forwards (1) or backwards (-1) from an offset. */
export function openDay(offset: number, step: 1 | -1 = 1): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  while (d.getDay() === 0) d.setDate(d.getDate() + step);
  return toDateKey(d);
}

/** Fictional demo records dated around today. The phone numbers are deliberately not real. */
function seedBookings(): Booking[] {
  const today = openDay(0);
  const createdAt = new Date().toISOString();
  const make = (
    n: number, name: string, patient: number, treatment: TreatmentName, date: string, time: string,
    status: BookingStatus, extra: Partial<Booking> = {},
  ): Booking => ({
    id: `DM-${1000 + n}`, name: `${name} (Sample)`, phone: `000000000${patient}`,
    treatment, date, time, status, createdAt, source: "WEB", ...extra,
  });
  const followUp = (date: string, reason: string, slot: string) =>
    ({ followUpDate: date, followUpReason: reason, followUpSlot: slot, followUpStatus: "Scheduled" as const });
  const overdue = openDay(-1, -1);

  return [
    make(1, "Aarav", 1, "Routine Checkups & Cleaning", today, "11:00 AM", "Checked-In"),
    make(2, "Sneha", 2, "Root Canal Treatment", today, "5:00 PM", "Confirmed", { note: "Pain on chewing" }),
    make(3, "Rohan", 3, "Braces & Aligners", openDay(1), "10:30 AM", "Confirmed"),
    make(4, "Meera", 4, "Pediatric Dentistry", openDay(1), "6:30 PM", "Pending"),
    make(5, "Kabir", 5, "Root Canal Treatment", openDay(-14, -1), "12:00 PM", "Done", {
      treatmentDone: "RCT sitting 1 of 2", doctorNotes: "Sample note: canals cleaned, temporary filling placed.",
      ...followUp(overdue, "RCT sitting 2", "12:00 PM"),
    }),
    make(6, "Priya", 6, "Dental Implants", openDay(-30, -1), "3:00 PM", "Done", {
      treatmentDone: "Implant placed", doctorNotes: "Sample note: review healing before crown.",
      ...followUp(today, "Healing review", "4:00 PM"),
    }),
    make(7, "Kabir", 5, "Root Canal Treatment", overdue, "12:00 PM", "Pending", { source: "FOLLOW_UP", parentId: "DM-1005" }),
    make(8, "Priya", 6, "Dental Implants", today, "4:00 PM", "Pending", { source: "FOLLOW_UP", parentId: "DM-1006" }),
    make(9, "Aarav", 1, "Teeth Whitening", openDay(-60, -1), "10:00 AM", "Done", {
      treatmentDone: "Whitening session", doctorNotes: "Sample note: mild sensitivity reported.",
    }),
  ];
}

function commit(list: Booking[]): void {
  write(list);
  window.dispatchEvent(new Event(BOOKINGS_CHANGED));
}

export function getBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Booking[];
    }
  } catch {
    // Unreadable or blocked storage: fall through.
  }
  if (memory) return memory;
  const seeded = seedBookings();
  write(seeded);
  return seeded;
}

export function saveBooking(booking: Booking): void {
  commit([...getBookings(), booking]);
}

export function updateBookingStatus(id: string, status: BookingStatus): void {
  const list = getBookings();
  const parentId = list.find((b) => b.id === id)?.parentId;
  commit(list.map((b) => {
    if (b.id === id) return { ...b, status };
    // A follow-up that is confirmed or attended settles the reminder on the original visit.
    if (b.id === parentId && status !== "Pending") return { ...b, followUpStatus: "Confirmed" };
    return b;
  }));
}

export interface WalkInInput {
  name: string;
  phone: string;
  treatment: TreatmentName;
  date: string;
  time: string;
  status: BookingStatus;
  note?: string;
}

export function addWalkInBooking(input: WalkInInput): Booking {
  const booking: Booking = { ...input, id: generateBookingId(), source: "WALK_IN", createdAt: new Date().toISOString() };
  saveBooking(booking);
  return booking;
}

export interface VisitPayload {
  treatmentDone: string;
  doctorNotes: string;
  followUpDate: string; // "" for none
  followUpReason: string;
  followUpSlot: string; // "" for no preference
}

/** Saves the doctor's notes and keeps one linked follow-up record in step for Reception. */
export function saveDoctorVisitAndFollowUp(bookingId: string, payload: VisitPayload): void {
  let list = getBookings();
  const visit = list.find((b) => b.id === bookingId);
  if (!visit) return;

  const { followUpDate: date, followUpSlot: slot } = payload;
  const moved = date !== (visit.followUpDate ?? "") || slot !== (visit.followUpSlot ?? "");
  const isOpen = (b: Booking) => b.status === "Pending" || b.status === "Confirmed";
  // Newest linked record: an attended one is history, so a new date gets a new record.
  const linked = list.filter((b) => b.parentId === bookingId).at(-1);

  const updated: Booking = {
    ...visit,
    treatmentDone: payload.treatmentDone.trim() || undefined,
    doctorNotes: payload.doctorNotes.trim() || undefined,
    status: visit.date <= toDateKey(new Date()) ? "Done" : visit.status,
    followUpDate: date || undefined,
    followUpReason: date ? payload.followUpReason.trim() || "Follow-up" : undefined,
    followUpSlot: date ? slot || undefined : undefined,
    followUpStatus: date ? (moved ? "Scheduled" : visit.followUpStatus ?? "Scheduled") : undefined,
  };
  list = list.map((b) => (b.id === bookingId ? updated : b));
  // Attending a follow-up visit settles the reminder on the visit before it.
  if (updated.status === "Done" && visit.parentId) {
    list = list.map((b) => (b.id === visit.parentId ? { ...b, followUpStatus: "Confirmed" } : b));
  }

  if (!date) {
    if (linked && isOpen(linked)) list = list.filter((b) => b.id !== linked.id);
  } else if (linked && isOpen(linked)) {
    list = list.map((b) => (b.id === linked.id ? { ...b, date, time: slot, status: moved ? "Pending" : b.status } : b));
  } else if (!linked || moved) {
    list = [...list, {
      id: generateBookingId(), parentId: bookingId, source: "FOLLOW_UP", status: "Pending",
      name: visit.name, phone: visit.phone, treatment: visit.treatment, date, time: slot,
      createdAt: new Date().toISOString(),
    }];
  }
  commit(list);
}

export function updateFollowUpStatus(visitId: string, status: FollowUpStatus): void {
  commit(getBookings().map((b) => {
    if (b.id === visitId) return { ...b, followUpStatus: status };
    if (b.parentId === visitId && status === "Confirmed" && b.status === "Pending") return { ...b, status: "Confirmed" };
    return b;
  }));
}

export function resetBookings(): void {
  commit(seedBookings());
}

export function generateBookingId(): string {
  const used = new Set(getBookings().map((b) => b.id));
  let id: string;
  do id = `DM-${Math.floor(1000 + Math.random() * 9000)}`;
  while (used.has(id));
  return id;
}

export function buildWhatsAppUrl(message: string): string {
  return `${clinic.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Message to a patient's own number (buildWhatsAppUrl always targets the clinic). */
export function buildPatientWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;
}

export function reminderMessage(b: Booking): string {
  const what = b.status === "Pending" ? "appointment request" : "appointment";
  const when = `${formatDate(b.date)}${b.time ? ` at ${b.time}` : ""}`;
  return `Hello ${b.name}, this is a gentle reminder from ${clinic.name} about your ${what} for ${b.treatment} on ${when}, at ${clinic.area}. Booking ID: ${b.id}. Please reply to confirm or reschedule. Thank you!`;
}

export function followUpMessage(b: Booking): string {
  const when = `${formatDate(b.followUpDate ?? b.date)}${b.followUpSlot ? ` at ${b.followUpSlot}` : ""}`;
  return `Hello ${b.name}, this is ${clinic.name}. ${clinic.doctor} has advised a follow-up (${b.followUpReason ?? "Follow-up"}) on ${when}, at ${clinic.area}. Please reply to confirm this time or suggest another. Thank you!`;
}

export function bookingMessage(b: Booking): string {
  return [
    `Hello ${clinic.name}, I would like to confirm my appointment request.`,
    ``,
    `Booking ID: ${b.id}`,
    `Treatment: ${b.treatment}`,
    `Date: ${formatDate(b.date)}`,
    `Time: ${b.time}`,
    `Name: ${b.name}`,
    `Mobile: +91 ${b.phone}`,
    ...(b.note ? [`Note: ${b.note}`] : []),
  ].join("\n");
}
