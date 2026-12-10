"use client";

import { ArrowLeft, MoonStar, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavBar({
  dark,
  setDark,
  back = false,
}: {
  dark: boolean;
  setDark: (dark: boolean) => void;
  // Shows "Back to Home" at the left of the bar (used on articles).
  back?: boolean;
}) {
  const pathname = usePathname();
  // "/product-cases" stays highlighted on every article under it.
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav>
      <ul
        className={`py-3 flex items-center justify-end gap-4 text-xs font-mono uppercase tracking-wide ${
          dark ? "text-zinc-400" : "text-zinc-600"
        }`}
      >
        {back && (
          <li className="mr-auto">
            <Link
              href="/"
              className={`flex items-center gap-1.5 transition-colors ${
                dark ? "hover:text-zinc-200" : "hover:text-zinc-800"
              }`}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Home
            </Link>
          </li>
        )}
        {/*
        <li>
          <Link href="/" className={dark ? "hover:text-zinc-200" : "hover:text-zinc-800"}>
            home
          </Link>
        </li>
        <li>
          <a href="/#projects" className={dark ? "hover:text-zinc-200" : "hover:text-zinc-800"}>
            projects
          </a>
        </li>
        <li>
          <Link href="/writing" className={dark ? "hover:text-zinc-200" : "hover:text-zinc-800"}>
            writing
          </Link>
        </li>
        */}
        {[
          { href: "/", label: "home" },
          { href: "/projects", label: "projects" },
          { href: "/product-cases", label: "product cases" },
        ].map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`transition-colors ${
                isActive(href)
                  ? dark
                    ? "text-zinc-200"
                    : "text-zinc-800"
                  : dark
                    ? "hover:text-zinc-200"
                    : "hover:text-zinc-800"
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
        <li>
          <button
            onClick={() => setDark(!dark)}
            className="flex rounded p-1 transition-colors duration-1000"
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={16} /> : <MoonStar size={16} />}
          </button>
        </li>
      </ul>
    </nav>
  );
}
