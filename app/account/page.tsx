// app/account/account.client.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/lib/store';

type OrderItem = {
  id: string;
  title: string;
  author: string;
  format: string;
  qty: number;
  price: number;
  slug: string;
  coverUrl: string;
};

type Order = {
  orderId: string;
  subtotal: number;
  shipping: number;
  total: number;
  method: 'upi' | 'card' | 'cod';
  date?: string; // ISO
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
  items: OrderItem[];
};

type ShippingAddress = Order['address'];

const ORDER_HISTORY_KEY = 'wiz-order-history';     // array of Order
const LAST_ORDER_KEY = 'wiz-last-order';           // single Order (checkout success)
const CHECKOUT_DATA_KEY = 'checkout-data';         // persist shipping/payment form
const SETTINGS_KEY = 'wiz-settings';               // mock preferences

type Settings = {
  emailUpdates: boolean;
  smsUpdates: boolean;
};

const defaultSettings: Settings = {
  emailUpdates: true,
  smsUpdates: false,
};

type TabKey = 'overview' | 'orders' | 'addresses' | 'rewards' | 'settings';

export default function AccountClient() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [mounted, setMounted] = useState(false);

  // --- Wishlist count from Zustand (persisted) ---
  const wishlistCount = useWishlistStore((s) => s.items.length);

  // --- Orders (history stored locally) ---
  const [orders, setOrders] = useState<Order[]>([]);

  // --- Address (from checkout-data) ---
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
  const [editingAddress, setEditingAddress] = useState(false);

  // --- Settings (mock) ---
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    setMounted(true);

    // 1) Load order history
    try {
      const raw = localStorage.getItem(ORDER_HISTORY_KEY);
      const parsed: Order[] = raw ? JSON.parse(raw) : [];

      // 2) Also import last order from sessionStorage (from /checkout/success)
      const last = sessionStorage.getItem(LAST_ORDER_KEY);
      if (last) {
        const o: Order = JSON.parse(last);
        // stamp date if missing
        if (!o.date) o.date = new Date().toISOString();
        const exists = parsed.some((p) => p.orderId === o.orderId);
        const merged = exists ? parsed : [o, ...parsed];
        setOrders(merged);
        localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(merged));
      } else {
        setOrders(parsed);
      }
    } catch {
      // ignore read errors
    }

    // 3) Load address from checkout-data
    try {
      const cd = localStorage.getItem(CHECKOUT_DATA_KEY);
      if (cd) {
        const parsed = JSON.parse(cd);
        if (parsed.address) setAddress(parsed.address);
      }
    } catch {}

    // 4) Load settings
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      setSettings(raw ? JSON.parse(raw) : defaultSettings);
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const totalItemsOrdered = useMemo(
    () => orders.reduce((sum, o) => sum + o.items.reduce((s, it) => s + it.qty, 0), 0),
    [orders]
  );

  const rewardsLevel = useMemo(() => {
    // Simple tiers: 0 = New, 1 = Bronze (≥5 items), 2 = Silver (≥15), 3 = Gold (≥30)
    if (totalItemsOrdered >= 30) return { tier: 'Gold', nextAt: null as number | null, base: 30 };
    if (totalItemsOrdered >= 15) return { tier: 'Silver', nextAt: 30, base: 15 };
    if (totalItemsOrdered >= 5) return { tier: 'Bronze', nextAt: 15, base: 5 };
    return { tier: 'New', nextAt: 5, base: 0 };
  }, [totalItemsOrdered]);

  function saveAddress() {
    try {
      // write back to checkout-data (keeping payment section if present)
      const raw = localStorage.getItem(CHECKOUT_DATA_KEY);
      const prev = raw ? JSON.parse(raw) : {};
      const payload = { ...prev, address };
      localStorage.setItem(CHECKOUT_DATA_KEY, JSON.stringify(payload));
      setEditingAddress(false);
    } catch {}
  }

  function saveSettings(next: Settings) {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-fg mb-6">My Account</h1>

        {/* Tabs */}
        <nav className="flex gap-2 flex-wrap mb-8">
          <TabButton current={tab} setTab={setTab} id="overview" label="Overview" />
          <TabButton current={tab} setTab={setTab} id="orders" label="Orders" />
          <TabButton current={tab} setTab={setTab} id="addresses" label="Addresses" />
          <TabButton current={tab} setTab={setTab} id="rewards" label="Rewards & Badges" />
          <TabButton current={tab} setTab={setTab} id="settings" label="Settings" />
        </nav>

        {/* Content */}
        {tab === 'overview' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Profile summary */}
            <Card>
              <h2 className="font-semibold mb-1">Profile</h2>
              <div className="text-sm text-muted">
                Signed in as: <span className="text-fg">Guest</span>
              </div>
              <div className="text-xs text-muted mt-1">Auth connection coming later.</div>
            </Card>

            {/* Quick stats */}
            <Card>
              <h2 className="font-semibold mb-3">Quick Stats</h2>
              <ul className="text-sm text-muted space-y-1">
                <li>
                  Orders: <span className="text-fg font-medium">{orders.length}</span>
                </li>
                <li>
                  Items ordered:{' '}
                  <span className="text-fg font-medium">{totalItemsOrdered}</span>
                </li>
                <li>
                  Wishlist:{' '}
                  <span className="text-fg font-medium">{mounted ? wishlistCount : '—'}</span>
                </li>
              </ul>
            </Card>

            {/* Shortcuts */}
            <Card>
              <h2 className="font-semibold mb-3">Shortcuts</h2>
              <div className="flex flex-col gap-2 text-sm">
                <Link className="underline" href="/shop">
                  Browse books →
                </Link>
                <Link className="underline" href="/wishlist">
                  Open wishlist →
                </Link>
                <Link className="underline" href="/cart">
                  Go to cart →
                </Link>
              </div>
            </Card>

            {/* Recent orders preview */}
            <div className="md:col-span-3">
              <Card>
                <h2 className="font-semibold mb-3">Recent Orders</h2>
                {orders.length === 0 ? (
                  <div className="text-sm text-muted">No orders yet.</div>
                ) : (
                  <OrderList orders={orders.slice(0, 3)} compact />
                )}
                <div className="mt-4">
                  <Button variant="outline" onClick={() => setTab('orders')}>
                    View all orders
                  </Button>
                </div>
              </Card>
            </div>
          </section>
        )}

        {tab === 'orders' && (
          <section>
            <Card>
              <h2 className="font-semibold mb-3">Orders</h2>
              {orders.length === 0 ? (
                <div className="text-sm text-muted">No orders yet.</div>
              ) : (
                <OrderList orders={orders} />
              )}
            </Card>
          </section>
        )}

        {tab === 'addresses' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Primary Shipping Address</h2>
                {!editingAddress ? (
                  <Button variant="outline" onClick={() => setEditingAddress(true)}>
                    Edit
                  </Button>
                ) : null}
              </div>

              {!editingAddress ? (
                <div className="text-sm text-muted mt-3 space-y-1">
                  <div>{address.fullName || '—'}</div>
                  <div>{address.line1 || '—'}</div>
                  {address.line2 ? <div>{address.line2}</div> : null}
                  <div>
                    {(address.city || '—')}, {(address.state || '—')}{' '}
                    {(address.postalCode || '')}
                  </div>
                  <div>{address.country || '—'}</div>
                  {(address.email || address.phone) && (
                    <div className="pt-2">
                      {address.email} {address.phone ? '• ' + address.phone : ''}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {([
                    ['Full Name', 'fullName'],
                    ['Email', 'email'],
                    ['Phone', 'phone'],
                    ['Address Line 1', 'line1'],
                    ['Address Line 2 (optional)', 'line2'],
                    ['City', 'city'],
                    ['State', 'state'],
                    ['Postal Code', 'postalCode'],
                    ['Country', 'country'],
                  ] as const).map(([label, key]) => (
                    <div key={key} className={['line2'].includes(key) ? 'sm:col-span-2' : ''}>
                      <label className="block text-sm text-fg mb-1">{label}</label>
                      <input
                        value={(address as any)[key] ?? ''}
                        onChange={(e) =>
                          setAddress({ ...address, [key]: e.target.value } as ShippingAddress)
                        }
                        className="w-full bg-white text-black border border-card-border rounded px-3 py-2"
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <Button onClick={saveAddress}>Save</Button>
                    <Button variant="outline" onClick={() => setEditingAddress(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            <Card>
              <h2 className="font-semibold mb-3">Notes</h2>
              <div className="text-sm text-muted">
                Address is stored locally (browser only) until you connect real authentication and a
                backend.
              </div>
            </Card>
          </section>
        )}

        {tab === 'rewards' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <h2 className="font-semibold mb-3">Progress</h2>
              <div className="text-sm text-muted">
                Items ordered: <span className="text-fg font-medium">{totalItemsOrdered}</span>
              </div>
              <div className="mt-3 h-3 w-full rounded bg-muted-bg overflow-hidden border border-card-border">
                <div
                  className="h-full bg-mono-black transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      rewardsLevel.nextAt
                        ? ((totalItemsOrdered - rewardsLevel.base) /
                            (rewardsLevel.nextAt - rewardsLevel.base)) *
                            100
                        : 100
                    ).toFixed(0)}%`,
                  }}
                />
              </div>
              <div className="text-xs text-muted mt-2">
                Tier: <span className="text-fg font-medium">{rewardsLevel.tier}</span>
                {rewardsLevel.nextAt
                  ? ` — ${Math.max(
                      0,
                      rewardsLevel.nextAt - totalItemsOrdered
                    )} items to ${
                      rewardsLevel.nextAt === 5
                        ? 'Bronze'
                        : rewardsLevel.nextAt === 15
                        ? 'Silver'
                        : 'Gold'
                    }`
                  : ' — Top tier reached 🎉'}
              </div>
            </Card>

            <Card>
              <h2 className="font-semibold mb-3">Badges</h2>
              <div className="flex flex-wrap gap-2">
                <Badge label="First Order" active={orders.length > 0} />
                <Badge label="Five Books" active={totalItemsOrdered >= 5} />
                <Badge label="Speed Reader" active={totalItemsOrdered >= 10} />
                <Badge label="Collector" active={totalItemsOrdered >= 20} />
              </div>
            </Card>
          </section>
        )}

        {tab === 'settings' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="font-semibold mb-3">Preferences</h2>
              <label className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={settings.emailUpdates}
                  onChange={(e) => saveSettings({ ...settings, emailUpdates: e.target.checked })}
                />
                <span className="text-sm">Email updates (new arrivals, deals)</span>
              </label>
              <label className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={settings.smsUpdates}
                  onChange={(e) => saveSettings({ ...settings, smsUpdates: e.target.checked })}
                />
                <span className="text-sm">SMS updates (order status)</span>
              </label>
              <div className="text-xs text-muted mt-2">
                Settings are saved on this device (mock). Hook into your real user profile later.
              </div>
            </Card>

            <Card>
              <h2 className="font-semibold mb-3">Danger Zone</h2>
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm('Clear local account data (orders, address, settings)?')) {
                    try {
                      localStorage.removeItem(ORDER_HISTORY_KEY);
                      localStorage.removeItem(CHECKOUT_DATA_KEY);
                      localStorage.removeItem(SETTINGS_KEY);
                      setOrders([]);
                      setAddress({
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
                      setSettings(defaultSettings);
                    } catch {}
                  }
                }}
              >
                Clear local data
              </Button>
              <div className="text-xs text-muted mt-2">
                This only affects your browser’s local storage.
              </div>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}

/* ====================== Small UI helpers ====================== */

function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`border border-card-border rounded-lg p-5 bg-card ${className ?? ''}`}>
      {children}
    </section>
  );
}

function TabButton({
  id,
  label,
  current,
  setTab,
}: {
  id: TabKey;
  label: string;
  current: TabKey;
  setTab: (k: TabKey) => void;
}) {
  const active = current === id;
  return (
    <button
      onClick={() => setTab(id)}
      className={`px-3 py-1.5 rounded border text-sm
      ${active ? 'bg-mono-black text-white' : 'bg-card text-fg border-card-border hover:bg-mono-100/20'}`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

function OrderList({ orders, compact = false }: { orders: Order[]; compact?: boolean }) {
  return (
    <div className="divide-y divide-card-border">
      {orders.map((o) => (
        <div key={o.orderId} className="py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="text-sm text-muted">
              <span className="text-fg font-medium">Order {o.orderId}</span>{' '}
              • {o.date ? new Date(o.date).toDateString() : '—'} •{' '}
              {o.items.reduce((s, it) => s + it.qty, 0)} items • ${o.total.toFixed(2)} •{' '}
              {o.method === 'upi' ? 'UPI' : o.method === 'card' ? 'Card' : 'COD'}
            </div>
            <div className="flex items-center gap-2">
              <Link href="/shop" className="text-sm underline">
                Reorder
              </Link>
            </div>
          </div>

          {!compact && (
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {o.items.map((it) => (
                <li
                  key={it.id}
                  className="flex items-center gap-3 border border-card-border rounded p-3 bg-card"
                >
                  <div className="relative w-12 h-16 overflow-hidden rounded border border-card-border">
                    <Image
                      src={it.coverUrl}
                      alt={it.title}
                      fill
                      className="object-cover book-image"
                    />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/book/${it.slug}`}
                      className="text-sm font-medium hover:underline line-clamp-1"
                    >
                      {it.title}
                    </Link>
                    <div className="text-xs text-muted line-clamp-1">
                      {it.author} • {it.format} • Qty {it.qty}
                    </div>
                    <div className="text-xs text-fg font-semibold mt-0.5">
                      ${(it.price * it.qty).toFixed(2)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

function Badge({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={`text-xs px-2 py-1 rounded-full border ${
        active ? 'bg-mono-black text-white' : 'bg-card text-muted border-card-border'
      }`}
      aria-pressed={active}
    >
      {label}
    </span>
  );
}
