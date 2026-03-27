export type QuickLink = {
  id: string;
  title: string;
  meta: string;
  count: string;
  image: string;
  kind: 'sports' | 'concerts' | 'festivals' | 'comedy';
};

export type EventCategory = 'sports' | 'concerts' | 'festivals' | 'comedy';

export type EventCard = {
  id: string;
  title: string;
  city: string;
  venue: string;
  startsAt: string;
  startsDateLabel: string;
  priceFrom: number;
  category: EventCategory;
  image: string;
  badge?: string;
};

export type CategorySpotlight = {
  id: string;
  title: string;
  subcopy: string;
  image: string;
  gamesOrShows: string;
  accent: string;
};

export type PerformerCard = {
  id: string;
  rank: number;
  name: string;
  tagline: string;
  image: string;
};

export type StoryCard = {
  id: string;
  title: string;
  description: string;
  image: string;
};

export type CityOption = {
  id: string;
  label: string;
};

export type NavigationItem = {
  id: string;
  label: string;
};
