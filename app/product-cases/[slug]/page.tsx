import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FadeIn } from "@/components/fade-in";
import { PageShell } from "@/components/page-shell";
import { formatDate, getPost, getPosts } from "@/lib/writing";

// Every article is built ahead of time; any other /product-cases/... URL is a 404.
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: `${post.meta.title} · Collin Sobowale`,
    description: post.meta.summary,
  };
}

export default async function WritingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const { meta, readMinutes, Content } = post;

  return (
    <PageShell back>
      <FadeIn delay={0}>
        <article className="mt-6">
          <h1 className="text-2xl font-semibold text-balance text-zinc-900 dark:text-zinc-100">
            {meta.title}
          </h1>
          <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {formatDate(meta.date)} · {readMinutes} min read
            {meta.tags && meta.tags.length > 0 && ` · ${meta.tags.join(", ")}`}
          </p>

          {meta.cover && (
            <div className="relative mt-6 aspect-video overflow-hidden rounded-lg">
              <Image
                src={meta.cover}
                alt=""
                fill
                priority
                sizes="(min-width: 720px) 672px, 100vw"
                className="object-cover"
              />
            </div>
          )}

          <div className="mt-8">
            <Content />
          </div>
        </article>
      </FadeIn>
    </PageShell>
  );
}
