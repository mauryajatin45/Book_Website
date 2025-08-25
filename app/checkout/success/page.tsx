// app/checkout/success/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

type LastOrder = {
  orderId: string;
  subtotal: number;
  shipping: number;
  total: number;
  method: 'upi' | 'card' | 'cod';
  address: {
    fullName: string;
    email: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: Array<{
    id: string;
    title: string;
    author: string;
    format: string;
    qty: number;
    price: number;
    slug: string;
    coverUrl: string;
  }>;
};

export default function SuccessPage() {
  const [order, setOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('wiz-last-order');
      if (saved) setOrder(JSON.parse(saved));
    } catch {}
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-fg">Thank you!</h1>
        <p className="text-muted mt-1">Your order has been placed successfully.</p>

        {order ? (
          <>
            <div className="mt-4 text-sm text-muted">
              Order ID: <span className="font-mono text-fg">{order.orderId}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
              {/* Address & payment */}
              <div className="lg:col-span-2 space-y-6">
                <section className="border border-card-border rounded-lg p-6 bg-card">
                  <h2 className="text-xl font-semibold mb-3">Shipping Address</h2>
                  <div className="text-sm text-muted space-y-1">
                    <div>{order.address.fullName}</div>
                    <div>{order.address.line1}</div>
                    {order.address.line2 ? <div>{order.address.line2}</div> : null}
                    <div>
                      {order.address.city}, {order.address.state} {order.address.postalCode}
                    </div>
                    <div>{order.address.country}</div>
                    <div className="pt-2">{order.address.email}</div>
                    <div>{order.address.phone}</div>
                  </div>
                </section>

                <section className="border border-card-border rounded-lg p-6 bg-card">
                  <h2 className="text-xl font-semibold mb-3">Items</h2>
                  <ul className="divide-y divide-card-border">
                    {order.items.map((it) => (
                      <li key={it.id} className="py-3 flex items-center gap-4">
                        <div className="relative w-14 h-20 overflow-hidden rounded border border-card-border">
                          <Image
                            src={it.coverUrl}
                            alt={it.title}
                            fill
                            className="object-cover book-image"
                          />
                        </div>
                        <div className="flex-1">
                          <Link href={`/book/${it.slug}`} className="underline">
                            {it.title}
                          </Link>
                          <div className="text-xs text-muted">
                            {it.author} • {it.format} • Qty {it.qty}
                          </div>
                        </div>
                        <div className="text-sm font-semibold">
                          ${(it.price * it.qty).toFixed(2)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* Summary */}
              <aside className="border border-card-border rounded-lg p-6 h-fit bg-card">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                <div className="flex justify-between text-sm mb-2">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Shipping</span>
                  <span>{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-semibold text-fg border-t border-card-border pt-3 mt-3">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
                <div className="text-sm text-muted mt-2">
                  Payment: {order.method === 'upi' ? 'UPI' : order.method === 'card' ? 'Card' : 'Cash on Delivery'}
                </div>

                <div className="mt-6 space-y-2">
                  <Link href="/shop">
                    <Button className="w-full">Continue Shopping</Button>
                  </Link>
                  <Link href="/account">
                    <Button variant="outline" className="w-full">
                      View in My Account
                    </Button>
                  </Link>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="mt-6">
            <p className="text-muted">
              We couldn’t find order details in this session, but your order was placed. You can
              keep browsing or head to your account later.
            </p>
            <div className="mt-6">
              <Link href="/shop">
                <Button variant="outline">Back to Shop</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
