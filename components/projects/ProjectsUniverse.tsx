'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECT_FILTERS,
  PROJECTS,
  type ProjectFilterId,
  type ProjectItem,
} from '@/data/projects';
import { ProjectVisual } from './ProjectVisual';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

export function ProjectsUniverse() {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ProjectFilterId>('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);

  const featuredProjects = useMemo(
    () => PROJECTS.filter((p) => p.featured),
    []
  );
  const activeFeatured = featuredProjects[featuredIndex] ?? PROJECTS[0];

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.filters.includes(activeFilter));
  }, [activeFilter]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const handleNextFeatured = () => {
    setFeaturedIndex((prev) => (prev + 1) % featuredProjects.length);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#050816] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle cosmic nebula atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-40 top-24 h-[480px] w-[480px] rounded-full bg-orbit-blue/[0.06] blur-[140px]" />
        <div className="absolute -left-40 bottom-32 h-[500px] w-[500px] rounded-full bg-orbit-violet/[0.075] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* Stage 1 — Editorial Introduction */}
        <div
          className={`flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-8 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-orbit-blue/90">
              04 / PROJECT UNIVERSE
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-display text-3xl font-extrabold leading-[0.98] tracking-[-0.03em] text-white sm:text-4xl lg:text-6xl"
            >
              TURNING IDEAS
              <span className="block bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text text-transparent">
                INTO REALITY.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              A collection of experiments, innovations and real-world solutions
              built through curiosity, creativity and code.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
            <span>{PROJECTS.length} Deployed Discoveries</span>
          </div>
        </div>

        {/* Stage 2 — Featured Projects Spotlight (MediLink CARE #1, MediStock AI #2) */}
        <div
          className={`mt-12 transition-all delay-100 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/85">
              <span>/ Featured Discovery</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">
                0{featuredIndex + 1} / 0{featuredProjects.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {featuredProjects.map((fp, idx) => (
                <button
                  key={fp.id}
                  type="button"
                  onClick={() => setFeaturedIndex(idx)}
                  data-cursor="button"
                  data-cursor-label="EXPLORE"
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                    featuredIndex === idx
                      ? 'border-orbit-blue/60 bg-orbit-blue/15 text-white'
                      : 'border-white/10 bg-white/[0.025] text-slate-400 hover:border-white/25 hover:text-slate-200'
                  }`}
                >
                  {fp.number} · {fp.title}
                </button>
              ))}
            </div>
          </div>

          <article className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B1026]/70 shadow-[0_28px_90px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors duration-300 hover:border-orbit-blue/40 lg:grid-cols-[1.15fr_1fr]">
            {/* Visual side */}
            <div
              onClick={() => setCaseStudyProject(activeFeatured)}
              data-cursor="project"
              data-cursor-label="OPEN CASE STUDY"
              className="relative min-h-[260px] cursor-pointer border-b border-white/[0.08] lg:min-h-[380px] lg:border-b-0 lg:border-r"
            >
              <ProjectVisual project={activeFeatured} className="h-full w-full" />
              <div className="pointer-events-none absolute left-5 top-5 z-20 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/15 bg-[#050816]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 backdrop-blur-sm">
                  Project {activeFeatured.number}
                </span>
                {activeFeatured.achievementBadge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orbit-blue/45 bg-[#050816]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-sky-200 shadow-[0_0_20px_rgba(72,198,255,0.2)] backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
                    {activeFeatured.achievementBadge}
                  </span>
                )}
              </div>
            </div>

            {/* Editorial detail side */}
            <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
                  {activeFeatured.categoryLabel}
                </p>
                <h3 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.025em] text-white sm:text-[2.3rem]">
                  {activeFeatured.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {activeFeatured.subtitle}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {activeFeatured.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {activeFeatured.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
                <button
                  type="button"
                  onClick={() => setCaseStudyProject(activeFeatured)}
                  data-magnetic
                  data-cursor="project"
                  data-cursor-label="OPEN CASE STUDY"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orbit-blue to-orbit-violet px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-950 shadow-[0_8px_28px_rgba(72,198,255,0.22)] transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
                >
                  <span>Case Study</span>
                  <span aria-hidden="true">→</span>
                </button>

                <a
                  href={activeFeatured.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="LIVE DEMO"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white transition hover:border-orbit-blue/50 hover:bg-orbit-blue/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
                >
                  <span>Live Demo</span>
                  <span aria-hidden="true">↗</span>
                </a>

                {activeFeatured.githubUrl && (
                  <a
                    href={activeFeatured.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="cta"
                    data-cursor-label="GITHUB"
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300 underline underline-offset-4 transition hover:text-orbit-blue focus:outline-none focus-visible:text-orbit-blue"
                  >
                    GitHub
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleNextFeatured}
                  data-cursor="button"
                  data-cursor-label="EXPLORE"
                  className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 transition hover:text-white focus:outline-none focus-visible:text-orbit-blue"
                >
                  Next Featured →
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Stage 3 — Interactive 7-Project Gallery */}
        <div
          className={`mt-20 transition-all delay-150 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/85">
                / Complete Lineup
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                Explore All 7 Projects
              </h3>
            </div>
          </div>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="mt-6 flex flex-wrap items-center gap-2.5"
          >
            {PROJECT_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-cursor="button"
                  data-cursor-label="EXPLORE"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60 ${
                    isActive
                      ? 'border-orbit-blue/60 bg-orbit-blue/15 text-white shadow-[0_0_20px_rgba(72,198,255,0.18)]'
                      : 'border-white/[0.1] bg-white/[0.025] text-slate-400 hover:border-white/25 hover:text-slate-200'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* Gallery grid */}
          {filteredProjects.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  data-cursor="project"
                  data-cursor-label="VIEW PROJECT"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B1026]/65 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-orbit-blue/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_24px_rgba(72,198,255,0.1)]"
                >
                  <button
                    type="button"
                    onClick={() => setCaseStudyProject(project)}
                    aria-label={`Open case study for ${project.title}`}
                    className="relative h-44 w-full overflow-hidden border-b border-white/[0.08] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orbit-blue"
                  >
                    <ProjectVisual project={project} compact className="h-full w-full" />
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-[#050816]/80 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-200">
                      {project.number}
                    </span>
                    {project.achievementBadge && (
                      <span className="absolute bottom-3 left-3.5 rounded-full border border-orbit-blue/40 bg-[#050816]/85 px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-sky-200">
                        1st Prize · FIT-FEST 2026
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-orbit-blue/85">
                      {project.categoryLabel}
                    </p>
                    <h4 className="mt-1.5 font-display text-xl font-bold text-white transition-colors group-hover:text-sky-200">
                      {project.title}
                    </h4>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                      {project.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-white/[0.07] pt-4 text-[10px] font-mono uppercase tracking-[0.18em]">
                      <button
                        type="button"
                        onClick={() => setCaseStudyProject(project)}
                        data-cursor="project"
                        data-cursor-label="OPEN CASE STUDY"
                        className="text-sky-300 transition hover:text-white focus:outline-none focus-visible:text-white"
                      >
                        Case Study →
                      </button>

                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="cta"
                        data-cursor-label="LIVE DEMO"
                        className="text-slate-300 transition hover:text-orbit-blue focus:outline-none focus-visible:text-orbit-blue"
                      >
                        Live ↗
                      </a>

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="cta"
                          data-cursor-label="GITHUB"
                          className="ml-auto text-slate-400 transition hover:text-white focus:outline-none focus-visible:text-white"
                        >
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center">
              <p className="text-sm text-slate-400">
                No projects match this filter yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-orbit-blue underline underline-offset-4"
              >
                Show All Projects
              </button>
            </div>
          )}
        </div>

        {/* Stage 5 — Closing Experience & Transition to Sector 05 */}
        <div
          className={`mt-24 border-t border-white/[0.06] pt-16 text-center transition-all delay-200 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-orbit-blue/80">
            END OF SECTOR / 04
          </p>
          <p className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.025em] text-white sm:text-3xl lg:text-4xl">
            BEYOND PROJECTS,
            <span className="block">TOWARDS A BIGGER VISION.</span>
          </p>
          <p className="mt-1 bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text font-display text-2xl font-extrabold tracking-[-0.025em] text-transparent sm:text-3xl lg:text-4xl">
            BUILDING THE FUTURE.
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-slate-400">
            Every project is a new challenge. Every challenge is an opportunity
            to create something meaningful.
          </p>

          <div className="mt-10 inline-flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-500">
            <div className="h-9 w-px bg-gradient-to-b from-orbit-blue/60 to-orbit-violet/20" />
            <span>05 / Achievements &amp; Experience</span>
          </div>
        </div>
      </div>

      {/* Stage 4 — Project Case Study Modal */}
      <ProjectCaseStudyModal
        project={caseStudyProject}
        onClose={() => setCaseStudyProject(null)}
        onSelectProject={setCaseStudyProject}
        allProjects={PROJECTS}
      />
    </section>
  );
}
