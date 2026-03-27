import type {
  CategorySpotlight,
  CityOption,
  EventCard,
  NavigationItem,
  PerformerCard,
  QuickLink,
  StoryCard,
} from '@/types/landing';

export const navigationItems: NavigationItem[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'sell', label: 'Sell' },
  { id: 'host', label: 'Host' },
];

export const cityOptions: CityOption[] = [
  { id: 'nashville', label: 'Nashville, TN' },
  { id: 'atlanta', label: 'Atlanta, GA' },
  { id: 'houston', label: 'Houston, TX' },
  { id: 'dallas', label: 'Dallas, TX' },
];

export const quickLinks: QuickLink[] = [
  {
    id: 'predators',
    title: 'Nashville Predators',
    meta: 'Local Team',
    count: '6 games',
    kind: 'sports',
    image:
      'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'nashville-sc',
    title: 'Nashville SC',
    meta: 'Trending',
    count: '17 matches',
    kind: 'sports',
    image:
      'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'jay-z',
    title: 'Jay-Z',
    meta: 'Major Tour',
    count: '12 cities',
    kind: 'concerts',
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'afrobeats-night',
    title: 'Afrobeats All Night',
    meta: 'Festival',
    count: '2 weekends',
    kind: 'festivals',
    image:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
  },
];

export const events: EventCard[] = [
  {
    id: 'event-1',
    title: 'Predators vs. Sharks',
    city: 'Nashville, TN',
    venue: 'Bridgestone Arena',
    startsAt: '2026-03-24T19:30:00.000Z',
    startsDateLabel: 'Mar 24',
    priceFrom: 30,
    category: 'sports',
    image:
      'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?auto=format&fit=crop&w=1400&q=80',
    badge: 'Fast moving',
  },
  {
    id: 'event-2',
    title: 'Predators vs. Devils',
    city: 'Nashville, TN',
    venue: 'Bridgestone Arena',
    startsAt: '2026-03-26T19:30:00.000Z',
    startsDateLabel: 'Mar 26',
    priceFrom: 38,
    category: 'sports',
    image:
      'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'event-3',
    title: 'Nashville SC vs. Austin',
    city: 'Nashville, TN',
    venue: 'GEODIS Park',
    startsAt: '2026-03-28T20:00:00.000Z',
    startsDateLabel: 'Mar 28',
    priceFrom: 49,
    category: 'sports',
    image:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'event-4',
    title: 'Shane Gillis — Live',
    city: 'Nashville, TN',
    venue: 'Ryman Auditorium',
    startsAt: '2026-04-17T20:00:00.000Z',
    startsDateLabel: 'Apr 17',
    priceFrom: 34,
    category: 'comedy',
    image:
      'https://images.unsplash.com/photo-1509824227185-9c5a01ceba0d?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'event-5',
    title: 'Summer Lights Music Fest',
    city: 'Atlanta, GA',
    venue: 'Centennial Park',
    startsAt: '2026-06-12T18:00:00.000Z',
    startsDateLabel: 'Jun 12',
    priceFrom: 89,
    category: 'festivals',
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80',
    badge: 'Weekend pass',
  },
  {
    id: 'event-6',
    title: 'Bruno Mars — Velvet Hours',
    city: 'Houston, TX',
    venue: 'Toyota Center',
    startsAt: '2026-05-06T20:30:00.000Z',
    startsDateLabel: 'May 06',
    priceFrom: 74,
    category: 'concerts',
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'event-7',
    title: 'Peso Pluma — Arena Nights',
    city: 'Dallas, TX',
    venue: 'American Airlines Center',
    startsAt: '2026-05-10T20:30:00.000Z',
    startsDateLabel: 'May 10',
    priceFrom: 71,
    category: 'concerts',
    image:
      'https://images.unsplash.com/photo-1508973378895-2f6e1d4c8244?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'event-8',
    title: 'OmoFlow Creator Summit',
    city: 'Nashville, TN',
    venue: 'The Fairgrounds',
    startsAt: '2026-07-02T10:00:00.000Z',
    startsDateLabel: 'Jul 02',
    priceFrom: 55,
    category: 'festivals',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80',
    badge: 'Founder picks',
  },
];

export const categorySpotlights: CategorySpotlight[] = [
  {
    id: 'sports-spotlight',
    title: 'Sports',
    subcopy: 'Prime seats, verified inventory, and same-night checkouts.',
    gamesOrShows: '24 live listings',
    accent: 'from-sky-400 to-blue-500',
    image:
      'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'concerts-spotlight',
    title: 'Concerts',
    subcopy: 'From arena tours to intimate showcases with premium views.',
    gamesOrShows: '41 upcoming shows',
    accent: 'from-fuchsia-500 to-violet-600',
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'comedy-spotlight',
    title: 'Comedy',
    subcopy: 'Night-out tickets with zero clutter and fast mobile checkout.',
    gamesOrShows: '9 headliners',
    accent: 'from-amber-400 to-orange-500',
    image:
      'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=1400&q=80',
  },
];

export const performers: PerformerCard[] = [
  {
    id: 'performer-1',
    rank: 1,
    name: 'Jay-Z',
    tagline: 'Trending • Various Venues',
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-2',
    rank: 2,
    name: 'Lil Wayne',
    tagline: 'Touring • Major Markets',
    image:
      'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-3',
    rank: 3,
    name: 'Cardi B',
    tagline: 'Special Set • Various Venues',
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-4',
    rank: 4,
    name: 'Global Pulse',
    tagline: 'Festival Favorite',
    image:
      'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-5',
    rank: 5,
    name: 'Ye — Artist',
    tagline: 'Limited Dates',
    image:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-6',
    rank: 6,
    name: 'Zach Bryan',
    tagline: 'Acoustic Arena Run',
    image:
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-7',
    rank: 7,
    name: 'Bruno Mars',
    tagline: 'Velvet Nights',
    image:
      'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'performer-8',
    rank: 8,
    name: 'Peso Pluma',
    tagline: 'Arena Nights',
    image:
      'https://images.unsplash.com/photo-1508973378895-2f6e1d4c8244?auto=format&fit=crop&w=1400&q=80',
  },
];

export const storyCards: StoryCard[] = [
  {
    id: 'story-1',
    title: 'Field-Level Access',
    description: 'Up-close moments, elite entrances, and premium views.',
    image:
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'story-2',
    title: 'VIP Dining',
    description: 'Curated hospitality built for top-tier event nights.',
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'story-3',
    title: 'Suite Arrival',
    description: 'A private, elevated experience for every guest.',
    image:
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'story-4',
    title: 'Player Walkout',
    description: 'Moments that turn a ticket into a memory.',
    image:
      'https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1400&q=80',
  },
];

export const stats = [
  { id: 'stat-1', label: 'Verified listings', value: '18K+' },
  { id: 'stat-2', label: 'Avg. checkout time', value: '43 sec' },
  { id: 'stat-3', label: 'Happy customers', value: '96%' },
  { id: 'stat-4', label: 'Cities activated', value: '120+' },
];

export const promisePoints = [
  'Zero hidden surprises at checkout.',
  'Smart discovery by city, venue, or vibe.',
  'Live trending signals for faster decisions.',
  'Inventory confidence with polished browsing.',
];
