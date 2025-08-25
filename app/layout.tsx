import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Navbar } from '@/components/layout/navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BookStore - Your Online Library | The Wiz Books',
  description: 'Discover thousands of books across all genres. From bestsellers to hidden gems, find your next great read at BookStore.',
  keywords: 'books, online bookstore, fiction, non-fiction, bestsellers, reading',
  authors: [{ name: 'BookStore Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full`}>
        <div className="min-h-full flex flex-col">
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <footer className="bg-muted-bg border-t border-border mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-fg mb-4">BookStore</h3>
                  <p className="text-sm text-muted">
                    Your trusted online bookstore with thousands of titles across all genres.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-fg mb-4 uppercase tracking-wider">Shop</h4>
                  <ul className="space-y-2 text-sm text-muted">
                    <li><a href="/shop" className="hover:text-fg transition-colors">All Books</a></li>
                    <li><a href="/bestsellers" className="hover:text-fg transition-colors">Bestsellers</a></li>
                    <li><a href="/new-arrivals" className="hover:text-fg transition-colors">New Arrivals</a></li>
                    <li><a href="/deals" className="hover:text-fg transition-colors">Deals</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-fg mb-4 uppercase tracking-wider">Categories</h4>
                  <ul className="space-y-2 text-sm text-muted">
                    <li><a href="/categories/fiction" className="hover:text-fg transition-colors">Fiction</a></li>
                    <li><a href="/categories/non-fiction" className="hover:text-fg transition-colors">Non-Fiction</a></li>
                    <li><a href="/categories/children" className="hover:text-fg transition-colors">Children</a></li>
                    <li><a href="/kids" className="hover:text-fg transition-colors">Kids Corner</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-fg mb-4 uppercase tracking-wider">Support</h4>
                  <ul className="space-y-2 text-sm text-muted">
                    <li><a href="/help" className="hover:text-fg transition-colors">Help Center</a></li>
                    <li><a href="/contact" className="hover:text-fg transition-colors">Contact Us</a></li>
                    <li><a href="/returns" className="hover:text-fg transition-colors">Returns</a></li>
                    <li><a href="/shipping" className="hover:text-fg transition-colors">Shipping Info</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-border mt-8 pt-8 text-center">
                <p className="text-sm text-muted">
                  © 2024 BookStore. All rights reserved. Built with Next.js and TypeScript.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}