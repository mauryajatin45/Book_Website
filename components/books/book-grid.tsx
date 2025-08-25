'use client';

import React from 'react';
import { BookCard } from './book-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Book } from '@/lib/types';
import { cn } from '@/lib/utils';

interface BookGridProps {
  books: Book[];
  loading?: boolean;
  showDescription?: boolean;
  className?: string;
  /** Optional: override the minimum card width in pixels (e.g., 280) */
  minWidth?: number;
}

export function BookGrid({
  books,
  loading = false,
  showDescription = false,
  className,
  minWidth,
}: BookGridProps) {
  // Shared grid classes: auto-fill responsive cards with a minimum widthw
  const gridClasses =
    'grid gap-6 [--card-min:10rem] md:[--card-min:12rem] lg:[--card-min:14rem] ' +
    'grid-cols-[repeat(auto-fill,minmax(var(--card-min),1fr))]';

  const gridStyle =
    minWidth !== undefined
      ? ({ ['--card-min' as any]: `${minWidth}px` } as React.CSSProperties)
      : undefined;

  if (loading) {
    return (
      <div className={cn(gridClasses, className)} style={gridStyle}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="aspect-[3/4] w-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted text-lg mb-2">No books found</p>
        <p className="text-muted text-sm">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className={cn(gridClasses, className)} style={gridStyle}>
      {books.map((book) => (
        <BookCard key={book.id} book={book} showDescription={showDescription} />
      ))}
    </div>
  );
}
