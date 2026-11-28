import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BookOpen, Database, ShieldCheck, Languages } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';

export const metadata: Metadata = {
  title: 'About Weatherverse',
  description: 'How Weatherverse sources, validates and presents global weather data — and what it does not claim.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const t = await getTranslations('about');
  const blocks = [
    { icon: Database, title: t('sourcesTitle'), text: t('sourcesText') },
    { icon: ShieldCheck, title: t('limitsTitle'), text: t('limitsText') },
    { icon: Languages, title: t('languageTitle'), text: t('languageText') },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-9">
      <SectionHeading eyebrow="Transparency" title={t('title')} description={t('intro')} />
      <div className="grid gap-4 md:grid-cols-3">
        {blocks.map(({ icon: Icon, title, text }) => (
          <div key={title} className="glass rounded-2xl p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent"><Icon className="h-5 w-5" /></span>
            <h2 className="mt-4 text-sm font-bold text-ink">{title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>
      <div className="glass mt-5 flex items-start gap-3 rounded-2xl p-5">
        <BookOpen className="h-5 w-5 shrink-0 text-accent2" />
        <p className="text-xs leading-relaxed text-muted">{t('contact')}</p>
      </div>
    </div>
  );
}
