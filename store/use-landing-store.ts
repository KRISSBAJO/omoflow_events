import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EventCategory } from '@/types/landing';

type LandingState = {
  activeCategory: EventCategory | 'all';
  city: string;
  query: string;
  favorites: string[];
  setActiveCategory: (category: EventCategory | 'all') => void;
  setCity: (city: string) => void;
  setQuery: (query: string) => void;
  toggleFavorite: (id: string) => void;
};

export const useLandingStore = create<LandingState>()(
  persist(
    (set) => ({
      activeCategory: 'all',
      city: 'Nashville, TN',
      query: '',
      favorites: [],
      setActiveCategory: (activeCategory) => set({ activeCategory }),
      setCity: (city) => set({ city }),
      setQuery: (query) => set({ query }),
      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((favoriteId) => favoriteId !== id)
            : [...state.favorites, id],
        })),
    }),
    {
      name: 'omoflow-landing-store',
      partialize: (state) => ({
        activeCategory: state.activeCategory,
        city: state.city,
        favorites: state.favorites,
      }),
    },
  ),
);
