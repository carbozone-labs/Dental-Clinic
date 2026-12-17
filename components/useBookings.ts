"use client";

import { useEffect, useState } from "react";
import { type Booking, BOOKINGS_CHANGED, getBookings } from "@/lib/bookings";

/** Live bookings from localStorage. null until loaded, so server and client markup match. */
export function useBookings(): Booking[] | null {
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    const load = () => setBookings(getBookings());
    const first = window.setTimeout(load, 0);
    window.addEventListener("storage", load); // other tabs
    window.addEventListener(BOOKINGS_CHANGED, load); // this tab
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("storage", load);
      window.removeEventListener(BOOKINGS_CHANGED, load);
    };
  }, []);

  return bookings;
}
