'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import { playPlanetClickSound, playPlanetHoverSound } from '@/lib/sound';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

const ProjectPlanetsCanvas = dynamic(
  () => import('./ProjectPlanetsCanvas').then((m) => m.ProjectPlanetsCanvas),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#03040A]" />,
  }
);

export function ProjectsUniverse() {
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const textTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<'orbit' | 'list'>('orbit');
  const [activeIndex, setActiveIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);

  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  const goToProject = useCallback(
    (nextIdx: number) => {
      const wrapped = (nextIdx + PROJECTS.length) % PROJECTS.length;
      if (wrapped === activeIndex) return;
      playPlanetClickSound();

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setActiveIndex(wrapped);
        setTextVisible(true);
        return;
      }

      // Fade text out while the camera glides ~1s to the next planet, then fade in
      setTextVisible(false);
      setActiveIndex(wrapped);
      if (textTimerRef.current !== null) window.clearTimeout(textTimerRef.current);
      textTimerRef.current = window.setTimeout(() => {
        setTextVisible(true);
      }, 420);
    },
    [activeIndex]
  );

  // Keyboard arrow navigation when Projects section is in view and modal closed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== 'orbit' || caseStudyProject) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.65 && rect.bottom > window.innerHeight * 0.35;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToProject(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToProject(activeIndex - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (textTimerRef.current !== null) window.clearTimeout(textTimerRef.current);
    };
  }, [activeIndex, caseStudyProject, goToProject, viewMode]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      goToProject(delta < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const openCaseStudy = (project: ProjectItem) => {
    playPlanetClickSound();
    setCaseStudyProject(project);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative z-20 min-h-screen w-full overflow-hidden bg-[#03040A] py-20 lg:py-0"
    >
      {/* Top chapter header + Plain List toggle */}
      <div className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 pt-4 sm:px-10 lg:absolute lg:inset-x-0 lg:top-24 lg:pt-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#FF9F45]">
          04 / PROJECT UNIVERSE
        </p>

        <div
          role="group"
          aria-label="Project view mode"
          className="inline-flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em]"
        >
          <button
            type="button"
            onClick={() => setViewMode('orbit')}
            className={`transition ${
              viewMode === 'orbit' ? 'text-[#FF9F45]' : 'text-slate-400 hover:text-[#F4F1EA]'
            }`}
          >
            Showcase
          </button>
          <span className="text-slate-700">/</span>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`transition ${
              viewMode === 'list' ? 'text-[#FF9F45]' : 'text-slate-400 hover:text-[#F4F1EA]'
            }`}
          >
            Plain List
          </button>
        </div>
      </div>

      {viewMode === 'orbit' ? (
        <div className="relative flex min-h-screen w-full flex-col lg:block">
          {/* RIGHT 60% (Desktop) / TOP (Mobile): One huge partly cropped planet */}
          <div className="relative h-[44vh] w-full sm:h-[52vh] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[62%]">
            <ProjectPlanetsCanvas
              activeId={activeProject.id}
              onSelect={openCaseStudy}
            />
          </div>

          {/* LEFT 40% (Desktop) / BELOW (Mobile): Clean editorial info with generous empty space */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pb-28 pt-6 sm:px-10 lg:min-h-screen lg:pb-24 lg:pt-28">
            <div
              className={`max-w-lg transition-all duration-700 ease-out lg:w-[40%] ${
                textVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em]">
                <span className="text-[#FF9F45]">{activeProject.number} / 07</span>
                {activeProject.achievementBadge && (
                  <span className="rounded-full border border-[#FF9F45]/60 px-3 py-0.5 text-[9.5px] text-[#FF9F45]">
                    1st Prize
                  </span>
                )}
              </div>

              <h2
                id="projects-heading"
                className="mt-4 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F4F1EA] sm:text-5xl lg:text-6xl"
              >
                {activeProject.title}
              </h2>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {activeProject.description}
              </p>

              {/* Tech tags — minimal, no heavy boxes */}
              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7FB4FF]">
                {activeProject.techStack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>

              {/* Action links: Approach, Live Demo, GitHub */}
              <div className="mt-9 flex flex-wrap items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em]">
                <button
                  type="button"
                  onClick={() => openCaseStudy(activeProject)}
                  data-cursor="project"
                  data-cursor-label="APPROACH"
                  className="rounded-full bg-[#FF9F45] px-6 py-3 font-semibold text-[#03040A] transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
                >
                  Approach →
                </button>

                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="DEMO"
                  className="border-b border-[#7FB4FF]/50 pb-0.5 text-[#F4F1EA] transition hover:border-[#FF9F45] hover:text-[#FF9F45]"
                >
                  Live Demo ↗
                </a>

                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="cta"
                    data-cursor-label="GITHUB"
                    className="border-b border-white/25 pb-0.5 text-slate-300 transition hover:border-[#F4F1EA] hover:text-[#F4F1EA]"
                  >
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* BOTTOM: Thin orbit line with 7 small dots + Prev / Next arrows */}
          <div className="absolute inset-x-0 bottom-8 z-20 mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 sm:px-10">
            <button
              type="button"
              onClick={() => goToProject(activeIndex - 1)}
              aria-label="Previous project"
              className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400 transition hover:text-[#FF9F45] focus:outline-none focus-visible:text-[#FF9F45]"
            >
              ← Prev
            </button>

            <div className="relative flex flex-1 max-w-md items-center justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/15"
              />
              {PROJECTS.map((project, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={project.id}
                    type="button"
                    aria-label={`View ${project.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    onMouseEnter={() => playPlanetHoverSound()}
                    onClick={() => goToProject(idx)}
                    className="relative z-10 flex h-6 w-6 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45] rounded-full"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isActive
                          ? 'h-2.5 w-2.5 bg-[#FF9F45] shadow-[0_0_12px_#FF9F45]'
                          : 'h-1.5 w-1.5 bg-white/35 hover:bg-white/80'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToProject(activeIndex + 1)}
              aria-label="Next project"
              className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400 transition hover:text-[#FF9F45] focus:outline-none focus-visible:text-[#FF9F45]"
            >
              Next →
            </button>
          </div>
        </div>
      ) : (
        /* PLAIN LIST VIEW — Clean recruiter index */
        <div className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-20 sm:px-10 lg:pt-36">
          <h2
            id="projects-heading"
            className="mb-8 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl"
          >
            All Seven Projects
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.12] font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  <th className="py-4 pr-4 font-medium">#</th>
                  <th className="px-4 py-4 font-medium">Project</th>
                  <th className="px-4 py-4 font-medium">Category</th>
                  <th className="px-4 py-4 font-medium">Stack</th>
                  <th className="py-4 pl-4 text-right font-medium">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-sm">
                {PROJECTS.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="py-4 pr-4 font-mono text-xs text-[#FF9F45]">
                      {project.number}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => openCaseStudy(project)}
                        className="text-left font-display font-bold text-[#F4F1EA] transition hover:text-[#FF9F45]"
                      >
                        {project.title}
                      </button>
                      {project.achievementBadge && (
                        <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#FF9F45]">
                          1st Prize
                        </span>
                      )}
                      <p className="mt-1 max-w-md text-xs text-slate-400">
                        {project.description}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#7FB4FF]">
                      {project.categoryLabel}
                    </td>
                    <td className="px-4 py-4 font-mono text-[11px] text-slate-300">
                      {project.techStack.join(' · ')}
                    </td>
                    <td className="whitespace-nowrap py-4 pl-4 text-right font-mono text-[10px] uppercase tracking-[0.16em]">
                      <div className="inline-flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => openCaseStudy(project)}
                          className="text-[#FF9F45] hover:underline"
                        >
                          Approach
                        </button>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#7FB4FF] hover:underline"
                        >
                          Live Demo ↗
                        </a>
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-300 hover:text-white hover:underline"
                          >
                            GitHub
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Case Study Modal */}
      <ProjectCaseStudyModal
        project={caseStudyProject}
        onClose={() => setCaseStudyProject(null)}
        onSelectProject={setCaseStudyProject}
        allProjects={PROJECTS}
      />
    </section>
  );
}
