import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CategoryPackageCard, {
  type CategoryCardPackage,
} from "../CategoryPackageCard";
import LuxuryCruiseGallery from "../LuxuryCruiseGallery";
import WaterAdventureGallery from "../WaterAdventureGallery";
import {
  experienceCategories,
  getExperienceCategory,
  getTierPlaceholder,
  packageTiers,
} from "../../category-data";
import { getPackageBySlug } from "../../packages-data";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return experienceCategories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getExperienceCategory(slug);
  if (!category) return { title: "Category not found | GoaXplore" };
  return {
    title: `${category.title} | GoaXplore`,
    description: category.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getExperienceCategory(slug);
  if (!category) notFound();

  const currentPackages = category.packageSlugs
    .map(getPackageBySlug)
    .filter((item) => item !== undefined)
    .map(
      (item): CategoryCardPackage => ({
        name: item.name,
        image: item.image,
        imageAlt: item.imageAlt,
        description: item.description,
        inclusions: item.inclusions,
        price: item.price,
        detailHref: `/packages/${item.slug}`,
        bookingHref: `/book?package=${item.id}`,
      }),
    );

  const tierPlaceholders = packageTiers.map((tier) => {
    const placeholder = getTierPlaceholder(category, tier);
    return {
      ...placeholder,
      detailHref: `/categories/${category.slug}/${tier.slug}`,
      placeholder: true,
      showAllInclusions: category.slug === "water-adventures",
    } satisfies CategoryCardPackage;
  });

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="absolute inset-x-0 top-10 z-20 border-b border-white/15 bg-blue-950/20 text-white backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-black tracking-tight sm:text-2xl">
            GOA<span className="text-cyan-300">X</span>PLORE
          </Link>
          <Link
            href="/#categories"
            className="rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
          >
            ← Categories
          </Link>
        </div>
      </header>

      <section className="relative isolate flex min-h-[430px] items-end overflow-hidden bg-blue-950 px-4 pb-12 pt-28 text-white sm:px-6 sm:pb-16 lg:px-8">
        <Image
          src={category.image}
          alt={category.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 -z-0 bg-gradient-to-t from-blue-950 via-blue-950/55 to-blue-950/25" />
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-extrabold tracking-[0.16em] text-cyan-100 backdrop-blur">
            <span aria-hidden="true">{category.icon}</span>
            GOAXPLORE CATEGORY
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
            {category.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
            {category.description}
          </p>
        </div>
      </section>

      {category.slug === "water-adventures" && (
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <WaterAdventureGallery />
        </div>
      )}

      {category.slug === "luxury-cruises" && (
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <LuxuryCruiseGallery />
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="available-heading">
          <div className="mb-7">
            <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
              CURRENTLY LISTED
            </p>
            <h2
              id="available-heading"
              className="mt-2 text-3xl font-black tracking-tight text-blue-950"
            >
              Available experiences
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              These cards reuse the existing package information, prices,
              inclusions and booking flow. A package linked from more than one
              category still uses its original details and booking route.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {currentPackages.map((item) => (
              <CategoryPackageCard key={item.detailHref} item={item} />
            ))}
          </div>
        </section>

        <section
          aria-labelledby="tiers-heading"
          className="mt-14 rounded-[2rem] bg-gradient-to-br from-cyan-50 via-white to-sky-50 p-5 sm:p-8 lg:p-10"
        >
          <div className="mb-7">
            <p className="text-xs font-extrabold tracking-[0.16em] text-cyan-700">
              TIER COMPARISON
            </p>
            <h2
              id="tiers-heading"
              className="mt-2 text-3xl font-black tracking-tight text-blue-950"
            >
              Compare Basic, Premium &amp; Luxury
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              {category.slug === "water-adventures"
                ? "Compare each tier's description, per-person price and inclusions. Online booking remains unavailable while the booking backend is being verified."
                : "Tier pricing, inclusions and descriptions have not been supplied. These editable placeholders are not bookable; no benefits or prices are implied."}
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tierPlaceholders.map((item) => (
              <CategoryPackageCard key={item.name} item={item} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
