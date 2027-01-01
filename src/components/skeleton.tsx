import type { HTMLAttributes } from "react";

type SkeletonProps = HTMLAttributes<HTMLDivElement>;

export function SkeletonBlock({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-xl ${className}`}
      {...props}
    />
  );
}

/** 与 CampusSummer 首页卡片比例相匹配的路由加载占位。 */
export function ArchivePageSkeleton() {
  return (
    <div
      role="status"
      aria-label="正在加载页面"
      aria-busy="true"
      className="mx-auto w-full max-w-[1240px] px-6 py-6"
    >
      <span className="sr-only">正在加载页面…</span>

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-surface p-6">
            <SkeletonBlock className="h-6 w-36 rounded-full" />
            <SkeletonBlock className="mt-5 h-9 w-4/5 max-w-lg" />
            <SkeletonBlock className="mt-3 h-4 w-full max-w-xl" />
            <SkeletonBlock className="mt-2 h-4 w-2/3 max-w-md" />
            <div className="mt-6 flex gap-3">
              <SkeletonBlock className="h-10 w-36 rounded-xl" />
              <SkeletonBlock className="h-10 w-10 rounded-xl" />
            </div>
          </section>
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <SkeletonBlock key={index} className="h-12 rounded-xl" />
            ))}
          </div>
        </div>
        <SkeletonBlock className="min-h-[240px] rounded-2xl" />
      </div>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonBlock className="h-6 w-28" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <article key={index} className="overflow-hidden rounded-[14px] border border-line bg-surface">
              <SkeletonBlock className="aspect-[16/10] rounded-none" />
              <div className="space-y-3 px-3 py-3">
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-3 w-1/2" />
                <div className="flex gap-2">
                  <SkeletonBlock className="h-5 w-12 rounded-md" />
                  <SkeletonBlock className="h-5 w-16 rounded-md" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonBlock className="h-6 w-28" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <article key={index} className="overflow-hidden rounded-[14px] border border-line bg-surface">
              <SkeletonBlock className="aspect-[16/10] rounded-none" />
              <div className="space-y-3 px-3 py-3">
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-3 w-1/2" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
