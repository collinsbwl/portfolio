"use client";

import type { ReactNode } from "react";
import { NavBar } from "@/components/nav";
import { useTheme } from "@/components/use-theme";

// The page background, width and top bar shared by the writing pages. The
// `dark` class lets article content (rendered on the server from MDX) use
// Tailwind's dark: variant.
export function PageShell({
  back = false,
  children,
}: {
  back?: boolean;
  children: ReactNode;
}) {
  const [dark, setDark] = useTheme();

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-300 ${
        dark ? "dark bg-zinc-900 text-zinc-200" : "bg-[#f3f2ed] text-zinc-800"
      }`}
    >
      <div className="mx-auto max-w-2xl px-6 pt-8 pb-24">
        <NavBar dark={dark} setDark={setDark} back={back} />
        {children}
      </div>
    </div>
  );
}
