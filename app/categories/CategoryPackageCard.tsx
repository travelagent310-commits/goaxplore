import Image from "next/image";
import Link from "next/link";
import { formatPackagePrice } from "../package-prices";

export type CategoryCardPackage = {
  name: string;
  image: string;
  imageAlt: string;
  description: string;
  inclusions: string[];
  price: number | null;
  detailHref: string;
  bookingHref?: string;
  placeholder?: boolean;
  availabilityLabel?: string;
  badge?: string;
  featured?: "popular" | "luxury";
  showAllInclusions?: boolean;
};

export default function CategoryPackageCard({
  item,
}: {
  item: CategoryCardPackage;
}) {
  const tierDetailsAvailable = item.price !== null && item.inclusions.length > 0;
  const inclusionsToShow = item.showAllInclusions
    ? item.inclusions
    : item.inclusions.slice(0, 4);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
        item.featured === "luxury"
          ? "border-2 border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-cyan-50 shadow-[0_20px_60px_-28px_rgba(180,83,9,0.48)]"
          : item.featured === "popular"
            ? "border-2 border-cyan-300 shadow-[0_20px_60px_-28px_rgba(8,145,178,0.48)]"
            : "border-slate-100 shadow-[0_16px_50px_-28px_rgba(15,55,90,0.4)]"
      }`}
    >
      <div className="relative h-56 shrink-0 overflow-hidden bg-cyan-50">
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/60 via-transparent to-transparent" />
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] ${
            item.placeholder
              ? "border border-amber-200 bg-amber-50 text-amber-900"
              : "border border-white/40 bg-white/95 text-cyan-900"
          }`}
        >
          {item.availabilityLabel ??
            (item.placeholder ? "EDITABLE PLACEHOLDER" : "CURRENT PACKAGE")}
        </span>
        {item.badge && (
          <span
            className={`absolute right-4 top-4 rounded-full border px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] shadow-sm ${
              item.featured === "luxury"
                ? "border-amber-200 bg-amber-100 text-amber-950"
                : "border-white/50 bg-white/95 text-cyan-900"
            }`}
          >
            {item.badge}
          </span>
        )}
        <span className="absolute bottom-4 left-4 right-4 line-clamp-2 text-lg font-black text-white drop-shadow">
          {item.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="min-h-12 text-sm leading-6 text-slate-600">
          {item.description}
        </p>
        <div
          className={`mt-4 rounded-xl border px-4 py-3 ${
            item.featured === "luxury"
              ? "border-amber-200 bg-gradient-to-r from-amber-100 to-white"
              : "border-transparent bg-cyan-50"
          }`}
        >
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
            Price per person
          </p>
          <p className="mt-1 text-xl font-black text-blue-950">
            {item.price === null
              ? "To be confirmed"
              : formatPackagePrice(item.price)}
          </p>
        </div>
        <div className="mt-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-blue-950">
            Main inclusions
          </p>
          {item.inclusions.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {inclusionsToShow.map((inclusion) => (
                <li
                  key={inclusion}
                  className="flex gap-2 text-xs leading-5 text-slate-600"
                >
                  <span className="font-black text-cyan-700" aria-hidden="true">
                    ✓
                  </span>
                  {inclusion}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs leading-5 text-amber-800">
              Confirmed inclusions have not been provided yet.
            </p>
          )}
        </div>

        <div className="mt-auto grid gap-2.5 pt-6">
          <Link
            href={item.detailHref}
            className="flex min-h-11 items-center justify-center rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-center text-sm font-bold text-blue-900 transition hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          >
            View Full Details
          </Link>
          {item.bookingHref ? (
            <Link
              href={item.bookingHref}
              className="flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-blue-800 px-4 py-3 text-center text-sm font-extrabold text-white shadow-md transition hover:from-cyan-700 hover:to-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
            >
              Book Now
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title={
                tierDetailsAvailable
                  ? "Online booking is unavailable while the booking backend is being verified."
                  : "Add confirmed package details and a price before enabling bookings."
              }
              className="min-h-12 cursor-not-allowed rounded-xl bg-slate-200 px-4 py-3 text-sm font-extrabold text-slate-500"
            >
              {tierDetailsAvailable
                ? "Booking Temporarily Unavailable"
                : "Book Now — Details Needed"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
