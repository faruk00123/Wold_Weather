import { z } from 'zod';
import { COUNTRIES } from '@/data/countries';
import { fetchJson, memoize } from '@/lib/http';

export interface SceneryItem {
  id: string;
  title: string;
  kind: 'image' | 'video';
  url: string;
  thumb: string;
  credit: string;
  license: string;
  sourceUrl: string;
}

export interface SceneryBundle {
  slug: string;
  landmarks: string[];
  items: SceneryItem[];
  fetchedAt: string;
  source: string;
  sourceUrl: string;
}

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const COMMONS_HOME = 'https://commons.wikimedia.org/wiki/Main_Page';
const COMMONS_FILE_PAGE = 'https://commons.wikimedia.org/wiki/File:';
const COMMONS_SOURCE = 'Wikimedia Commons';
const USER_AGENT =
  'WeatherverseScenery/1.0 (weather visualization scenic media; Commons API client; https://commons.wikimedia.org/wiki/Commons:Contact)';

const CACHE_MS = 6 * 60 * 60 * 1000;
const FAILURE_CACHE_MS = 5 * 60 * 1000;
const TERMS_PER_BUNDLE = 4;
const VIDEO_TERMS = 2;
const SEARCH_LIMIT = 4;
const MAX_ITEMS = 12;
const MAX_VIDEOS = 2;

const REGION_LABELS: Record<string, string> = {
  Asia: 'Asian landscapes',
  Africa: 'African landscapes',
  Europe: 'European landscapes',
  'Europe / Asia': 'Eurasian landscapes',
  'North America': 'North American landscapes',
  'South America': 'South American landscapes',
  Oceania: 'Oceanian landscapes',
};

const CURATED_TERMS: Record<string, string[]> = {
  bangladesh: [
    "Cox's Bazar beach",
    'Sundarbans mangrove forest',
    'Sajek Valley',
    "Saint Martin's Island",
  ],
  japan: ['Mount Fuji', 'Tokyo skyline', 'Kyoto temples', 'cherry blossoms Japan'],
  'saudi-arabia': ['AlUla', 'Riyadh skyline', 'Arabian desert', 'Red Sea Saudi Arabia'],
  france: ['Eiffel Tower Paris', 'Louvre Museum', 'Provence lavender fields', 'Mont Blanc'],
  brazil: ['Christ the Redeemer Rio de Janeiro', 'Amazon rainforest', 'Sugarloaf Mountain', 'Iguazu Falls Brazil'],
  italy: ['Colosseum Rome', 'Venice canals', 'Florence Duomo', 'Amalfi Coast'],
  india: ['Taj Mahal', 'Hawa Mahal Jaipur', 'Kerala backwaters', 'Himalayas India'],
  germany: ['Brandenburg Gate Berlin', 'Neuschwanstein Castle', 'Black Forest Germany', 'Rhine castles'],
  spain: ['Sagrada Familia Barcelona', 'Alhambra Granada', 'Madrid skyline', 'Caminito del Rey'],
  china: ['Great Wall of China', 'Forbidden City Beijing', 'Shanghai skyline', 'Zhangjiajie National Forest Park'],
};

const GLOBAL_TERMS = [
  'world landmarks',
  'famous natural landmarks',
  'scenic mountain landscape',
  'historic city skyline',
];

function fallbackTerms(name: string, region: string): string[] {
  const regionLabel = REGION_LABELS[region] ?? region.trim();
  return [
    `${name} landscape`,
    `${name} landmarks`,
    regionLabel ? `${name} ${regionLabel}` : `${name} scenery`,
    `${name} travel photography`,
  ];
}

/** Curated landmark terms for featured countries, with region-aware fallbacks for every configured country. */
export const SCENERY_TERMS: Record<string, string[]> = {
  ...Object.fromEntries(
    COUNTRIES.map((country) => [country.slug, fallbackTerms(country.name, country.region)]),
  ),
  global: GLOBAL_TERMS,
  ...CURATED_TERMS,
};

const extValueSchema = z.object({ value: z.union([z.string(), z.number()]).optional() }).passthrough();

const imageInfoSchema = z
  .object({
    url: z.string().optional(),
    thumburl: z.string().optional(),
    mime: z.string().optional(),
    descriptionurl: z.string().optional(),
    extmetadata: z.record(z.string(), extValueSchema).optional(),
  })
  .passthrough();

const pageSchema = z
  .object({
    pageid: z.number().optional(),
    title: z.string(),
    imageinfo: z.array(imageInfoSchema).optional(),
  })
  .passthrough();

const commonsSchema = z
  .object({
    query: z
      .object({
        // MediaWiki returns an object with formatversion=1 and an array with formatversion=2.
        pages: z.union([z.array(pageSchema), z.record(z.string(), pageSchema)]).optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

type CommonsPage = z.infer<typeof pageSchema>;
type MediaKind = 'image' | 'video';

function normalizeSlug(slug: string): string {
  const normalized = slug
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return normalized || 'global';
}

function termsFor(slug: string): string[] {
  const curated = SCENERY_TERMS[slug];
  if (curated && curated.length > 0) return curated.slice(0, TERMS_PER_BUNDLE);
  return GLOBAL_TERMS.slice(0, TERMS_PER_BUNDLE);
}

/** Commons metadata values are usually strings, but a few internal fields are numeric. */
function metadataValue(value: string | number | undefined): string {
  return typeof value === 'number' ? String(value) : value ?? '';
}

function stripHtml(value: string | undefined): string {
  if (!value) return '';
  return value
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_match, hex: string | undefined, dec: string | undefined) => {
      const code = hex ? Number.parseInt(hex, 16) : Number.parseInt(dec ?? '', 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}

function safeHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

function wikimediaUrl(value: string | undefined): string | undefined {
  const candidate = safeHttpUrl(value);
  if (!candidate) return undefined;
  const host = new URL(candidate).hostname.toLowerCase();
  return host === 'commons.wikimedia.org' || host === 'upload.wikimedia.org' || host.endsWith('.wikimedia.org')
    ? candidate
    : undefined;
}

function filePageUrl(title: string): string {
  return `${COMMONS_FILE_PAGE}${encodeURIComponent(title.replace(/^File:/i, '').replace(/ /g, '_'))}`;
}

function commonsUrl(term: string, kind: MediaKind): string {
  const url = new URL(COMMONS_API);
  url.searchParams.set('action', 'query');
  url.searchParams.set('generator', 'search');
  url.searchParams.set('gsrsearch', `${term} ${kind === 'video' ? 'filetype:video' : 'filetype:bitmap'}`);
  url.searchParams.set('gsrnamespace', '6');
  url.searchParams.set('gsrlimit', String(SEARCH_LIMIT));
  url.searchParams.set('prop', 'imageinfo');
  url.searchParams.set('iiprop', 'url|mime|extmetadata');
  url.searchParams.set('iiurlwidth', '1400');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  return url.toString();
}

async function fetchPages(term: string, kind: MediaKind): Promise<CommonsPage[]> {
  const raw = await fetchJson<unknown>(commonsUrl(term, kind), {
    revalidate: 21_600,
    timeoutMs: 9_000,
    retries: 1,
    headers: { 'user-agent': USER_AGENT },
  });
  const parsed = commonsSchema.safeParse(raw);
  if (!parsed.success) return [];
  const pages = parsed.data.query?.pages;
  if (!pages) return [];
  return Array.isArray(pages) ? pages : Object.values(pages);
}

async function fetchPagesForTerms(terms: string[], kind: MediaKind): Promise<CommonsPage[]> {
  const settled = await Promise.allSettled(terms.map((term) => fetchPages(term, kind)));
  return settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
}

function toItem(page: CommonsPage, kind: MediaKind, seen: Set<string>): SceneryItem | null {
  const info = page.imageinfo?.[0];
  if (!info?.mime) return null;

  const mime = info.mime.toLowerCase();
  const isUsableVideo = mime.startsWith('video/');
  const isUsableImage = mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/webp';
  if (kind === 'video' ? !isUsableVideo : !isUsableImage) return null;

  const originalUrl = wikimediaUrl(info.url);
  const thumbnailUrl = wikimediaUrl(info.thumburl) ?? (kind === 'image' ? originalUrl : undefined);
  const mediaUrl = kind === 'video' ? originalUrl : thumbnailUrl ?? originalUrl;
  if (!mediaUrl || !thumbnailUrl) return null;

  const key = page.pageid ? `id:${page.pageid}` : `title:${page.title}`;
  if (seen.has(key)) return null;
  seen.add(key);

  const metadata = info.extmetadata ?? {};
  const artist = stripHtml(metadataValue(metadata.Artist?.value)) || 'Wikimedia Commons contributor';
  const licenseName = stripHtml(metadataValue(metadata.LicenseShortName?.value)) || stripHtml(metadataValue(metadata.License?.value));
  const licenseUrl = safeHttpUrl(stripHtml(metadataValue(metadata.LicenseUrl?.value)));
  const license = licenseName
    ? licenseUrl
      ? `${licenseName} (${licenseUrl})`
      : licenseName
    : licenseUrl ?? 'See source page for license';
  const sourceUrl =
    wikimediaUrl(stripHtml(metadataValue(metadata.DescriptionUrl?.value))) ?? wikimediaUrl(info.descriptionurl) ?? filePageUrl(page.title);

  return {
    id: key,
    title: page.title.replace(/^File:/i, '').replace(/_/g, ' ').trim() || 'Scenic view',
    kind,
    url: mediaUrl,
    thumb: thumbnailUrl,
    credit: artist,
    license,
    sourceUrl,
  };
}

function emptyBundle(slug: string, terms: string[]): SceneryBundle {
  return {
    slug,
    landmarks: terms.slice(0, TERMS_PER_BUNDLE),
    items: [],
    fetchedAt: new Date().toISOString(),
    source: COMMONS_SOURCE,
    sourceUrl: COMMONS_HOME,
  };
}

async function buildBundle(slug: string, terms: string[]): Promise<SceneryBundle> {
  const imageTerms = terms.slice(0, TERMS_PER_BUNDLE);
  const videoTerms = terms.slice(0, VIDEO_TERMS);

  const [initialImagePages, videoPages] = await Promise.all([
    fetchPagesForTerms(imageTerms, 'image'),
    fetchPagesForTerms(videoTerms, 'video'),
  ]);
  let imagePages = initialImagePages;

  if (imagePages.length === 0) {
    imagePages = await fetchPagesForTerms(GLOBAL_TERMS.slice(0, TERMS_PER_BUNDLE), 'image');
  }

  const seen = new Set<string>();
  const videos: SceneryItem[] = [];
  const images: SceneryItem[] = [];

  for (const page of videoPages) {
    if (videos.length >= MAX_VIDEOS) break;
    const item = toItem(page, 'video', seen);
    if (item) videos.push(item);
  }

  for (const page of imagePages) {
    if (videos.length + images.length >= MAX_ITEMS) break;
    const item = toItem(page, 'image', seen);
    if (item) images.push(item);
  }

  if (images.length === 0) throw new Error('Wikimedia Commons returned no usable images');

  return {
    slug,
    landmarks: imageTerms,
    items: [...videos, ...images],
    fetchedAt: new Date().toISOString(),
    source: COMMONS_SOURCE,
    sourceUrl: COMMONS_HOME,
  };
}

/** Fetch licensed scenic media for a country slug. Never rejects: upstream failures yield an attributed empty bundle. */
export async function getScenery(slug: string): Promise<SceneryBundle> {
  const normalized = normalizeSlug(slug);
  const terms = termsFor(normalized);

  try {
    return await memoize(`scenery:${normalized}`, CACHE_MS, () => buildBundle(normalized, terms));
  } catch {
    return memoize(`scenery:${normalized}:empty`, FAILURE_CACHE_MS, async () => emptyBundle(normalized, terms));
  }
}
