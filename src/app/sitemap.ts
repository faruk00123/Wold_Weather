import type { MetadataRoute } from 'next';
import { COUNTRIES } from '@/data/countries';
import { slugify } from '@/lib/utils';

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://weatherverse.vercel.app').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages = ['', '/earth', '/map', '/rankings', '/alerts', '/earthquakes', '/countries', '/about'].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: 'hourly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  const countryPages = COUNTRIES.map((country) => ({
    url: `${base}/weather/${country.slug}`,
    lastModified: now,
    changeFrequency: 'hourly' as const,
    priority: 0.75,
  }));

  const cityPages = COUNTRIES.flatMap((country) => country.cities.map((city) => ({
    url: `${base}/weather/${country.slug}/${slugify(city.name)}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  })));

  return [...staticPages, ...countryPages, ...cityPages];
}
