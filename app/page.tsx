'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Star, TrendingUp, Clock, Zap, Users } from 'lucide-react';
import { BookGrid } from '@/components/books/book-grid';
import { BookCard } from '@/components/books/book-card';
import { Button } from '@/components/ui/button';
import { getBestSellers, getNewArrivals, getDeals, getBooksByAgeGroup } from '@/lib/search';
import type { Book } from '@/lib/types';
import categoriesData from '@/data/categories.json';

export default function Home() {
  const [featuredBook, setFeaturedBook] = useState<Book | null>(null);
  const [bestSellers, setBestSellers] = useState<Book[]>([]);
  const [newArrivals, setNewArrivals] = useState<Book[]>([]);
  const [deals, setDeals] = useState<Book[]>([]);
  const [kidsBooks, setKidsBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = categoriesData.slice(0, 6);

  useEffect(() => {
    // Simulate loading state
    const loadData = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const bestSellerBooks = getBestSellers(12);
      const newArrivalBooks = getNewArrivals(12);
      const dealBooks = getDeals(8);
      const kidsBooksList = getBooksByAgeGroup('children', 6);

      setBestSellers(bestSellerBooks);
      setNewArrivals(newArrivalBooks);
      setDeals(dealBooks);
      setKidsBooks(kidsBooksList);
      setFeaturedBook(bestSellerBooks[0] || null);
      setLoading(false);
    };

    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 bg-gradient-to-br from-mono-100 to-mono-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-fg mb-6 leading-tight">
                Discover Your Next
                <span className="block text-balance">Great Read</span>
              </h1>
              <p className="text-xl text-muted mb-8 max-w-2xl">
                Explore thousands of books across all genres. From bestsellers to hidden gems, 
                find stories that inspire, educate, and entertain.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/shop">
                  <Button size="lg" className="group">
                    Browse All Books
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/bestsellers">
                  <Button variant="outline" size="lg">
                    View Bestsellers
                  </Button>
                </Link>
              </div>
            </div>
            
            {/* Featured Book */}
            {featuredBook && (
              <div className="relative">
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-card-border">
                  <div className="flex items-start gap-4">
                    <img
                      src={featuredBook.coverUrl}
                      alt={featuredBook.title}
                      className="w-24 h-32 object-cover rounded-lg book-image"
                    />
                    <div className="flex-1">
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                        Featured Book
                      </span>
                      <h3 className="text-xl font-bold text-fg mt-1 mb-2">
                        {featuredBook.title}
                      </h3>
                      <p className="text-muted text-sm mb-3">by {featuredBook.author}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < Math.floor(featuredBook.rating)
                                  ? 'fill-mono-black text-mono-black'
                                  : 'text-mono-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted">({featuredBook.reviewCount})</span>
                      </div>
                      <p className="text-lg font-bold text-fg">${featuredBook.price}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-mono-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-fg mb-2">10,000+</div>
              <div className="text-sm text-muted">Books Available</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-fg mb-2">50,000+</div>
              <div className="text-sm text-muted">Happy Readers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-fg mb-2">24/7</div>
              <div className="text-sm text-muted">Customer Support</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-fg mb-2">Free</div>
              <div className="text-sm text-muted">Shipping Over $25</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-fg mb-4">Shop by Category</h2>
            <p className="text-xl text-muted max-w-2xl mx-auto">
              Find books in your favorite genres and discover new interests
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group bg-card border border-card-border rounded-lg p-6 text-center hover:shadow-lg transition-all duration-300"
              >
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="w-16 h-16 mx-auto mb-4 rounded-full object-cover book-image"
                />
                <h3 className="font-semibold text-fg mb-2 group-hover:text-muted transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-muted">{category.bookCount} books</p>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/categories">
              <Button variant="outline">
                View All Categories
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-16 bg-muted-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
                <TrendingUp className="h-8 w-8" />
                Bestsellers
              </h2>
              <p className="text-muted">Most popular books this month</p>
            </div>
            <Link href="/bestsellers">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <BookGrid books={bestSellers} loading={loading} />
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
                <Clock className="h-8 w-8" />
                New Arrivals
              </h2>
              <p className="text-muted">Latest additions to our collection</p>
            </div>
            <Link href="/new-arrivals">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <BookGrid books={newArrivals} loading={loading} />
        </div>
      </section>

      {/* Deals Section */}
      <section className="py-16 bg-muted-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
                <Zap className="h-8 w-8" />
                Special Deals
              </h2>
              <p className="text-muted">Limited time offers and discounts</p>
            </div>
            <Link href="/deals">
              <Button variant="outline">
                View All Deals
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {deals.map((book) => (
              <div key={book.id} className="relative">
                {book.originalPrice && (
                  <div className="absolute -top-2 -right-2 z-10 bg-mono-black text-white text-xs px-2 py-1 rounded-full font-semibold">
                    {Math.round((1 - book.price / book.originalPrice) * 100)}% OFF
                  </div>
                )}
                <BookCard book={book} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kids Corner Preview */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-fg mb-2 flex items-center gap-3">
                <Users className="h-8 w-8" />
                Kids' Corner
              </h2>
              <p className="text-muted">Special books and activities for young readers</p>
            </div>
            <Link href="/kids">
              <Button variant="outline">
                Visit Kids' Corner
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {kidsBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-mono-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
          <p className="text-mono-300 mb-8 text-lg">
            Get notified about new arrivals, special offers, and reading recommendations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-md bg-mono-800 border border-mono-700 text-white placeholder-mono-400 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <Button className="bg-white text-mono-900 hover:bg-mono-200">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}