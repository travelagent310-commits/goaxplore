import { formatPackagePrice, packagePrices } from "./package-prices";

export type PackagePhoto = {
  src: string;
  alt: string;
  title?: string;
};

export type PackageItineraryDay = {
  day: number;
  title: string;
  activities: string[];
};

export type PackageFacilityGroup = {
  title: string;
  icon: string;
  items: string[];
};

export type TravelPackage = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
  tag: string;
  badge?: string;
  price: number;
  detailsHeading?: string;
  highlightedInclusion?: string | string[];
  inclusions: string[];
  gallery: PackagePhoto[];
  importantInfo: string[];
  minimumBookingPeople?: number;
  itinerary?: PackageItineraryDay[];
  facilityGroups?: PackageFacilityGroup[];
};

export const packages: TravelPackage[] = [
  {
    id: "scuba",
    slug: "scuba-diving",
    name: "Scuba Diving & Water Sports Combo",
    category: "OCEAN ADVENTURE",
    description:
      "Dive into Goa's vibrant underwater world, then make a splash with an action-packed lineup of water sports.",
    image:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=2000&q=95",
    imageAlt: "Scuba diver exploring clear blue water",
    tag: "BEST SELLER",
    badge: "MOST POPULAR",
    price: packagePrices.scuba,
    inclusions: [
      "Hotel Pickup & Drop",
      "Grand Island Boat Trip",
      "Scuba Diving – 30 Minutes",
      "10 Minutes Scuba Training",
      "Underwater HD Video & Photos",
      "Parasailing",
      "Jet Ski",
      "Banana Ride",
      "Bumper Ride",
      "Speed Boat Ride",
      "Dolphin Sightseeing",
      "Breakfast & Lunch (Veg & Non-Veg)",
      "Professional Scuba Instructor",
      "Safety Equipment Provided",
    ],
    gallery: [
      {
        src: "/images/water-adventures/scuba-diving.webp",
        title: "Scuba Diving",
        alt: "Scuba diver filming a coral reef nursery underwater in clear blue ocean",
      },
      {
        src: "/images/water-adventures/parasailing.webp",
        title: "Parasailing",
        alt: "Colorful parasail rising above a sunny tropical sea",
      },
      {
        src: "/images/water-adventures/jet-ski.webp",
        title: "Jet Ski",
        alt: "Jet ski rider carving through ocean spray",
      },
      {
        src: "/images/water-adventures/banana-ride.webp",
        title: "Banana Ride",
        alt: "Tourists enjoying a colorful banana boat ride on the sea",
      },
      {
        src: "/images/water-adventures/bumper-ride.webp",
        title: "Bumper Ride",
        alt: "Tourists enjoying colorful bumper boats on the water",
      },
      {
        src: "/images/water-adventures/dolphin-sightseeing.webp",
        title: "Dolphin Sightseeing",
        alt: "Dolphin leaping beside a sightseeing boat on the Arabian Sea",
      },
    ],
    importantInfo: [
      "The listed package price is per person.",
      "Confirm date-specific availability and package details with GoaXplore before your trip.",
    ],
  },
  {
    id: "dinnerCruise",
    slug: "dinner-cruise",
    name: "Luxury Dinner Cruise",
    category: "NIGHTLIFE EXPERIENCE",
    description:
      "Watch the sunset over the Mandovi as you enjoy a memorable evening of dining, music and river views.",
    image: "/luxury-dinner-cruise-night.png",
    imageAlt:
      "Illuminated triple-decker dinner cruise on the Mandovi River at night",
    tag: "DINNER CRUISE",
    badge: "POPULAR CHOICE",
    price: packagePrices.dinnerCruise,
    detailsHeading: "What's included",
    highlightedInclusion: "Cruise Timing: 7:30 PM to 12:30 AM",
    inclusions: [
      "Luxury AC Dinner Cruise on Mandovi River",
      "Cruise Timing: 7:30 PM to 12:30 AM",
      "Unlimited Buffet Dinner (Veg & Non-Veg)",
      "Delicious Starters & Desserts",
      "Live DJ Music",
      "Live Dance Performances",
      "Traditional Goan Dhalo Dance",
      "Traditional Kunbi Dance",
      "Open-Air Upper Deck Entertainment",
      "Three-Level Luxury Cruise Experience",
      "Beautiful Mandovi River Night Views",
    ],
    gallery: [
      {
        src: "/luxury-dinner-cruise-night.png",
        alt: "Illuminated multi-level dinner cruise sailing at night",
      },
      {
        src: "https://images.unsplash.com/photo-1544550285-f813152fb2fd?auto=format&fit=crop&w=1600&q=90",
        alt: "Cruise boat on the water in warm evening light",
      },
      {
        src: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1400&q=90",
        alt: "Passenger boat cruising over calm water",
      },
      {
        src: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1400&q=90",
        alt: "Evening light reflecting over water",
      },
    ],
    importantInfo: [
      "The listed package price is per person.",
      "Confirm date-specific cruise availability and details with GoaXplore before your trip.",
    ],
  },
  {
    id: "dudhsagar",
    slug: "dudhsagar",
    name: "Dudhsagar Waterfall Trip",
    category: "NATURE & EXPLORATION",
    description:
      "Journey into Goa's lush hinterland to experience the spectacular cascades of Dudhsagar Falls.",
    image:
      "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=2000&q=95",
    imageAlt: "Waterfall cascading through a lush green forest",
    tag: "WATERFALL ADVENTURE",
    badge: "NATURE ESCAPE",
    price: packagePrices.dudhsagar,
    detailsHeading: "Package Highlights",
    highlightedInclusion: [
      "Dudhsagar Waterfall Sightseeing",
      "Scenic Jungle Jeep Safari (where included in the selected package)",
    ],
    inclusions: [
      "Dudhsagar Waterfall Sightseeing",
      "Scenic Jungle Jeep Safari (where included in the selected package)",
      "Bhagwan Mahavir Wildlife Sanctuary Visit (where included in the selected package)",
      "Beautiful Forest & Nature Views",
      "Waterfall Photography Opportunities",
      "Refreshing Natural Pool Experience (subject to conditions)",
      "Experienced Local Driver / Guide (as per selected package)",
      "Hotel Pickup & Drop (where included in the selected package)",
    ],
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1600&q=90",
        alt: "Waterfall flowing through a green forest",
      },
      {
        src: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1400&q=90",
        alt: "Water cascading down a forest-covered hillside",
      },
      {
        src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=90",
        alt: "Lush green mountain scenery",
      },
      {
        src: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=90",
        alt: "Sunlight filtering through dense green forest",
      },
    ],
    importantInfo: [
      "Jungle jeep safari, sanctuary visits, driver or guide, and hotel pickup/drop are included only where listed for your selected package.",
      "Natural pool access is subject to conditions.",
      "Confirm the itinerary and date-specific availability with GoaXplore before booking.",
    ],
  },
  {
    id: "southGoa",
    slug: "south-goa",
    name: "South Goa Sightseeing Tour",
    category: "COASTAL DISCOVERY",
    description:
      "Discover South Goa's beautiful beaches, heritage, culture and peaceful coastal scenery.",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=2000&q=95",
    imageAlt: "Beautiful palm-lined beach along South Goa's coastline",
    tag: "SOUTH GOA TOUR",
    badge: "SCENIC GOA EXPERIENCE",
    price: packagePrices.southGoa,
    detailsHeading: "Experience Highlights",
    inclusions: [
      "Explore the beautiful beaches of South Goa",
      "Visit famous churches and heritage attractions",
      "Discover scenic coastal views",
      "Enjoy peaceful sightseeing and photography spots",
      "Explore South Goa's culture and local attractions",
    ],
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=90",
        alt: "Palm-lined beach on Goa's southern coastline",
      },
      {
        src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=90",
        alt: "Tropical beach with turquoise water and soft sand",
      },
      {
        src: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=90",
        alt: "Quiet tropical shoreline framed by greenery",
      },
      {
        src: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1400&q=90",
        alt: "Aerial view of a tropical beach and coastal water",
      },
    ],
    importantInfo: [
      "These are sightseeing experience highlights, not a guarantee of transport, meals, entry tickets, or other services.",
      "Confirm the itinerary and what is included for your selected package with GoaXplore before booking.",
    ],
  },
  {
    id: "goaHoliday",
    slug: "goa-holiday-3-nights-4-days",
    name: "3 Nights / 4 Days Goa Holiday Package",
    category: "GOA HOLIDAY",
    description:
      "Settle into a four-day Goa escape with a Baga–Calangute hotel stay, a dinner cruise party, North and South Goa sightseeing, and private station or airport transfers.",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=2000&q=95",
    imageAlt: "Palm-lined beach along Goa's coastline",
    tag: "LIMITED-TIME OFFER",
    badge: "LIMITED-TIME OFFER",
    price: packagePrices.goaHoliday,
    detailsHeading: "Package Includes",
    minimumBookingPeople: 2,
    inclusions: [
      "3 Nights / 4 Days Hotel Stay in Baga–Calangute",
      "3 Breakfasts + 3 Dinners at the Hotel",
      "Private Cab Pickup from Railway Station / Airport / Bus Stand",
      "Private Cab Drop at Madgaon / Thivim / Vasco Railway Station",
      "Luxury Dinner Cruise Party",
      "South Goa Sightseeing",
      "North Goa Sightseeing",
    ],
    gallery: [
      {
        src: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=90",
        title: "Goa Coastline",
        alt: "Palm-lined beach along Goa's coastline",
      },
      {
        src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=90",
        title: "Tropical Beach",
        alt: "Tropical beach with turquoise water and soft sand",
      },
      {
        src: "/luxury-dinner-cruise-night.png",
        title: "Dinner Cruise",
        alt: "Illuminated dinner cruise on the Mandovi River at night",
      },
      {
        src: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=90",
        title: "Coastal Escape",
        alt: "Quiet tropical shoreline framed by greenery",
      },
    ],
    importantInfo: [
      "Minimum booking is 2 people.",
      "Hotel check-in is listed as 12:00 AM, as supplied.",
      "Starting price is per person. Confirm date-specific availability with GoaXplore before booking.",
    ],
    itinerary: [
      {
        day: 1,
        title: "Hotel Check-in & Dinner Cruise Party",
        activities: [
          "Hotel check-in at 12:00 AM",
          "Luxury Dinner Cruise Party",
          "Live DJ & Music",
          "Welcome Drink",
          "Snacks & Buffet Dinner",
          "AC Luxury Bus Pickup: 7:00–7:30 PM",
        ],
      },
      {
        day: 2,
        title: "South Goa Sightseeing",
        activities: [
          "Dona Paula",
          "Miramar Beach",
          "Panjim City & Market",
          "Shantadurga Temple",
          "Mangeshi Temple",
          "Old Goa Church",
        ],
      },
      {
        day: 3,
        title: "North Goa Sightseeing",
        activities: [
          "Fort Aguada",
          "Lighthouse",
          "Sinquerim Beach",
          "Candolim Beach",
          "Calangute Beach",
          "Baga Beach",
          "Anjuna Beach",
        ],
      },
      {
        day: 4,
        title: "Departure",
        activities: [
          "Private Cab Drop at Madgaon Railway Station",
          "Private Cab Drop at Thivim Railway Station",
          "Private Cab Drop at Vasco Railway Station",
        ],
      },
    ],
    facilityGroups: [
      {
        title: "Hotel & Meals",
        icon: "🏨",
        items: [
          "3 Nights / 4 Days Hotel Stay in Baga–Calangute",
          "3 Breakfasts + 3 Dinners at the Hotel",
        ],
      },
      {
        title: "Dinner Cruise Party",
        icon: "🚢",
        items: [
          "Luxury Dinner Cruise Party",
          "Live DJ & Music",
          "Welcome Drink",
          "Snacks & Buffet Dinner",
          "AC Luxury Bus Pickup: 7:00–7:30 PM",
        ],
      },
      {
        title: "Sightseeing",
        icon: "📍",
        items: [
          "South Goa: Dona Paula, Miramar Beach, Panjim City & Market, Shantadurga Temple, Mangeshi Temple, Old Goa Church",
          "North Goa: Fort Aguada, Lighthouse, Sinquerim Beach, Candolim Beach, Calangute Beach, Baga Beach, Anjuna Beach",
        ],
      },
      {
        title: "Private Cab Transfers",
        icon: "🚕",
        items: [
          "Pickup from Railway Station / Airport / Bus Stand",
          "Drop at Madgaon / Thivim / Vasco Railway Station",
        ],
      },
    ],
  },
];

export function getPackageBySlug(slug: string) {
  return packages.find((item) => item.slug === slug);
}

export { formatPackagePrice };
