// Artists on /artists, in two tiers (Riles 2026-12-17):
//
// FEATURED_ARTISTS: this month's featured artists (three or four key
// collaborators), shown at the top with big photos in the wheel, like
// Rhema. Adding a featured artist is one entry here with photos.
//
// COMMUNITY_ARTISTS: everyone else, a simple list below with name and
// country. Real applicants from the LinkedIn post and website form
// (Dec 2026) plus the homepage hover-list placeholder names, which
// used to sit in the wheel and moved down here. The gifts data spells
// the collection "Rhemma Meals" with a double m; the artist herself
// is Rhema.

export type ArtistPhotos = {
  large: string;
  small: [string, string];
};

export type ArtistEntry = {
  id: string;
  name: string;
  region?: string;
  line?: string;
  photos?: ArtistPhotos;
};

export type CommunityArtist = {
  name: string;
  country?: string;
};

export const FEATURED_ARTISTS: ArtistEntry[] = [
  {
    id: "claudia-zonta",
    name: "Claudia Zonta",
    region: "Italy",
    line: "@jeanneclart",
    photos: {
      large: "/claudia_1.jpg",
      small: ["/claudia_2.jpg", "/claudia_3.jpg"],
    },
  },
  {
    id: "rhema-tan",
    name: "Rhema Tan",
    region: "United Kingdom",
    line: "你好 i like 辣酸豆角包",
    photos: { large: "/rhema_2.png", small: ["/rhema_1.png", "/rhema_3.png"] },
  },
  {
    id: "kassandra-gandionco",
    name: "Kassandra Gandionco",
    region: "Philippines",
    line: "I thrive when I\u2019m making",
    photos: {
      large: "/kassandra_2.jpg",
      small: ["/kassandra_1.jpg", "/kassandra_3.jpg"],
    },
  },
  {
    id: "jason-t-kruse",
    name: "Jason T Kruse",
    region: "United States",
    photos: {
      large: "/jason_1.jpg",
      small: ["/jason_2.jpg", "/jason_3.jpg"],
    },
  },
  {
    id: "grigory-panfilov",
    name: "Grigory Panfilov",
    region: "Serbia",
    line: "Crazy Dad Grisha",
    photos: {
      large: "/grigory_1.jpg",
      small: ["/grigory_2.jpg", "/grigory_3.jpg"],
    },
  },
];

export const COMMUNITY_ARTISTS: CommunityArtist[] = [
  { name: "Kassandra Gandionco", country: "Philippines" },
  { name: "Claudia Zonta", country: "Italy" },
  { name: "Jason Kruse", country: "United States" },
  { name: "Anna Wickström", country: "Sweden" },
  { name: "Nick Bross", country: "United States" },
  { name: "Helder Barbosa Ribeiro", country: "Brazil" },
  { name: "Daffa Fatih Mahardika", country: "Indonesia" },
  { name: "Alexi Berberian", country: "United States" },
  { name: "Grigory Panfilov", country: "Serbia" },
  { name: "Axel Valdez Sánchez", country: "Dominican Republic" },
  { name: "Rafael Portela", country: "Brazil" },
  { name: "Maria Luisa B. Perez", country: "Brazil" },
  // Placeholder names that used to sit in the wheel, kept in the
  // community list until real partners replace them.
  ...[
    "Rachel Painter",
    "Janelle Summerfield",
    "The Listening Room",
    "Small Hours Florist",
    "Paper Trail Books",
    "Needle & Groove Records",
    "Commonplace Gift Shop",
    "Studio Ordinary",
    "The Greenhouse Florist",
    "Soft Cover Bookshop",
    "Side B Record Store",
    "Kindred Objects",
    "Mina Lee Studio",
    "Good Neighbor Gifts",
    "Wild Stem Flowers",
    "Afterword Books",
    "Spin Cycle Records",
  ].map((name) => ({ name })),
];
