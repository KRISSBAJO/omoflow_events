import type { EventCard } from "@/types/landing";
import type { BrowseRow } from "@/components/sections/browse-discovery-section";

function parseDateLabel(label?: string) {
  if (!label) return undefined;

  const cleaned = label.trim().replace(",", "");
  const parts = cleaned.split(/\s+/);

  if (parts.length < 2) return undefined;

  const month = parts[0]?.slice(0, 3).toUpperCase();
  const day = parts[1];

  if (!month || !day) return undefined;

  return { month, day };
}

export function buildBrowseRows(
  allEvents: EventCard[],
  filteredEvents: EventCard[]
): BrowseRow[] {
  const compactItems = filteredEvents.slice(0, 4).map((event) => ({
    id: event.id,
    title: event.title,
    subtitle: `From $${event.priceFrom}`,
    image: event.image,
    date: parseDateLabel(event.startsDateLabel),
  }));

  const sportsItems = allEvents
    .filter((event) => event.category === "sports")
    .slice(0, 2)
    .map((event) => ({
      id: `sports-${event.id}`,
      title: event.title,
      subtitle: event.venue || event.city,
      image: event.image,
    }));

  const concertItems = allEvents
    .filter((event) => event.category === "concerts")
    .slice(0, 4)
    .map((event) => ({
      id: `concert-${event.id}`,
      title: event.title,
      subtitle: event.venue || event.city,
      image: event.image,
    }));

  const festivalItems = allEvents
    .filter((event) => event.category === "festivals")
    .slice(0, 4)
    .map((event) => ({
      id: `festival-${event.id}`,
      title: event.title,
      subtitle: event.venue || event.city,
      image: event.image,
    }));

  return [
    {
      id: "near-you",
      title: "Events Near You",
      items: compactItems,
    },
    {
      id: "sports",
      title: "Sports",
      variant: "wide",
      items: sportsItems,
    },
    {
      id: "concerts",
      title: "Concerts",
      items: concertItems,
    },
    {
      id: "festivals",
      title: "Festivals",
      items: festivalItems,
    },
  ].filter((row) => row.items.length > 0);
}