import { z } from 'zod';
import { fetchJson } from '@/lib/http';
import { getCountryByIso2, slugifyCountry } from '@/data/countries';
import { COUNTRIES, EXTRA_COUNTRY_DOTS } from '@/data/countries';
import type { Locale, NormalizedPlace, Place } from '@/types';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const apiPlaceSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  admin1: z.string().optional(),
  population: z.number().optional(),
  timezone: z.string().optional(),
  feature_code: z.string().optional(),
});

const responseSchema = z.object({
  results: z.array(apiPlaceSchema).optional(),
});

/** Common endonyms and translations for places already present in the curated dataset. */
const COUNTRY_ALIASES: Record<string, string[]> = {
  bangladesh: ['বাংলাদেশ', 'बांग्लादेश', 'バングラデシュ', 'بنغلاديش'],
  'saudi-arabia': ['السعودية', 'सऊदी अरब', 'サウジアラビア', 'Arabie Saoudite'],
  japan: ['日本', 'जापान', 'اليابان', 'ジャパン', 'Japón', 'Japon'],
  france: ['فرنسا', 'फ्रांस', 'フランス', 'France'],
  brazil: ['Brasil', 'ब्राज़ील', 'ブラジル', 'البرازيل'],
  italy: ['Italia', 'इटली', 'イタリア', 'إيطاليا'],
  india: ['भारत', 'インド', 'الهند', 'Inde'],
  germany: ['Deutschland', 'जर्मनी', 'ドイツ', 'ألمانيا'],
  spain: ['España', 'स्पेन', 'スペイン', 'إسبانيا'],
  china: ['中国', 'चीन', 'الصين', 'Chine'],
  'united-states': ['america', 'अमेरिका', 'アメリカ', 'الولايات المتحدة'],
  'united-kingdom': ['britain', 'यूके', 'イギリス', 'المملكة المتحدة'],
};

const CITY_ALIASES: Record<string, string[]> = {
  Dhaka: ['ঢাকা', 'ढाका', 'ダッカ'],
  Tokyo: ['東京', 'टोक्यो', 'टोकियो', '东京'],
  Kyoto: ['京都', 'क्योटो'],
  Delhi: ['दिल्ली', 'দিল্লী', 'デリー'],
  Mumbai: ['मुंबई', 'मुम्बई', 'মুম্বাই', 'ムンバイ'],
  Kolkata: ['কলকাতা', 'コルカタ'],
  Paris: ['पेरिस', 'パリ', 'باريس'],
  'Rio de Janeiro': ['रियो डी जनेरियो', 'リオデジャネイロ'],
};

function searchKey(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
}

function normalizeApiPlace(raw: z.infer<typeof apiPlaceSchema>, nativeName?: string): NormalizedPlace {
  const country = raw.country ?? '';
  const iso2 = (raw.country_code ?? '').toUpperCase();
  const curated = getCountryByIso2(iso2) ?? getCountryByIso2(
    COUNTRIES.find((item) => item.name.toLowerCase() === country.toLowerCase())?.iso2 ?? '',
  );
  return {
    id: `geo-${raw.id}`,
    name: raw.name,
    country,
    countrySlug: curated?.slug ?? slugifyCountry(country),
    countryCode: iso2,
    region: raw.admin1,
    latitude: raw.latitude,
    longitude: raw.longitude,
    population: raw.population,
    timezone: raw.timezone,
    isCountry: false,
    ...(nativeName && nativeName !== raw.name ? { nativeName } : {}),
  };
}

/** Country matches from the curated index, searched in Latin and native scripts. */
function countryMatches(query: string): NormalizedPlace[] {
  const needle = searchKey(query);
  if (needle.length < 2) return [];

  const curated = COUNTRIES.filter((country) =>
    [country.name, country.nativeName, country.slug.replace(/-/g, ' '), ...(COUNTRY_ALIASES[country.slug] ?? [])]
      .some((value) => searchKey(value).includes(needle)),
  )
    .slice(0, 5)
    .map((country) => ({
      id: `country-${country.slug}`,
      name: country.name,
      nativeName: country.nativeName === country.name ? undefined : country.nativeName,
      country: country.name,
      countrySlug: country.slug,
      countryCode: country.iso2,
      region: country.region,
      latitude: country.center.latitude,
      longitude: country.center.longitude,
      isCountry: true,
    }));

  const extra = EXTRA_COUNTRY_DOTS
    .filter((country) => searchKey(country.name).includes(needle))
    .slice(0, 4)
    .map((country) => ({
      id: `country-${country.slug}`,
      name: country.name,
      country: country.name,
      countrySlug: country.slug,
      countryCode: country.iso2,
      latitude: country.latitude,
      longitude: country.longitude,
      isCountry: true,
    }));

  const seen = new Set<string>();
  return [...curated, ...extra].filter((place) => {
    const key = place.countryCode || place.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 6);
}

/** City matches from the curated real-coordinate index, including native names and common translations. */
function cityMatches(query: string): NormalizedPlace[] {
  const needle = searchKey(query);
  if (needle.length < 2) return [];
  const matches: Array<{ place: NormalizedPlace; population: number }> = [];

  for (const country of COUNTRIES) {
    for (const city of country.cities) {
      const aliases = [city.name, city.nativeName, ...(CITY_ALIASES[city.name] ?? [])]
        .filter((value): value is string => !!value && value.trim().length > 0);
      const matched = aliases.find((alias) => searchKey(alias).includes(needle));
      if (!matched) continue;

      const fallbackNative = city.nativeName && city.nativeName !== city.name ? city.nativeName : undefined;
      matches.push({
        population: city.population ?? 0,
        place: {
          id: `seed-${country.slug}-${slugifyCountry(city.name)}`,
          name: city.name,
          nativeName: matched !== city.name ? matched : fallbackNative,
          country: country.name,
          countrySlug: country.slug,
          countryCode: country.iso2,
          region: city.admin1 ?? country.region,
          latitude: city.latitude,
          longitude: city.longitude,
          population: city.population,
          isCountry: false,
        },
      });
    }
  }

  return matches
    .sort((a, b) => b.population - a.population)
    .slice(0, 8)
    .map((item) => item.place);
}

export interface GeocodeResult {
  places: NormalizedPlace[];
  query: string;
  fetchedAt: string;
  source: string;
  sourceUrl: string;
}

export async function searchPlaces(query: string, locale: Locale = 'en'): Promise<GeocodeResult> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { places: [], query: trimmed, fetchedAt: new Date().toISOString(), source: 'Open-Meteo Geocoding', sourceUrl: GEOCODE_URL };
  }

  const buildUrl = (language: string) =>
    `${GEOCODE_URL}?name=${encodeURIComponent(trimmed)}&count=12&language=${language}&format=json`;

  // Query in both the interface language and English so native names and Latin transliterations both work.
  const [localized, english] = await Promise.allSettled([
    fetchJson<unknown>(buildUrl(locale), { revalidate: 86_400, timeoutMs: 7000, retries: 1 }),
    fetchJson<unknown>(buildUrl('en'), { revalidate: 86_400, timeoutMs: 7000, retries: 1 }),
  ]);

  const nativeById = new Map<number, string>();
  if (localized.status === 'fulfilled') {
    const parsed = responseSchema.safeParse(localized.value);
    if (parsed.success) parsed.data.results?.forEach((item) => nativeById.set(item.id, item.name));
  }

  const primary = english.status === 'fulfilled' ? english.value : localized.status === 'fulfilled' ? localized.value : null;
  const parsed = primary ? responseSchema.safeParse(primary) : null;
  const apiPlaces = parsed?.success
    ? (parsed.data.results ?? []).map((item) => normalizeApiPlace(item, locale === 'en' ? undefined : nativeById.get(item.id)))
    : [];

  const countries = countryMatches(trimmed);
  const cities = cityMatches(trimmed);
  const seen = new Set<string>();
  const places = [...countries, ...cities, ...apiPlaces].filter((place) => {
    const key = `${place.name.toLowerCase()}|${place.countryCode}|${Math.round(place.latitude)}|${Math.round(place.longitude)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 14);

  return {
    places,
    query: trimmed,
    fetchedAt: new Date().toISOString(),
    source: countries.length || cities.length
      ? 'Open-Meteo Geocoding + real-city index'
      : 'Open-Meteo Geocoding API',
    sourceUrl: GEOCODE_URL,
  };
}

export function popularPlaces(): NormalizedPlace[] {
  const slugs = ['japan', 'united-states', 'france', 'brazil', 'bangladesh', 'united-kingdom', 'saudi-arabia', 'india'];
  return slugs.flatMap((slug) => {
    const country = COUNTRIES.find((item) => item.slug === slug);
    const city = country?.cities[0];
    if (!country || !city) return [];
    return [{
      id: `seed-${country.slug}-${slugifyCountry(city.name)}`,
      name: city.name,
      country: country.name,
      countrySlug: country.slug,
      countryCode: country.iso2,
      region: city.admin1,
      latitude: city.latitude,
      longitude: city.longitude,
      isCountry: false,
    } satisfies NormalizedPlace];
  });
}

/** Resolve a place object from a validated set of query parameters (used by dynamic routes). */
export function placeFromParams(params: {
  latitude: string | number;
  longitude: string | number;
  name?: string | null;
  country?: string | null;
  countryCode?: string | null;
  countrySlug?: string | null;
  region?: string | null;
  timezone?: string | null;
}): Place {
  const latitude = Number(params.latitude);
  const longitude = Number(params.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Invalid coordinates');
  }
  return {
    id: Math.round(latitude * 1000) * 1000 + Math.round(longitude),
    name: params.name ?? 'Selected location',
    latitude,
    longitude,
    country: params.country ?? '',
    countryCode: (params.countryCode ?? '').toUpperCase(),
    admin1: params.region ?? undefined,
    timezone: params.timezone ?? undefined,
  };
}
