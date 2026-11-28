'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useTranslations } from 'next-intl';
import {
  Activity, Compass, Globe2, Map, Menu, RotateCcw, Search, ShieldAlert, Waves, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useApp } from '@/components/providers/app-provider';
import { FavoritesDrawer } from '@/components/layout/favorites-drawer';
import { GlobalLanguageControl, HeaderPreferences } from '@/components/layout/header-preferences';
import { GlobalSearchBar } from '@/components/search/global-search-bar';
import { SearchDialog } from '@/components/search/search-dialog';
import type { WindUnit } from '@/types';

const links = [
  { href: '/', key: 'home', icon: Globe2 },
  { href: '/earth', key: 'earth', icon: Compass },
  { href: '/map', key: 'map', icon: Map },
  { href: '/rankings', key: 'rankings', icon: Activity },
  { href: '/alerts', key: 'alerts', icon: ShieldAlert },
  { href: '/earthquakes', key: 'earthquakes', icon: Waves },
  { href: '/countries', key: 'countries', icon: Globe2 },
] as const;

export function SiteHeader() {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();
  const { unit, setUnit, windUnit, setWindUnit, themeSlug, resetGlobal } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const navLink = (href: string, key: (typeof links)[number]['key'], Icon: (typeof links)[number]['icon']) => (
    <Link
      key={href}
      href={href}
      onClick={() => setMenuOpen(false)}
      className={cn(
        'group relative flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        isActive(href) ? 'text-accent' : 'text-muted hover:bg-panel/50 hover:text-ink',
      )}
    >
      <Icon className="h-4 w-4 opacity-75" />
      <span>{t(key)}</span>
      {isActive(href) && <span className="absolute inset-x-2 -bottom-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" />}
    </Link>
  );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/15 bg-bg/85 shadow-[0_18px_50px_-42px_rgb(0_0_0/0.98)] backdrop-blur-2xl">
        <div className="mx-auto flex h-20 max-w-[1680px] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Weatherverse home">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-accent/35 bg-accent/10 text-accent shadow-[0_0_28px_-8px_rgb(var(--glow))]">
              <Globe2 className="h-5 w-5 transition-transform duration-500 group-hover:rotate-12" />
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent2 shadow-[0_0_10px_rgb(var(--accent2))]" />
            </span>
            <span className="hidden leading-none sm:block">
              <span className="block font-[family-name:var(--font-display)] text-[15px] font-bold tracking-tight text-ink">Weatherverse</span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.22em] text-accent/80">Global intelligence</span>
            </span>
          </Link>

          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-emerald-300 lg:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {tc('live')}
          </span>

          <nav className="ms-1 hidden items-center 2xl:flex" aria-label="Primary navigation">
            {links.slice(0, 6).map(({ href, key, icon }) => navLink(href, key, icon))}
          </nav>

          <GlobalSearchBar className="hidden w-64 flex-1 lg:block xl:max-w-md" />

          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSearchOpen(true)} aria-label={t('searchPlaceholder')}>
              <Search className="h-4 w-4" />
            </Button>

            <FavoritesDrawer />

            <HeaderPreferences />

            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <Dialog.Trigger asChild>
                <Button variant="ghost" size="icon" className="2xl:hidden" aria-label={t('menu')}>
                  <Menu className="h-4 w-4" />
                </Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[60] bg-bg/80 backdrop-blur-md" />
                <Dialog.Content className="glass-strong fixed inset-x-3 top-3 z-[61] rounded-3xl p-5 shadow-2xl">
                  <div className="mb-4 flex items-center justify-between">
                    <Dialog.Title className="text-sm font-bold">{t('menu')}</Dialog.Title>
                    <Dialog.Close asChild><Button variant="ghost" size="icon"><X className="h-4 w-4" /></Button></Dialog.Close>
                  </div>
                  <div className="mb-4 lg:hidden">
                    <GlobalSearchBar />
                  </div>
                  <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
                    {links.map(({ href, key, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold',
                          isActive(href) ? 'border-accent/40 bg-accent/10 text-accent' : 'border-line/12 text-muted',
                        )}
                      >
                        <Icon className="h-4 w-4" />{t(key)}
                      </Link>
                    ))}
                  </nav>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line/10 pt-4">
                    <div className="flex gap-1">
                      {(['celsius', 'fahrenheit', 'kelvin'] as const).map((option) => (
                        <button
                          key={option}
                          onClick={() => setUnit(option)}
                          className={cn('rounded-lg px-2 py-1 text-[10px] font-bold', unit === option ? 'bg-accent/20 text-accent' : 'text-muted')}
                        >
                          {option === 'celsius' ? '°C' : option === 'fahrenheit' ? '°F' : 'K'}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      {(['kmh', 'mph', 'ms'] as WindUnit[]).map((option) => (
                        <button
                          key={option}
                          onClick={() => setWindUnit(option)}
                          className={cn('rounded-lg px-2 py-1 text-[10px] font-bold', windUnit === option ? 'bg-accent2/20 text-accent2' : 'text-muted')}
                        >
                          {option === 'kmh' ? 'km/h' : option === 'mph' ? 'mph' : 'm/s'}
                        </button>
                      ))}
                    </div>
                    <div className="flex w-full flex-wrap items-center justify-between gap-3">
                      <GlobalLanguageControl variant="menu" />
                      {themeSlug !== 'earth' && (
                        <button onClick={resetGlobal} className="inline-flex items-center gap-1 rounded-lg border border-line/20 px-2 py-1.5 text-[10px] font-bold text-muted transition-colors hover:text-accent2">
                          <RotateCcw className="h-3 w-3" />{t('resetGlobal')}
                        </button>
                      )}
                    </div>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
