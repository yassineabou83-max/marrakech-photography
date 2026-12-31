export type Category =
  | 'Riads & Stays'
  | 'Hospitality'
  | 'Portraits'
  | 'Couples'
  | 'Desert & Experiences'
  | 'Nightlife';

export interface GalleryFrame {
  src: string;
  caption: string;
  file: string;
}

export interface Project {
  slug: string;
  title: string;
  category: Category;
  year?: number;
  client?: string;
  location?: string;
  camera?: string;
  description?: string;
  cover: string;
  coverFile: string;
  frames: GalleryFrame[];
}

export function img(filename: string): string {
  return `${import.meta.env.BASE_URL}images/${filename}`;
}

function makeFrame(file: string, caption: string): GalleryFrame {
  return { file, src: img(file), caption };
}

export const CATEGORIES: Category[] = [
  'Riads & Stays',
  'Hospitality',
  'Portraits',
  'Couples',
  'Desert & Experiences',
  'Nightlife',
];

interface RawProject {
  slug: string;
  title: string;
  category: Category;
  year?: number;
  client?: string;
  location?: string;
  camera?: string;
  description?: string;
  coverFile: string;
  frames: Array<[string, string]>;
}

const RAW_PROJECTS: RawProject[] = [
  {
    slug: 'riad-emerald-pool',
    title: 'Riad Emerald Pool',
    category: 'Riads & Stays',
    year: 2026,
    client: 'Dar Zellige Medina',
    location: 'Medina, Marrakech',
    camera: 'Natural courtyard light',
    description:
      'Hand-cut emerald zellige, sculpted plaster arches and twin terracotta palms framing the quietest plunge pool in the old medina. Photographed across one calm morning for the riad’s direct-booking relaunch.',
    coverFile: 'riad-emerald-pool.webp',
    frames: [
      ['riad-emerald-pool.webp', 'Emerald Basin'],
      ['riad-blue-pool.webp', 'Blue Zellige Deck'],
      ['casa-raffia-interior.webp', 'Dining Sanctuary'],
      ['beaded-lantern-terrace.webp', 'Courtyard Lanterns'],
      ['silver-mint-tea.webp', 'Tea Service'],
    ],
  },
  {
    slug: 'table-for-one',
    title: 'Table for One',
    category: 'Portraits',
    year: 2026,
    client: 'Grand Café Guéliz',
    location: 'Guéliz, Marrakech',
    camera: '85mm, window daylight',
    description:
      'Unrushed afternoon portraits at the marble booths beneath monochrome wildlife prints. A study of quiet eye contact, cool rosé tones and late-day light filtering through the brasserie glass.',
    coverFile: 'brasserie-rose-01.webp',
    frames: [
      ['brasserie-rose-01.webp', 'Marble Table'],
      ['brasserie-rose-02.webp', 'Glass of Rosé'],
      ['brasserie-rose-03.webp', 'Red Chair Corner'],
      ['banquette-sunglasses.webp', 'Leather Banquette'],
      ['fez-duo-brasserie.webp', 'Two Friends'],
    ],
  },
  {
    slug: 'palmeraie-dunes',
    title: 'Palmeraie Dunes',
    category: 'Desert & Experiences',
    year: 2026,
    client: 'Atlas Nomad Experiences',
    location: 'Palmeraie, Marrakech',
    camera: 'Nikon Z6, outdoor sun',
    description:
      'Dusty palms, crimson djellabas and off-road buggies ten minutes beyond the city wall. Commissioned for an Airbnb Experiences listing built around morning camel walks and desert drives.',
    coverFile: 'palmeraie-camel.webp',
    frames: [
      ['palmeraie-camel.webp', 'Morning Greeting'],
      ['palmeraie-group-buggies.webp', 'Desert Crew'],
      ['palmeraie-saffron-buggy.webp', 'Saffron Tunic'],
      ['medina-couple-arch.webp', 'Return to the Gate'],
    ],
  },
  {
    slug: 'casa-raffia',
    title: 'Casa Raffia',
    category: 'Riads & Stays',
    year: 2026,
    client: 'Maison Hivernage Stays',
    location: 'Hivernage, Marrakech',
    camera: '24mm, soft morning bounce',
    description:
      'Woven pendant lamps, fluted oak slats and handmade ceramic espresso cups inside a contemporary Marrakech apartment listing. Shot to feel warm, lived-in and uncluttered for discerning travelers.',
    coverFile: 'casa-raffia-interior.webp',
    frames: [
      ['casa-raffia-interior.webp', 'Morning Table'],
      ['riad-emerald-pool.webp', 'Plunge Courtyard'],
      ['riad-blue-pool.webp', 'Poolside Loungers'],
      ['golden-hour-conservatory.webp', 'Window Light'],
    ],
  },
  {
    slug: 'the-crimson-salon',
    title: 'The Crimson Salon',
    category: 'Nightlife',
    year: 2026,
    client: 'Palais Noir Supper Club',
    location: 'Hivernage, Marrakech',
    camera: '50mm f/1.4, tungsten',
    description:
      'Velvet wingbacks, gilded moldings and crystal chandeliers after midnight. An editorial story documenting the theatrical poise and sudden laughter of Marrakech’s late supper-club scene.',
    coverFile: 'crimson-salon-01.webp',
    frames: [
      ['crimson-salon-01.webp', 'Velvet Armchair'],
      ['chandelier-dance.webp', 'Under the Chandelier'],
      ['emerald-salon-gown.webp', 'Evening Silhouette'],
      ['brass-lamps-portrait.webp', 'Warm Lamps'],
    ],
  },
  {
    slug: 'under-the-archway',
    title: 'Under the Archway',
    category: 'Couples',
    year: 2025,
    client: 'Private Commission',
    location: 'Kasbah, Marrakech',
    camera: 'Nikon Z6, natural shade',
    description:
      'A walking portrait session traced between carved cedar doors, ochre lime walls and scalloped horseshoe arches in the Kasbah. Minimal direction so the couple moved through the medina at their own pace.',
    coverFile: 'medina-couple-arch.webp',
    frames: [
      ['medina-couple-arch.webp', 'Horseshoe Gate'],
      ['medina-couple-wall.webp', 'Ochre Wall'],
      ['riad-emerald-pool.webp', 'Quiet Stop'],
      ['medina-rooftop-blush.webp', 'Rooftop Breeze'],
    ],
  },
  {
    slug: 'silver-mint-tea',
    title: 'Silver Mint Tea',
    category: 'Hospitality',
    year: 2025,
    client: 'Le Jardin Secret Salon',
    location: 'Mouassine, Marrakech',
    camera: '35mm, evening practicals',
    description:
      'Engraved silver teapots, trailing jasmine and candlelit linen tables overlooking the medina. Built as a visual narrative for a boutique restaurant welcoming travelers from dusk to midnight.',
    coverFile: 'silver-mint-tea.webp',
    frames: [
      ['silver-mint-tea.webp', 'Silver Teapot'],
      ['beaded-lantern-terrace.webp', 'Candlelit Table'],
      ['dusk-rooftop-table.webp', 'Blue Hour Supper'],
      ['gold-brocade-hall.webp', 'Grand Dining Hall'],
      ['terracotta-spritz.webp', 'Citrus Aperitif'],
    ],
  },
  {
    slug: 'blue-courtyard',
    title: 'Blue Courtyard',
    category: 'Riads & Stays',
    year: 2025,
    client: 'Riad Azur Collection',
    location: 'Riad Zitoun, Marrakech',
    camera: 'Available twilight',
    description:
      'Cobalt mosaic columns, crisp folded towels and deep velvet lounges gathered around a heated riad pool. Photographed at twilight to capture the interplay between amber lanterns and electric blue water.',
    coverFile: 'riad-blue-pool.webp',
    frames: [
      ['riad-blue-pool.webp', 'Heated Plunge Pool'],
      ['riad-emerald-pool.webp', 'Symmetric Arches'],
      ['casa-raffia-interior.webp', 'Guest Dining Suite'],
      ['emerald-salon-fez.webp', 'Reception Salon'],
    ],
  },
  {
    slug: 'emerald-bar',
    title: 'Emerald Bar',
    category: 'Hospitality',
    year: 2025,
    client: 'Salama Lounge',
    location: 'Jemaa el-Fna, Marrakech',
    camera: '50mm, ambient bar light',
    description:
      'Deep lacquered green shelving, crimson beaded pendants and vintage brass mirrors. A playful series following guests and bartenders through the early evening pour.',
    coverFile: 'emerald-bar-duo.webp',
    frames: [
      ['emerald-bar-duo.webp', 'At the Bar'],
      ['emerald-salon-fez.webp', 'Red Fez Study'],
      ['emerald-salon-gown.webp', 'Mirror Room'],
      ['fez-duo-brasserie.webp', 'Midday Pause'],
    ],
  },
  {
    slug: 'golden-hour-terrace',
    title: 'Golden Hour Terrace',
    category: 'Portraits',
    year: 2025,
    client: 'Kabana Rooftop',
    location: 'Koutoubia, Marrakech',
    camera: 'Fujifilm X-series, dusk',
    description:
      'When the low sun strikes the steel-framed windows of a rooftop conservatory, terracotta rooftops turn soft rose behind every wine glass. Captured in twenty unhurried minutes before service.',
    coverFile: 'golden-hour-conservatory.webp',
    frames: [
      ['golden-hour-conservatory.webp', 'Window Reflections'],
      ['medina-rooftop-blush.webp', 'Wicker Chairs'],
      ['beaded-lantern-terrace.webp', 'Lantern Glow'],
      ['terracotta-spritz.webp', 'Amber Hour'],
    ],
  },
  {
    slug: 'brocade-and-foliage',
    title: 'Brocade & Foliage',
    category: 'Hospitality',
    year: 2025,
    client: 'Dar Souk Dining',
    location: 'Medina, Marrakech',
    camera: '35mm, indoor tungsten',
    description:
      'Patterned Moroccan floor tiles running beneath a canopy of hanging pothos pots and warm brass lights. A ceremonial welcome frame alongside the dining room’s richest textures.',
    coverFile: 'gold-brocade-hall.webp',
    frames: [
      ['gold-brocade-hall.webp', 'Golden Kaftan'],
      ['silver-mint-tea.webp', 'After-Dinner Tea'],
      ['brass-lamps-portrait.webp', 'Tile Geometry'],
      ['dusk-rooftop-table.webp', 'Garden Terrace'],
    ],
  },
  {
    slug: 'love-1970',
    title: 'Love 1970',
    category: 'Portraits',
    year: 2024,
    client: 'Atelier Saint Laurent',
    location: 'Guéliz, Marrakech',
    camera: '50mm, daylight fill',
    description:
      'Homage to Marrakech’s lasting fashion heritage beneath framed archival LOVE posters and trailing greenery. Bright editorial color balanced with worn cognac leather and natural oak.',
    coverFile: 'love-gallery-01.webp',
    frames: [
      ['love-gallery-01.webp', 'Gallery Wall'],
      ['love-gallery-02.webp', 'Love 1971'],
      ['banquette-sunglasses.webp', 'White Linen'],
      ['brasserie-rose-01.webp', 'Quiet Glance'],
    ],
  },
  {
    slug: 'midnight-brass',
    title: 'Midnight Brass',
    category: 'Nightlife',
    year: 2024,
    client: 'Comptoir Hivernage',
    location: 'Hivernage, Marrakech',
    camera: '85mm, warm lamp light',
    description:
      'Soft parchment shades, geometric tiles and intimate corner tables lit by a single candle. A moody late-evening portrait set highlighting hospitality after dark.',
    coverFile: 'brass-lamps-portrait.webp',
    frames: [
      ['brass-lamps-portrait.webp', 'Lamplight Portrait'],
      ['crimson-salon-01.webp', 'Red Velvet'],
      ['chandelier-dance.webp', 'Late Celebration'],
      ['emerald-bar-duo.webp', 'Last Call'],
    ],
  },
  {
    slug: 'terracotta-afternoon',
    title: 'Terracotta Afternoon',
    category: 'Portraits',
    year: 2024,
    client: 'Maison Terracotta',
    location: 'Sidi Ben Slimane, Marrakech',
    camera: '50mm, open shade',
    description:
      'Sun-washed rose plaster just beyond the terrace frame, paired with bright citrus aperitifs and quiet linen silhouettes. Made for a seasonal lookbook and boutique guesthouse website.',
    coverFile: 'terracotta-spritz.webp',
    frames: [
      ['terracotta-spritz.webp', 'Citrus Spritz'],
      ['medina-rooftop-blush.webp', 'Over the Roofs'],
      ['golden-hour-conservatory.webp', 'Last Light'],
      ['beaded-lantern-terrace.webp', 'Rose Evening'],
    ],
  },
  {
    slug: 'red-fez-club',
    title: 'Red Fez Club',
    category: 'Hospitality',
    year: 2024,
    client: 'Café de la Poste',
    location: 'Guéliz, Marrakech',
    camera: '35mm, mixed ambient',
    description:
      'Crisp eyelet cotton, antique carved wood and signature crimson fezzes set against emerald walls. A lively brand commission mixing heritage warmth with contemporary humor.',
    coverFile: 'emerald-salon-fez.webp',
    frames: [
      ['emerald-salon-fez.webp', 'Carved Cabinet'],
      ['fez-duo-brasserie.webp', 'Morning Light'],
      ['emerald-bar-duo.webp', 'Champagne Pour'],
      ['emerald-salon-gown.webp', 'Deep Green Room'],
      ['love-gallery-02.webp', 'Framed Posters'],
    ],
  },
  {
    slug: 'dusk-conversations',
    title: 'Dusk Conversations',
    category: 'Nightlife',
    year: 2023,
    client: 'Nomad Rooftop',
    location: 'Rahba Kedima, Marrakech',
    camera: '50mm, blue hour',
    description:
      'The fleeting ten minutes when the Marrakech sky drops to cobalt blue and rooftop candles finally take over the table. Candid editorial frames from a dinner service high above the spice square.',
    coverFile: 'dusk-rooftop-table.webp',
    frames: [
      ['dusk-rooftop-table.webp', 'Blue Hour Table'],
      ['silver-mint-tea.webp', 'Pouring Tea'],
      ['chandelier-dance.webp', 'After Dinner'],
      ['brass-lamps-portrait.webp', 'Corner Booth'],
    ],
  },
];

export const PROJECTS: Project[] = RAW_PROJECTS.map((project) => ({
  slug: project.slug,
  title: project.title,
  category: project.category,
  year: project.year,
  client: project.client,
  location: project.location,
  camera: project.camera,
  description: project.description,
  coverFile: project.coverFile,
  cover: img(project.coverFile),
  frames: project.frames.map(([file, caption]) => makeFrame(file, caption)),
}));

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index === -1) return PROJECTS[0];
  return PROJECTS[(index + 1) % PROJECTS.length];
}
