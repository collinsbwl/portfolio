import type { Metadata } from "next";
import { FadeIn } from "@/components/fade-in";
import { PageShell } from "@/components/page-shell";
// import { WritingList } from "@/components/writing";
// import { getPosts } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Product Cases · Collin Sobowale",
};

export default function WritingPage() {
  // const posts = await getPosts(); // (make this function async again)

  return (
    <PageShell>
      <FadeIn delay={0}>
        <h1 className="mb-3 text-xs font-mono text-zinc-800 dark:text-zinc-200">
          /product-cases
        </h1>
        {/* <WritingList posts={posts} /> */}
        <p className="flex min-h-[70vh] items-center justify-center font-mono text-zinc-500 dark:text-zinc-400">
          WIP
        </p>
      </FadeIn>
    </PageShell>
  );
}
