import type { Metadata } from "next";
import Link from "next/link";
import AdminBookings from "./AdminBookings";

export const metadata: Metadata = {
  title: "Booking administration | GoaXplore",
  robots: { index: false, follow: false },
};

export default function BookingAdminPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-cyan-50 via-slate-50 to-white px-4 py-8 text-slate-900 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-600">X</span>PLORE
          </Link>
          <nav aria-label="Admin pages" className="flex flex-wrap gap-2">
            <Link
              href="/admin/reviews"
              className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 transition hover:bg-cyan-50"
            >
              Reviews
            </Link>
            <Link
              href="/"
              className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 transition hover:bg-cyan-50"
            >
              Back to site
            </Link>
          </nav>
        </header>
        <div className="mb-7">
          <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
            PRIVATE MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-blue-950 sm:text-4xl">
            Customer bookings
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            Review saved booking requests, update their status, and record
            payments only after verifying receipt. A saved request is not a
            confirmed booking.
          </p>
        </div>
        <AdminBookings />
      </div>
    </main>
  );
}
