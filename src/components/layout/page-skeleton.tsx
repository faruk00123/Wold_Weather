import { Skeleton } from '@/components/ui/skeleton';

export default function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-9">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="flex gap-3 pt-4"><Skeleton className="h-12 w-40" /><Skeleton className="h-12 w-40" /></div>
        </div>
        <Skeleton className="h-[440px] w-full rounded-[28px]" />
      </div>
    </div>
  );
}
