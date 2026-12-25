'use client';

import { useEffect, useState } from 'react';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import { playPlanetClickSound } from '@/lib/sound';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

function CardPreview({ project }: { project: ProjectItem }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-end p-5"
      style={{
        background: `linear-gradient(135deg, ${project.accent}2e 0%, #0a0f1f 75%)`,
      }}
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/70">
        {project.number} · {project.categoryLabel}
      </span>
    </div>
  );
}

export function ProjectsUniverse() {
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    // Handle direct loads to /#projects after hydration
    if (window.location.hash === '#projects') {
      const scrollToProjects = () => {
        document.getElementById('projects')?.scrollIntoView({ behavior: 'auto', block: 'start' });
      };
      scrollToProjects();
      const t = window.setTimeout(scrollToProjects, 250);
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    // Open a project's case study when selected from Project Index
    const onOpenProject = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const found = PROJECTS.find((p) => p.id === id);
      if (found) setCaseStudyProject(found);
    };
    window.addEventListener('bto:open-project', onOpenProject);
    return () => window.removeEventListener('bto:open-project', onOpenProject);
  }, []);

  const featured = PROJECTS[0];
  const rest = PROJECTS.slice(1);

  const openDetails = (project: ProjectItem) => {
    playPlanetClickSound();
    setCaseStudyProject(project);
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-20 w-full bg-[#03040A] py-24 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Heading */}
        <div className="max-w-2xl">
          <h2
            id="projects-heading"
            className="font-display text-4xl font-extrabold tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl"
          >
            Projects
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Selected web and AI builds, deployed live and documented with context.
          </p>
        </div>

        {/* Featured Card — MediLink CARE */}
        {featured && (
          <article className="mt-12 grid overflow-hidden rounded-2xl border border-white/10 bg-[#080c18] transition-transform duration-200 hover:-translate-y-1 md:grid-cols-2">
            <div className="h-56 w-full border-b border-white/10 md:h-auto md:min-h-[280px] md:border-b-0 md:border-r">
              <CardPreview project={featured} />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#FF9F45]/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FF9F45]">
                    1st Prize
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                    FIT-FEST 2026
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-[#F4F1EA] sm:text-3xl">
                  {featured.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {featured.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.techStack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openDetails(featured)}
                  className="rounded-lg bg-[#FF9F45] px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#03040A] transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
                >
                  Details
                </button>
                <a
                  href={featured.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F1EA] transition hover:border-white/35"
                >
                  Live Demo ↗
                </a>
                {featured.githubUrl && (
                  <a
                    href={featured.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300 transition hover:border-white/35 hover:text-[#F4F1EA]"
                  >
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </article>
        )}

        {/* Other Six Projects Grid: 3 cols desktop, 2 cols tablet, 1 col phone */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((project) => (
            <article
              key={project.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#080c18] transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="h-40 w-full border-b border-white/10">
                <CardPreview project={project} />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
                    {project.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.techStack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openDetails(project)}
                    className="rounded-lg bg-[#FF9F45] px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#03040A] transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
                  >
                    Details
                  </button>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/15 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F1EA] transition hover:border-white/35"
                  >
                    Live Demo ↗
                  </a>
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/15 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300 transition hover:border-white/35 hover:text-[#F4F1EA]"
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Existing Case Study Popup */}
      <ProjectCaseStudyModal
        project={caseStudyProject}
        onClose={() => setCaseStudyProject(null)}
        onSelectProject={setCaseStudyProject}
        allProjects={PROJECTS}
      />
    </section>
  );
}
