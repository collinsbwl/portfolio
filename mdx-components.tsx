import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

// Styles for everything written in content/writing/*.mdx. Colours use the
// dark: variant, which follows the site's theme toggle (see PageShell).

// A full-width image. In MDX, ![alt text](/writing/my-post/photo.jpg) uses
// this automatically; <Img src="..." alt="..." /> does the same.
function Img({ src, alt = "" }: { src?: string | Blob; alt?: string }) {
  if (typeof src !== "string") return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={0}
      height={0}
      sizes="(min-width: 720px) 672px, 100vw"
      className="my-6 block h-auto w-full rounded-lg"
    />
  );
}

// Two images side by side (stacked on phones):
// <Pair>
//   <Img src="/writing/my-post/a.jpg" alt="..." />
//   <Img src="/writing/my-post/b.jpg" alt="..." />
// </Pair>
function Pair({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2 [&_img]:my-0 [&_img]:aspect-square [&_img]:object-cover">
      {children}
    </div>
  );
}

const components = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-10 mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-100"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-8 mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-100"
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-4 text-[15px] leading-7 text-zinc-700 dark:text-zinc-300"
      {...props}
    />
  ),
  a: (props: ComponentPropsWithoutRef<"a">) => {
    const external = props.href?.startsWith("http");
    return (
      <a
        className="underline underline-offset-4 decoration-zinc-400 hover:decoration-current dark:decoration-zinc-600"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      />
    );
  },
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-4 list-disc space-y-1 pl-5 text-[15px] leading-7 text-zinc-700 dark:text-zinc-300"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-4 list-decimal space-y-1 pl-5 text-[15px] leading-7 text-zinc-700 dark:text-zinc-300"
      {...props}
    />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-6 border-l-2 border-zinc-300 pl-4 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400 [&_p]:text-inherit"
      {...props}
    />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      className="rounded bg-zinc-200 px-1 py-0.5 font-mono text-[13px] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 [pre_&]:bg-transparent [pre_&]:p-0"
      {...props}
    />
  ),
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <pre
      className="my-6 overflow-x-auto rounded-lg bg-zinc-200 p-4 font-mono text-[13px] leading-6 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
      {...props}
    />
  ),
  hr: () => <hr className="my-10 border-zinc-300 dark:border-zinc-800" />,
  img: (props: ComponentPropsWithoutRef<"img">) => (
    <Img src={props.src} alt={props.alt} />
  ),
  Img,
  Pair,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
