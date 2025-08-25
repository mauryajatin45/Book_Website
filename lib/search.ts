import Fuse from 'fuse.js';
import type { Book, Category, SearchResult } from './types';
import booksData from '../data/books.json';
import categoriesData from '../data/categories.json';

const books: Book[] = booksData as Book[];
const categories: Category[] = categoriesData as Category[];

const bookFuse = new Fuse(books, {
  keys: [
    { name: 'title', weight: 0.4 },
    { name: 'author', weight: 0.3 },
    { name: 'categories', weight: 0.2 },
    { name: 'tags', weight: 0.1 },
  ],
  threshold: 0.3,
  includeScore: true,
});

const categoryFuse = new Fuse(categories, {
  keys: ['name', 'description'],
  threshold: 0.4,
  includeScore: true,
});

export function searchBooks(query: string): SearchResult {
  if (!query.trim()) {
    return {
      books: books.slice(0, 12),
      categories: categories.slice(0, 6),
      total: books.length,
      query,
    };
  }

  const bookResults = bookFuse.search(query);
  const categoryResults = categoryFuse.search(query);

  const foundBooks = bookResults.map((result) => result.item);
  const foundCategories = categoryResults.map((result) => result.item);

  return {
    books: foundBooks,
    categories: foundCategories,
    total: foundBooks.length,
    query,
  };
}

export function getBooksByCategory(categoryId: string, limit = 10): Book[] {
  return books
    .filter((book) => book.categories.includes(categoryId))
    .slice(0, limit);
}

export function getRelatedBooks(book: Book, limit = 6): Book[] {
  const related = books.filter(
    (b) =>
      b.id !== book.id &&
      (b.categories.some((cat) => book.categories.includes(cat)) ||
        b.author === book.author)
  );

  return related.slice(0, limit);
}

export function getBestSellers(limit = 12): Book[] {
  return books.filter((book) => book.isBestSeller).slice(0, limit);
}

export function getNewArrivals(limit = 12): Book[] {
  return books.filter((book) => book.isNew).slice(0, limit);
}

export function getDeals(limit = 12): Book[] {
  return books.filter((book) => book.isOnSale).slice(0, limit);
}

export function getBooksByAgeGroup(ageGroup: Book['ageGroup'], limit = 12): Book[] {
  return books
    .filter((book) => book.ageGroup === ageGroup)
    .slice(0, limit);
}

export function filterAndSortBooks(
  searchQuery: string,
  filters: any,
  sortBy: string,
  offset = 0,
  limit = 12
): { books: Book[]; total: number } {
  let filteredBooks = books;

  // Apply search query
  if (searchQuery.trim()) {
    const searchResults = searchBooks(searchQuery);
    filteredBooks = searchResults.books;
  }

  // Apply filters
  if (filters.categories.length > 0) {
    filteredBooks = filteredBooks.filter((book) =>
      book.categories.some((cat) => filters.categories.includes(cat))
    );
  }

  if (filters.ageGroups.length > 0) {
    filteredBooks = filteredBooks.filter((book) =>
      filters.ageGroups.includes(book.ageGroup)
    );
  }

  if (filters.languages.length > 0) {
    filteredBooks = filteredBooks.filter((book) =>
      filters.languages.includes(book.language)
    );
  }

  if (filters.formats.length > 0) {
    filteredBooks = filteredBooks.filter((book) =>
      book.formats.some((format) => filters.formats.includes(format))
    );
  }

  // Price range filter
  const [minPrice, maxPrice] = filters.priceRange;
  filteredBooks = filteredBooks.filter(
    (book) => book.price >= minPrice && book.price <= maxPrice
  );

  // Rating filter
  if (filters.rating > 0) {
    filteredBooks = filteredBooks.filter((book) => book.rating >= filters.rating);
  }

  // Availability filter
  if (filters.availability === 'in-stock') {
    filteredBooks = filteredBooks.filter((book) => book.stock > 0);
  }

  // Sort books
  filteredBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'newest':
        return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
      case 'rating':
        return b.rating - a.rating;
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0; // relevance (maintain search order)
    }
  });

  const total = filteredBooks.length;
  const paginatedBooks = filteredBooks.slice(offset, offset + limit);

  return { books: paginatedBooks, total };
}