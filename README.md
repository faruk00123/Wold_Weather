# Weatherverse — Global Weather Intelligence

A premium, multilingual weather observatory built with Next.js App Router. It combines live observations, forecasts, a 3D Earth, an interactive map, rankings, alerts, and recorded earthquakes from open data providers — with transparent labelling of what is observed, forecast, or model-derived.

## Features

- **Global overview** — live conditions for a representative network of major cities, rankings, charts and insight cards.
- **Interactive 3D Earth** — NASA Blue Marble textures, cloud layer, country boundaries, city markers, drag/zoom, clickable cities and countries, focus animation, and reduced-motion support.
- **Weather map** — Leaflet basemap with eight switchable weather layers, city popups, alert markers and RainViewer radar playback.
- **Global search** — Open-Meteo geocoding for any city, region or country (no hardcoded whitelist), keyboard navigation, recent searches, and automatic language/theme switching for the selected country.
- **Localised experience** — English, Bengali, Arabic, Hindi, Japanese, French, German, Spanish, Portuguese and Chinese; RTL layout for Arabic; automatic country palettes and languages with manual override; a small **Global EN** reset; Celsius/Fahrenheit/Kelvin unit switching.
- **Country identity** — curated national palettes for featured countries plus deterministic, dark-contrast ISO-derived palettes for every other country. One central token set drives backgrounds, surfaces, borders, buttons, charts, globe glow, map chrome, banners, loaders and scenic overlays.
- **Scenic landmarks** — per-country landmark footage and photography from Wikimedia Commons, with visible credit/licence, muted autoplay, poster fallbacks, reduced-motion support and lazy loading.
- **City pages** — current conditions, hourly and 10-day charts, 30-day GFS ensemble outlook, historical comparison, air quality, alerts, nearby cities and map context.
- **SEO & installability** — dynamic `/weather/[country]` and `/weather/[country]/[city]` routes, generated metadata, Open Graph, JSON-LD, breadcrumbs, `sitemap.xml`, `robots.txt`, a PWA manifest and an adaptive icon.
- **Server-side APIs** — Zod validation, in-process rate limiting, timeouts, retries, Next.js caching and source attribution on every route.

## Stack

Next.js 16 (App Router, Turbopack), React 19, strict TypeScript, Tailwind CSS v4, shadcn-style Radix primitives, Lucide icons, Framer Motion, React Three Fiber / Drei / Three.js, Recharts, React-Leaflet, TanStack Query, Zod, next-intl and topojson-client.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional
npm run dev
```

Open <http://localhost:3000>.

Quality checks:

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

## Environment

All data sources work without API keys. Optional variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Absolute origin used for canonical URLs, Open Graph and the sitemap. Defaults to `https://weatherverse.vercel.app`. |
| `WEATHERVERSE_DEBUG` | Set to `true` to surface provider error details in API responses and logs. |

## Data sources and attribution

| Feature | Provider | Notes |
| --- | --- | --- |
| Current/hourly/daily weather, archive, air quality | [Open-Meteo](https://open-meteo.com/) | Modelled/observed data clearly labelled in the UI. |
| Geocoding | [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Powers global search and dynamic city resolution. |
| 30-day outlook | [Open-Meteo Ensemble API](https://open-meteo.com/en/docs/ensemble-api) (`gfs_seamless`) | Ensemble average — an estimate, not a deterministic forecast. |
| Country boundaries / globe imagery | [world-atlas](https://github.com/topojson/world-atlas), [three-globe example textures](https://github.com/vasturiano/three-globe), [three.js examples](https://threejs.org/) | Rendered client-side. |
| Official weather warnings | [NOAA / National Weather Service](https://www.weather.gov/) | United States active alerts only. |
| Earthquakes | [USGS](https://earthquake.usgs.gov/) | Recorded events from the past day; never predictions. |
| Radar tiles | [RainViewer](https://www.rainviewer.com/) | Recent observed radar frames. |
| Map tiles | [OpenStreetMap](https://www.openstreetmap.org/copyright) | Attribution shown on the map. |
| Country scenery | [Wikimedia Commons](https://commons.wikimedia.org/) | Real, licence-tagged landmark images and videos; credits and licence links are displayed in the UI. |

### Honest limitations

- Rankings compare a **curated, representative city sample**, not every location on Earth; they are explicitly labelled as such in the interface.
- Official warnings are limited to the NOAA/NWS feed. Signals in other countries are derived from live Open-Meteo readings against published thresholds and are clearly labelled as derived.
- Earthquakes are historical observations from USGS and cannot be used to predict future events.
- Ensemble and archive data can contain provider gaps; missing values are shown as unavailable rather than invented.
- Rate limiting uses in-memory buckets per serverless instance, so limits are best-effort on Vercel.

## API routes

`/api/geocode`, `/api/weather`, `/api/history`, `/api/outlook`, `/api/air-quality`, `/api/global`, `/api/rankings`, `/api/alerts`, `/api/earthquakes`, `/api/radar`, `/api/scenery`. All accept validated query parameters and return source metadata.

## Deploy to Vercel

1. Push the project to a Git repository.
2. Import it in Vercel; the framework preset is detected automatically (Next.js).
3. Set `NEXT_PUBLIC_SITE_URL` to your deployment origin (for example `https://your-domain.com`) and optionally `WEATHERVERSE_DEBUG`.
4. Deploy. No environment secrets are required for data access.

The `revalidate` windows on pages and API routes keep upstream requests modest while preserving freshness; adjust them in `src/app/**/page.tsx` and `src/app/api/**/route.ts` if needed.
# Wold_Weather
