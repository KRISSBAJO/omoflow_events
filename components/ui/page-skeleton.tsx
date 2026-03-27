import { Skeleton } from "./skeleton";

type PageSkeletonProps = {
  title?: string;
};

export function PageSkeleton({
  title = "Loading...",
}: PageSkeletonProps) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-6">
        <p className="text-sm text-neutral-500">{title}</p>
      </div>

      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-6 w-2/3" />

        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>

        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}