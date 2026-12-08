"use client";

import { FadeIn } from "@/components/fade-in";
import { NavBar } from "@/components/nav";
import { HighlightsSection /* , ProjectsSection */ } from "@/components/projects";
import { useTheme } from "@/components/use-theme";

export default function ProjectsPage() {
  const [dark, setDark] = useTheme();

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-300 ${
        dark ? "bg-zinc-900 text-zinc-200" : "bg-[#f3f2ed] text-zinc-800"
      }`}
    >
      <div className="mx-auto max-w-2xl px-6 pt-8 pb-24">
        <NavBar dark={dark} setDark={setDark} />
        <FadeIn delay={0}>
          <h1
            className={`mb-3 text-md font-mono ${
              dark ? "text-zinc-200" : "text-zinc-800"
            }`}
          >
            /highlights
          </h1>
          <HighlightsSection dark={dark} />
        </FadeIn>
        {/* Hidden for now: the compact /projects list.
        <FadeIn delay={0.2}>
          <section className="mt-12">
            <h2
              className={`mb-3 text-md font-mono ${
                dark ? "text-zinc-200" : "text-zinc-800"
              }`}
            >
              /projects
            </h2>
            <ProjectsSection dark={dark} />
          </section>
        </FadeIn>
        */}
      </div>
    </div>
  );
}
