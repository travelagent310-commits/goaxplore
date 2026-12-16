import type { Metadata } from "next";
import Link from "next/link";
import AdminReviews from "./AdminReviews";

export const metadata: Metadata = {
  title: "Review administration | GoaXplore",
  robots: { index: false, follow: false },
};

export default function ReviewsAdminPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-cyan-50 via-slate-50 to-white px-4 py-8 text-slate-900 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between gap-4">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-600">X</span>PLORE
          </Link>
          <Link
            href="/"
            className="rounded-full border border-cyan-200 bg-white px-4 py-2 text-sm font-bold text-blue-900 transition hover:bg-cyan-50"
          >
            Back to site
          </Link>
        </header>
        <div className="mb-7">
          <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
            PRIVATE MODERATION
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-blue-950 sm:text-4xl">
            Customer reviews
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Approve reviews before publication. Only mark a booking verified
            after checking it against your booking records.
          </p>
        </div>
        <AdminReviews />
      </div>
    </main>
  );
}
