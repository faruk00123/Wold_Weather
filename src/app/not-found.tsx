import Link from 'next/link';
import { Compass, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
        <Globe2 className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-bold text-ink">Location not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        This place is not in our current index. Try the global search to find any city, region or country by name.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild variant="gradient"><Link href="/"><Compass className="h-4 w-4" />World overview</Link></Button>
        <Button asChild variant="outline"><Link href="/countries">Browse countries</Link></Button>
      </div>
    </div>
  );
}
