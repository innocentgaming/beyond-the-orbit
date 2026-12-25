'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PROJECTS, type ProjectItem } from '@/data/projects';

/**
 * Navigation button + accessible viewport-level portal modal listing all 7 projects.
 */
export function ProjectIndexButton() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const first = dialogRef.current?.querySelector<HTMLElement>('button, a[href]');
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const f = focusables[0];
        const l = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === f) {
          e.preventDefault();
          l.focus();
        } else if (!e.shiftKey && document.activeElement === l) {
          e.preventDefault();
          f.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [open]);

  const handleSelectProject = (project: ProjectItem) => {
    setOpen(false);
    // Scroll to #projects and open that project's case study popup
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.dispatchEvent(new CustomEvent('bto:open-project', { detail: project.id }));
  };

  const modal = open ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-index-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#03040A]/90 p-4 backdrop-blur-md sm:p-6"
      onClick={() => setOpen(false)}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/[0.14] bg-[#060812] shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
      >
        {/* Fixed header inside modal so title & Close button are always visible */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-6 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF9F45]">
              Project Index
            </p>
            <h2
              id="project-index-title"
              className="mt-1 font-display text-xl font-bold text-[#F4F1EA] sm:text-2xl"
            >
              All 7 Deployed Projects
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close project index"
            className="shrink-0 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
          >
            Close ✕
          </button>
        </div>

        {/* Scrollable project list */}
        <ul className="divide-y divide-white/[0.07] overflow-y-auto px-6 py-2 sm:px-8">
          {PROJECTS.map((project) => (
            <li
              key={project.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-[#FF9F45]">
                    {project.number}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectProject(project)}
                    className="text-left font-display text-base font-bold text-[#F4F1EA] transition hover:text-[#FF9F45] focus:outline-none focus-visible:text-[#FF9F45]"
                  >
                    {project.title}
                  </button>
                  {project.achievementBadge && (
                    <span className="hidden rounded-full border border-[#FF9F45]/45 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#FF9F45] sm:inline">
                      1st Prize
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                  {project.categoryLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                <button
                  type="button"
                  onClick={() => handleSelectProject(project)}
                  className="text-[#FF9F45] hover:underline"
                >
                  Details
                </button>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#48C6FF] hover:underline"
                >
                  Live Demo ↗
                </a>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-[#F4F1EA] hover:underline"
                  >
                    GitHub
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-cursor="button"
        data-cursor-label="INDEX"
        className="whitespace-nowrap transition-colors hover:text-[#FF9F45] focus:outline-none focus-visible:text-[#FF9F45]"
      >
        Project index
      </button>
      {mounted && modal ? createPortal(modal, document.body) : null}
    </>
  );
}
