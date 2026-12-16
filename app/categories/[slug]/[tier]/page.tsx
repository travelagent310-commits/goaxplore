import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  experienceCategories,
  getExperienceCategory,
  getPackageTier,
  getTierPlaceholder,
  packageTiers,
} from "../../../category-data";
import { formatPackagePrice } from "../../../package-prices";
import { getPackageBySlug } from "../../../packages-data";

type TierPageProps = {
  params: Promise<{ slug: string; tier: string }>;
};

export function generateStaticParams() {
  return experienceCategories.flatMap((category) =>
    packageTiers.map((tier) => ({
      slug: category.slug,
      tier: tier.slug,
    })),
  );
}

function getTierPageData(slug: string, tierSlug: string) {
  const category = getExperienceCategory(slug);
  const tier = getPackageTier(tierSlug);
  if (!category || !tier) return undefined;
  const tierData = getTierPlaceholder(category, tier);

  const relatedPackages = category.packageSlugs
    .map(getPackageBySlug)
    .filter((item) => item !== undefined);
  const photos = relatedPackages
    .flatMap((item) => item.gallery)
    .filter(
      (photo, index, list) =>
        list.findIndex((candidate) => candidate.src === photo.src) === index,
    )
    .slice(0, 4);

  return {
    category,
    tier,
    photos,
    price: tierData.price,
    description: tierData.description,
    inclusions: tierData.inclusions,
    badge: tierData.badge,
    featured: tierData.featured,
    availabilityLabel: tierData.availabilityLabel,
  };
}

export async function generateMetadata({
  params,
}: TierPageProps): Promise<Metadata> {
  const { slug, tier } = await params;
  const data = getTierPageData(slug, tier);
  if (!data) return { title: "Package tier not found | GoaXplore" };

  return {
    title: `${data.tier.label} ${data.category.packageNoun} | GoaXplore`,
    description:
      data.price === null
        ? `Editable ${data.tier.label.toLowerCase()} placeholder for ${data.category.title}. Package details and price are not yet available.`
        : `${data.tier.label} ${data.category.packageNoun}, ${formatPackagePrice(data.price)} per person. ${data.description}`,
  };
}

export default async function CategoryTierPage({ params }: TierPageProps) {
  const { slug, tier } = await params;
  const data = getTierPageData(slug, tier);
  if (!data) notFound();

  const title = `${data.tier.label.replace(" Package", "")} ${data.category.packageNoun} Package`;
  const whatsappHref = `https://wa.me/919140405462?text=${encodeURIComponent(
    data.price === null
      ? `Hi GoaXplore! I'd like to enquire about the ${title} in ${data.category.title}. Please share confirmed package details and pricing.`
      : `Hi GoaXplore! I'd like to enquire about the ${title} in ${data.category.title}. Please share the confirmed package details.`,
  )}`;

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="absolute inset-x-0 top-10 z-20 border-b border-white/15 bg-blue-950/20 text-white backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-300">X</span>PLORE
          </Link>
          <Link
            href={`/categories/${data.category.slug}`}
            className="rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
          >
            ← {data.category.title}
          </Link>
        </div>
      </header>

      <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-blue-950 px-4 pb-12 pt-28 text-white sm:px-6 sm:pb-16 lg:px-8">
        <Image
          src={data.category.image}
          alt={data.category.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 -z-0 bg-gradient-to-t from-blue-950 via-blue-950/55 to-blue-950/25" />
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="flex flex-wrap gap-2">
            <p
              className={`inline-flex rounded-full border px-4 py-2 text-xs font-extrabold tracking-[0.14em] ${
                data.price === null
                  ? "border-amber-200 bg-amber-100 text-amber-950"
                  : "border-white/30 bg-white/10 text-cyan-100 backdrop-blur"
              }`}
            >
              {data.availabilityLabel ?? "EDITABLE PLACEHOLDER · NOT BOOKABLE"}
            </p>
            {data.badge && (
              <p
                className={`inline-flex rounded-full border px-4 py-2 text-xs font-extrabold tracking-[0.14em] ${
                  data.featured === "luxury"
                    ? "border-amber-200 bg-amber-100 text-amber-950"
                    : "border-white/50 bg-white/95 text-cyan-900"
                }`}
              >
                {data.badge}
              </p>
            )}
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
            {data.price === null
              ? `This tier is a placeholder for ${data.category.title}. Its confirmed package description, price and inclusions still need to be provided.`
              : data.description}
          </p>
          <div
            className={`mt-7 inline-flex flex-col rounded-2xl border px-5 py-3 backdrop-blur ${
              data.featured === "luxury"
                ? "border-amber-200/70 bg-amber-100/15"
                : "border-white/20 bg-white/10"
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-100">
              Price per person
            </span>
            <span className="mt-1 text-2xl font-black">
              {data.price === null
                ? "To be confirmed"
                : formatPackagePrice(data.price)}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="gallery-heading">
          <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
            CATEGORY PHOTOGRAPHY
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 text-2xl font-black text-blue-950"
          >
            {data.price === null
              ? "Illustrative images — package-specific photos pending"
              : "Water Adventures activity gallery"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {data.price === null
              ? "These photos relate to the category's currently listed experiences; they do not represent confirmed inclusions for this placeholder tier."
              : "These photos showcase activities offered across Water Adventures tiers. Check the inclusion list below for what's in this tier."}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.photos.map((photo) => (
              <div
                key={photo.src}
                className="relative h-52 overflow-hidden rounded-2xl bg-cyan-50"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-7">
            {data.price === null ? (
              <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
                <h2 className="text-2xl font-black text-blue-950">
                  Package information to be completed
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  This is an editable placeholder, not a published offer. Add
                  confirmed package information in{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                    app/category-data.ts
                  </code>{" "}
                  before enabling bookings.
                </p>
                <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-4">
                    <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Description
                    </dt>
                    <dd className="mt-2 text-sm text-slate-700">
                      Not provided yet.
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Price
                    </dt>
                    <dd className="mt-2 text-sm text-slate-700">
                      Not provided yet.
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Inclusions / exclusions
                    </dt>
                    <dd className="mt-2 text-sm text-slate-700">
                      Not provided yet.
                    </dd>
                  </div>
                  <div className="rounded-xl bg-white p-4">
                    <dt className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Timings
                    </dt>
                    <dd className="mt-2 text-sm text-slate-700">
                      Not provided yet.
                    </dd>
                  </div>
                </dl>
              </section>
            ) : (
              <section
                className={`rounded-3xl border p-6 sm:p-8 ${
                  data.featured === "luxury"
                    ? "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-cyan-50"
                    : data.featured === "popular"
                      ? "border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-sky-50"
                      : "border-slate-200 bg-white"
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-cyan-700">
                  {data.badge ?? "WATER ADVENTURE TIER"}
                </p>
                <h2 className="mt-2 text-2xl font-black text-blue-950">
                  Included in this tier
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {data.description}
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {data.inclusions.map((inclusion) => (
                    <li
                      key={inclusion}
                      className="flex gap-3 rounded-xl border border-white/80 bg-white/80 p-3 text-sm leading-6 text-slate-700 shadow-sm"
                    >
                      <span
                        className="font-black text-cyan-700"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      {inclusion}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-black text-blue-950">
                Frequently asked questions
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                <details className="py-4">
                  <summary className="cursor-pointer font-bold text-blue-950">
                    Can I book this tier now?
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {data.price === null
                      ? "Not yet. Its price and package information have not been provided, so booking is disabled."
                      : "Online booking is currently unavailable while the booking backend is being verified. Contact GoaXplore to enquire; this page does not confirm a booking."}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="cursor-pointer font-bold text-blue-950">
                    Are any inclusions or timings confirmed?
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {data.price === null
                      ? "No. Ask GoaXplore for confirmed details before making plans."
                      : "The inclusions listed for this tier are provided. Confirm date-specific availability, timings and any operational details with GoaXplore."}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="cursor-pointer font-bold text-blue-950">
                    Does a WhatsApp enquiry confirm a booking?
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    No. An enquiry is not a confirmed booking or payment.
                  </p>
                </details>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 p-6 text-white shadow-xl">
              <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-200">
                {data.price === null ? "DETAILS NEEDED" : "TIER ENQUIRIES"}
              </p>
              <h2 className="mt-3 text-2xl font-black">
                {data.price === null
                  ? "Ask about this placeholder"
                  : "Enquire about this package"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-blue-100">
                {data.price === null
                  ? "Contact GoaXplore to request confirmed pricing and package information. This enquiry does not confirm availability."
                  : "The price and inclusions are listed. Contact GoaXplore to confirm date-specific availability. This enquiry does not confirm a booking."}
              </p>
              <button
                type="button"
                disabled
                className="mt-6 min-h-12 w-full cursor-not-allowed rounded-xl bg-white/20 px-4 py-3 text-sm font-extrabold text-white/70"
              >
                {data.price === null
                  ? "Book Now — Not Available Yet"
                  : "Booking Temporarily Unavailable"}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-[#128C7E] px-4 py-3 text-center text-sm font-extrabold text-white transition hover:bg-[#0f766e]"
              >
                Enquire on WhatsApp ↗
              </a>
            </div>
            <Link
              href={`/categories/${data.category.slug}`}
              className="mt-4 flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-blue-900 transition hover:bg-cyan-50"
            >
              ← Back to {data.category.title}
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
