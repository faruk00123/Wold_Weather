import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Globe2, ExternalLink } from 'lucide-react';

const sources = [
  { name: 'Open-Meteo', url: 'https://open-meteo.com/' },
  { name: 'NOAA / NWS', url: 'https://www.weather.gov/' },
  { name: 'USGS', url: 'https://earthquake.usgs.gov/' },
  { name: 'RainViewer', url: 'https://www.rainviewer.com/' },
  { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
];

export async function SiteFooter() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const links = [
    { href: '/', label: nav('home') },
    { href: '/map', label: nav('map') },
    { href: '/rankings', label: nav('rankings') },
    { href: '/alerts', label: nav('alerts') },
    { href: '/earthquakes', label: nav('earthquakes') },
    { href: '/countries', label: nav('countries') },
    { href: '/about', label: nav('about') },
  ];

  return (
    <footer className="relative z-10 mt-20 border-t border-line/12 bg-bg/55">
      <div className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-9">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
                <Globe2 className="h-5 w-5" />
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">Weatherverse</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{t('description')}</p>
            <p className="mt-5 text-[11px] text-muted/70">{t('builtWith')}</p>
          </div>

          <div>
            <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{t('product')}</h2>
            <ul className="grid gap-2.5">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition-colors hover:text-ink">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{t('data')}</h2>
            <ul className="flex flex-wrap gap-2">
              {sources.map((source) => (
                <li key={source.name}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-line/15 bg-panel/40 px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
                  >
                    {source.name}<ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[11px] leading-relaxed text-muted/80">{t('attribution')}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted/80">{t('disclaimer')}</p>
          </div>
        </div>

        <div className="mt-10 hairline h-px" />
        <div className="flex flex-col gap-2 pt-5 text-[11px] text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {t('rights')}</span>
          <span>{t('sources')}</span>
        </div>
      </div>
    </footer>
  );
}
