// app/categories/page.tsx
import Link from 'next/link';
import Image from 'next/image';
import { allCategories } from '@/lib/data';

export const metadata = { title: 'Categories' };

export default function CategoriesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-fg mb-8">Categories</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {allCategories.map(cat => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group border border-card-border rounded-lg overflow-hidden bg-card"
            aria-label={`Browse ${cat.name}`}
          >
            <div className="aspect-[4/3] relative">
              <Image src={cat.imageUrl} alt={cat.name} fill className="object-cover book-image" />
            </div>
            <div className="p-4">
              <div className="font-semibold text-fg group-hover:text-muted">{cat.name}</div>
              <div className="text-sm text-muted mt-1">{cat.bookCount} books</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
