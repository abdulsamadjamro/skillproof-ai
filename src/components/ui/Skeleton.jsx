import React from 'react';

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-[#182235] ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="surface-card rounded-xl p-5 space-y-3">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-7 w-20" />
      <Skeleton className="h-2 w-full" />
    </div>
  );
}
