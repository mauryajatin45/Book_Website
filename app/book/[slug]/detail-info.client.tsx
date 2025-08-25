// app/book/[slug]/detail-info.client.tsx
'use client';

import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCartStore, useWishlistStore } from '@/lib/store';
import type { Book } from '@/lib/types';

export default function DetailInfoClient({ book }: { book: Book }) {
  const addToCart = useCartStore((s) => s.addItem);
  const { addItem: addToWishlist, removeItem, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(book.id);

  return (
    <div>
      <h1 className="text-3xl font-bold text-fg">{book.title}</h1>
      <p className="text-muted mt-1">by {book.author}</p>

      <div className="flex items-center gap-3 mt-4">
        <div className="text-2xl font-bold">${book.price}</div>
        {book.originalPrice && book.originalPrice > book.price && (
          <div className="text-muted line-through">${book.originalPrice}</div>
        )}
        {book.isOnSale && (
          <span className="px-2 py-1 text-xs bg-mono-900 text-white rounded">SALE</span>
        )}
      </div>

      <p className="text-muted mt-4">{book.description}</p>

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => addToCart(book, book.formats[0])}
          className="px-4 py-2 rounded bg-mono-black text-white flex items-center gap-2"
          aria-label="Add to cart"
        >
          <ShoppingCart className="h-4 w-4" /> Add to Cart
        </button>

        <button
          onClick={() => (inWishlist ? removeItem(book.id) : addToWishlist(book))}
          aria-pressed={inWishlist}
          className={`px-4 py-2 rounded border flex items-center gap-2 ${
            inWishlist ? 'bg-mono-black text-white' : 'bg-card text-fg'
          }`}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
          {inWishlist ? 'Wishlisted' : 'Add to Wishlist'}
        </button>
      </div>

      <ul className="mt-6 text-sm text-muted space-y-1">
        <li>
          <strong>Formats:</strong> {book.formats.join(', ')}
        </li>
        <li>
          <strong>Language:</strong> {book.language}
        </li>
        <li>
          <strong>Pages:</strong> {book.pages}
        </li>
        <li>
          <strong>ISBN:</strong> {book.isbn}
        </li>
        <li>
          <strong>Published:</strong> {book.publishedDate}
        </li>
        <li>
          <strong>Stock:</strong> {book.stock}
        </li>
      </ul>

      <div className="mt-6">
        <Link href="/shop" className="text-sm underline">
          ← Back to shop
        </Link>
      </div>
    </div>
  );
}
