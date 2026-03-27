"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  cityOptions,
  events,
  navigationItems,
  categorySpotlights,
  performers,
  storyCards,
} from "@/lib/data";
import { buildBrowseRows } from "@/lib/mappers/browse-discovery";
import { useLandingStore } from "@/store/use-landing-store";
import { Header } from "@/components/layout/header";
import { FloatingRail } from "@/components/layout/floating-rail";
import { HeroSection } from "@/components/sections/hero-section";
import { BrowseDiscoverySection } from "@/components/sections/browse-discovery-section";
import { EventsSection } from "@/components/sections/events-section";
import { SpotlightsSection } from "@/components/sections/spotlights-section";
import { TrendingSection } from "@/components/sections/trending-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { CtaSection } from "@/components/sections/cta-section";
import { Footer } from "@/components/layout/footer";

type SectionShellProps = {
  children: React.ReactNode;
  tone?: "default" | "muted";
};

function SectionShell({ children, tone = "default" }: SectionShellProps) {
  return (
    <section
      className={
        tone === "muted"
          ? "bg-slate-50/60 py-14 md:py-20 lg:py-24"
          : "py-14 md:py-20 lg:py-24"
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-120px" }}
        transition={{ duration: 0.42, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </section>
  );
}

export function LandingPage() {
  const {
    activeCategory,
    city,
    query,
    favorites,
    setActiveCategory,
    setCity,
    setQuery,
    toggleFavorite,
  } = useLandingStore();

  const searchResults = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCity = city === "All Cities" ? true : event.city === city;
      const matchesCategory =
        activeCategory === "all" ? true : event.category === activeCategory;

      const matchesQuery =
        normalizedQuery.length === 0
          ? true
          : [event.title, event.venue, event.city, event.category]
              .join(" ")
              .toLowerCase()
              .includes(normalizedQuery);

      return matchesCity && matchesCategory && matchesQuery;
    });
  }, [activeCategory, city, query]);

  const spotlightFavorites = useMemo(
    () =>
      favorites.filter((id) =>
        categorySpotlights.some((item) => item.id === id),
      ),
    [favorites],
  );

  const browseRows = useMemo(() => {
    return buildBrowseRows(events, searchResults);
  }, [searchResults]);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <Header navigation={navigationItems} />

      <div className="relative">
        <FloatingRail />

        <main className="overflow-x-hidden pb-12 xl:pl-24">
          <HeroSection
            city={city}
            query={query}
            activeCategory={activeCategory}
            onCityChange={(selectedCity) => {
              const fallback =
                cityOptions.find((option) => option.label === selectedCity)
                  ?.label ?? selectedCity;
              setCity(fallback);
            }}
            onQueryChange={setQuery}
            onCategoryChange={setActiveCategory}
          />

          <div className="py-8 md:py-10">
            <BrowseDiscoverySection
              location={city === "All Cities" ? "Nashville, TN" : city}
              rows={browseRows}
            />
          </div>

          <SectionShell>
            <EventsSection
              items={searchResults}
              favorites={favorites}
              onFavorite={toggleFavorite}
            />
          </SectionShell>

          <SectionShell tone="muted">
            <SpotlightsSection
              items={categorySpotlights}
              favorites={spotlightFavorites}
              onFavorite={toggleFavorite}
            />
          </SectionShell>

          <SectionShell>
            <TrendingSection
              items={performers}
              favorites={favorites}
              onFavorite={toggleFavorite}
            />
          </SectionShell>

          <SectionShell tone="muted">
            <ExperienceSection stories={storyCards} />
          </SectionShell>

          <SectionShell>
            <CtaSection />
          </SectionShell>
        </main>
      </div>

      <Footer />
    </div>
  );
}