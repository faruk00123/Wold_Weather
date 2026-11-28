import { COUNTRIES, getCountryBySlug, getCountryTheme, slugifyCountry } from '@/data/countries';
import { searchPlaces, type GeocodeResult } from '@/services/geocoding';
import { placeFromParams } from '@/services/geocoding';
import { slugify } from '@/lib/utils';
import type { CitySeed, CountryConfig, Place } from '@/types';

const EMPTY_RESULT: GeocodeResult = {
  places: [], query: '', fetchedAt: '', source: '', sourceUrl: '',
};

/** Curated countries resolve locally; everything else is resolved through open geocoding. */
export async function resolveCountry(slug: string): Promise<CountryConfig | null> {
  const curated = getCountryBySlug(slug);
  if (curated) return curated;

  const readable = slug.replace(/-/g, ' ');
  const search = await searchPlaces(readable, 'en').catch(() => EMPTY_RESULT);
  const countryPlace = search.places.find((place) => place.isCountry)
    ?? search.places.find((place) => place.country.toLocaleLowerCase().includes(readable.toLocaleLowerCase()));
  if (!countryPlace) return null;

  const name = countryPlace.isCountry ? countryPlace.name : countryPlace.country;
  const cities: CitySeed[] = search.places
    .filter((place) => !place.isCountry && (!countryPlace.countryCode || place.countryCode === countryPlace.countryCode))
    .slice(0, 6)
    .map((place) => ({
      name: place.name,
      nativeName: place.nativeName,
      latitude: place.latitude,
      longitude: place.longitude,
      admin1: place.region,
      population: place.population,
    }));

  return {
    slug,
    name,
    nativeName: countryPlace.nativeName ?? name,
    iso2: countryPlace.countryCode || '',
    locale: 'en',
    region: countryPlace.region || countryPlace.country,
    center: { latitude: countryPlace.latitude, longitude: countryPlace.longitude },
    theme: getCountryTheme(slug),
    cities: cities.length ? cities : [{
      name,
      latitude: countryPlace.latitude,
      longitude: countryPlace.longitude,
    }],
    summary: `Live weather and forecasts for ${name}.`,
  };
}

export async function resolveCity(country: CountryConfig, citySlug: string): Promise<Place | null> {
  const readable = citySlug.replace(/-/g, ' ').toLocaleLowerCase();
  const seed = country.cities.find((city) =>
    slugify(city.name) === citySlug ||
    city.name.toLocaleLowerCase() === readable ||
    city.nativeName?.toLocaleLowerCase() === readable);

  if (seed) {
    return placeFromParams({
      latitude: seed.latitude,
      longitude: seed.longitude,
      name: seed.name,
      country: country.name,
      countryCode: country.iso2,
      countrySlug: country.slug,
      region: seed.admin1,
    });
  }

  const search = await searchPlaces(`${readable} ${country.name}`, 'en').catch(() => EMPTY_RESULT);
  const match = search.places.find((place) =>
    !place.isCountry &&
    (!country.iso2 || !place.countryCode || place.countryCode === country.iso2));
  if (!match) return null;

  return placeFromParams({
    latitude: match.latitude,
    longitude: match.longitude,
    name: match.name,
    country: match.country || country.name,
    countryCode: match.countryCode || country.iso2,
    countrySlug: match.countrySlug || country.slug,
    region: match.region,
    timezone: match.timezone,
  });
}

export function nearbyCities(country: CountryConfig, place: Place, limit = 4) {
  return country.cities
    .filter((city) => slugify(city.name) !== slugify(place.name))
    .map((city) => ({
      ...city,
      distance: Math.hypot(city.latitude - place.latitude, city.longitude - place.longitude),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

export function countrySlugs() {
  return COUNTRIES.map((country) => country.slug);
}

export function citySlugs(country: CountryConfig) {
  return country.cities.map((city) => slugify(city.name));
}

export { slugifyCountry };
