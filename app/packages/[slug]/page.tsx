import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PackageGallery from "../PackageGallery";
import CustomerReviews from "../../CustomerReviews";
import {
  formatPackagePrice,
  getPackageBySlug,
  packages,
} from "../../packages-data";

type PackagePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return packages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PackagePageProps): Promise<Metadata> {
  const { slug } = await params;
  const travelPackage = getPackageBySlug(slug);

  if (!travelPackage) return { title: "Package not found | GoaXplore" };

  return {
    title: `${travelPackage.name} | GoaXplore`,
    description: travelPackage.description,
  };
}

const faqs = [
  {
    question: "Does sending a booking request confirm my trip?",
    answer:
      "No. A request or WhatsApp enquiry is not a confirmed booking. GoaXplore needs to verify availability and respond to you.",
  },
  {
    question: "Are the displayed prices per person?",
    answer:
      "The price shown is the current listed per-person price. Confirm final rates and any child-specific pricing with GoaXplore.",
  },
  {
    question: "How do I confirm what is included?",
    answer:
      "Review the package details below and contact GoaXplore to verify availability and any package-specific conditions before booking.",
  },
];

export default async function PackagePage({ params }: PackagePageProps) {
  const { slug } = await params;
  const travelPackage = getPackageBySlug(slug);

  if (!travelPackage) notFound();

  const bookingHref = `/book?package=${travelPackage.id}`;
  const whatsappHref = `https://wa.me/919140405462?text=${encodeURIComponent(
    `Hi GoaXplore! I'd like to enquire about the ${travelPackage.name} package.`,
  )}`;

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="absolute inset-x-0 top-10 z-20 border-b border-white/15 bg-slate-950/20 text-white backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-300">X</span>PLORE
          </Link>
          <Link
            href="/#packages"
            className="rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
          >
            ← Packages
          </Link>
        </div>
      </header>

      <section className="relative isolate flex min-h-[620px] items-end overflow-hidden bg-blue-950 px-4 pb-12 pt-28 text-white sm:px-6 sm:pb-16 md:min-h-[720px] lg:px-8">
        <Image
          src={travelPackage.image}
          alt={travelPackage.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 -z-0 bg-gradient-to-t from-blue-950 via-blue-950/45 to-blue-950/20" />
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-extrabold tracking-[0.16em] text-cyan-100 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              {travelPackage.category}
            </p>
            <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-7xl">
              {travelPackage.name}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
              {travelPackage.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <p className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur-md">
                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-cyan-100">
                  {travelPackage.minimumBookingPeople ? "Starting at" : "Starting from"}
                </span>
                <span className="mt-1 inline-block text-2xl font-black">
                  {formatPackagePrice(travelPackage.price)}
                </span>
                <span className="ml-1 text-sm text-white/75">/ person</span>
                {travelPackage.minimumBookingPeople && (
                  <span className="mt-1 block text-xs font-semibold text-cyan-100">
                    Minimum booking: {travelPackage.minimumBookingPeople} people
                  </span>
                )}
              </p>
              {travelPackage.badge && (
                <span className="rounded-full border border-cyan-100/30 bg-cyan-300/15 px-4 py-2 text-xs font-extrabold tracking-[0.12em] text-cyan-100 backdrop-blur">
                  ✦ {travelPackage.badge}
                </span>
              )}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={bookingHref}
                className="inline-flex min-h-14 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-blue-950/30 transition duration-300 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {travelPackage.minimumBookingPeople
                  ? "Request This Package"
                  : "Book This Package"}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-center rounded-xl border border-white/50 bg-white/10 px-7 py-4 text-sm font-extrabold text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Enquire on WhatsApp ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <section aria-labelledby="gallery-heading">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                THE EXPERIENCE
              </p>
              <h2
                id="gallery-heading"
                className="mt-2 text-3xl font-black tracking-tight text-blue-950"
              >
                A closer look
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              Select a photograph to view it larger.
            </p>
          </div>
          <PackageGallery
            packageName={travelPackage.name}
            photos={travelPackage.gallery}
          />
        </section>

        {travelPackage.itinerary && (
          <section aria-labelledby="itinerary-heading" className="mt-14">
            <div className="mb-7">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                YOUR FOUR-DAY ESCAPE
              </p>
              <h2
                id="itinerary-heading"
                className="mt-2 text-3xl font-black tracking-tight text-blue-950"
              >
                3 Nights / 4 Days Itinerary
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {travelPackage.itinerary.map((day) => (
                <article
                  key={day.day}
                  className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-[0_16px_45px_-30px_rgba(15,55,90,0.42)] sm:p-7"
                >
                  <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                    DAY {day.day}
                  </p>
                  <h3 className="mt-2 text-xl font-black text-blue-950">
                    {day.title}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {day.activities.map((activity) => (
                      <li
                        key={activity}
                        className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                      >
                        <span
                          className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-100 text-xs font-black text-cyan-800"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}

        {travelPackage.facilityGroups && (
          <section aria-labelledby="facilities-heading" className="mt-14">
            <div className="mb-7">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                PACKAGE INFORMATION
              </p>
              <h2
                id="facilities-heading"
                className="mt-2 text-3xl font-black tracking-tight text-blue-950"
              >
                Stay, cruise, sightseeing &amp; transfers
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {travelPackage.facilityGroups.map((group) => (
                <article
                  key={group.title}
                  className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-cyan-50/60 p-5 sm:p-7"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cyan-100 text-2xl"
                      aria-hidden="true"
                    >
                      {group.icon}
                    </span>
                    <h3 className="text-xl font-black text-blue-950">
                      {group.title}
                    </h3>
                  </div>
                  <ul className="mt-5 space-y-3">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                      >
                        <span
                          className="mt-0.5 font-black text-cyan-700"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="mt-14 grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)] lg:gap-12">
          <div className="space-y-10">
            <section aria-labelledby="description-heading">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                YOUR GOA STORY
              </p>
              <h2
                id="description-heading"
                className="mt-2 text-3xl font-black tracking-tight text-blue-950"
              >
                About this experience
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
                {travelPackage.description}
              </p>
            </section>

            <section
              aria-labelledby="included-heading"
              className="rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-50/80 to-white p-6 sm:p-8"
            >
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                PACKAGE DETAILS
              </p>
              <h2
                id="included-heading"
                className="mt-2 text-2xl font-black tracking-tight text-blue-950"
              >
                {travelPackage.detailsHeading ?? "What’s Included"}
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {travelPackage.inclusions.map((inclusion) => {
                  const highlighted = Array.isArray(
                    travelPackage.highlightedInclusion,
                  )
                    ? travelPackage.highlightedInclusion.includes(inclusion)
                    : travelPackage.highlightedInclusion === inclusion;

                  return (
                    <li
                      key={inclusion}
                      className={`flex items-start gap-3 rounded-xl p-3 text-sm leading-6 ${
                        highlighted
                          ? "border border-cyan-200 bg-white font-semibold text-blue-950 shadow-sm"
                          : "text-slate-700"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-100 text-xs font-black text-cyan-800"
                      >
                        ✓
                      </span>
                      <span>{inclusion}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section
              aria-labelledby="important-heading"
              className="rounded-3xl border border-amber-200 bg-amber-50/80 p-6 sm:p-8"
            >
              <p className="text-xs font-extrabold tracking-[0.16em] text-amber-800">
                BEFORE YOU BOOK
              </p>
              <h2
                id="important-heading"
                className="mt-2 text-2xl font-black tracking-tight text-blue-950"
              >
                Important information
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-700">
                {travelPackage.importantInfo.map((info) => (
                  <li key={info} className="flex items-start gap-3">
                    <span
                      className="mt-0.5 text-amber-700"
                      aria-hidden="true"
                    >
                      •
                    </span>
                    <span>{info}</span>
                  </li>
                ))}
              </ul>
            </section>

            <CustomerReviews packageSlug={travelPackage.slug} />

            <section aria-labelledby="faq-heading">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
                NEED TO KNOW
              </p>
              <h2
                id="faq-heading"
                className="mt-2 text-3xl font-black tracking-tight text-blue-950"
              >
                Frequently asked questions
              </h2>
              <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-blue-950 [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="text-xl text-cyan-700 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 pr-7 text-sm leading-6 text-slate-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-8">
            <div className="rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 p-6 text-white shadow-[0_24px_70px_-30px_rgba(8,47,73,0.7)] sm:p-8">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-200">
                READY TO EXPLORE?
              </p>
              <h2 className="mt-3 text-2xl font-black">
                Make this Goa experience yours.
              </h2>
              <p className="mt-3 text-sm leading-6 text-blue-100">
                Send a booking request or ask GoaXplore about this package.
                Availability and booking details will be confirmed directly.
              </p>
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-cyan-100">
                  From / person
                </p>
                <p className="mt-1 text-3xl font-black">
                  {formatPackagePrice(travelPackage.price)}
                </p>
                {travelPackage.minimumBookingPeople && (
                  <p className="mt-2 text-sm font-semibold text-cyan-100">
                    Minimum booking: {travelPackage.minimumBookingPeople} people
                  </p>
                )}
              </div>
              <Link
                href={bookingHref}
                className="mt-5 flex min-h-14 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-4 text-center text-sm font-extrabold text-white shadow-lg shadow-blue-950/30 transition duration-300 hover:-translate-y-0.5 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {travelPackage.minimumBookingPeople
                  ? "Request This Package"
                  : "Book This Package"}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Enquire on WhatsApp ↗
              </a>
              <p className="mt-4 text-center text-xs text-blue-200">
                Enquiry only — not a confirmed booking or payment.
              </p>
            </div>
            <Link
              href="/#packages"
              className="mt-4 flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-blue-900 transition hover:border-cyan-300 hover:bg-cyan-50"
            >
              ← Back to all packages
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
