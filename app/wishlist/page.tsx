'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlistStore, useCartStore } from '@/lib/store';
import { BookCard } from '@/components/books/book-card';
import type { Book } from '@/lib/types';

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const addToCart = useCartStore((state) => state.addItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddToCart = (book: Book) => {
    addToCart(book, book.formats[0]);
  };

  const handleRemoveFromWishlist = (bookId: string) => {
    removeItem(bookId);
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
                <Heart className="h-8 w-8" />
                My Wishlist
              </h1>
              <p className="text-muted">
                {items.length === 0 
                  ? 'Your wishlist is empty' 
                  : `${items.length} ${items.length === 1 ? 'book' : 'books'} saved for later`
                }
              </p>
            </div>
            
            {items.length > 0 && (
              <Button
                variant="outline"
                onClick={clearWishlist}
                className="flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 text-muted mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-fg mb-2">Your wishlist is empty</h2>
            <p className="text-muted mb-6">
              Save books you're interested in to your wishlist and come back to them later.
            </p>
            <Link href="/shop">
              <Button>
                Browse Books
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Wishlist Items */}
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="bg-card border border-card-border rounded-lg p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Book Cover */}
                    <div className="flex-shrink-0">
                      <img
                        src={item.book.coverUrl}
                        alt={`Cover of ${item.book.title}`}
                        className="w-32 h-40 object-cover rounded-lg book-image"
                      />
                    </div>

                    {/* Book Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <Link 
                            href={`/book/${item.book.slug}`}
                            className="text-xl font-semibold text-fg hover:text-muted transition-colors"
                          >
                            {item.book.title}
                          </Link>
                          <p className="text-muted mt-1">by {item.book.author}</p>
                          
                          {/* Rating */}
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <svg
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < Math.floor(item.book.rating)
                                      ? 'fill-mono-black text-mono-black'
                                      : 'text-mono-300'
                                  }`}
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                            <span className="text-sm text-muted">({item.book.reviewCount})</span>
                          </div>

                          {/* Description */}
                          <p className="text-muted mt-3 line-clamp-2">
                            {item.book.description}
                          </p>

                          {/* Added Date */}
                          <p className="text-sm text-muted mt-3">
                            Added on {new Date(item.addedAt).toLocaleDateString()}
                          </p>
                        </div>

                        {/* Price and Actions */}
                        <div className="flex flex-col items-end gap-3">
                          <div className="text-right">
                            <div className="text-2xl font-bold text-fg">${item.book.price}</div>
                            {item.book.originalPrice && item.book.originalPrice > item.book.price && (
                              <div className="text-sm text-muted line-through">
                                ${item.book.originalPrice}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 w-full md:w-auto">
                            <Button
                              onClick={() => handleAddToCart(item.book)}
                              disabled={item.book.stock === 0}
                              className="flex items-center gap-2"
                            >
                              <ShoppingCart className="h-4 w-4" />
                              {item.book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </Button>
                            
                            <Button
                              variant="outline"
                              onClick={() => handleRemoveFromWishlist(item.book.id)}
                              className="flex items-center gap-2"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="text-center mt-12">
              <Link href="/shop">
                <Button variant="outline">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}