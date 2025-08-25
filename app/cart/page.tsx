// app/cart/page.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/lib/store';
import { Button } from '@/components/ui/button';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();

  const total = getTotalPrice();
  const shipping = total > 25 ? 0 : 4.99;
  const grand = (total + shipping).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-fg mb-6">Your Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted mb-6">Your cart is empty.</p>
          <Link href="/shop"><Button variant="outline">Browse Books</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map(it => (
              <div key={it.id} className="flex items-start gap-4 border border-card-border rounded-lg p-4 bg-card">
                <div className="relative w-20 h-28 overflow-hidden rounded">
                  <Image src={it.book.coverUrl} alt={it.book.title} fill className="object-cover book-image" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/book/${it.book.slug}`} className="font-semibold hover:underline">{it.book.title}</Link>
                      <div className="text-sm text-muted">by {it.book.author}</div>
                      <div className="text-xs text-muted mt-1">Format: {it.format}</div>
                    </div>
                    <div className="font-semibold">${it.book.price}</div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <button onClick={() => updateQuantity(it.id, it.quantity - 1)} className="px-2 py-1 border rounded">−</button>
                    <span className="w-8 text-center">{it.quantity}</span>
                    <button onClick={() => updateQuantity(it.id, it.quantity + 1)} className="px-2 py-1 border rounded">+</button>

                    <button onClick={() => removeItem(it.id)} className="ml-4 text-sm underline">Remove</button>
                  </div>
                </div>
              </div>
            ))}

            <div>
              <Button variant="outline" onClick={clearCart}>Clear Cart</Button>
            </div>
          </div>

          <aside className="border border-card-border rounded-lg p-6 h-fit bg-card">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="flex justify-between text-sm mb-2">
              <span>Subtotal</span><span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between font-semibold text-fg border-t border-card-border pt-3 mt-3">
              <span>Total</span><span>${grand}</span>
            </div>

            <Link href="/checkout" className="block mt-6">
              <Button className="w-full">Proceed to Checkout</Button>
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
