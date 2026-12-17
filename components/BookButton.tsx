"use client";

import { useBooking } from "./BookingProvider";

/** Lets server components trigger the booking modal. */
export default function BookButton({ service, ...props }: { service?: string } & React.ComponentProps<"button">) {
  const { openBooking } = useBooking();
  return <button type="button" {...props} onClick={() => openBooking(service)} />;
}
