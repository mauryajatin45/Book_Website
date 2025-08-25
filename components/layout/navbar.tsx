'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ShoppingCart, Heart, User, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCartStore, useWishlistStore, useUIStore, useFilterStore } from '@/lib/store';
import { SearchCommand } from './search-command';
import { MobileNavDrawer } from './mobile-nav-drawer';

const navLinks = [
  { href: '/shop', label: 'Shop' },
  { href: '/categories', label: 'Categories' },
  { href: '/new-arrivals', label: 'New Arrivals' },
  { href: '/bestsellers', label: 'Best Sellers' },
  { href: '/deals', label: 'Deals' },
  { href: '/kids', label: "Kids' Corner" },
  { href: '/blog', label: 'Blog' },
];

export function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  
  const cartItems = useCartStore((state) => state.getTotalItems());
  const wishlistItems = useWishlistStore((state) => state.items.length);
  const { 
    isMobileMenuOpen, 
    isSearchOpen, 
    setMobileMenuOpen, 
    setSearchOpen 
  } = useUIStore();
  const { searchQuery, setSearchQuery } = useFilterStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !isSearchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen, setMobileMenuOpen]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  };

  if (!mounted) {
    return null;
  }

  return (
    <>
      <nav
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          isScrolled
            ? 'bg-bg  border-b border-border'
            : 'bg-bg'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Logo */}
            <div className="flex items-center">
              <Link
                href="/"
                className="text-2xl font-bold text-fg hover:text-muted transition-colors"
                aria-label="BookStore Home"
              >
                The Wiz Books
              </Link>
            </div>

            {/* Center: Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-fg hover:text-muted transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right: Search and Icons */}
            <div className="flex items-center space-x-4">
              {/* Desktop Search Bar */}
              <div className="hidden md:block">
                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-muted-bg rounded-md hover:bg-mono-300 transition-colors"
                  aria-label="Open search"
                >
                  <Search className="h-4 w-4 text-muted" />
                  <span className="text-sm text-muted">Search books...</span>
                  <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-bg px-1.5 font-mono text-xs font-medium text-muted">
                    /
                  </kbd>
                </button>
              </div>

              {/* Mobile Search Icon */}
              <button
                className="md:hidden p-2 hover:bg-muted-bg rounded-md transition-colors"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
              >
                <Search className="h-5 w-5 text-fg" />
              </button>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative p-2 hover:bg-muted-bg rounded-md transition-colors"
                aria-label={`Wishlist (${wishlistItems} items)`}
              >
                <Heart className="h-5 w-5 text-fg" />
                {wishlistItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-mono-black text-white text-xs rounded-full flex items-center justify-center">
                    {wishlistItems > 9 ? '9+' : wishlistItems}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 hover:bg-muted-bg rounded-md transition-colors"
                aria-label={`Shopping cart (${cartItems} items)`}
              >
                <ShoppingCart className="h-5 w-5 text-fg" />
                {cartItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-mono-black text-white text-xs rounded-full flex items-center justify-center">
                    {cartItems > 9 ? '9+' : cartItems}
                  </span>
                )}
              </Link>

              {/* Account */}
              <Link
                href="/account"
                className="hidden sm:flex p-2 hover:bg-muted-bg rounded-md transition-colors"
                aria-label="Account"
              >
                <User className="h-5 w-5 text-fg" />
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                className="lg:hidden p-2 hover:bg-muted-bg rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5 text-fg" />
                ) : (
                  <Menu className="h-5 w-5 text-fg" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Search Command Dialog */}
      <SearchCommand
        isOpen={isSearchOpen}
        onClose={() => setSearchOpen(false)}
        onSearch={handleSearch}
      />

      {/* Mobile Navigation Drawer */}
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navLinks={navLinks}
      />
    </>
  );
}