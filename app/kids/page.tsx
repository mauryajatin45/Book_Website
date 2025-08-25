// app/kids/page.tsx
import { kidsBooks } from '@/lib/data';
import { BookGrid } from '@/components/books/book-grid';

export const metadata = { title: "Kids' Corner" };

export default function KidsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-fg mb-2">Kids’ Corner</h1>
      <p className="text-muted mb-6">Curated picks for Children and Young Adult readers.</p>

      <div className="mb-8">
        <h2 className="text-xl font-semibold text-fg mb-3">Staff Picks</h2>
        <BookGrid books={kidsBooks.slice(0, 12)} />
      </div>

      <div className="mt-10 text-sm text-muted">
        Reading Challenge: Finish 5 books this month and unlock a badge!
      </div>
    </div>
  );
}
