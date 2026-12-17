"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import BookingModal from "./BookingModal";

type BookingContextValue = { openBooking: (service?: string) => void };

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking(): BookingContextValue {
  const value = useContext(BookingContext);
  if (!value) throw new Error("useBooking must be used inside BookingProvider");
  return value;
}

export default function BookingProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<{ service?: string } | null>(null);
  const openBooking = useCallback((service?: string) => setRequest({ service }), []);
  const close = useCallback(() => setRequest(null), []);
  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      {request && <BookingModal initialService={request.service} onClose={close} />}
    </BookingContext.Provider>
  );
}
