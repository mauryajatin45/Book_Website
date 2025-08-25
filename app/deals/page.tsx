
// app/deals/page.tsx
import { dealBooks } from '@/lib/data';
import { BookGrid } from '@/components/books/book-grid';
export const metadata = { title: 'Deals' };
export default function Page() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-fg mb-6">Deals</h1>
      <BookGrid books={dealBooks} />
    </div>
  );
}
