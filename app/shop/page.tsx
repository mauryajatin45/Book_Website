"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Grid, List, SlidersHorizontal, X } from "lucide-react";
import { BookGrid } from "@/components/books/book-grid";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { useFilterStore, useUIStore } from "@/lib/store";
import { filterAndSortBooks } from "@/lib/search";
import type { Book, SortOption } from "@/lib/types";
import categoriesData from "@/data/categories.json";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
  { value: "rating", label: "Highest Rated" },
  { value: "title", label: "Title A-Z" },
];

const ageGroups = [
  { value: "children", label: "Children" },
  { value: "young-adult", label: "Young Adult" },
  { value: "adult", label: "Adult" },
];

const formats = [
  { value: "hardcover", label: "Hardcover" },
  { value: "paperback", label: "Paperback" },
  { value: "ebook", label: "E-book" },
  { value: "audiobook", label: "Audiobook" },
];

const languages = [
  { value: "English", label: "English" },
  { value: "Spanish", label: "Spanish" },
  { value: "French", label: "French" },
];

export default function ShopPage() {
  const searchParams = useSearchParams();
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    filters,
    sortBy,
    searchQuery,
    setFilters,
    setSortBy,
    setSearchQuery,
  } = useFilterStore();
  const { currentView, setCurrentView } = useUIStore();

  const booksPerPage = 24;

  useEffect(() => {
    const query = searchParams.get("q");
    if (query && query !== searchQuery) {
      setSearchQuery(query);
    }
  }, [searchParams, searchQuery, setSearchQuery]);

  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 300));

      const offset = (currentPage - 1) * booksPerPage;
      const result = filterAndSortBooks(
        searchQuery,
        filters,
        sortBy,
        offset,
        booksPerPage
      );

      setBooks(result.books);
      setTotal(result.total);
      setLoading(false);
    };

    loadBooks();
  }, [searchQuery, filters, sortBy, currentPage]);

  const handleFilterChange = (filterType: keyof typeof filters, value: any) => {
    setFilters({ [filterType]: value });
    setCurrentPage(1);
  };

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      categories: [],
      ageGroups: [],
      languages: [],
      formats: [],
      priceRange: [0, 100],
      rating: 0,
      availability: "all",
    });
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(total / booksPerPage);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-fg mb-2">
                {searchQuery
                  ? `Search results for "${searchQuery}"`
                  : "All Books"}
              </h1>
              <p className="text-muted">
                {loading ? "Loading..." : `${total} books found`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* View Toggle */}
              <div className="hidden sm:flex border border-border rounded-md">
                <button
                  onClick={() => setCurrentView("grid")}
                  className={`p-2 ${
                    currentView === "grid" ? "bg-muted-bg" : ""
                  }`}
                  aria-label="Grid view"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCurrentView("list")}
                  className={`p-2 ${
                    currentView === "list" ? "bg-muted-bg" : ""
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {/* Sort */}
              <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="w-48 bg-white text-black border border-card-border data-[state=open]:ring-1 data-[state=open]:ring-mono-300">
                  <SelectValue placeholder="Relevance" />
                </SelectTrigger>

                <SelectContent
                  // optional: keep it near the trigger even when parent is overflow-hidden
                  position="popper"
                  className="bg-white text-black border border-card-border shadow-md"
                >
                  {sortOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      // make the active/hovered row visible on white
                      className="focus:bg-mono-100 data-[state=checked]:bg-mono-100"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters */}
          {(filters.categories.length > 0 ||
            filters.ageGroups.length > 0 ||
            searchQuery) && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-sm text-muted">Active filters:</span>
              {searchQuery && (
                <span className="px-3 py-1 bg-mono-black text-white text-sm rounded-full flex items-center gap-2">
                  Search: {searchQuery}
                  <button
                    onClick={() => setSearchQuery("")}
                    className="hover:bg-mono-800 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {filters.categories.map((category) => (
                <span
                  key={category}
                  className="px-3 py-1 bg-muted-bg text-fg text-sm rounded-full flex items-center gap-2"
                >
                  {categoriesData.find((c) => c.id === category)?.name ||
                    category}
                  <button
                    onClick={() =>
                      handleFilterChange(
                        "categories",
                        filters.categories.filter((c) => c !== category)
                      )
                    }
                    className="hover:bg-mono-400 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear All
              </Button>
            </div>
          )}
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside
            className={`${
              showFilters ? "block" : "hidden"
            } lg:block w-full lg:w-80 shrink-0`}
          >
            <div className="bg-card border border-card-border rounded-lg p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-fg">Filters</h2>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
              </div>

              {/* Search */}
              <div>
                <label
                  htmlFor="search"
                  className="block text-sm font-medium text-fg mb-2"
                >
                  Search Books
                </label>
                <Input
                  id="search"
                  type="text"
                  placeholder="Title, author, keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-medium text-fg mb-3">Categories</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categoriesData.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={category.id}
                        checked={filters.categories.includes(category.id)}
                        onCheckedChange={(checked) => {
                          const newCategories = checked
                            ? [...filters.categories, category.id]
                            : filters.categories.filter(
                                (c) => c !== category.id
                              );
                          handleFilterChange("categories", newCategories);
                        }}
                      />
                      <label
                        htmlFor={category.id}
                        className="text-sm text-fg cursor-pointer flex-1"
                      >
                        {category.name}
                        <span className="text-muted ml-1">
                          ({category.bookCount})
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Age Groups */}
              <div>
                <h3 className="text-sm font-medium text-fg mb-3">Age Group</h3>
                <div className="space-y-2">
                  {ageGroups.map((group) => (
                    <div
                      key={group.value}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={group.value}
                        checked={filters.ageGroups.includes(group.value as any)}
                        onCheckedChange={(checked) => {
                          const newAgeGroups = checked
                            ? [...filters.ageGroups, group.value as any]
                            : filters.ageGroups.filter(
                                (g) => g !== group.value
                              );
                          handleFilterChange("ageGroups", newAgeGroups);
                        }}
                      />
                      <label
                        htmlFor={group.value}
                        className="text-sm text-fg cursor-pointer"
                      >
                        {group.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-sm font-medium text-fg mb-3">
                  Price Range: ${filters.priceRange[0]} - $
                  {filters.priceRange[1]}
                </h3>
                <Slider
                  value={filters.priceRange}
                  onValueChange={(value) =>
                    handleFilterChange("priceRange", value)
                  }
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Formats */}
              <div>
                <h3 className="text-sm font-medium text-fg mb-3">Format</h3>
                <div className="space-y-2">
                  {formats.map((format) => (
                    <div
                      key={format.value}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={format.value}
                        checked={filters.formats.includes(format.value as any)}
                        onCheckedChange={(checked) => {
                          const newFormats = checked
                            ? [...filters.formats, format.value as any]
                            : filters.formats.filter((f) => f !== format.value);
                          handleFilterChange("formats", newFormats);
                        }}
                      />
                      <label
                        htmlFor={format.value}
                        className="text-sm text-fg cursor-pointer"
                      >
                        {format.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <h3 className="text-sm font-medium text-fg mb-3">
                  Minimum Rating
                </h3>
                <Select
                  value={filters.rating.toString()}
                  onValueChange={(value) =>
                    handleFilterChange("rating", parseFloat(value))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Any Rating</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="3">3+ Stars</SelectItem>
                    <SelectItem value="2">2+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <BookGrid
              books={books}
              loading={loading}
              showDescription={currentView === "list"}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <Button
                  variant="outline"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                >
                  Previous
                </Button>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={
                          pageNum === currentPage ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                >
                  Next
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
