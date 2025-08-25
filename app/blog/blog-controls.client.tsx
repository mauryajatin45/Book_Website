// app/blog/blog-controls.client.tsx
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { BlogPost } from './page';

type Props = {
  posts: BlogPost[];
  allTags: string[];
};

type SortKey = 'newest' | 'oldest' | 'title';

export default function BlogControls({ posts, allTags }: Props) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('newest');

  const filtered = useMemo(() => {
    let list = posts.slice(1); // skip featured (index 0)
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (activeTag) {
      list = list.filter((p) => p.tags.includes(activeTag));
    }
    switch (sortBy) {
      case 'title':
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'oldest':
        list.sort((a, b) => +new Date(a.date) - +new Date(b.date));
        break;
      default:
        list.sort((a, b) => +new Date(b.date) - +new Date(a.date));
    }
    return list;
  }, [posts, query, activeTag, sortBy]);

  return (
    <>
      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div className="flex-1">
          <label htmlFor="blog-search" className="sr-only">
            Search blog
          </label>
          <input
            id="blog-search"
            type="search"
            placeholder="Search posts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white text-black placeholder:text-mono-500 border border-card-border rounded-md px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-sm text-muted">Sort:</div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="bg-white text-black border border-card-border rounded-md px-3 py-2"
            aria-label="Sort posts"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </div>

      {/* Tags */}
      <div className="flex items-center gap-2 flex-wrap mb-8">
        <button
          onClick={() => setActiveTag(null)}
          className={`px-3 py-1 rounded-full text-sm border ${
            activeTag === null ? 'bg-mono-black text-white' : 'bg-card text-fg border-card-border'
          }`}
          aria-pressed={activeTag === null}
        >
          All
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag === activeTag ? null : tag)}
            className={`px-3 py-1 rounded-full text-sm border ${
              tag === activeTag ? 'bg-mono-black text-white' : 'bg-card text-fg border-card-border'
            }`}
            aria-pressed={tag === activeTag}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Posts grid */}
      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.slug}
              className="border border-card-border rounded-xl overflow-hidden bg-card flex flex-col"
            >
              <div className="relative aspect-[16/9]">
                <Image
                  src={p.coverUrl}
                  alt={p.title}
                  fill
                  className="object-cover book-image"
                />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="text-xs text-muted">{new Date(p.date).toDateString()}</div>
                <h3 className="mt-1 text-lg font-semibold text-fg leading-snug">
                  <Link href={`/blog/${p.slug}`} className="hover:underline">
                    {p.title}
                  </Link>
                </h3>
                <div className="text-sm text-muted mt-1">
                  {p.readingMinutes} min read • {p.author}
                </div>

                <p className="text-muted mt-3 line-clamp-3 flex-1">{p.excerpt}</p>

                <div className="mt-4 flex items-center gap-2 flex-wrap">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-2 py-1 rounded-full border border-card-border text-muted"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                <div className="mt-4">
                  <Link href={`/blog/${p.slug}`} className="text-sm underline">
                    Read more →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16 border border-dashed border-card-border rounded-xl bg-card">
      <div className="text-lg font-semibold text-fg">No posts found</div>
      <div className="text-sm text-muted mt-1">Try a different search or tag</div>
    </div>
  );
}
