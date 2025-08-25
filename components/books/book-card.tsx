'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Book } from '@/lib/types';
import { useCartStore, useWishlistStore } from '@/lib/store';
import { useState } from 'react';

interface BookCardProps {
  book: Book;
  className?: string;
  showDescription?: boolean;
}

export function BookCard({ book, className, showDescription = false }: BookCardProps) {
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(book.id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsAddingToCart(true);
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 300));
    addToCart(book, book.formats[0]);
    setIsAddingToCart(false);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inWishlist) {
      removeFromWishlist(book.id);
    } else {
      addToWishlist(book);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={cn(
          'h-3 w-3',
          i < Math.floor(rating)
            ? 'fill-mono-black text-mono-black'
            : i < rating
            ? 'fill-mono-400 text-mono-400'
            : 'text-mono-300'
        )}
      />
    ));
  };

  return (
    <div className={cn(
      'group bg-card border border-card-border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300',
      className
    )}>
      <Link href={`/book/${book.slug}`} className="block">
        {/* Image Container */}
        <div className="aspect-[3/4] relative overflow-hidden">
          <Image
            src={book.coverUrl}
            alt={`Cover of ${book.title}`}
            fill
            className="object-cover book-image"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {book.isNew && (
              <span className="px-2 py-1 text-xs font-semibold bg-mono-black text-white rounded">
                NEW
              </span>
            )}
            {book.isBestSeller && (
              <span className="px-2 py-1 text-xs font-semibold bg-mono-800 text-white rounded">
                BESTSELLER
              </span>
            )}
            {book.isOnSale && (
              <span className="px-2 py-1 text-xs font-semibold bg-mono-600 text-white rounded">
                SALE
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            className={cn(
              'absolute top-2 right-2 p-2 rounded-full transition-all duration-200',
              'opacity-0 group-hover:opacity-100 focus:opacity-100',
              inWishlist
                ? 'bg-mono-black text-white'
                : 'bg-white/90 hover:bg-white text-mono-black'
            )}
            aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={cn('h-4 w-4', inWishlist && 'fill-current')} />
          </button>

          {/* Quick Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || book.stock === 0}
            className={cn(
              'absolute bottom-2 left-2 right-2 flex items-center justify-center gap-2 px-4 py-2 bg-mono-black text-white text-sm font-medium rounded transition-all duration-200',
              'opacity-0 group-hover:opacity-100 focus:opacity-100',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isAddingToCart && 'bg-mono-600'
            )}
          >
            <ShoppingCart className="h-4 w-4" />
            {isAddingToCart ? 'Adding...' : book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-fg line-clamp-2 mb-1 group-hover:text-muted transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-muted mb-2">{book.author}</p>
          
          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {renderStars(book.rating)}
            </div>
            <span className="text-xs text-muted">({book.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold text-fg">${book.price}</span>
            {book.originalPrice && book.originalPrice > book.price && (
              <span className="text-sm text-muted line-through">${book.originalPrice}</span>
            )}
          </div>

          {/* Description */}
          {showDescription && (
            <p className="text-sm text-muted line-clamp-3 mb-3">
              {book.description}
            </p>
          )}

          {/* Formats */}
          <div className="flex flex-wrap gap-1">
            {book.formats.slice(0, 3).map((format) => (
              <span
                key={format}
                className="text-xs px-2 py-1 bg-muted-bg text-muted rounded-full"
              >
                {format}
              </span>
            ))}
            {book.formats.length > 3 && (
              <span className="text-xs px-2 py-1 text-muted">
                +{book.formats.length - 3} more
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}