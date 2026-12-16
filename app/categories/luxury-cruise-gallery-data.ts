export type LuxuryCruiseGalleryItem = {
  title: string;
  description: string;
  image: string;
  alt: string;
  credit?: {
    photoTitle: string;
    creator: string;
    creatorUrl?: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
  };
};

export const luxuryCruiseGalleryItems: LuxuryCruiseGalleryItem[] = [
  {
    title: "Mandovi River Cruise",
    description:
      "An illuminated evening cruise framed by Goa's waterfront and river reflections.",
    image: "/images/luxury-cruises/mandovi-river-cruise.webp",
    alt: "Illuminated multilevel passenger cruise on the Mandovi River at night, with city lights reflected on the water",
  },
  {
    title: "Luxury Bar Counter",
    description:
      "A warmly lit onboard bar setting with a polished counter and comfortable seating.",
    image: "/images/luxury-cruises/luxury-bar-counter.webp",
    alt: "Warmly illuminated cruise bar counter with stools and comfortable seating",
    credit: {
      photoTitle: "Bar Libra",
      creator: "Tibo77",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bar_Libra.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    },
  },
  {
    title: "Luxury Cruise Interior",
    description:
      "A dining setting with comfortable seating and a wide porthole overlooking the water.",
    image: "/images/luxury-cruises/cruise-interior.webp",
    alt: "Elegant cruise dining interior with a table setting, upholstered seats and a large porthole window",
    credit: {
      photoTitle: "Cruise dining interior",
      creator: "Pexels",
      sourceUrl:
        "https://images.pexels.com/photos/24643916/pexels-photo-24643916.jpeg",
      license: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
    },
  },
  {
    title: "Open Deck",
    description:
      "A spacious open-air passenger deck with layered seating and views across the water.",
    image: "/images/luxury-cruises/cruise-open-deck.webp",
    alt: "Spacious open cruise deck with rows of seating and water visible alongside the vessel",
    credit: {
      photoTitle: "Cruise open deck",
      creator: "Pexels",
      sourceUrl:
        "https://images.pexels.com/photos/8901506/pexels-photo-8901506.jpeg",
      license: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
    },
  },
];
