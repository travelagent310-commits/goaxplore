
import Link from "next/link";
import Image from "next/image";
import PackageDetails from "./PackageDetails";
import CustomerReviews from "./CustomerReviews";
import { formatPackagePrice, packages } from "./packages-data";
import { experienceCategories } from "./category-data";

const experiences = [
  "Scuba Diving",
  "Parasailing",
  "Jet Ski",
  "Dinner Cruise",
  "Dudhsagar Falls",
  "Island Trips",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="#" className="text-2xl font-black tracking-tight">
            GOA<span className="text-cyan-500">X</span>PLORE
          </a>

          <div className="hidden items-center gap-8 text-sm font-semibold md:flex">
            <a href="#home" className="hover:text-cyan-600">Home</a>
            <a href="#packages" className="hover:text-cyan-600">Packages</a>
            <a href="#experiences" className="hover:text-cyan-600">Experiences</a>
            <a href="#about" className="hover:text-cyan-600">About Goa</a>
          </div>

          <Link href="/book" className="rounded-full bg-cyan-500 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-600">
            Book Your Trip
          </Link>
        </div>
      </nav>

      <section
        id="home"
        className="relative flex min-h-[590px] items-center bg-cover bg-[center_58%] px-5 py-24 text-white"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(3,22,43,.82),rgba(3,22,43,.28)),url('/images/goa-hero.webp')",
        }}
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-2xl">
            <span className="mb-6 inline-block rounded-full border border-white/40 bg-white/10 px-5 py-2 text-xs font-bold tracking-[3px]">
              DISCOVER THE MAGIC OF GOA
            </span>

            <h1 className="text-5xl font-black leading-tight md:text-7xl">
              Your Goa Story
              <span className="block text-cyan-400">Starts Here.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-white/85">
              From underwater adventures to luxury cruises and breathtaking
              escapes. Experience Goa like never before with GoaXplore.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#packages" className="rounded-full bg-cyan-500 px-8 py-4 font-bold text-white hover:bg-cyan-600">
                Explore Packages →
              </a>
              <a href="#experiences" className="rounded-full border border-white/70 px-8 py-4 font-bold hover:bg-white hover:text-slate-900">
                Discover Experiences
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="categories"
        className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-10 md:grid-cols-4"
      >
        {experienceCategories.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group rounded-2xl bg-cyan-50 p-5 text-center transition duration-300 hover:-translate-y-1 hover:bg-cyan-100 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          >
            <div className="text-3xl transition-transform duration-300 group-hover:scale-110">
              {category.icon}
            </div>
            <p className="mt-3 font-bold text-blue-950">{category.title}</p>
            <span className="mt-2 inline-block text-xs font-bold text-cyan-800">
              Explore packages →
            </span>
          </Link>
        ))}
      </section>

      <section
        id="packages"
        className="relative isolate overflow-hidden bg-gradient-to-b from-cyan-50/80 via-white to-sky-50/70 px-5 py-20 md:py-28"
      >
        <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-xs font-extrabold tracking-[0.18em] text-cyan-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-500" />
              YOUR GOA, YOUR WAY
            </p>
            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
              Unforgettable Goa
              <span className="block text-cyan-600">starts right here.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 md:text-lg">
              Handpicked experiences for every kind of escape, from ocean
              adventures to unhurried coastal days.
            </p>
          </div>

          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:gap-7 xl:grid-cols-4">
            {packages.map((item, index) => (
              <article
                key={item.name}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] border border-white bg-white shadow-[0_12px_40px_-18px_rgba(15,80,110,0.28)] ring-1 ring-slate-900/5 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_24px_55px_-20px_rgba(15,80,110,0.36)] motion-reduce:transform-none motion-reduce:transition-none"
              >
                <div className="relative h-64 shrink-0 overflow-hidden sm:h-72">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover brightness-105 contrast-105 saturate-110 transition duration-700 ease-out group-hover:scale-105 group-hover:brightness-110 group-hover:contrast-110 group-hover:saturate-125 motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/10" />
                  <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] text-cyan-800 shadow-sm">
                    {item.tag}
                  </span>
                  {item.badge && (
                    <span className="absolute right-4 top-4 rounded-full border border-white/30 bg-gradient-to-r from-blue-950/95 to-cyan-950/90 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.12em] text-white shadow-[0_8px_24px_-8px_rgba(8,47,73,0.8)] backdrop-blur-sm">
                      ✦ {item.badge}
                    </span>
                  )}
                  <span className="absolute bottom-4 left-4 text-xs font-semibold tracking-[0.16em] text-white/90">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="min-h-[3.5rem] text-lg font-extrabold leading-7 tracking-tight text-slate-950 sm:text-xl">
                    {item.name}
                  </h3>
                  <p className="mt-3 min-h-20 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>

                  <PackageDetails
                    inclusions={item.inclusions}
                    highlightedInclusion={item.highlightedInclusion}
                    heading={item.detailsHeading}
                  />

                  <div className="mt-auto pt-5">
                    <div className="mb-4 rounded-2xl border border-cyan-100 bg-gradient-to-r from-cyan-50 via-white to-sky-50 px-4 py-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
                        {item.minimumBookingPeople ? "Starting at" : "Starting from"}
                      </p>
                      <p className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-2xl font-black tracking-tight text-blue-950 sm:text-3xl">
                          {formatPackagePrice(item.price)}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          / person
                        </span>
                      </p>
                      {item.minimumBookingPeople && (
                        <p className="mt-1 text-xs font-semibold text-slate-600">
                          Minimum booking: {item.minimumBookingPeople} people
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2.5">
                      <Link
                        href={`/book?package=${item.id}`}
                        className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-800 px-4 py-4 text-center text-sm font-extrabold text-white shadow-lg shadow-blue-900/25 transition duration-300 hover:-translate-y-0.5 hover:from-cyan-700 hover:to-blue-950 hover:shadow-xl active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 motion-reduce:transition-none"
                      >
                        {item.minimumBookingPeople
                          ? "Request This Package"
                          : "Book This Package"}
                      </Link>
                      <Link
                        href={`/packages/${item.slug}`}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-center text-sm font-bold text-blue-900 transition duration-200 hover:border-cyan-300 hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                      >
                        Check Package Details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-slate-500">
            Sample prices and inclusions are editable in the packages list above.
          </p>
        </div>
      </section>

      <CustomerReviews />

      <section id="experiences" className="bg-slate-950 px-5 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="font-bold tracking-[3px] text-cyan-400">MORE TO EXPERIENCE</p>
          <h2 className="mt-3 text-3xl font-black md:text-5xl">
            One Destination. Endless Adventures.
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            {experiences.map((item) => (
              <span key={item} className="rounded-full border border-white/20 px-6 py-4 font-semibold transition hover:border-cyan-400 hover:bg-cyan-500/10">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-20">
        <div className="rounded-[2rem] bg-cyan-50 p-8 text-center md:p-16">
          <p className="font-bold tracking-[3px] text-cyan-700">WHY GOAXPLORE?</p>
          <h2 className="mt-4 text-3xl font-black md:text-5xl">
            Explore More. Experience Goa.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Your journey deserves more than an ordinary holiday.
            Discover adventures, cruises and unforgettable experiences
            with GoaXplore.
          </p>
          <a href="#packages" className="mt-8 inline-block rounded-full bg-slate-950 px-9 py-4 font-bold text-white hover:bg-cyan-700">
            Start Exploring →
          </a>
        </div>
      </section>

      <footer id="booking" className="bg-slate-950 px-5 py-10 text-center text-white">
        <h2 className="text-2xl font-black">
          GOA<span className="text-cyan-400">X</span>PLORE
        </h2>
        <p className="mt-3 text-sm text-slate-400">
          Adventures • Cruises • Holidays
        </p>
        <p className="mt-6 text-xs text-slate-500">
          © 2026 GoaXplore. All rights reserved.
        </p>
      </footer>
    </main>
  );
}