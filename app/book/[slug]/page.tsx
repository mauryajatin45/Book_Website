// app/book/[slug]/page.tsx
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { allBooks, getBookBySlug, getRelatedBooks } from '@/lib/data';
import { BookGrid } from '@/components/books/book-grid';
import DetailInfoClient from './detail-info.client'; // ⬅️ client sub-component

// Build-time static params for SSG
export async function generateStaticParams() {
  return allBooks.map((b) => ({ slug: b.slug }));
}

// SEO per book
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const book = getBookBySlug(params.slug);
  if (!book) return { title: 'Book not found' };
  return {
    title: `${book.title} – ${book.author}`,
    description: book.description,
    openGraph: {
      title: book.title,
      description: book.description,
      images: [book.coverUrl],
    },
  };
}

export default function BookPage({ params }: { params: { slug: string } }) {
  const book = getBookBySlug(params.slug);
  if (!book) return notFound();

  const related = getRelatedBooks(book, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Cover */}
        <div className="relative">
          <div className="aspect-[3/4] relative rounded-lg overflow-hidden border border-card-border">
            <Image
              src={book.coverUrl}
              alt={`Cover of ${book.title}`}
              fill
              className="object-cover book-image"
            />
          </div>
        </div>

        {/* Interactive info (client component) */}
        <DetailInfoClient book={book} />
      </div>

      {/* Look Inside (stub if empty) */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-fg mb-4">Look Inside</h2>
        <div className="text-muted">
          {book.samplePages?.length ? 'Preview carousel goes here.' : 'Preview coming soon.'}
        </div>
      </section>

      {/* Related */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-fg mb-4">You may also like</h2>
        <BookGrid books={related} />
      </section>
    </div>
  );
}
