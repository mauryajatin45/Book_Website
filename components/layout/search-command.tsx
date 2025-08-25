'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Book, Tag } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { searchBooks } from '@/lib/search';
import type { Book as BookType, Category } from '@/lib/types';

interface SearchCommandProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
}

export function SearchCommand({ isOpen, onClose, onSearch }: SearchCommandProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    books: BookType[];
    categories: Category[];
  }>({ books: [], categories: [] });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setResults({ books: [], categories: [] });
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.trim()) {
      const searchResults = searchBooks(query);
      setResults({
        books: searchResults.books.slice(0, 6),
        categories: searchResults.categories.slice(0, 3),
      });
      setSelectedIndex(0);
    } else {
      setResults({ books: [], categories: [] });
    }
  }, [query]);

  const totalResults = results.books.length + results.categories.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        onClose();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, totalResults));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + Math.max(1, totalResults)) % Math.max(1, totalResults));
        break;
      case 'Enter':
        e.preventDefault();
        if (totalResults === 0) {
          onSearch(query);
        } else if (selectedIndex < results.books.length) {
          const book = results.books[selectedIndex];
          window.location.href = `/book/${book.slug}`;
        } else {
          const categoryIndex = selectedIndex - results.books.length;
          const category = results.categories[categoryIndex];
          window.location.href = `/categories/${category.slug}`;
        }
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-mono-black/50 backdrop-blur-sm" 
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Command Panel */}
      <div className="relative w-full max-w-2xl bg-card border border-card-border rounded-lg shadow-xl">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center px-4 py-3 border-b border-border">
            <Search className="h-4 w-4 text-muted mr-3" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search books, authors, categories..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-fg placeholder-muted focus:outline-none"
              aria-label="Search"
            />
          </div>
        </form>

        {query && (
          <div className="max-h-96 overflow-y-auto">
            {totalResults === 0 ? (
              <div className="px-4 py-8 text-center">
                <div className="text-muted mb-2">No results found for "{query}"</div>
                <button
                  onClick={() => onSearch(query)}
                  className="text-sm text-fg hover:text-muted underline"
                >
                  Search all books →
                </button>
              </div>
            ) : (
              <>
                {/* Books */}
                {results.books.length > 0 && (
                  <div>
                    <div className="px-4 py-2 text-xs font-semibold text-muted uppercase tracking-wider bg-muted-bg">
                      Books
                    </div>
                    {results.books.map((book, index) => (
                      <Link
                        key={book.id}
                        href={`/book/${book.slug}`}
                        onClick={onClose}
                        className={cn(
                          'flex items-center px-4 py-3 hover:bg-muted-bg transition-colors',
                          selectedIndex === index && 'bg-muted-bg'
                        )}
                      >
                        <Book className="h-4 w-4 text-muted mr-3" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-fg truncate">{book.title}</div>
                          <div className="text-sm text-muted truncate">{book.author}</div>
                        </div>
                        <div className="text-sm font-medium text-fg">${book.price}</div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Categories */}
                {results.categories.length > 0 && (
                  <div>
                    <div className="px-4 py-2 text-xs font-semibold text-muted uppercase tracking-wider bg-muted-bg">
                      Categories
                    </div>
                    {results.categories.map((category, index) => (
                      <Link
                        key={category.id}
                        href={`/categories/${category.slug}`}
                        onClick={onClose}
                        className={cn(
                          'flex items-center px-4 py-3 hover:bg-muted-bg transition-colors',
                          selectedIndex === results.books.length + index && 'bg-muted-bg'
                        )}
                      >
                        <Tag className="h-4 w-4 text-muted mr-3" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-fg truncate">{category.name}</div>
                          <div className="text-sm text-muted truncate">{category.bookCount} books</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* View All Results */}
                <div className="border-t border-border px-4 py-3">
                  <button
                    onClick={() => onSearch(query)}
                    className="w-full text-left text-sm text-fg hover:text-muted"
                  >
                    View all results for "{query}" →
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}