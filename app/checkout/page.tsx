// app/checkout/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store';
import { Button } from '@/components/ui/button';

type ShippingAddress = {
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

type PaymentMethod = 'upi' | 'card' | 'cod';

type CardDetails = {
  cardholder: string;
  number: string;
  expiry: string;
  cvc: string;
};

type UpiDetails = {
  upiId: string; // e.g., name@bank
};

const FREE_SHIPPING_THRESHOLD = 25; // keep aligned with Cart
const FLAT_SHIPPING = 4.99;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  // Steps: 0 = Shipping, 1 = Payment, 2 = Review
  const [step, setStep] = useState<0 | 1 | 2>(0);

  // Shipping state
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: '',
    email: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  // Payment state
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [card, setCard] = useState<CardDetails>({
    cardholder: '',
    number: '',
    expiry: '',
    cvc: '',
  });
  const [upi, setUpi] = useState<UpiDetails>({ upiId: '' });

  // Persist form state during navigation/refresh
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem('checkout-data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.address) setAddress(parsed.address);
        if (parsed.method) setMethod(parsed.method);
        if (parsed.card) setCard(parsed.card);
        if (parsed.upi) setUpi(parsed.upi);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const payload = { address, method, card, upi };
    localStorage.setItem('checkout-data', JSON.stringify(payload));
  }, [mounted, address, method, card, upi]);

  const subtotal = useMemo(() => getTotalPrice(), [getTotalPrice, items]);
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : FLAT_SHIPPING;
  const total = +(subtotal + shipping).toFixed(2);

  // Guard: empty cart
  if (mounted && items.length === 0 && step !== 2) {
    return (
      <div className="min-h-screen bg-bg">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
          <h1 className="text-3xl font-bold text-fg mb-3">Your cart is empty</h1>
          <p className="text-muted mb-6">Add some books before checking out.</p>
          <Link href="/shop">
            <Button variant="outline">Browse Books</Button>
          </Link>
        </div>
      </div>
    );
  }

  // ---- Validation helpers ----
  const required = (s?: string) => (s ?? '').trim().length > 0;
  const emailOk = (s?: string) => !!s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const phoneOk = (s?: string) => !!s && /^[0-9+\-\s()]{7,}$/.test(s);
  const pincodeOk = (s?: string) => !!s && /^[0-9]{4,10}$/.test(s);

  function validateShipping(): string[] {
    const errs: string[] = [];
    if (!required(address.fullName)) errs.push('Full name is required.');
    if (!emailOk(address.email)) errs.push('Enter a valid email.');
    if (!phoneOk(address.phone)) errs.push('Enter a valid phone number.');
    if (!required(address.line1)) errs.push('Address line 1 is required.');
    if (!required(address.city)) errs.push('City is required.');
    if (!required(address.state)) errs.push('State is required.');
    if (!pincodeOk(address.postalCode)) errs.push('Enter a valid postal code.');
    if (!required(address.country)) errs.push('Country is required.');
    return errs;
  }

  function validatePayment(): string[] {
    const errs: string[] = [];
    if (method === 'upi') {
      if (!upi.upiId || !/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upi.upiId)) {
        errs.push('Enter a valid UPI ID (e.g., name@bank).');
      }
    }
    if (method === 'card') {
      if (!required(card.cardholder)) errs.push('Cardholder name is required.');
      if (!/^\d{12,19}$/.test(card.number.replace(/\s+/g, ''))) errs.push('Enter a valid card number.');
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) errs.push('Enter expiry as MM/YY.');
      if (!/^\d{3,4}$/.test(card.cvc)) errs.push('Enter a valid CVC.');
    }
    return errs;
  }

  // ---- Actions ----
  const [errors, setErrors] = useState<string[]>([]);
  const [placing, setPlacing] = useState(false);

  function goNextFromShipping() {
    const errs = validateShipping();
    setErrors(errs);
    if (errs.length === 0) setStep(1);
  }

  function goNextFromPayment() {
    const errs = validatePayment();
    setErrors(errs);
    if (errs.length === 0) setStep(2);
  }

  async function placeOrder() {
    setErrors([]);
    setPlacing(true);

    // Simulate an API call
    await new Promise((r) => setTimeout(r, 700));

    // Build an order snapshot for the success page
    const orderId = 'WIZ-' + Date.now().toString().slice(-8);
    const orderSnapshot = {
      orderId,
      address,
      method,
      subtotal: +subtotal.toFixed(2),
      shipping: +shipping.toFixed(2),
      total,
      items: items.map((it) => ({
        id: it.id,
        title: it.book.title,
        author: it.book.author,
        format: it.format,
        qty: it.quantity,
        price: it.book.price,
        slug: it.book.slug,
        coverUrl: it.book.coverUrl,
      })),
    };

    try {
      sessionStorage.setItem('wiz-last-order', JSON.stringify(orderSnapshot));
    } catch {}

    clearCart();
    setPlacing(false);
    router.push(`/checkout/success?order=${orderId}`);
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Steps header */}
        <h1 className="text-3xl font-bold text-fg mb-2">Checkout</h1>
        <Stepper current={step} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
          {/* Left pane: forms */}
          <div className="lg:col-span-2 space-y-6">
            {step === 0 && (
              <section className="border border-card-border rounded-lg p-6 bg-card">
                <h2 className="text-xl font-semibold text-fg mb-4">Shipping Address</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Full Name" required>
                    <input
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <Field label="Email" required>
                    <input
                      type="email"
                      value={address.email}
                      onChange={(e) => setAddress({ ...address, email: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <Field label="Phone" required>
                    <input
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field label="Address Line 1" required>
                      <input
                        value={address.line1}
                        onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                        className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field label="Address Line 2 (optional)">
                      <input
                        value={address.line2}
                        onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                        className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                      />
                    </Field>
                  </div>

                  <Field label="City" required>
                    <input
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <Field label="State" required>
                    <input
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <Field label="Postal Code" required>
                    <input
                      value={address.postalCode}
                      onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>

                  <Field label="Country" required>
                    <input
                      value={address.country}
                      onChange={(e) => setAddress({ ...address, country: e.target.value })}
                      className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                    />
                  </Field>
                </div>

                {errors.length > 0 && (
                  <ErrorList title="Please fix the following:" items={errors} className="mt-4" />
                )}

                <div className="mt-6 flex items-center justify-between">
                  <Link href="/cart" className="text-sm underline">
                    ← Back to cart
                  </Link>
                  <Button onClick={goNextFromShipping}>Continue to Payment</Button>
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="border border-card-border rounded-lg p-6 bg-card">
                <h2 className="text-xl font-semibold text-fg mb-4">Payment</h2>

                <fieldset className="space-y-3">
                  <legend className="text-sm text-muted mb-2">Select a payment method</legend>

                  <Radio
                    name="pay"
                    checked={method === 'upi'}
                    onChange={() => setMethod('upi')}
                    label="UPI"
                    description="Pay securely with your UPI ID"
                  />
                  {method === 'upi' && (
                    <div className="pl-6">
                      <input
                        placeholder="name@bank"
                        value={upi.upiId}
                        onChange={(e) => setUpi({ upiId: e.target.value })}
                        className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                      />
                    </div>
                  )}

                  <Radio
                    name="pay"
                    checked={method === 'card'}
                    onChange={() => setMethod('card')}
                    label="Credit/Debit Card"
                    description="We do a mock authorization (no real charge)"
                  />
                  {method === 'card' && (
                    <div className="pl-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <Field label="Cardholder Name" required>
                          <input
                            value={card.cardholder}
                            onChange={(e) => setCard({ ...card, cardholder: e.target.value })}
                            className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                          />
                        </Field>
                      </div>
                      <Field label="Card Number" required>
                        <input
                          inputMode="numeric"
                          placeholder="4111 1111 1111 1111"
                          value={card.number}
                          onChange={(e) => setCard({ ...card, number: e.target.value })}
                          className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="Expiry (MM/YY)" required>
                          <input
                            placeholder="08/28"
                            value={card.expiry}
                            onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                            className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                          />
                        </Field>
                        <Field label="CVC" required>
                          <input
                            inputMode="numeric"
                            placeholder="123"
                            value={card.cvc}
                            onChange={(e) => setCard({ ...card, cvc: e.target.value })}
                            className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                          />
                        </Field>
                      </div>
                    </div>
                  )}

                  <Radio
                    name="pay"
                    checked={method === 'cod'}
                    onChange={() => setMethod('cod')}
                    label="Cash on Delivery"
                    description="Pay when the order arrives"
                  />
                </fieldset>

                {errors.length > 0 && (
                  <ErrorList title="Payment issues:" items={errors} className="mt-4" />
                )}

                <div className="mt-6 flex items-center justify-between">
                  <Button variant="outline" onClick={() => setStep(0)}>
                    ← Back to Shipping
                  </Button>
                  <Button onClick={goNextFromPayment}>Review Order</Button>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="border border-card-border rounded-lg p-6 bg-card">
                <h2 className="text-xl font-semibold text-fg mb-4">Review & Place Order</h2>

                {/* Address summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-card-border rounded p-4">
                    <h3 className="font-semibold mb-2">Shipping Address</h3>
                    <div className="text-sm text-muted space-y-1">
                      <div>{address.fullName}</div>
                      <div>{address.line1}</div>
                      {address.line2 ? <div>{address.line2}</div> : null}
                      <div>
                        {address.city}, {address.state} {address.postalCode}
                      </div>
                      <div>{address.country}</div>
                      <div className="pt-2">{address.email}</div>
                      <div>{address.phone}</div>
                    </div>
                    <Button variant="outline" className="mt-3" onClick={() => setStep(0)}>
                      Edit
                    </Button>
                  </div>

                  <div className="border border-card-border rounded p-4">
                    <h3 className="font-semibold mb-2">Payment</h3>
                    <div className="text-sm text-muted">
                      {method === 'upi' && <>UPI • {upi.upiId || '—'}</>}
                      {method === 'card' && (
                        <>
                          Card ••••{' '}
                          {card.number ? card.number.replace(/\s+/g, '').slice(-4) : '—'}
                        </>
                      )}
                      {method === 'cod' && <>Cash on Delivery</>}
                    </div>
                    <Button variant="outline" className="mt-3" onClick={() => setStep(1)}>
                      Edit
                    </Button>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Items</h3>
                  <ul className="divide-y divide-card-border">
                    {items.map((it) => (
                      <li key={it.id} className="py-3 flex items-center justify-between">
                        <div className="text-sm">
                          <Link href={`/book/${it.book.slug}`} className="underline">
                            {it.book.title}
                          </Link>{' '}
                          <span className="text-muted">× {it.quantity}</span>
                          <div className="text-xs text-muted">Format: {it.format}</div>
                        </div>
                        <div className="text-sm font-semibold">${(it.book.price * it.quantity).toFixed(2)}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Place order */}
                <div className="mt-6 flex items-center justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    ← Back to Payment
                  </Button>
                  <Button onClick={placeOrder} disabled={placing}>
                    {placing ? 'Placing…' : 'Place Order'}
                  </Button>
                </div>
              </section>
            )}
          </div>

          {/* Right pane: summary */}
          <aside className="border border-card-border rounded-lg p-6 h-fit bg-card">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between font-semibold text-fg border-t border-card-border pt-3 mt-3">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {subtotal < FREE_SHIPPING_THRESHOLD && subtotal > 0 ? (
              <div className="text-xs text-muted mt-2">
                Spend ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for free shipping.
              </div>
            ) : null}

            <div className="mt-6">
              {step === 0 && (
                <Button className="w-full" onClick={goNextFromShipping}>
                  Continue to Payment
                </Button>
              )}
              {step === 1 && (
                <Button className="w-full" onClick={goNextFromPayment}>
                  Review Order
                </Button>
              )}
              {step === 2 && (
                <Button className="w-full" onClick={placeOrder} disabled={placing}>
                  {placing ? 'Placing…' : 'Place Order'}
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// ---- UI helpers ----

function Stepper({ current }: { current: 0 | 1 | 2 }) {
  const steps = ['Shipping', 'Payment', 'Review'] as const;
  return (
    <ol className="grid grid-cols-3 gap-2 text-sm">
      {steps.map((label, i) => {
        const idx = i as 0 | 1 | 2;
        const active = current === idx;
        const done = current > idx;
        return (
          <li
            key={label}
            className={`flex items-center justify-center rounded border border-card-border px-3 py-2
              ${active ? 'bg-mono-black text-white' : done ? 'bg-mono-100' : 'bg-card text-fg'}`}
            aria-current={active ? 'step' : undefined}
          >
            <span className="font-medium">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm text-fg mb-1">
        {label} {required && <span className="text-mono-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function Radio({
  name,
  checked,
  onChange,
  label,
  description,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex items-start gap-3 border border-card-border rounded px-4 py-3 bg-card cursor-pointer">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="mt-1"
        aria-checked={checked}
      />
      <div>
        <div className="font-semibold">{label}</div>
        {description && <div className="text-sm text-muted">{description}</div>}
      </div>
    </label>
  );
}

function ErrorList({
  title,
  items,
  className,
}: {
  title: string;
  items: string[];
  className?: string;
}) {
  return (
    <div className={`border border-red-300 rounded p-3 ${className ?? ''}`}>
      <div className="text-sm font-semibold text-fg mb-2">{title}</div>
      <ul className="list-disc pl-5 text-sm text-muted">
        {items.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </div>
  );
}
