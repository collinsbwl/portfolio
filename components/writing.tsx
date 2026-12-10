import Image from "next/image";
import Link from "next/link";
import { formatDate, type PostSummary } from "@/lib/writing";

// The /product-cases list. Same shape as the /highlights cards: picture on the
// left (on top on phones), text on the right. While one post is hovered the
// others fade.
export function WritingList({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Nothing here yet.
      </p>
    );
  }

  return (
    <div className="group/list space-y-8">
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/product-cases/${post.slug}`}
          className="group flex flex-col gap-4 transition duration-300 group-hover/list:opacity-50 hover:opacity-100! focus-visible:opacity-100! sm:flex-row sm:gap-6"
        >
          {post.cover && (
            <div className="relative aspect-[4/3] w-full max-w-64 shrink-0 self-start overflow-hidden rounded-md sm:w-52">
              <Image
                src={post.cover}
                alt=""
                fill
                sizes="(min-width: 640px) 208px, 256px"
                className="object-cover"
              />
            </div>
          )}

          <div className="flex flex-1 flex-col py-1">
            <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-100">
              {post.title}
            </h3>
            <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {formatDate(post.date)} · {post.readMinutes} min read
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {post.summary}
            </p>
            {post.tags && post.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-200 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
