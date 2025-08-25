// app/newarrivals/page.tsx
import { newArrivalBooks } from '@/lib/data';
import { BookGrid } from '@/components/books/book-grid';
export const metadata = { title: 'New Arrivals' };
export default function Page() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-fg mb-6">New Arrivals</h1>
      <BookGrid books={newArrivalBooks} />
    </div>
  );
}