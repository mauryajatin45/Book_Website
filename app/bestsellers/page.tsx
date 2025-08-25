'use client';

import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { BookGrid } from '@/components/books/book-grid';
import { getBestSellers } from '@/lib/search';
import type { Book } from '@/lib/types';

export default function BestsellersPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBestsellers = async () => {
      setLoading(true);
      // Simulate data loading delay
      await new Promise(resolve => setTimeout(resolve, 300));
      const bestsellers = getBestSellers(24); // Load more books for the dedicated page
      setBooks(bestsellers);
      setLoading(false);
    };

    loadBestsellers();
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
            <TrendingUp className="h-8 w-8" />
            Bestsellers
          </h1>
          <p className="text-muted text-lg">
            Discover the most popular books that readers can't put down
          </p>
        </div>

        <BookGrid books={books} loading={loading} />

        {!loading && books.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted text-lg mb-2">No bestsellers found</p>
            <p className="text-muted text-sm">Check back later for updated bestsellers</p>
          </div>
        )}
      </div>
    </div>
  );
}