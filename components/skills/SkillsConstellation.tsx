'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SKILL_CATEGORIES,
  SKILL_CONNECTIONS,
  SKILL_NODES,
  type SkillCategoryId,
  type SkillNode,
} from '@/data/skills';

// Deterministic deep-space background stars with subtle twinkle delays
const BG_STARS = [
  { x: 48, y: 64, r: 1.15, o: 0.5, d: '0s' },
  { x: 132, y: 318, r: 0.9, o: 0.32, d: '1.1s' },
  { x: 248, y: 58, r: 1.2, o: 0.42, d: '2.3s' },
  { x: 356, y: 122, r: 0.85, o: 0.35, d: '0.7s' },
  { x: 382, y: 392, r: 1.0, o: 0.34, d: '1.8s' },
  { x: 468, y: 48, r: 1.3, o: 0.44, d: '2.9s' },
  { x: 528, y: 416, r: 0.9, o: 0.3, d: '0.4s' },
  { x: 634, y: 78, r: 1.1, o: 0.42, d: '1.5s' },
  { x: 696, y: 242, r: 0.85, o: 0.32, d: '2.6s' },
  { x: 782, y: 44, r: 1.05, o: 0.38, d: '0.9s' },
  { x: 928, y: 92, r: 1.2, o: 0.44, d: '2.0s' },
  { x: 944, y: 312, r: 0.9, o: 0.36, d: '3.1s' },
  { x: 896, y: 518, r: 1.1, o: 0.34, d: '1.3s' },
  { x: 112, y: 516, r: 0.95, o: 0.34, d: '2.2s' },
  { x: 442, y: 524, r: 1.2, o: 0.38, d: '0.5s' },
  { x: 562, y: 146, r: 0.8, o: 0.28, d: '1.7s' },
  { x: 76, y: 394, r: 1.0, o: 0.32, d: '2.8s' },
  { x: 966, y: 414, r: 0.85, o: 0.3, d: '1.0s' },
];

const STATUS_BADGE_CLASSES: Record<SkillNode['status'], string> = {
  'Working with': 'border-orbit-blue/35 bg-orbit-blue/[0.12] text-sky-200',
  'Currently Learning': 'border-orbit-violet/35 bg-orbit-violet/[0.12] text-violet-200',
  Exploring: 'border-cyan-400/30 bg-cyan-400/[0.08] text-cyan-200',
};

export function SkillsConstellation() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId | 'all'>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>('cpp');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const nodeMap = useMemo(() => {
    const map = new Map<string, SkillNode>();
    for (const n of SKILL_NODES) map.set(n.id, n);
    return map;
  }, []);

  const categoryMap = useMemo(
    () => new Map(SKILL_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    if (mq.matches) {
      setRevealed(true);
      return () => mq.removeEventListener('change', onMq);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      mq.removeEventListener('change', onMq);
    };
  }, []);

  const focusSkillId = hoveredSkillId ?? selectedSkillId;
  const activeSkill = focusSkillId ? nodeMap.get(focusSkillId) ?? null : null;
  const activeSkillCategory = activeSkill
    ? categoryMap.get(activeSkill.category)
    : undefined;

  const connectedNodes = useMemo(() => {
    if (!focusSkillId) return [] as SkillNode[];
    const ids = new Set<string>();
    for (const conn of SKILL_CONNECTIONS) {
      if (conn.from === focusSkillId) ids.add(conn.to);
      if (conn.to === focusSkillId) ids.add(conn.from);
    }
    return Array.from(ids)
      .map((id) => nodeMap.get(id))
      .filter((n): n is SkillNode => Boolean(n));
  }, [focusSkillId, nodeMap]);

  const connectedIdSet = useMemo(() => {
    const set = new Set<string>();
    if (focusSkillId) set.add(focusSkillId);
    for (const n of connectedNodes) set.add(n.id);
    return set;
  }, [focusSkillId, connectedNodes]);

  const handleToggleSkill = (id: string) => {
    setSelectedSkillId((prev) => (prev === id ? null : id));
  };

  const handleCategoryChange = (cat: SkillCategoryId | 'all') => {
    setActiveCategory(cat);
    if (cat !== 'all') {
      const firstInCat = SKILL_NODES.find((n) => n.category === cat);
      if (firstInCat) setSelectedSkillId(firstInCat.id);
    }
  };

  const handleReset = () => {
    setActiveCategory('all');
    setHoveredSkillId(null);
    setSelectedSkillId(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = svgWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx * 7, y: ny * 5 });
  };

  const handlePointerLeave = () => {
    setHoveredSkillId(null);
    setParallax({ x: 0, y: 0 });
  };

  const visibleSkills =
    activeCategory === 'all'
      ? SKILL_NODES
      : SKILL_NODES.filter((n) => n.category === activeCategory);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative z-20 w-full overflow-hidden bg-gradient-to-b from-[#03040A]/45 via-[#03040A]/68 to-[#03040A]/45 py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle deep-space ambient atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/4 top-12 h-[420px] w-[420px] rounded-full bg-orbit-blue/[0.055] blur-[140px]" />
        <div className="absolute bottom-10 right-1/4 h-[460px] w-[460px] rounded-full bg-orbit-violet/[0.07] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* Editorial Section Introduction */}
        <div
          className={`flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-7 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-orbit-blue/90">
              03 / SKILLS CONSTELLATION
            </p>
            <h2
              id="skills-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl"
            >
              MY WORLD OF{' '}
              <span className="bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text text-transparent">
                TECHNOLOGY.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              A growing collection of languages, tools and ideas that shape the
              way I build, experiment and solve problems.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
            <span>Select any star to explore</span>
          </div>
        </div>

        {/* Category Navigation */}
        <div
          role="tablist"
          aria-label="Filter skill constellations"
          className={`mt-8 flex flex-wrap items-center gap-2.5 transition-all delay-100 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            data-cursor="button"
            data-cursor-label="SELECT"
            onClick={() => handleCategoryChange('all')}
            className={`rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60 ${
              activeCategory === 'all'
                ? 'border-orbit-blue/60 bg-orbit-blue/15 text-white shadow-[0_0_20px_rgba(72,198,255,0.2)]'
                : 'border-white/[0.1] bg-white/[0.025] text-slate-400 hover:border-white/25 hover:text-slate-200'
            }`}
          >
            All Systems
          </button>

          {SKILL_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-cursor="button"
                data-cursor-label="SELECT"
                onClick={() => handleCategoryChange(cat.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60 ${
                  isSelected
                    ? 'border-white/35 bg-white/[0.08] text-white shadow-[0_0_20px_rgba(139,92,246,0.22)]'
                    : 'border-white/[0.1] bg-white/[0.025] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: cat.accent,
                    boxShadow: isSelected ? `0 0 8px ${cat.accent}` : 'none',
                  }}
                />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}

          {(activeCategory !== 'all' || selectedSkillId !== null) && (
            <button
              type="button"
              data-cursor="button"
              data-cursor-label="RESET MAP"
              onClick={handleReset}
              className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 underline underline-offset-4 transition-colors hover:text-orbit-blue focus:outline-none focus-visible:text-orbit-blue"
            >
              Reset Map
            </button>
          )}
        </div>

        {/* Main Spatial Layout: Constellation + Side Detail Panel (Desktop) */}
        <div
          className={`mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-stretch transition-all delay-150 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Desktop / Tablet Interactive SVG Star Map */}
          <div
            ref={svgWrapRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            data-cursor="scroll"
            data-cursor-label="EXPLORE"
            className="relative hidden overflow-hidden rounded-3xl border border-white/[0.08] bg-[radial-gradient(ellipse_at_50%_40%,rgba(11,16,38,0.88)_0%,rgba(5,8,22,0.98)_74%)] shadow-[0_30px_90px_rgba(0,0,0,0.55)] md:flex md:items-center"
          >
            <svg
              viewBox="0 0 1000 560"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive skills constellation map connecting programming languages, web development, AI and data, databases, and tools"
              style={{
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(${parallax.x.toFixed(2)}px, ${parallax.y.toFixed(2)}px, 0)`,
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <defs>
                <filter id="starGlow" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <radialGradient id="nebulaCyan" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#48C6FF" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#48C6FF" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="nebulaViolet" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft cosmic nebula regions */}
              <circle cx="200" cy="210" r="190" fill="url(#nebulaCyan)" />
              <circle cx="515" cy="250" r="210" fill="url(#nebulaCyan)" opacity="0.65" />
              <circle cx="815" cy="200" r="185" fill="url(#nebulaViolet)" />
              <circle cx="755" cy="455" r="150" fill="url(#nebulaViolet)" opacity="0.7" />

              {/* Subtle orbital guide rings */}
              <ellipse
                cx="500"
                cy="285"
                rx="410"
                ry="205"
                fill="none"
                stroke="rgba(148,163,184,0.06)"
                strokeDasharray="3 8"
              />
              <ellipse
                cx="500"
                cy="285"
                rx="250"
                ry="135"
                fill="none"
                stroke="rgba(72,198,255,0.06)"
              />

              {/* Subtle twinkling background stars */}
              {BG_STARS.map((s, idx) => (
                <circle
                  key={idx}
                  cx={s.x}
                  cy={s.y}
                  r={s.r}
                  fill="#cbd5f5"
                  opacity={s.o}
                  className={reducedMotion ? undefined : 'animate-pulse-slow'}
                  style={reducedMotion ? undefined : { animationDelay: s.d }}
                />
              ))}

              {/* Cluster labels */}
              {SKILL_CATEGORIES.map((cat) => {
                const inFilter = activeCategory === 'all' || activeCategory === cat.id;
                return (
                  <text
                    key={cat.id}
                    x={cat.labelPos.x}
                    y={cat.labelPos.y}
                    textAnchor="middle"
                    fill={inFilter ? cat.accent : '#64748b'}
                    opacity={inFilter ? 0.8 : 0.25}
                    fontSize="10"
                    fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
                    letterSpacing="2.4"
                    className="uppercase transition-opacity duration-300"
                  >
                    {cat.shortLabel}
                  </text>
                );
              })}

              {/* Orbital connecting lines */}
              {SKILL_CONNECTIONS.map((conn) => {
                const a = nodeMap.get(conn.from);
                const b = nodeMap.get(conn.to);
                if (!a || !b) return null;

                const matchesFilter =
                  activeCategory === 'all' ||
                  a.category === activeCategory ||
                  b.category === activeCategory;
                const isHighlighted =
                  focusSkillId !== null &&
                  (conn.from === focusSkillId || conn.to === focusSkillId);
                const lineAccent = activeSkillCategory?.accent ?? '#48C6FF';

                let stroke = conn.crossGroup
                  ? 'rgba(148,163,184,0.1)'
                  : 'rgba(148,163,184,0.22)';
                let strokeWidth = conn.crossGroup ? 0.8 : 1.1;
                let opacity = matchesFilter ? 1 : 0.14;

                if (isHighlighted && matchesFilter) {
                  stroke = lineAccent;
                  strokeWidth = 2;
                  opacity = 0.95;
                } else if (focusSkillId !== null && matchesFilter) {
                  opacity = conn.crossGroup ? 0.25 : 0.42;
                } else if (!matchesFilter) {
                  opacity = 0.08;
                }

                return (
                  <line
                    key={`${conn.from}-${conn.to}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={conn.crossGroup && !isHighlighted ? '2 5' : undefined}
                    opacity={opacity}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Skill Star Nodes */}
              {SKILL_NODES.map((node) => {
                const cat = categoryMap.get(node.category);
                const accent = cat?.accent ?? '#48C6FF';
                const isSelected = node.id === focusSkillId;
                const isConnected = connectedIdSet.has(node.id);
                const inFilter =
                  activeCategory === 'all' || node.category === activeCategory;
                const dimmed =
                  !inFilter ||
                  (focusSkillId !== null && !isConnected && !isSelected);
                const offset = node.labelOffset ?? { dx: 0, dy: -16, anchor: 'middle' };

                return (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selectedSkillId === node.id}
                    aria-label={`${node.name} — ${cat?.label ?? ''} (${node.status})`}
                    data-cursor="project"
                    data-cursor-label="VIEW SKILL"
                    onMouseEnter={() => setHoveredSkillId(node.id)}
                    onMouseLeave={() => setHoveredSkillId(null)}
                    onFocus={() => setHoveredSkillId(node.id)}
                    onBlur={() => setHoveredSkillId(null)}
                    onClick={() => handleToggleSkill(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleSkill(node.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                    opacity={inFilter ? (dimmed ? 0.36 : 1) : 0.16}
                    style={{ transition: 'opacity 0.3s ease' }}
                  >
                    <circle cx={node.x} cy={node.y} r="22" fill="transparent" />

                    {isSelected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.size + 10}
                        fill="none"
                        stroke={accent}
                        strokeWidth="1"
                        opacity="0.72"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? node.size + 3 : node.size}
                      fill={accent}
                      filter={isSelected || (focusSkillId && isConnected) ? 'url(#starGlow)' : undefined}
                      opacity={isSelected ? 1 : 0.85}
                      className="transition-all duration-300"
                    />

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={Math.max(2, node.size * 0.42)}
                      fill="#ffffff"
                    />

                    <text
                      x={node.x + offset.dx}
                      y={node.y + offset.dy}
                      textAnchor={offset.anchor ?? 'middle'}
                      fill={
                        isSelected
                          ? '#ffffff'
                          : focusSkillId && isConnected
                            ? '#e2e8f0'
                            : '#94a3b8'
                      }
                      fontSize={isSelected ? '12.5' : '11.2'}
                      fontWeight={isSelected ? '600' : '500'}
                      fontFamily="var(--font-inter), Inter, system-ui, sans-serif"
                      className="pointer-events-none transition-all duration-200"
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile Touch-Friendly Constellation Grid */}
          <div className="grid grid-cols-2 gap-2.5 md:hidden">
            {visibleSkills.map((node) => {
              const cat = categoryMap.get(node.category);
              const isSelected = node.id === focusSkillId;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={selectedSkillId === node.id}
                  onClick={() => handleToggleSkill(node.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-all ${
                    isSelected
                      ? 'border-orbit-blue/55 bg-orbit-blue/[0.12] text-white shadow-[0_0_20px_rgba(72,198,255,0.16)]'
                      : 'border-white/[0.08] bg-white/[0.025] text-slate-300'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: cat?.accent ?? '#48C6FF',
                      boxShadow: isSelected
                        ? `0 0 10px ${cat?.accent ?? '#48C6FF'}`
                        : 'none',
                    }}
                  />
                  <span className="truncate text-xs font-medium">{node.name}</span>
                </button>
              );
            })}
          </div>

          {/* Side Detail Panel (Desktop) / Bottom Detail Panel (Mobile) */}
          <aside
            aria-live="polite"
            className="flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#0B1026]/75 p-6 backdrop-blur-md"
          >
            {activeSkill && activeSkillCategory ? (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: activeSkillCategory.accent,
                      boxShadow: `0 0 12px ${activeSkillCategory.accent}`,
                    }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                    {activeSkillCategory.label}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-white">
                  {activeSkill.name}
                </h3>

                <span
                  className={`mt-3 inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] ${
                    STATUS_BADGE_CLASSES[activeSkill.status]
                  }`}
                >
                  {activeSkill.status}
                </span>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {activeSkill.description}
                </p>

                {connectedNodes.length > 0 && (
                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                      Related Technologies
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {connectedNodes.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          data-cursor="button"
                          data-cursor-label="VIEW SKILL"
                          onClick={() => setSelectedSkillId(rel.id)}
                          className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-slate-300 transition hover:border-orbit-blue/45 hover:bg-orbit-blue/10 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-orbit-blue"
                        >
                          {rel.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/80">
                  / Constellation Overview
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-white">
                  Explore any star
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  Hover or select any technology node in the map to inspect its
                  role, learning status, and connected disciplines.
                </p>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
              <span>{SKILL_NODES.length} Stars</span>
              <span>{SKILL_CATEGORIES.length} Clusters</span>
            </div>
          </aside>
        </div>

        {/* Closing Statement & Subtle Transition to Phase 4 */}
        <div
          className={`mt-16 border-t border-white/[0.06] pt-14 text-center sm:mt-20 sm:pt-16 transition-all delay-200 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <p className="font-display text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl lg:text-3xl">
            THE UNIVERSE OF TECHNOLOGY IS ALWAYS EXPANDING.
          </p>
          <p className="mt-1 bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text font-display text-xl font-extrabold tracking-[-0.02em] text-transparent sm:text-2xl lg:text-3xl">
            SO AM I.
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-slate-400">
            Every skill is another beginning. Every project is another
            destination.
          </p>

          <div className="mt-10 inline-flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400">
            <div className="h-8 w-px bg-gradient-to-b from-orbit-blue/60 to-orbit-violet/20" />
            <span>04 / Project Universe</span>
          </div>
        </div>
      </div>
    </section>
  );
}
