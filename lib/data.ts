// lib/data.ts
import books from '@/data/books.json';
import categories from '@/data/categories.json';
import type { Book } from '@/lib/types';

export const allBooks = books as Book[];
export const allCategories = categories as Array<{
  id: string; name: string; slug: string; description: string; imageUrl: string; bookCount: number;
}>;

export function getBookBySlug(slug: string) {
  return allBooks.find(b => b.slug === slug);
}

export function getRelatedBooks(book: Book, limit = 8) {
  const set = new Set(book.categories);
  return allBooks
    .filter(b => b.id !== book.id && b.categories.some(c => set.has(c)))
    .slice(0, limit);
}

export const newArrivalBooks = allBooks.filter(b => b.isNew);
export const dealBooks       = allBooks.filter(b => b.isOnSale);
export const kidsBooks       = allBooks.filter(b => b.ageGroup === 'children' || b.ageGroup === 'young-adult');
