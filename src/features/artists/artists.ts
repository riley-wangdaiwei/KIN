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

import { KASSANDRA_HOVER_IMAGES } from "./kassandra-images";
import { JASON_HOVER_IMAGES } from "./jason-images";
import { GRIGORY_HOVER_IMAGES, GRIGORY_LARGE_IMAGE } from "./grigory-images";
import { ALEXI_HOVER_IMAGES, ALEXI_LARGE_IMAGE } from "./alexi-images";
import { HELDER_HOVER_IMAGES, HELDER_LARGE_IMAGE } from "./helder-images";
import { IZABELA_HOVER_IMAGES, IZABELA_LARGE_IMAGE } from "./izabela-images";
import { JOAN_HOVER_IMAGES, JOAN_LARGE_IMAGE } from "./joan-images";

export type ArtistPhotos = {
  large: string;
  // Hover works: two halves for most artists, a seamless grid when
  // more are supplied (Kassandra: six).
  small: string[];
};

export type ArtistEntry = {
  id: string;
  name: string;
  region?: string;
  line?: string;
  bio?: string;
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
    bio: "Claudia Zonta (@jeanneclart) is a freelance graphic designer and illustrator based in Italy. With a background in publishing and printmaking, her work bridges editorial illustration, web design, and visual communication. Her illustrations have appeared in publications such as The New York Times, Baltimore, Domani Editoriale and De Morgen. Alongside her editorial work, she designs for brands and a communications agency serving hospitality venues—including pubs, bars, and restaurants—as well as supermarket chains and other clients. For R3kin, I specialize in portraits, flyers, and small animations.",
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
    bio: "Kassandra Gandionco is a fashion designer and visual artist with a background in fashion design, styling, and graphic design. She enjoys exploring creative concepts through illustration, patterns, and visual storytelling, bringing ideas to life through thoughtful design and attention to detail. Her work combines creativity with a love for art, fashion, and design.",
    photos: {
      large: "/kassandra_2.jpg",
      small: KASSANDRA_HOVER_IMAGES,
    },
  },
  {
    id: "jason-t-kruse",
    name: "Jason T Kruse",
    region: "United States",
    bio: 'Illustrator, animator, and storyteller with years of experience in the industry including creator of the television show, "World of Quest" based on my graphic novels of the same name.',
    photos: {
      large: "/jason_1.jpg",
      small: JASON_HOVER_IMAGES,
    },
  },
  {
    id: "grigory-panfilov",
    name: "Grigory Panfilov",
    region: "Serbia",
    line: "Crazy Dad Grisha",
    bio: "Character design and illustration from Serbia, creator of Crazy Dad Grisha.",
    photos: {
      large: GRIGORY_LARGE_IMAGE,
      small: GRIGORY_HOVER_IMAGES,
    },
  },
  {
    id: "alexi-berberian",
    name: "Alexi Berberian",
    region: "United States",
    bio: "Alexi M. Berberian is a visual artist, illustrator, and poet whose work explores memory, heritage, and the stories we hold close to our hearts. Working primarily in watercolor, ink, and mixed media, she draws on art history, literature, and classic visual storytelling to create intimate, timeless pieces that feel like heirlooms. For R3kin, I pair delicate custom illustrations with original poetry—turning personal moments, memories, and dedications into one-of-a-kind keepsakes meant to be held onto for years.",
    photos: {
      large: ALEXI_LARGE_IMAGE,
      small: ALEXI_HOVER_IMAGES,
    },
  },
  {
    id: "helder-ribeiro",
    name: "Helder Ribeiro",
    region: "Brazil",
    bio: "Brazilian concept artist and illustrator with over 10 years of freelance experience creating characters, creatures, and worlds, in dark fantasy and adventure with humor. For R3kin, I make personalized illustrated stories from people's memories.",
    photos: {
      large: HELDER_LARGE_IMAGE,
      small: HELDER_HOVER_IMAGES,
    },
  },
  {
    id: "izabela-ciesinska",
    name: "Izabela Ciesinska",
    region: "Poland",
    bio: "My name is Izabela, and I’m a children’s author and illustrator based in Poland. I grew up surrounded by European fairy tales and traditional animation, which first inspired my love of illustration and shaped my artistic style. I’ve illustrated over 100 children’s books, and I’m also the author and illustrator of the Easter picture book The Little Donkey and God’s Big Plan. In my spare time, I enjoy photography, reading great books, taking (very) long walks, and watching cute animal videos on YouTube.",
    photos: {
      large: IZABELA_LARGE_IMAGE,
      small: IZABELA_HOVER_IMAGES,
    },
  },
  {
    id: "joan-zander-millard",
    name: "Joan Zander Millard",
    region: "Wisconsin",
    bio: "I'm Joan, a freelance illustrator and artist based in Wisconsin with over 20 years of experience creating traditional and digital artwork. I specialize in realistic and semi-realistic illustrations, with a particular love for animals, nature, and detailed scenes. I enjoy working with people to turn their ideas, memories, and special moments into unique pieces of artwork. Whether it's a beloved pet, a favorite place, or a meaningful memory, I put care and attention into every detail to create something personal and lasting. I believe the best artwork tells a story, and I love helping people bring those stories to life through art. For R3kin, I specialize in personalized animal and pet portraits and memory scenes.",
    photos: {
      large: JOAN_LARGE_IMAGE,
      small: JOAN_HOVER_IMAGES,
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
  { name: "Joan Zander Millard" },
  { name: "Sally Schaedler", country: "United States" },
  { name: "Izabela Ciesinska", country: "Poland" },
];
