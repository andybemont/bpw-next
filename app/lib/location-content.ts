import namedPortfolioImages from "./named-portfolio-images";
import { getPortfolioImage, type PortfolioImage } from "./portfolio";

export type LocationKey =
  | "rochester"
  | "buffalo"
  | "finger-lakes"
  | "western-ny";

export type LocationContent = {
  key: LocationKey;
  h1Location: string;
  tagline: string;
  localParagraphs: string[];
  closingLine: string;
  heroImage: (typeof namedPortfolioImages)[keyof typeof namedPortfolioImages];
  featuredImages: PortfolioImage[];
  venues: string[];
};

export const locationContent: Record<LocationKey, LocationContent> = {
  rochester: {
    key: "rochester",
    h1Location: "Rochester",
    tagline:
      "We’re based here. It would be alarming if we couldn’t find the venue.",
    localParagraphs: [
      "Rochester is home, and most of the weddings we photograph are here or in the surrounding towns. We’ve worked downtown at the Hyatt, Wintergarden, Jackrabbit Club, Artisan Works, RMSC, and Arbor at the Port; farther out at Ravenwood, Woodcliff, Shadow Hill, Shadow Lake, and more barns and golf clubs than anyone needs us to list.",
      "Rochester weddings take us from museums and downtown rooms to golf clubs, barns, backyards, and parks. Whatever the setting, we make colorful, natural photographs, keep portraits from taking over the day, and stay useful without becoming another thing you have to manage.",
      "Wedding-day travel within 45 minutes of Rochester is included. Beyond that, travel is a flat $225.",
    ],
    closingLine:
      "Based in Rochester. Also serving Buffalo, Syracuse, the Finger Lakes, and all of Western New York.",
    heroImage: namedPortfolioImages.amandaFirstDance,
    featuredImages: [
      getPortfolioImage("pi250913162009"),
      getPortfolioImage("pi250705195844"),
      getPortfolioImage("pi250921201018"),
    ],
    venues: [
      "Hyatt Regency Rochester",
      "Wintergarden",
      "Jackrabbit Club",
      "Artisan Works",
      "Rochester Museum & Science Center",
      "Arbor at the Port",
      "Ravenwood",
      "Woodcliff",
      "Shadow Hill",
      "Monroe Country Club",
    ],
  },
  buffalo: {
    key: "buffalo",
    h1Location: "Buffalo, NY",
    tagline:
      "A Rochester-based team with plenty of Buffalo weddings behind us.",
    localParagraphs: [
      "We’ve photographed Buffalo weddings at Pearl Street, 500 Seneca, Rich’s, The Foundry, Acqua, the Botanical Gardens, Graycliff, and Legacy on 18 Mile Creek, with portraits and first looks at Delaware Park and around the city. We also serve Niagara Falls and the surrounding area.",
      "Buffalo has no shortage of rooms that look great in photographs: old architecture, industrial spaces, conservatories, parks, and dance floors built for a proper crowd. We use what the venue gives us without turning your wedding into an elaborate location shoot. The people remain the interesting part.",
      "We travel from Rochester regularly. Weddings beyond our included 45-minute radius have a flat $225 travel fee.",
    ],
    closingLine:
      "Rochester-based, Buffalo-ready. See our galleries for Buffalo-area weddings and get in touch to check your date.",
    heroImage: namedPortfolioImages.kacieDip,
    featuredImages: [
      getPortfolioImage("pi230929135844"),
      getPortfolioImage("pi240713201135"),
      getPortfolioImage("pi230819214033"),
    ],
    venues: [
      "Pearl Street Grill & Brewery",
      "500 Seneca",
      "Rich’s",
      "The Foundry",
      "Acqua",
      "Buffalo and Erie County Botanical Gardens",
      "Graycliff",
      "Delaware Park",
      "Legacy on 18 Mile Creek",
    ],
  },
  "finger-lakes": {
    key: "finger-lakes",
    h1Location: "Finger Lakes",
    tagline:
      "The scenery is excellent. Fortunately, so are the people in front of it.",
    localParagraphs: [
      "Our Finger Lakes weddings have taken us to Wren’s Roost in Naples, Sinclair of Skaneateles, Club 86 in Geneva, Mandana Barn, Silver Queen, Keuka Lake Yacht Club, and a healthy number of private properties whose names would not help you.",
      "Finger Lakes venues come with plenty of scenery, which makes restraint more important—not less. We’ll use the lake, vineyard, field, or old stone building when the light is right, then stop collecting postcard portraits and get you back to the wedding.",
      "Weather and light can change quickly around the lakes. We keep portrait plans flexible, make good use of whichever version of the landscape shows up, and have no emotional investment in forcing a plan that stopped making sense.",
    ],
    closingLine:
      "The landscape gets a few photographs. The people get the rest.",
    heroImage: getPortfolioImage("pi250510175603"),
    featuredImages: [
      getPortfolioImage("pi250510090423"),
      getPortfolioImage("pi250510192731"),
      getPortfolioImage("pi240906200220"),
    ],
    venues: [
      "Wren’s Roost",
      "Sinclair of Skaneateles",
      "Club 86",
      "Mandana Barn",
      "Silver Queen",
      "Keuka Lake Yacht Club",
      "Kettle Ridge Farm",
      "Canandaigua",
    ],
  },
  "western-ny": {
    key: "western-ny",
    h1Location: "Western New York",
    tagline:
      "For venues somewhere between our other location pages.",
    localParagraphs: [
      "Western New York is a large category invented by geography and website navigation. For us it has meant weddings at Genesee Country Village, Letchworth, Jerris Wadsworth, Wingate Barn, The Gallagher, Woodsmith Estate, Maison Albion, Hillcrest Estate, and plenty of places between them.",
      "This page covers historic villages, country estates, barns, parks, and the venues that sit outside the tidier Rochester, Buffalo, and Finger Lakes labels. We like all of them for the same reason we like city weddings: once the people arrive, the address becomes much less important.",
      "Wedding-day travel within 45 minutes of Rochester is included. Farther weddings have a flat $225 travel fee.",
    ],
    closingLine:
      "Explore Rochester, Buffalo, and Finger Lakes pages for more detail—or reach out and we’ll tell you honestly whether your wedding is in our wheelhouse.",
    heroImage: namedPortfolioImages.gcvm,
    featuredImages: [
      getPortfolioImage("pi250906152434"),
      getPortfolioImage("pi240420154942"),
      getPortfolioImage("pi230623215334"),
    ],
    venues: [
      "Genesee Country Village & Museum",
      "Letchworth State Park",
      "Jerris Wadsworth",
      "Wingate Barn",
      "The Gallagher",
      "Woodsmith Estate",
      "Maison Albion",
      "Hillcrest Estate",
      "Cobblestone Museum",
    ],
  },
};

export function getLocationContent(key: LocationKey): LocationContent {
  return locationContent[key];
}
