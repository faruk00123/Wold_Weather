'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useTranslations } from 'next-intl';
import { Heart, MapPin, Trash2, X } from 'lucide-react';
import { useApp } from '@/components/providers/app-provider';
import { cn, flagEmoji } from '@/lib/utils';

export function FavoritesDrawer({ className }: { className?: string }) {
  const t = useTranslations('dashboard');
  const { favorites, toggleFavorite, selectPlace } = useApp();

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-xl border border-line/15 bg-panel/40 px-2.5 text-[11px] font-semibold text-muted transition-colors hover:border-accent/40 hover:text-ink',
            className,
          )}
          aria-label={t('favorites')}
        >
          <Heart className="h-3.5 w-3.5 text-accent2" />
          <span className="hidden sm:inline">{t('favorites')}</span>
          {favorites.length > 0 && (
            <span className="rounded-full bg-accent/20 px-1.5 font-mono text-[9px] text-accent">{favorites.length}</span>
          )}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-bg/80 backdrop-blur-md" />
        <Dialog.Content className="glass-strong fixed end-3 top-3 z-[71] w-[calc(100%-1.5rem)] max-w-sm rounded-3xl p-5 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <Dialog.Title className="text-sm font-bold text-ink">{t('favorites')}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[11px] text-muted">{t('favoritesDescription')}</Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="rounded-lg p-1.5 text-muted hover:bg-accent/10 hover:text-ink" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {favorites.length === 0 ? (
            <p className="rounded-2xl border border-line/12 bg-panel/30 p-6 text-center text-xs text-muted">{t('favoritesEmpty')}</p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((place) => (
                <li key={`${place.name}-${place.latitude}`} className="flex items-center gap-2 rounded-xl border border-line/12 bg-panel/30 p-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-panel/60 text-base" aria-hidden="true">{flagEmoji(place.countryCode)}</span>
                  <button
                    type="button"
                    onClick={() => { selectPlace(place); }}
                    className="min-w-0 flex-1 text-start"
                  >
                    <span className="block truncate text-xs font-bold text-ink">{place.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-muted">
                      <MapPin className="h-2.5 w-2.5" />{place.country} · {place.latitude.toFixed(1)}, {place.longitude.toFixed(1)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(place)}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-red-400/10 hover:text-red-300"
                    aria-label={`Remove ${place.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
