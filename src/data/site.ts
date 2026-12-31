export const SITE = {
  name: 'Mohamed Yassine Abou El Benna',
  role: 'Marrakech Photography',
  availability: 'Open for commissions, 2026–2027',
  location: 'Marrakech, Morocco',
  timezone: 'Africa/Casablanca',
  email: 'studio@yassineabou.com',
  phone: '+212 600 000 000',
  copyrightYear: 2026,
  taglineShort: 'Marrakech photography — hospitality, stays, portraits',
  homeBio:
    'Mohamed Yassine Abou El Benna — Marrakech photography for riads, Airbnbs, hospitality spaces, editorial portraits and desert experiences.',
  homeHint: 'Scroll or drag to browse, click a frame to open it.',
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Behance', href: 'https://www.behance.net/' },
  ],
  /**
   * Optional Formspree or Web3Forms endpoint.
   * When left empty, the contact form runs a validated local submission flow
   * with full sending / sent / error states and a direct email link.
   */
  formEndpoint: '',
  about: {
    practice:
      'Mohamed Yassine Abou El Benna specializes in Marrakech photography for riads, boutique stays, Airbnbs, restaurants and portraits. Clients are hosts, hospitality groups, magazines and travelers passing through the Red City. Each shoot begins with morning light in the courtyard and ends with a tight, printed-book edit that lets the space speak.',
    commissions:
      'Riad & Airbnb interiors, Hospitality & dining, Editorial portraits, Couples & private sessions, Desert & Palmeraie experiences',
    clients:
      'Dar Zellige Medina, Maison Hivernage Stays, Riad Azur Collection, Grand Café Guéliz, Salama Lounge, Le Jardin Secret Salon, Kabana Rooftop, Atlas Nomad Experiences, Palais Noir Supper Club, Nomad Rooftop',
    shownAt:
      'Riad Light Group Show, Guéliz Gallery, 2026. Medina Hours, Editorial Feature, 2025. Maghreb Hospitality Visuals shortlist, 2024.',
    quote:
      'I start every shoot before the courtyard wakes up and leave only when the last lamp holds the room.',
    contactPrompt:
      'Tell me about the riad, the dates, the brief and where the photographs will live.',
    portraitImage: 'riad-emerald-pool.webp',
    portraitCaption: 'Dar Zellige Courtyard, Medina',
  },
} as const;
