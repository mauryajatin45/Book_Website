// app/blog/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import BlogControls from './blog-controls.client';

export const metadata: Metadata = {
  title: 'Blog – The Wiz Books',
  description: 'News, recommendations, and behind-the-scenes from The Wiz Books.',
};

export type BlogPost = {
  slug: string;
  title: string;
  date: string; // ISO
  author: string;
  tags: string[];
  excerpt: string;
  coverUrl: string;
  readingMinutes: number;
};

const posts: BlogPost[] = [
  {
    slug: 'welcome',
    title: 'Welcome to The Wiz Books',
    date: '2025-08-25',
    author: 'Team Wiz',
    tags: ['announcement', 'store'],
    excerpt:
      'A quick tour of our new online bookstore—what we built, why the design is monochrome, and how to find your next great read.',
    coverUrl: 'https://images.pexels.com/photos/3779678/pexels-photo-3779678.jpeg',
    readingMinutes: 3,
  },
  {
    slug: 'how-to-choose-books',
    title: 'How We Curate Our Lists',
    date: '2025-08-20',
    author: 'Curator Mia',
    tags: ['curation', 'tips'],
    excerpt:
      'From thousands of titles to a short, sharp list: our criteria, the signals we watch, and the little heuristics that never fail.',
    coverUrl: 'https://images.pexels.com/photos/3779448/pexels-photo-3779448.jpeg',
    readingMinutes: 6,
  },
  {
    slug: 'kids-reading-challenge',
    title: 'Kids’ Reading Challenge: Earn Your Badges',
    date: '2025-08-10',
    author: 'Coach Jay',
    tags: ['kids', 'challenge'],
    excerpt:
      'Five books. Four weeks. Fun prompts, printable trackers, and badges you can unlock on your profile.',
    coverUrl: 'https://images.pexels.com/photos/3779763/pexels-photo-3779763.jpeg',
    readingMinutes: 4,
  },
  {
    slug: 'fall-25-picks',
    title: 'Fall ’25 Staff Picks',
    date: '2025-08-05',
    author: 'Team Wiz',
    tags: ['picks', 'seasonal'],
    excerpt:
      'The titles our team is most excited about this fall—across fiction, sci-fi, memoir, and kid lit.',
    coverUrl: 'https://images.pexels.com/photos/3799830/pexels-photo-3799830.jpeg',
    readingMinutes: 5,
  },
  {
    slug: 'care-and-clean',
    title: 'How to Care for Your Books (and Make Them Last)',
    date: '2025-07-30',
    author: 'Archivist Noor',
    tags: ['tips', 'care'],
    excerpt:
      'Simple storage, gentle cleaning, and a few habits that keep your paperbacks and hardcovers looking brand new.',
    coverUrl: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg',
    readingMinutes: 7,
  },
];

const allTags = Array.from(new Set(posts.flatMap((p) => p.tags))).sort();

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <h1 className="text-4xl font-bold text-fg">Blog</h1>
        <p className="text-muted mt-2 max-w-2xl">
          Ideas, recommendations, behind-the-scenes, and the occasional bookish rant—always in clean
          black & white.
        </p>
      </header>

      {/* Featured post */}
      {posts[0] && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <Link
            href={`/blog/${posts[0].slug}`}
            className="group block border border-card-border rounded-2xl overflow-hidden bg-card"
            aria-label={`Read: ${posts[0].title}`}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
              <div className="md:col-span-2 relative aspect-[16/9] md:aspect-auto md:h-72">
                <Image
                  src={posts[0].coverUrl}
                  alt={posts[0].title}
                  fill
                  className="object-cover book-image"
                  priority
                />
              </div>
              <div className="p-6 md:p-8 flex flex-col justify-center">
                <div className="text-xs uppercase tracking-wide text-muted mb-2">Featured</div>
                <h2 className="text-2xl font-semibold text-fg group-hover:text-muted transition-colors">
                  {posts[0].title}
                </h2>
                <div className="text-sm text-muted mt-2">
                  {new Date(posts[0].date).toDateString()} • {posts[0].readingMinutes} min read •{' '}
                  {posts[0].author}
                </div>
                <p className="text-muted mt-3 line-clamp-3">{posts[0].excerpt}</p>
                <div className="mt-4">
                  <span className="text-sm underline">Read more →</span>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Controls + list */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <BlogControls posts={posts} allTags={allTags} />
      </section>
    </div>
  );
}
