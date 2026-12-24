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

// Ordered planet positions along the saffron orbital curve (SVG viewBox 1000x360)
const PLANET_LAYOUT: Record<
  ProjectItem['id'],
  { x: number; y: number; r: number; ring?: boolean }
> = {
  'medilink-care': { x: 120, y: 205, r: 42, ring: true },
  'medistock-ai': { x: 258, y: 124, r: 30 },
  'scamshield-ai': { x: 386, y: 226, r: 26 },
  'breathesmart-ai': { x: 512, y: 108, r: 24 },
  ecotrack: { x: 642, y: 214, r: 25 },
  stadiumgpt: { x: 768, y: 122, r: 27 },
  'clarity-legal-ai': { x: 892, y: 206, r: 26 },
};

const ORBIT_PATH =
  'M 40 245 C 145 190, 210 112, 258 124 C 318 140, 340 238, 386 226 C 446 210, 464 98, 512 108 C 570 120, 592 224, 642 214 C 700 202, 720 110, 768 122 C 824 136, 845 218, 965 182';

export function ProjectsUniverse() {
  const sectionRef = useRef<HTMLElement>(null);
  const flyTimerRef = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [viewMode, setViewMode] = useState<'orbit' | 'list'>('orbit');
  const [activeFilter, setActiveFilter] = useState<ProjectFilterId>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [flyingToId, setFlyingToId] = useState<string | null>(null);
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.filters.includes(activeFilter));
  }, [activeFilter]);

  const filteredIds = useMemo(
    () => new Set(filteredProjects.map((p) => p.id)),
    [filteredProjects]
  );

  const activePreview = useMemo(() => {
    if (hoveredId) {
      return PROJECTS.find((p) => p.id === hoveredId) ?? PROJECTS[0];
    }
    return filteredProjects[0] ?? PROJECTS[0];
  }, [hoveredId, filteredProjects]);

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
    return () => {
      observer.disconnect();
      if (flyTimerRef.current !== null) window.clearTimeout(flyTimerRef.current);
    };
  }, []);

  const handlePlanetSelect = (project: ProjectItem) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCaseStudyProject(project);
      return;
    }

    if (flyTimerRef.current !== null) window.clearTimeout(flyTimerRef.current);
    setFlyingToId(project.id);
    flyTimerRef.current = window.setTimeout(() => {
      setCaseStudyProject(project);
      setFlyingToId(null);
    }, 360);
  };

  // Weighted zoom-in transform toward the clicked planet
  const orbitTransform = useMemo(() => {
    if (!flyingToId) return 'translate3d(0, 0, 0) scale(1)';
    const layout = PLANET_LAYOUT[flyingToId];
    if (!layout) return 'translate3d(0, 0, 0) scale(1)';
    const dx = ((500 - layout.x) / 1000) * 65;
    const dy = ((180 - layout.y) / 360) * 45;
    return `translate3d(${dx.toFixed(1)}%, ${dy.toFixed(1)}%, 0) scale(1.48)`;
  }, [flyingToId]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#03040A] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle orbital ambient glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 top-24 h-[420px] w-[420px] rounded-full bg-[#FF9F45]/[0.05] blur-[150px]" />
        <div className="absolute -right-32 bottom-20 h-[440px] w-[440px] rounded-full bg-[#7FB4FF]/[0.055] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* Editorial Introduction */}
        <div
          className={`flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-8 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#FF9F45]">
              04 / PROJECT UNIVERSE
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-display text-3xl font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-6xl"
            >
              TURNING IDEAS
              <span className="block text-[#FF9F45]">INTO REALITY.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#F4F1EA]/85 sm:text-[15px]">
              &ldquo;I don&apos;t just study the universe. I build small worlds
              in it.&rdquo;
            </p>
          </div>

          {/* Recruiter View Toggle */}
          <div
            role="group"
            aria-label="Project view mode"
            className="inline-flex rounded-full border border-white/[0.12] bg-white/[0.03] p-1 font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            <button
              type="button"
              onClick={() => setViewMode('orbit')}
              data-cursor="button"
              data-cursor-label="EXPLORE"
              className={`rounded-full px-4 py-1.5 transition ${
                viewMode === 'orbit'
                  ? 'bg-[#FF9F45] font-semibold text-[#03040A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Orbit View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              data-cursor="button"
              data-cursor-label="LIST"
              className={`rounded-full px-4 py-1.5 transition ${
                viewMode === 'list'
                  ? 'bg-[#FF9F45] font-semibold text-[#03040A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Plain List
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-7 flex flex-wrap items-center gap-2"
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
                data-cursor-label="SELECT"
                onClick={() => setActiveFilter(filter.id)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]/70 ${
                  isActive
                    ? 'border-[#FF9F45]/70 bg-[#FF9F45]/15 text-[#F4F1EA]'
                    : 'border-white/[0.1] text-slate-400 hover:border-white/25 hover:text-[#F4F1EA]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* ORBIT VIEW — Seven Planets on the Saffron Orbit Line */}
        {viewMode === 'orbit' ? (
          <div
            className={`mt-10 transition-all duration-700 ${
              revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            {/* Interactive Planetary Orbit Track (Desktop/Tablet) */}
            <div
              data-cursor="scroll"
              data-cursor-label="EXPLORE"
              className="relative hidden overflow-hidden rounded-3xl border border-white/[0.08] bg-[#060812] md:block"
            >
              <svg
                viewBox="0 0 1000 360"
                className="h-auto w-full select-none"
                role="img"
                aria-label="Seven project planets along a saffron orbital path"
                style={{
                  transform: orbitTransform,
                  transition: 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <defs>
                  <filter id="saffronGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  {PROJECTS.map((p) => (
                    <radialGradient key={p.id} id={`planet-${p.id}`} cx="34%" cy="30%" r="72%">
                      <stop offset="0%" stopColor="#F4F1EA" stopOpacity="0.92" />
                      <stop offset="32%" stopColor={p.accent} />
                      <stop offset="86%" stopColor="#0B1026" />
                      <stop offset="100%" stopColor="#03040A" />
                    </radialGradient>
                  ))}
                </defs>

                {/* Signature glowing saffron orbit line */}
                <path
                  d={ORBIT_PATH}
                  fill="none"
                  stroke="#FF9F45"
                  strokeOpacity="0.26"
                  strokeWidth="6"
                  filter="url(#saffronGlow)"
                />
                <path
                  d={ORBIT_PATH}
                  fill="none"
                  stroke="#FF9F45"
                  strokeOpacity="0.85"
                  strokeWidth="1.4"
                  strokeDasharray="6 6"
                />

                {/* Seven Project Planets */}
                {PROJECTS.map((project) => {
                  const pos = PLANET_LAYOUT[project.id];
                  const inFilter = filteredIds.has(project.id);
                  const isHovered = hoveredId === project.id;
                  const labelAbove = pos.y > 165;

                  return (
                    <g
                      key={project.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open case study for ${project.title}`}
                      data-cursor="project"
                      data-cursor-label="VIEW PROJECT"
                      onMouseEnter={() => setHoveredId(project.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(project.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => handlePlanetSelect(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handlePlanetSelect(project);
                        }
                      }}
                      className="cursor-pointer outline-none"
                      opacity={inFilter ? 1 : 0.22}
                      style={{ transition: 'opacity 0.3s ease' }}
                    >
                      {/* Generous hit target */}
                      <circle cx={pos.x} cy={pos.y} r={pos.r + 18} fill="transparent" />

                      {/* Orbital ring on featured MediLink CARE planet */}
                      {pos.ring && (
                        <ellipse
                          cx={pos.x}
                          cy={pos.y}
                          rx={pos.r + 22}
                          ry="13"
                          fill="none"
                          stroke="#FF9F45"
                          strokeOpacity={isHovered ? 0.95 : 0.58}
                          strokeWidth="1.5"
                          transform={`rotate(-18 ${pos.x} ${pos.y})`}
                        />
                      )}

                      {/* Subtle atmosphere halo */}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isHovered ? pos.r + 9 : pos.r + 4}
                        fill={project.id === 'medilink-care' ? '#FF9F45' : project.accent}
                        opacity={isHovered ? 0.28 : 0.12}
                        style={{ transition: 'all 0.28s ease' }}
                      />

                      {/* Planet body */}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isHovered ? pos.r + 2.5 : pos.r}
                        fill={`url(#planet-${project.id})`}
                        stroke={isHovered ? '#FF9F45' : 'rgba(244,241,234,0.22)'}
                        strokeWidth={isHovered ? 1.6 : 0.8}
                        style={{ transition: 'all 0.28s ease' }}
                      />

                      {/* Project number */}
                      <text
                        x={pos.x}
                        y={pos.y + 4}
                        textAnchor="middle"
                        fill="#03040A"
                        fontSize={project.id === 'medilink-care' ? '12' : '10'}
                        fontWeight="700"
                        fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
                      >
                        {project.number}
                      </text>

                      {/* Planet label */}
                      <text
                        x={pos.x}
                        y={labelAbove ? pos.y - pos.r - 18 : pos.y + pos.r + 24}
                        textAnchor="middle"
                        fill={isHovered ? '#FF9F45' : '#F4F1EA'}
                        fontSize={project.id === 'medilink-care' ? '13.5' : '12'}
                        fontWeight="600"
                        fontFamily="var(--font-inter), Inter, system-ui, sans-serif"
                      >
                        {project.title}
                      </text>
                      {project.achievementBadge && (
                        <text
                          x={pos.x}
                          y={pos.y + pos.r + 22}
                          textAnchor="middle"
                          fill="#FF9F45"
                          fontSize="9"
                          letterSpacing="1.6"
                          fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
                        >
                          1ST PRIZE · FIT-FEST 2026
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile Planet List (touch-friendly fallback) */}
            <div className="space-y-2.5 md:hidden">
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handlePlanetSelect(project)}
                  className="flex w-full items-center gap-4 rounded-2xl border border-white/[0.1] bg-[#060812] p-4 text-left transition hover:border-[#FF9F45]/50"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold text-[#03040A]"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, #F4F1EA, ${project.accent})`,
                    }}
                  >
                    {project.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-[#F4F1EA]">
                      {project.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-slate-400">
                      {project.achievementBadge || project.categoryLabel}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#FF9F45]">→</span>
                </button>
              ))}
            </div>

            {/* Selected Planet Summary Strip */}
            <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#060812] md:grid-cols-[280px_1fr]">
              <div className="relative h-40 border-b border-white/[0.08] md:h-auto md:border-b-0 md:border-r">
                <ProjectVisual project={activePreview} className="h-full w-full" />
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em]">
                    <span className="text-[#FF9F45]">
                      Planet {activePreview.number}
                    </span>
                    <span className="text-slate-600">/</span>
                    <span className="text-[#7FB4FF]">
                      {activePreview.categoryLabel}
                    </span>
                    {activePreview.achievementBadge && (
                      <span className="rounded-full border border-[#FF9F45]/45 px-2.5 py-0.5 text-[9px] text-[#FF9F45]">
                        {activePreview.achievementBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F1EA]">
                    {activePreview.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                    {activePreview.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/[0.07] pt-4 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <button
                    type="button"
                    onClick={() => handlePlanetSelect(activePreview)}
                    data-cursor="project"
                    data-cursor-label="OPEN CASE STUDY"
                    className="rounded-full bg-[#FF9F45] px-5 py-2.5 font-semibold text-[#03040A] transition hover:opacity-90"
                  >
                    Open Case Study →
                  </button>
                  <a
                    href={activePreview.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="cta"
                    data-cursor-label="LIVE DEMO"
                    className="text-[#7FB4FF] transition hover:text-[#F4F1EA]"
                  >
                    Live Demo ↗
                  </a>
                  {activePreview.githubUrl && (
                    <a
                      href={activePreview.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="cta"
                      data-cursor-label="GITHUB"
                      className="text-slate-300 transition hover:text-[#F4F1EA]"
                    >
                      GitHub →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* PLAIN LIST VIEW — Clean, fast recruiter index */
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#060812]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  <th className="px-5 py-4 font-medium">#</th>
                  <th className="px-5 py-4 font-medium">Project</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Verified Stack</th>
                  <th className="px-5 py-4 font-medium text-right">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-[#FF9F45]">
                      {project.number}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setCaseStudyProject(project)}
                        data-cursor="project"
                        data-cursor-label="OPEN CASE STUDY"
                        className="text-left font-display font-bold text-[#F4F1EA] transition hover:text-[#FF9F45]"
                      >
                        {project.title}
                      </button>
                      {project.achievementBadge && (
                        <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#FF9F45]">
                          {project.achievementBadge}
                        </p>
                      )}
                      <p className="mt-1 max-w-md text-xs text-slate-400">
                        {project.description}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#7FB4FF]">
                      {project.categoryLabel}
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-slate-300">
                      {project.techStack.join(' · ')}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-mono text-[10px] uppercase tracking-[0.16em]">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setCaseStudyProject(project)}
                          className="text-[#FF9F45] hover:underline"
                        >
                          Case Study
                        </button>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#7FB4FF] hover:underline"
                        >
                          Demo ↗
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
        )}

        {/* Closing Experience */}
        <div className="mt-20 border-t border-white/[0.06] pt-14 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#FF9F45]">
            END OF SECTOR / 04
          </p>
          <p className="mt-3 font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F1EA] sm:text-3xl">
            THE NEXT MISSION IS YET TO BE WRITTEN.
          </p>
          <div className="mt-8 inline-flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400">
            <div className="h-8 w-px bg-gradient-to-b from-[#FF9F45]/70 to-transparent" />
            <span>05 / Achievements &amp; Experience</span>
          </div>
        </div>
      </div>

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
