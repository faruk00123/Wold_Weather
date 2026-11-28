'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ExternalLink, Film, Images, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { SceneryBundle } from '@/data/scenery';

async function fetchScenery(slug: string): Promise<SceneryBundle> {
  const response = await fetch(`/api/scenery?slug=${encodeURIComponent(slug)}`);
  if (!response.ok) throw new Error('Scenery unavailable');
  return response.json();
}

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ScenicCountryPanel({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const t = useTranslations('scenery');
  const [active, setActive] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const reduceMotion = useSyncExternalStore(subscribeMotion, getMotion, () => false);
  const { data } = useQuery({
    queryKey: ['scenery', slug],
    queryFn: () => fetchScenery(slug),
    staleTime: 6 * 60 * 60 * 1000,
    retry: 0,
  });

  const items = data?.items ?? [];
  const videos = items.filter((item) => item.kind === 'video');
  const stills = items.filter((item) => item.kind === 'image');
  const slides = stills.length ? stills : items;
  const video = !reduceMotion && !videoFailed ? videos[0] : undefined;
  const current = slides[active % Math.max(1, slides.length)] ?? video;

  const advance = useCallback(() => {
    setActive((value) => (value + 1) % Math.max(1, slides.length));
  }, [slides.length]);

  useEffect(() => {
    if (reduceMotion || video || slides.length < 2) return;
    const timer = window.setInterval(advance, 6500);
    return () => window.clearInterval(timer);
  }, [advance, reduceMotion, slides.length, video]);

  return (
    <section
      className={`glass noise relative overflow-hidden rounded-3xl ${compact ? 'h-[260px] sm:h-[300px]' : 'h-[340px] sm:h-[420px]'}`}
      aria-label={t('title')}
    >
      {video ? (
        <video
          key={video.id}
          className="scenic-media scenic-frame"
          src={video.url}
          poster={slides[0]?.thumb}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          aria-label={video.title}
        />
      ) : current ? (
        // Scenic media comes from Wikimedia Commons and may use optimised thumbnail URLs.
        <img
          key={current.id}
          className="scenic-media scenic-frame"
          src={current.thumb || current.url}
          alt={current.title}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgb(var(--accent)/0.28),transparent_60%),linear-gradient(135deg,rgb(var(--deep)),rgb(var(--panel)))]" />
      )}

      <div className="scenic-shade pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="absolute start-4 top-4 z-10 flex flex-wrap items-center gap-2">
        <Badge tone="accent" className="gap-1.5">
          {video ? <Film className="h-3 w-3" /> : <Images className="h-3 w-3" />}
          {video ? t('video') : t('landmark')}
        </Badge>
        {data?.landmarks.slice(0, 3).map((landmark) => (
          <span key={landmark} className="hidden items-center gap-1 rounded-full border border-line/15 bg-bg/55 px-2.5 py-1 text-[10px] text-muted backdrop-blur md:inline-flex">
            <MapPin className="h-3 w-3 text-accent2" />{landmark}
          </span>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
        <p className="line-clamp-2 text-sm font-bold text-ink drop-shadow-lg">{current?.title ?? t('title')}</p>
        {current && (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted">
            <span>{current.credit}</span>
            <span aria-hidden="true">·</span>
            <span>{current.license}</span>
            <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-accent hover:underline">
              {data?.source ?? 'Wikimedia Commons'}<ExternalLink className="h-2.5 w-2.5" />
            </a>
          </p>
        )}
        {slides.length > 1 && !video && (
          <div className="mt-3 flex gap-1.5" role="tablist" aria-label={t('title')}>
            {slides.slice(0, 6).map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === active % slides.length}
                aria-label={item.title}
                onClick={() => setActive(index)}
                className={`h-1.5 rounded-full transition-all ${index === active % slides.length ? 'w-6 bg-accent' : 'w-1.5 bg-line/40 hover:bg-line/70'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
