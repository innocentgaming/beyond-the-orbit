'use client';

import { useEffect, useRef } from 'react';
import type { ProjectItem } from '@/data/projects';
import { playCaseStudyCloseSound, playCaseStudyOpenSound } from '@/lib/sound';
import { ProjectVisual } from './ProjectVisual';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  allProjects: ProjectItem[];
}

export function ProjectCaseStudyModal({
  project,
  onClose,
  onSelectProject,
  allProjects,
}: ProjectCaseStudyModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    playCaseStudyOpenSound();

    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    // Focus dialog container for screen readers & keyboard users
    const firstBtn = dialogRef.current?.querySelector<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])'
    );
    firstBtn?.focus();

    const currentIndex = allProjects.findIndex((p) => p.id === project.id);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playCaseStudyCloseSound();
        onClose();
      } else if (e.key === 'ArrowRight' && allProjects.length > 1) {
        onSelectProject(allProjects[(currentIndex + 1) % allProjects.length]);
      } else if (e.key === 'ArrowLeft' && allProjects.length > 1) {
        onSelectProject(
          allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]
        );
      } else if (e.key === 'Tab' && dialogRef.current) {
        // Focus trap inside modal
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [project, onClose, onSelectProject, allProjects]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050816]/85 p-4 backdrop-blur-xl sm:p-6"
      onClick={() => {
        playCaseStudyCloseSound();
        onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#080e24] shadow-[0_32px_100px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#080e24]/90 px-6 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            <span className="text-orbit-blue">PROJECT {project.number}</span>
            <span className="text-slate-600">/</span>
            <span className="truncate">{project.categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playCaseStudyCloseSound();
              onClose();
            }}
            data-cursor="button"
            data-cursor-label="CLOSE"
            aria-label="Close case study"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 transition hover:border-orbit-blue/50 hover:bg-orbit-blue/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
          >
            Close ✕
          </button>
        </div>

        {/* Visual header */}
        <div className="relative h-52 w-full border-b border-white/[0.08] sm:h-64">
          <ProjectVisual project={project} className="h-full w-full" />
        </div>

        {/* Content body */}
        <div className="p-6 sm:p-10">
          {project.achievementBadge && (
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orbit-blue/35 bg-orbit-blue/[0.1] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-sky-200">
              <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
              {project.achievementBadge}
            </div>
          )}

          <h3
            id="case-study-title"
            className="font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl"
          >
            {project.title}
          </h3>
          <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
            {project.subtitle}
          </p>

          {/* Structured Case Study Sections */}
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {[
              { num: '01', title: 'Context', text: project.caseStudy.context },
              { num: '02', title: 'Challenge', text: project.caseStudy.challenge },
              { num: '03', title: 'Approach', text: project.caseStudy.approach },
              { num: '05', title: 'Solution', text: project.caseStudy.solution },
            ].map((block) => (
              <div
                key={block.num}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
                  {block.num}. {block.title}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {block.text}
                </p>
              </div>
            ))}
          </div>

          {/* 04. Technology */}
          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
              04. Technology
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
            <p className="mt-3 font-mono text-[10px] text-slate-400">
              {project.techSourceNote}
            </p>
          </div>

          {/* Features & Learning Outcomes (verified) */}
          {(project.caseStudy.features?.length || project.caseStudy.learnings) && (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {project.caseStudy.features?.length ? (
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
                    Key Features
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-slate-300">
                    {project.caseStudy.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF9F45]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {project.caseStudy.learnings ? (
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
                    Learning Outcomes
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {project.caseStudy.learnings}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* 06. Try It */}
          <div className="mt-8 border-t border-white/[0.08] pt-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
              06. Try It
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3.5">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                data-cursor="cta"
                data-cursor-label="LIVE DEMO"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orbit-blue to-orbit-violet px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-950 shadow-[0_8px_28px_rgba(72,198,255,0.24)] transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
              >
                <span>Try It</span>
                <span aria-hidden="true">↗</span>
              </a>

              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  data-cursor="cta"
                  data-cursor-label="GITHUB"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:border-orbit-blue/50 hover:bg-orbit-blue/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
                >
                  <span>GitHub Repository</span>
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  GitHub link not provided
                </span>
              )}
            </div>
            {project.liveUrl.includes('onrender.com') && (
              <p className="mt-3 font-mono text-[10px] text-[#FF9F45]/90">
                Note: Render free-tier demos may take a minute to wake up.
              </p>
            )}
          </div>

          {/* 07. Prev / Next Project Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              data-cursor="project"
              data-cursor-label="PREV"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 transition hover:border-orbit-blue/50 hover:bg-orbit-blue/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
            >
              <span aria-hidden="true">←</span>
              <span>
                {prevProject.number} · {prevProject.title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              data-cursor="project"
              data-cursor-label="NEXT"
              className="inline-flex items-center gap-2 rounded-full border border-orbit-blue/40 bg-orbit-blue/[0.08] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-200 transition hover:border-orbit-blue hover:bg-orbit-blue/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue"
            >
              <span>
                {nextProject.number} · {nextProject.title}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
