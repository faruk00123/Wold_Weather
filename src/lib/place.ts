import { getCountryByIso2, getCountryBySlug, slugifyCountry } from '@/data/countries';
import { slugify } from '@/lib/utils';
import type { CountryConfig, GlobalObservation, NormalizedPlace, Place } from '@/types';

/** Convert a monitored observation into the shared place shape used by the weather APIs. */
export function observationToPlace(observation: GlobalObservation): Place {
  return {
    id: Math.round(observation.latitude * 1000) * 1000 + Math.round(observation.longitude),
    name: observation.name,
    latitude: observation.latitude,
    longitude: observation.longitude,
    country: observation.country,
    countryCode: observation.countryCode,
    countrySlug: observation.countrySlug,
    timezone: observation.timezone,
  };
}

/** Convert a geocoder result into the shared place shape used by the weather APIs. */
export function normalizedToPlace(place: NormalizedPlace): Place {
  return {
    id: typeof place.id === 'number' ? place.id : Math.round(place.latitude * 1000) * 1000 + Math.round(place.longitude),
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    country: place.country,
    countryCode: place.countryCode,
    countrySlug: place.countrySlug || slugifyCountry(place.country),
    admin1: place.region,
    timezone: place.timezone,
  };
}

/** Stable identity for favourites, independent of the geocoder's numeric ids. */
export function placeKey(place: Pick<Place, 'name' | 'latitude' | 'longitude' | 'countryCode'>) {
  return `${place.name.toLowerCase()}|${place.latitude.toFixed(3)}|${place.longitude.toFixed(3)}|${place.countryCode.toUpperCase()}`;
}

/** Resolve a country record from any place shape, including unknown geocoder countries. */
export function countryForPlace(place: Pick<Place, 'countryCode' | 'countrySlug' | 'country'>): CountryConfig | undefined {
  return getCountryByIso2(place.countryCode) ?? getCountryBySlug(place.countrySlug ?? '') ?? getCountryBySlug(slugifyCountry(place.country ?? ''));
}

export function countrySlugForPlace(place: Pick<Place, 'countryCode' | 'countrySlug' | 'country'>) {
  return countryForPlace(place)?.slug ?? place.countrySlug ?? slugifyCountry(place.country ?? 'global');
}

export function cityHrefForPlace(place: Place) {
  return `/weather/${countrySlugForPlace(place)}/${slugify(place.name)}`;
}
