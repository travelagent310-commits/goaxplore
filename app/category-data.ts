import { getPackageBySlug } from "./packages-data";

export const packageTiers = [
  { slug: "basic", label: "Basic Package" },
  { slug: "premium", label: "Premium Package" },
  { slug: "luxury", label: "Luxury Package" },
] as const;

export type PackageTierSlug = (typeof packageTiers)[number]["slug"];

type WaterAdventureTierDetails = {
  price: number;
  description: string;
  inclusions: string[];
  badge?: string;
  featured?: "popular" | "luxury";
};

const basicWaterAdventureInclusions = [
  "Grand Island boat trip",
  "30-minute scuba diving",
  "10-minute scuba training",
  "Professional scuba instructor",
  "Scuba safety equipment",
  "Underwater photos and video",
];

const premiumWaterAdventureInclusions = [
  ...basicWaterAdventureInclusions,
  "Parasailing",
  "Jet Ski",
  "Banana ride",
  "Bumper ride",
];

const waterAdventureTiers: Record<
  PackageTierSlug,
  WaterAdventureTierDetails
> = {
  basic: {
    price: 1500,
    description:
      "Discover Goa's underwater world with a guided scuba experience at Grand Island, including training, safety equipment and underwater photos.",
    inclusions: basicWaterAdventureInclusions,
  },
  premium: {
    price: 2500,
    description:
      "Build on the Basic experience with four exciting water rides for an even fuller day on the water.",
    inclusions: premiumWaterAdventureInclusions,
    badge: "MOST POPULAR",
    featured: "popular",
  },
  luxury: {
    price: 3500,
    description:
      "Enjoy the complete water-adventure experience, adding a speed boat ride, dolphin sightseeing, hotel transfers and meals to Premium.",
    inclusions: [
      ...premiumWaterAdventureInclusions,
      "Speed boat ride",
      "Dolphin sightseeing",
      "Hotel pickup and drop",
      "Breakfast and lunch (Veg/Non-Veg)",
    ],
    badge: "LUXURY EXPERIENCE",
    featured: "luxury",
  },
};

export type ExperienceCategory = {
  slug: string;
  title: string;
  packageNoun: string;
  icon: string;
  description: string;
  image: string;
  imageAlt: string;
  packageSlugs: string[];
};

function packageImage(slug: string) {
  const travelPackage = getPackageBySlug(slug);
  if (!travelPackage) {
    throw new Error(`Missing existing package "${slug}" for a category image.`);
  }
  return travelPackage.image;
}

export const experienceCategories: ExperienceCategory[] = [
  {
    slug: "water-adventures",
    title: "Water Adventures",
    packageNoun: "Water Adventures",
    icon: "🌊",
    description:
      "Choose from three Goa water-adventure tiers, from a Grand Island scuba experience to a full day of water sports.",
    image: packageImage("scuba-diving"),
    imageAlt: "Scuba diver exploring blue water",
    packageSlugs: ["scuba-diving"],
  },
  {
    slug: "luxury-cruises",
    title: "Luxury Cruises",
    packageNoun: "Cruise",
    icon: "🚢",
    description:
      "Discover the existing Mandovi dinner cruise package. Additional cruise tiers remain placeholders until their details are confirmed.",
    image: packageImage("dinner-cruise"),
    imageAlt: "Illuminated luxury dinner cruise on the Mandovi River",
    packageSlugs: ["dinner-cruise"],
  },
  {
    slug: "island-experiences",
    title: "Island Experiences",
    packageNoun: "Island Experience",
    icon: "🏝️",
    description:
      "Browse the current package that includes a Grand Island boat trip. Other island options are marked as editable placeholders.",
    image: packageImage("scuba-diving"),
    imageAlt: "Boat and scuba experience in Goa's island waters",
    packageSlugs: ["scuba-diving"],
  },
  {
    slug: "goa-holidays",
    title: "Goa Holidays",
    packageNoun: "Goa Holiday",
    icon: "🌴",
    description:
      "Explore existing Dudhsagar and South Goa sightseeing packages, with future holiday tiers clearly marked for completion.",
    image: packageImage("south-goa"),
    imageAlt: "Palm-lined beach on Goa's southern coastline",
    packageSlugs: ["goa-holiday-3-nights-4-days", "dudhsagar", "south-goa"],
  },
];

export function getExperienceCategory(slug: string) {
  return experienceCategories.find((category) => category.slug === slug);
}

export function getPackageTier(slug: string) {
  return packageTiers.find((tier) => tier.slug === slug);
}

export function getTierPlaceholder(
  category: ExperienceCategory,
  tier: (typeof packageTiers)[number],
) {
  const waterAdventureTier =
    category.slug === "water-adventures"
      ? waterAdventureTiers[tier.slug]
      : undefined;

  return {
    slug: tier.slug,
    name: `${tier.label.replace(" Package", "")} ${category.packageNoun} Package`,
    image: category.image,
    imageAlt: waterAdventureTier
      ? category.imageAlt
      : `Illustrative ${category.title} category image; this tier is an editable placeholder`,
    description:
      waterAdventureTier?.description ??
      "Editable placeholder. Add a confirmed description before offering this tier.",
    price: waterAdventureTier?.price ?? null,
    inclusions: waterAdventureTier?.inclusions ?? [],
    badge: waterAdventureTier?.badge,
    featured: waterAdventureTier?.featured,
    availabilityLabel: waterAdventureTier
      ? "BOOKING UNAVAILABLE"
      : undefined,
  };
}
