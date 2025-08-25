// lib/blog.ts
import path from 'path';
import fs from 'fs';
import posts from '@/data/blog/posts.json';

export type BlogIndex = {
  slug: string;
  title: string;
  date: string;
  author: string;
  tags: string[];
  excerpt: string;
  coverUrl: string;
  readingMinutes: number;
};

export type BlogDoc = {
  slug: string;
  title: string;
  date: string;
  author: string;
  tags: string[];
  coverUrl: string;
  readingMinutes: number;
  html: string; // sanitized HTML from the JSON files
};

const BLOG_DIR = path.join(process.cwd(), 'data', 'blog');

export function getAllPosts(): BlogIndex[] {
  // Sort newest first
  return (posts as BlogIndex[]).slice().sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getPostSlugs(): string[] {
  return getAllPosts().map((p) => p.slug);
}

export function loadPostBySlug(slug: string): BlogDoc | null {
  const filePath = path.join(BLOG_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf-8');
  const doc = JSON.parse(raw) as BlogDoc;
  return doc;
}
