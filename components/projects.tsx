import { ExternalLink, MoveUpRight, Trophy } from "lucide-react";
import type { ComponentType } from "react";
import { GithubIcon } from "@/components/icons";
import { CrewMateScene } from "@/components/scenes/crewmate-scene";
import { FleetScene } from "@/components/scenes/fleet-scene";
import { OrbitalScene } from "@/components/scenes/orbital-scene";
import { ProjectOSScene } from "@/components/scenes/projectos-scene";

type Project = {
  name: string;
  desc: string;
  tech: string;
  // Awards or highlights, each shown as a pill under the name.
  badges?: string[];
  // Buttons under the description. A github.com link gets the GitHub icon.
  links?: { label: string; href: string }[];
  // The isometric SVG scene for this project. It gets the current theme.
  // Projects with one are shown as cards under /highlights; the rest are
  // listed under /projects.
  visual?: ComponentType<{ dark: boolean }>;
};

const projects: Project[] = [
  {
    name: "Azure ProjectOS",
    badges: ["Microsoft Employee Hackathon"],
    desc: "An AI-powered product management tool",
    visual: ProjectOSScene,
    tech: "Azure OpenAI, PydanticAI, Python, FastAPI, PostgreSQL",
    links: [
      { label: "Code", href: "https://github.com/collinsbwl/Azure-ProjectOS" },
    ],
  },
  {
    name: "Orbital Archipelago",
    badges: ["HackWestern Track Winner", "Best Use of Solana"],
    desc: "A three-planet economy run by 105 AI agents",
    visual: OrbitalScene,
    tech: "TypeScript, React, Three.js, Gemini, Solana, Rust",
    links: [
      {
        label: "Code",
        href: "https://github.com/collinsbwl/Orbital-Archipalago",
      },
      {
        label: "Devpost",
        href: "https://devpost.com/software/orbital-archipelago",
      },
    ],
  },
  {
    name: "Fleet Pulse",
    desc: "A real-time vehicle telemetry pipeline for live data",
    visual: FleetScene,
    tech: "Go, Kafka, Mapbox, Prometheus, Grafana, Docker",
    links: [
      { label: "Code", href: "https://github.com/collinsbwl/Fleet-Pulse" },
    ],
  },
  {
    name: "CrewMate",
    desc: "Fleet-Powered Cobot For Residential Construction Sites",
    visual: CrewMateScene,
    tech: "RBC Product Fellowship",
    links: [{ label: "Website", href: "https://crewmate-mauve.vercel.app/" }],
  },
  /* Hidden for now, along with the /projects list on the page.
  {
    name: "Ignition",
    desc: "Marketplace for startups and students",
    tech: "React, TypeScript, PostgreSQL, Sentry, Gemini",
    links: [{ label: "Website", href: "https://joinignition.ca" }],
  },
  {
    name: "Ivey Draft My Schedule",
    desc: "A timetable planner for Ivey HBA2 students",
    tech: "Next.js, React, TypeScript, Vercel",
    links: [
      { label: "Website", href: "https://ivey-draft-my-schedule.vercel.app" },
    ],
  },
  {
    name: "Song Roulette",
    desc: "A multiplayer iOS music trivia game",
    tech: "Swift, SwiftUI, MusicKit, AVKit, AVFoundation, Bonjour, XCode",
  },
  */
];

// Projects with a scene go in /highlights as cards; the rest go in the
// compact /projects list underneath.
const highlights = projects.filter((p) => p.visual);
const others = projects.filter((p) => !p.visual);

export function HighlightsSection({ dark }: { dark: boolean }) {
  const muted = dark ? "text-zinc-400" : "text-zinc-600";

  return (
    <div className="space-y-8">
      {highlights.map(({ visual: Visual, ...project }) => (
        <article
          key={project.name}
          className="flex flex-col gap-4 sm:flex-row sm:gap-6"
        >
          {/* Visual: stacks on top on phones, sits on the left from sm up. */}
          <div className="aspect-[4/3] w-full max-w-64 shrink-0 self-start sm:w-52">
            {Visual && <Visual dark={dark} />}
          </div>

          <div className="flex flex-1 flex-col py-1">
            <h3
              className={`text-base font-medium ${
                dark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              {project.name}
            </h3>

            {project.badges && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.badges.map((badge) => (
                  <span
                    key={badge}
                    className={`inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 text-xs ${
                      dark
                        ? "bg-zinc-800 text-zinc-300"
                        : "bg-zinc-200 text-zinc-700"
                    }`}
                  >
                    <Trophy size={12} aria-hidden="true" />
                    {badge}
                  </span>
                ))}
              </div>
            )}

            {project.desc && (
              <p className={`mt-3 text-sm leading-relaxed ${muted}`}>
                {project.desc}
              </p>
            )}

            <p className={`mt-2 font-mono text-xs ${muted} opacity-80`}>
              {project.tech}
            </p>

            {project.links && project.links.length > 0 && (
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                      dark
                        ? "border-zinc-700 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800"
                        : "border-zinc-300 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-200/60"
                    }`}
                  >
                    {link.href.includes("github.com") ? (
                      <GithubIcon size={14} />
                    ) : (
                      <ExternalLink size={14} aria-hidden="true" />
                    )}
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

// The compact list: name · description, with the tech stack revealed on hover.
export function ProjectsSection({ dark }: { dark: boolean }) {
  return (
    // While any project is hovered the others fade, and the hovered one brightens.
    <div className="group/list space-y-3 pb-6 transition-all duration-300 [&:has(>:hover)]:pb-0 [@media(hover:none)]:pb-0">
      {others.map((project) => {
        const href = project.links?.[0]?.href;
        const Row = href ? "a" : "div";
        const link = href
          ? { href, target: "_blank", rel: "noopener noreferrer" }
          : {};
        return (
          <Row
            key={project.name}
            {...link}
            className={`group block transition duration-300 group-hover/list:opacity-50 hover:opacity-100! ${
              dark
                ? "text-zinc-200 hover:text-white"
                : "text-zinc-800 hover:text-black"
            }`}
          >
            <div className="flex items-baseline gap-2 text-sm">
              <span
                className={`shrink-0 ${
                  href ? "underline-offset-4 group-hover:underline" : ""
                }`}
              >
                {project.name}
              </span>
              <span>{" · "}</span>
              <span>
                {project.desc}
                {href && (
                  <MoveUpRight
                    size={12}
                    aria-hidden="true"
                    className="ml-1 inline opacity-70"
                  />
                )}
              </span>
            </div>

            {/* Tech stack: hidden until the project is hovered or focused.
                Devices that can't hover (phones) always show it. */}
            <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-300 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
              <p
                className={`overflow-hidden text-sm ${dark ? "text-zinc-400" : "text-zinc-600"}`}
              >
                <span className="block pt-1">{project.tech}</span>
              </p>
            </div>
          </Row>
        );
      })}
    </div>
  );
}
