import type { Metadata } from "next";
import { BookingFlow } from "@/components/BookingModal";
import Footer from "@/components/Footer";
import LiquidBackdrop from "@/components/LiquidBackdrop";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = { title: "Book an Appointment | Demo Dental Clinic" };

export default function BookPage() {
  return (
    <>
      <Navbar />
      <main className="relative isolate overflow-hidden bg-tint pb-14 pt-28 lg:pt-32">
        <LiquidBackdrop />
        <div className="container-page max-w-2xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Book an appointment</h1>
          <p className="mt-2">Pick a treatment and time, then send your request on WhatsApp.</p>
          <div className="mt-6 liquid-glass rounded-3xl p-5 sm:p-8">
            <BookingFlow />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
