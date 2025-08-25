// app/blog/[slug]/page.tsx
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPosts, getPostSlugs, loadPostBySlug } from '@/lib/blog';

export async function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = loadPostBySlug(params.slug);
  if (!post) return { title: 'Post not found' };
  return {
    title: `${post.title} – Wiz Books Blog`,
    description: post.tags?.length ? `${post.title} • ${post.tags.join(', ')}` : post.title,
    openGraph: { title: post.title, images: [post.coverUrl] },
  };
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = loadPostBySlug(params.slug);
  if (!post) return notFound();

  const all = getAllPosts();
  const index = all.findIndex((p) => p.slug === post.slug);
  const prev = index > 0 ? all[index - 1] : null;
  const next = index < all.length - 1 ? all[index + 1] : null;

  return (
    <article className="min-h-screen bg-bg">
      <header className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Link href="/blog" className="text-sm underline text-muted">
          ← Back to Blog
        </Link>
        <h1 className="text-4xl font-bold text-fg mt-3">{post.title}</h1>
        <div className="text-sm text-muted mt-2">
          {new Date(post.date).toDateString()} • {post.readingMinutes} min read • {post.author}
        </div>
        {post.tags?.length ? (
          <div className="mt-3 flex gap-2 flex-wrap">
            {post.tags.map((t) => (
              <span key={t} className="text-xs px-2 py-1 rounded-full border border-card-border text-muted">
                #{t}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      {/* Cover */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-card-border bg-card">
          <Image src={post.coverUrl} alt={post.title} fill className="object-cover book-image" />
        </div>
      </div>

      {/* Content */}
      <section className="prose prose-invert max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* If you don't have prose styles, you can keep your own text classes.
           This uses the HTML string from the JSON. */}
        <div
          className="prose-headings:font-semibold prose-p:text-muted prose-li:text-muted"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </section>

      {/* Prev/Next navigation */}
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          {prev && (
            <Link
              href={`/blog/${prev.slug}`}
              className="block border border-card-border rounded-lg p-4 bg-card hover:bg-mono-100/20 transition"
            >
              <div className="text-xs text-muted">Previous</div>
              <div className="font-semibold text-fg mt-1">{prev.title}</div>
            </Link>
          )}
        </div>
        <div className="md:text-right">
          {next && (
            <Link
              href={`/blog/${next.slug}`}
              className="block border border-card-border rounded-lg p-4 bg-card hover:bg-mono-100/20 transition"
            >
              <div className="text-xs text-muted">Next</div>
              <div className="font-semibold text-fg mt-1">{next.title}</div>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
