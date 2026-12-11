import React from 'react';

export const SkeletonBlock = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-maroon-200/50 ${className}`} />
);

export const LandingPageSkeleton = () => (
  <div className="min-h-screen poster-canvas py-12 px-4 sm:px-6 lg:px-8">
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex justify-center gap-8">
        <SkeletonBlock className="h-14 w-36" />
        <SkeletonBlock className="h-14 w-36" />
      </div>
      <div className="flex flex-col items-center space-y-4">
        <SkeletonBlock className="h-5 w-52" />
        <SkeletonBlock className="h-20 w-80 sm:w-[480px]" />
        <SkeletonBlock className="h-8 w-72" />
        <SkeletonBlock className="h-12 w-64 rounded-full" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {[1, 2, 3, 4].map((n) => (
          <SkeletonBlock key={n} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        {[1, 2, 3].map((n) => (
          <SkeletonBlock key={n} className="h-44 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 6 }) => (
  <div className="space-y-3 p-4">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="flex items-center gap-4">
        <SkeletonBlock className="h-10 w-1/4" />
        <SkeletonBlock className="h-10 w-1/5" />
        <SkeletonBlock className="h-10 w-1/5" />
        <SkeletonBlock className="h-10 w-1/4" />
      </div>
    ))}
  </div>
);
