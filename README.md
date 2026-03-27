# OmoFlow Events Landing Page

A premium Next.js landing page for **OmoFlow Events**, built with:

- Next.js (App Router)
- React
- Tailwind CSS v4
- Zustand
- Framer Motion
- Lucide React
- TypeScript

## Features

- Premium marketplace-inspired layout
- Sticky glass header
- Floating category rail
- Search + city filtering
- Zustand-powered favorites and filters
- Framer Motion reveal and hover animations
- Responsive sections for:
  - hero
  - suggested discovery
  - events near you
  - category spotlights
  - trending performers
  - partner experiences
  - CTA + footer

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production

```bash
npm run build
npm start
```

## Notes

- Remote images are enabled for:
  - `images.unsplash.com`
  - `plus.unsplash.com`
  - `images.pexels.com`
- Favorites and selected filters are persisted locally with Zustand.
- The design is intentionally structured for easy API integration later.
