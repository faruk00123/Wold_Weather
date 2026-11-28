import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Unit, WindUnit } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Convert a temperature stored in Celsius to the requested display unit. */
export function convertTemp(celsius: number, unit: Unit) {
  if (unit === 'fahrenheit') return celsius * 1.8 + 32;
  if (unit === 'kelvin') return celsius + 273.15;
  return celsius;
}

export function tempUnit(unit: Unit) {
  return unit === 'kelvin' ? 'K' : unit === 'fahrenheit' ? '°F' : '°C';
}

export function formatTemp(celsius: number | null | undefined, unit: Unit, digits = 0) {
  if (celsius == null || !Number.isFinite(celsius)) return '—';
  const converted = convertTemp(celsius, unit);
  const decimals = unit === 'kelvin' ? 0 : digits;
  return `${round(converted, decimals).toFixed(decimals)}${unit === 'kelvin' ? ' K' : '°'}`;
}

/** Convert a wind speed stored in km/h to the requested display unit. */
export function convertWind(kmh: number, unit: WindUnit = 'kmh') {
  if (unit === 'mph') return kmh * 0.621371;
  if (unit === 'ms') return kmh / 3.6;
  return kmh;
}

export function windUnitLabel(unit: WindUnit = 'kmh') {
  return unit === 'mph' ? 'mph' : unit === 'ms' ? 'm/s' : 'km/h';
}

export function formatWind(kmh: number | null | undefined, unit: WindUnit = 'kmh') {
  if (kmh == null || !Number.isFinite(kmh)) return '—';
  return `${round(convertWind(kmh, unit), unit === 'ms' ? 1 : 0)} ${windUnitLabel(unit)}`;
}

export function compassDirection(degrees: number) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(degrees / 45) % 8] ?? 'N';
}

export function flagEmoji(iso2: string) {
  if (!/^[A-Za-z]{2}$/.test(iso2)) return '🌐';
  const base = 127397;
  return String.fromCodePoint(
    ...iso2.toUpperCase().split('').map((char) => base + char.charCodeAt(0)),
  );
}

export function formatLocalTime(iso: string | undefined, timezone: string, locale = 'en') {
  if (!iso) return '—';
  const date = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'));
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  }
}

export function formatLocalDate(iso: string, timezone: string, locale = 'en') {
  const date = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'));
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: timezone,
    }).format(date);
  } catch {
    return iso;
  }
}

export function formatRelativeTime(iso: string, locale = 'en') {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diff = date.getTime() - Date.now();
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (Math.abs(minutes) < 60) return rtf.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour');
  return rtf.format(Math.round(hours / 24), 'day');
}

/** Deterministic pastel accent used when a country has no curated theme. */
export function themeFromCode(code: string) {
  let hash = 0;
  for (let i = 0; i < code.length; i += 1) hash = (hash * 31 + code.charCodeAt(i)) % 360;
  const hue = hash;
  return `${hue} 70% 48%`;
}

export function safeNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
