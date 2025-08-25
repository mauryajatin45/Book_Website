import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book, CartItem, WishlistItem, FilterOptions, SortOption } from './types';

interface CartStore {
  items: CartItem[];
  addItem: (book: Book, format: Book['formats'][0], quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

interface WishlistStore {
  items: WishlistItem[];
  addItem: (book: Book) => void;
  removeItem: (id: string) => void;
  clearWishlist: () => void;
  isInWishlist: (bookId: string) => boolean;
}

interface FilterStore {
  filters: FilterOptions;
  sortBy: SortOption;
  searchQuery: string;
  setFilters: (filters: Partial<FilterOptions>) => void;
  setSortBy: (sort: SortOption) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

interface UIStore {
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isCartOpen: boolean;
  currentView: 'grid' | 'list';
  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setCurrentView: (view: 'grid' | 'list') => void;
}

const defaultFilters: FilterOptions = {
  categories: [],
  ageGroups: [],
  languages: [],
  formats: [],
  priceRange: [0, 100],
  rating: 0,
  availability: 'all',
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (book, format, quantity = 1) => {
        const existingItem = get().items.find(
          (item) => item.book.id === book.id && item.format === format
        );
        
        if (existingItem) {
          set((state) => ({
            items: state.items.map((item) =>
              item.id === existingItem.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          }));
        } else {
          const newItem: CartItem = {
            id: `${book.id}-${format}`,
            book,
            format,
            quantity,
          };
          set((state) => ({ items: [...state.items, newItem] }));
        }
      },
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.book.price * item.quantity,
          0
        );
      },
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (book) => {
        const existingItem = get().items.find((item) => item.book.id === book.id);
        if (!existingItem) {
          const newItem: WishlistItem = {
            id: book.id,
            book,
            addedAt: new Date(),
          };
          set((state) => ({ items: [...state.items, newItem] }));
        }
      },
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      clearWishlist: () => set({ items: [] }),
      isInWishlist: (bookId) => {
        return get().items.some((item) => item.book.id === bookId);
      },
    }),
    {
      name: 'wishlist-storage',
    }
  )
);

export const useFilterStore = create<FilterStore>()((set) => ({
  filters: defaultFilters,
  sortBy: 'relevance',
  searchQuery: '',
  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),
  setSortBy: (sort) => set({ sortBy: sort }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  resetFilters: () => set({ filters: defaultFilters }),
}));

export const useUIStore = create<UIStore>()((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isCartOpen: false,
  currentView: 'grid',
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setCartOpen: (open) => set({ isCartOpen: open }),
  setCurrentView: (view) => set({ currentView: view }),
}));