import fs from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";

// Each article is one file: content/writing/<slug>.mdx. Its URL is
// /product-cases/<slug>. The file starts with:
//
//   export const metadata = {
//     title: "My post",
//     date: "2026-12-07",
//     summary: "One line for the list.",
//     cover: "/writing/my-post/cover.jpg", // optional
//     tags: ["chess"],                     // optional
//     draft: true,                         // optional: hidden on the live site
//   };
//
// Its images go in public/writing/<slug>/.

export type PostMeta = {
  title: string;
  date: string;
  summary: string;
  cover?: string;
  tags?: string[];
  draft?: boolean;
};

export type PostSummary = PostMeta & { slug: string; readMinutes: number };

const DIR = path.join(process.cwd(), "content", "writing");

// Drafts show up while you run `npm run dev`, but not on the live site.
const showDrafts = process.env.NODE_ENV !== "production";

async function readMeta(slug: string): Promise<PostMeta> {
  const mod = await import(`@/content/writing/${slug}.mdx`);
  return mod.metadata as PostMeta;
}

// Rough reading time at 220 words a minute, ignoring the metadata block and
// any JSX tags.
async function readMinutes(slug: string) {
  const raw = await fs.readFile(path.join(DIR, `${slug}.mdx`), "utf8");
  const text = raw
    .replace(/export const metadata[\s\S]*?\n};?\n/, "")
    .replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export async function getPosts(): Promise<PostSummary[]> {
  let files: string[] = [];
  try {
    files = await fs.readdir(DIR);
  } catch {
    return [];
  }
  const slugs = files
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.slice(0, -".mdx".length));

  const posts = await Promise.all(
    slugs.map(async (slug) => ({
      slug,
      ...(await readMeta(slug)),
      readMinutes: await readMinutes(slug),
    })),
  );

  return posts
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  const mod = await import(`@/content/writing/${slug}.mdx`);
  const meta = mod.metadata as PostMeta;
  if (meta.draft && !showDrafts) return null;
  return {
    slug,
    meta,
    readMinutes: await readMinutes(slug),
    Content: mod.default as ComponentType,
  };
}

// "2026-12-07" -> "Dec 2026"
export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
