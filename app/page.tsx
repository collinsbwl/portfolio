"use client";

import Link from "next/link";
import { Mail, MoveUpRight } from "lucide-react";
import { ChessEmbed } from "@/components/chess-embed";
import { FadeIn } from "@/components/fade-in";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { NavBar } from "@/components/nav";
import { useTheme } from "@/components/use-theme";

type Job = {
  role: string;
  company: string;
  href: string;
  period: string;
  // logo?: string;
};

export default function Portfolio() {
  const [dark, setDark] = useTheme();

  // Logos that vanish on the dark theme get a filter there.
  const work: Job[] = [
    {
      role: "AI Software Engineer intern",
      company: "Bond Brand Loyalty",
      // logo: "/logos/bond.svg",
      href: "https://bondbl.com/bond-ai/",
      period: "May 2026 - Aug 2026",
    },

    {
      role: "Software Engineer intern",
      company: "KGS Group",
      // logo: "/logos/kgs.svg",
      href: "https://www.kgsgroup.com/about/#heading-2",
      period: "June 2025 - Aug 2025",
    },

    {
      role: "Cloud Engineer Intern",
      company: "CIBC",
      // logo: "/logos/cibc-icon.svg",
      href: "https://cibc.mediaroom.com/2025-05-27-CIBC-launches-in-house-AI-platform-enterprise-wide-after-successful-pilot",
      period: "May 2024 - Aug 2024",
    },

    {
      role: "Product",
      company: "Autumn",
      // logo: "/logos/autumn.svg",
      href: "https://www.autumn.co/",
      period: "Jan 2024 - Apr 2024",
    },
  ];

  const leadership: Job[] = [
    {
      role: "Product Lead",
      company: "Ivey Product Management Society",
      // logo: "/logos/ips.svg",
      href: "https://iveyproductsociety.com/",
      period: "2023 - Present",
    },

    {
      role: "Accelerator Incubator Lead",
      company: "Western Entrepreneurship Association",
      // logo: "/logos/w5.svg",
      href: "https://www.w5uwo.ca/",
      period: "2024 - 2025",
    },
  ];

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-300 ${
        dark ? "bg-zinc-900 text-zinc-200" : "bg-[#f3f2ed] text-zinc-800"
      }`}
    >
      <div className="mx-auto max-w-2xl px-6 py-8">
        <NavBar dark={dark} setDark={setDark} />
        <div className="mb-4 grid gap-6">
          <FadeIn delay={0}>
            <header>
              <div className="mb-2 flex flex-col items-start gap-2">
                <h1 className="text-xl font-semibold">Collin Sobowale</h1>
              </div>

              <div
                className={`max-w-xl space-y-1 text-sm leading-relaxed ${
                  dark ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                <p
                  className={`font-mono text-[13px] ${dark ? "text-zinc-400" : "text-zinc-800"}`}
                >
                  Computer Science + Business [at] Western
                </p>
                <p>
                  Passionate about competitve chess, tennis, climbing, and exploring
                  rainforests!
                </p>
                {/*
                <p>
                  Building + engineering [at] the {" "}
                  <a
                    className="hover:underline hover:underline-offset-4"
                    href="https://iveyproductsociety.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ivey Product Management Society
                  </a>{" "}
                  &{" "}
                  <a
                    className="hover:underline hover:underline-offset-4"
                    href="https://www.autumn.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Autumn.co.
                  </a>
                </p>
                */}
              </div>

              <div
                className={`mt-3 flex items-center gap-3 ${
                  dark
                    ? "text-zinc-400 [&_a:hover]:text-zinc-200"
                    : "text-zinc-600 [&_a:hover]:text-zinc-800"
                }`}
              >
                <Link
                  href="https://github.com/collinsbwl"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="transition-colors"
                >
                  <GithubIcon size={14} />
                </Link>
                <Link
                  href="https://www.linkedin.com/in/collinsbwle/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="transition-colors"
                >
                  <LinkedinIcon size={14} />
                </Link>
                <Link
                  href="mailto:collinsbwle@gmail.com"
                  aria-label="Email"
                  className="transition-colors"
                >
                  <Mail size={15} />
                </Link>
              </div>

              {/* Border Line */}
              <div
                className={`mt-4 border-t ${dark ? "border-zinc-800" : "border-zinc-300"}`}
              />
            </header>
          </FadeIn>
        </div>

        <div className="max-w-2xl">
          {/* Work, Projects, Writing Sections */}
          <FadeIn delay={0.2}>
            {[
              { title: "/experience", items: work },
              { title: "/leadership", items: leadership },
            ].map(({ title, items }) => (
            <section
              key={title}
              className={`not-first:mt-3 not-first:border-t not-first:pt-3 ${
                dark ? "border-zinc-800" : "border-zinc-300"
              }`}
            >
              <div>
                <h2
                  className={`mb-3 text-xs font-mono ${
                    dark ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  {title}
                </h2>

                {/* While any experience is hovered the others fade, and the hovered one brightens */}
                <div className="group/list space-y-2">
                  {items.map((item) => (
                    <a
                      key={`${item.role}-${item.company}`}
                      href={item.href}
                      {...(item.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={`group block transition duration-300 group-hover/list:opacity-50 hover:opacity-100! ${
                        dark
                          ? "text-zinc-300 hover:text-white"
                          : "text-zinc-800 hover:text-black"
                      }`}
                    >
                      {/*Company*/}
                      <div className="text-sm flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          {/*Company*/}
                          <span className="relative">
                            {item.company}
                            {/* Hand-drawn underline that draws itself on hover/focus */}
                            <svg
                              viewBox="0 0 100 8"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                              className="absolute -bottom-1.5 left-0 h-2 w-full overflow-visible"
                            >
                              <path
                                d="M0 4.5 C20 3 35 5.5 55 4 S85 3 100 4"
                                pathLength={100}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                className="[stroke-dasharray:100] [stroke-dashoffset:100] transition-[stroke-dashoffset] duration-500 group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]"
                              />
                            </svg>
                          </span>
                          <span>{" · "}</span>

                          {/*Role*/}
                          <span>
                            {item.role}
                            <MoveUpRight
                              size={12}
                              aria-hidden="true"
                              className="ml-1 inline opacity-70"
                            />
                          </span>

                        </div>

                        {/*Time*/}
                        <span
                          className={`text-xs ${
                            dark ? "text-zinc-400" : "text-zinc-500"
                          }`}
                        >
                          {item.period}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </section>
            ))}
          </FadeIn>

        </div>

        <FadeIn delay={0.5}>
          <div className="mt-4">
            <ChessEmbed dark={dark} />
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
