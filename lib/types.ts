export interface Book {
  id: string;
  slug: string;
  title: string;
  author: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  formats: Array<'hardcover' | 'paperback' | 'ebook' | 'audiobook'>;
  language: string;
  ageGroup: 'children' | 'young-adult' | 'adult';
  categories: string[];
  description: string;
  coverUrl: string;
  isbn: string;
  pages: number;
  publishedDate: string;
  publisher: string;
  isNew: boolean;
  isBestSeller: boolean;
  isOnSale: boolean;
  stock: number;
  tags: string[];
  samplePages?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  parentId?: string;
  bookCount: number;
}

export interface CartItem {
  id: string;
  book: Book;
  quantity: number;
  format: Book['formats'][0];
}

export interface WishlistItem {
  id: string;
  book: Book;
  addedAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: {
    categories: string[];
    ageGroups: string[];
    formats: string[];
  };
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
  shippingAddress: Address;
  paymentMethod: string;
}

export interface Address {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface FilterOptions {
  categories: string[];
  ageGroups: string[];
  languages: string[];
  formats: string[];
  priceRange: [number, number];
  rating: number;
  availability: 'all' | 'in-stock' | 'pre-order';
}

export interface SearchResult {
  books: Book[];
  categories: Category[];
  total: number;
  query: string;
}

export type SortOption = 'relevance' | 'price-low' | 'price-high' | 'newest' | 'rating' | 'title';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  publishedAt: Date;
  tags: string[];
  coverImage: string;
}