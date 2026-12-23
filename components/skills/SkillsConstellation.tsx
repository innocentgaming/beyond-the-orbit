'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SKILL_CATEGORIES,
  SKILL_CONNECTIONS,
  SKILL_NODES,
  type SkillCategoryId,
  type SkillNode,
} from '@/data/skills';

// Deterministic deep-space background stars inside SVG (prevents hydration mismatch)
const BG_STARS = [
  { x: 48, y: 64, r: 1.1, o: 0.45 },
  { x: 132, y: 318, r: 0.9, o: 0.3 },
  { x: 248, y: 58, r: 1.2, o: 0.4 },
  { x: 356, y: 122, r: 0.85, o: 0.35 },
  { x: 382, y: 392, r: 1.0, o: 0.32 },
  { x: 468, y: 48, r: 1.3, o: 0.42 },
  { x: 528, y: 416, r: 0.9, o: 0.28 },
  { x: 634, y: 78, r: 1.1, o: 0.4 },
  { x: 696, y: 242, r: 0.85, o: 0.3 },
  { x: 782, y: 44, r: 1.0, o: 0.36 },
  { x: 928, y: 92, r: 1.2, o: 0.42 },
  { x: 944, y: 312, r: 0.9, o: 0.35 },
  { x: 896, y: 518, r: 1.1, o: 0.32 },
  { x: 112, y: 516, r: 0.9, o: 0.34 },
  { x: 442, y: 524, r: 1.2, o: 0.38 },
  { x: 562, y: 146, r: 0.8, o: 0.28 },
  { x: 76, y: 394, r: 1.0, o: 0.3 },
  { x: 966, y: 414, r: 0.85, o: 0.28 },
];

const STATUS_BADGE_CLASSES: Record<SkillNode['status'], string> = {
  'Working with': 'border-orbit-blue/35 bg-orbit-blue/[0.12] text-sky-200',
  Learning: 'border-orbit-violet/35 bg-orbit-violet/[0.12] text-violet-200',
  Exploring: 'border-cyan-400/30 bg-cyan-400/[0.08] text-cyan-200',
};

export function SkillsConstellation() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId | 'all'>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('react');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const nodeMap = useMemo(() => {
    const map = new Map<string, SkillNode>();
    for (const n of SKILL_NODES) map.set(n.id, n);
    return map;
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map(SKILL_CATEGORIES.map((c) => [c.id, c]));
    return map;
  }, []);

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

  const activeSkillId = hoveredSkillId ?? selectedSkillId;
  const activeSkill = nodeMap.get(activeSkillId) ?? SKILL_NODES[0];
  const activeSkillCategory = categoryMap.get(activeSkill.category);

  // Compute connected node IDs for the currently hovered/selected skill
  const connectedIds = useMemo(() => {
    const set = new Set<string>([activeSkillId]);
    for (const conn of SKILL_CONNECTIONS) {
      if (conn.from === activeSkillId) set.add(conn.to);
      if (conn.to === activeSkillId) set.add(conn.from);
    }
    return set;
  }, [activeSkillId]);

  const handleSelectSkill = (id: string) => {
    setSelectedSkillId(id);
    setHasInteracted(true);
  };

  const handleCategoryChange = (cat: SkillCategoryId | 'all') => {
    setActiveCategory(cat);
    setHasInteracted(true);
    if (cat !== 'all') {
      const firstInCat = SKILL_NODES.find((n) => n.category === cat);
      if (firstInCat) setSelectedSkillId(firstInCat.id);
    }
  };

  const handleReset = () => {
    setActiveCategory('all');
    setHoveredSkillId(null);
    setSelectedSkillId('react');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = svgWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx * 8, y: ny * 6 });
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
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#050816] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle deep-space ambient atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/4 top-12 h-[420px] w-[420px] rounded-full bg-orbit-blue/[0.055] blur-[140px]" />
        <div className="absolute bottom-10 right-1/4 h-[460px] w-[460px] rounded-full bg-orbit-violet/[0.07] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* 1. Editorial Section Introduction */}
        <div
          className={`flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-7 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-orbit-blue/90">
              03 / SKILLS
            </p>
            <h2
              id="skills-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl"
            >
              MY TECHNICAL{' '}
              <span className="bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text text-transparent">
                UNIVERSE
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              Every technology I explore adds another star to my universe.
              Discover the tools, languages and ideas shaping my journey as a
              developer.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
            <span>
              {hasInteracted ? `${SKILL_NODES.length} Mapped Stars` : 'Hover or tap any star'}
            </span>
          </div>
        </div>

        {/* 2. Category Navigation */}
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
            data-cursor-label="SELECT CATEGORY"
            onClick={() => handleCategoryChange('all')}
            className={`rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60 ${
              activeCategory === 'all'
                ? 'border-orbit-blue/60 bg-orbit-blue/15 text-white shadow-[0_0_20px_rgba(72,198,255,0.2)]'
                : 'border-white/[0.1] bg-white/[0.025] text-slate-400 hover:border-white/25 hover:text-slate-200'
            }`}
          >
            All Constellations ({SKILL_NODES.length})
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
                data-cursor-label="SELECT CATEGORY"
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

          {activeCategory !== 'all' && (
            <button
              type="button"
              data-cursor="button"
              data-cursor-label="EXPLORE"
              onClick={handleReset}
              className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 underline underline-offset-4 transition-colors hover:text-orbit-blue focus:outline-none focus-visible:text-orbit-blue"
            >
              Reset View
            </button>
          )}
        </div>

        {/* 3. Main Interactive Constellation (Desktop / Tablet SVG) */}
        <div
          ref={svgWrapRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          data-cursor="scroll"
          data-cursor-label="EXPLORE"
          className={`relative mt-8 hidden overflow-hidden rounded-3xl border border-white/[0.08] bg-[radial-gradient(ellipse_at_50%_40%,rgba(11,16,38,0.85)_0%,rgba(5,8,22,0.96)_72%)] shadow-[0_30px_90px_rgba(0,0,0,0.55)] md:block transition-all delay-150 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Faint orbital guide rings */}
          <svg
            viewBox="0 0 1000 560"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive skills constellation map connecting programming languages, web development, AI/ML, databases, and tools"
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
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle cosmic nebula washes */}
            <circle cx="200" cy="210" r="190" fill="url(#nebulaCyan)" />
            <circle cx="515" cy="250" r="210" fill="url(#nebulaCyan)" opacity="0.65" />
            <circle cx="815" cy="200" r="185" fill="url(#nebulaViolet)" />
            <circle cx="755" cy="455" r="150" fill="url(#nebulaViolet)" opacity="0.7" />

            {/* Subtle orbital arcs */}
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

            {/* Background distant stars */}
            {BG_STARS.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#cbd5f5"
                opacity={s.o}
              />
            ))}

            {/* Constellation group labels */}
            {SKILL_CATEGORIES.map((cat) => {
              const inFilter = activeCategory === 'all' || activeCategory === cat.id;
              return (
                <text
                  key={cat.id}
                  x={cat.labelPos.x}
                  y={cat.labelPos.y}
                  textAnchor="middle"
                  fill={inFilter ? cat.accent : '#64748b'}
                  opacity={inFilter ? 0.78 : 0.25}
                  fontSize="10"
                  fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
                  letterSpacing="2.4"
                  className="uppercase transition-opacity duration-300"
                >
                  {cat.shortLabel}
                </text>
              );
            })}

            {/* Connecting orbital lines */}
            {SKILL_CONNECTIONS.map((conn) => {
              const a = nodeMap.get(conn.from);
              const b = nodeMap.get(conn.to);
              if (!a || !b) return null;

              const matchesFilter =
                activeCategory === 'all' ||
                a.category === activeCategory ||
                b.category === activeCategory;
              const isHighlighted =
                conn.from === activeSkillId || conn.to === activeSkillId;
              const catAccent = categoryMap.get(activeSkill.category)?.accent ?? '#48C6FF';

              let stroke = conn.crossGroup
                ? 'rgba(148,163,184,0.1)'
                : 'rgba(148,163,184,0.22)';
              let strokeWidth = conn.crossGroup ? 0.8 : 1.1;
              let opacity = matchesFilter ? 1 : 0.14;

              if (isHighlighted && matchesFilter) {
                stroke = catAccent;
                strokeWidth = 1.9;
                opacity = 0.95;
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
              const isSelected = node.id === activeSkillId;
              const isConnected = connectedIds.has(node.id);
              const inFilter =
                activeCategory === 'all' || node.category === activeCategory;
              const dimmed = !inFilter || (!isConnected && !isSelected);
              const offset = node.labelOffset ?? { dx: 0, dy: -16, anchor: 'middle' };

              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.name} — ${cat?.label ?? ''} (${node.status})`}
                  data-cursor="project"
                  data-cursor-label="VIEW SKILL"
                  onMouseEnter={() => setHoveredSkillId(node.id)}
                  onMouseLeave={() => setHoveredSkillId(null)}
                  onFocus={() => setHoveredSkillId(node.id)}
                  onBlur={() => setHoveredSkillId(null)}
                  onClick={() => handleSelectSkill(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectSkill(node.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                  opacity={inFilter ? (dimmed ? 0.38 : 1) : 0.18}
                  style={{ transition: 'opacity 0.3s ease' }}
                >
                  {/* Generous invisible hit area for effortless hovering */}
                  <circle cx={node.x} cy={node.y} r="22" fill="transparent" />

                  {/* Active selection outer halo */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.size + 10}
                      fill="none"
                      stroke={accent}
                      strokeWidth="1"
                      opacity="0.7"
                    />
                  )}

                  {/* Soft glow circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? node.size + 3 : node.size}
                    fill={accent}
                    filter={isSelected || isConnected ? 'url(#starGlow)' : undefined}
                    opacity={isSelected ? 1 : 0.85}
                    className="transition-all duration-300"
                  />

                  {/* Bright star core */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={Math.max(2, node.size * 0.42)}
                    fill="#ffffff"
                  />

                  {/* Readable skill label */}
                  <text
                    x={node.x + offset.dx}
                    y={node.y + offset.dy}
                    textAnchor={offset.anchor ?? 'middle'}
                    fill={isSelected ? '#ffffff' : isConnected ? '#e2e8f0' : '#94a3b8'}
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

        {/* Mobile / Narrow Screen Tap-to-Explore Constellation List */}
        <div
          className={`mt-7 grid grid-cols-2 gap-2.5 md:hidden transition-all delay-150 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {visibleSkills.map((node) => {
            const cat = categoryMap.get(node.category);
            const isSelected = node.id === activeSkillId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectSkill(node.id)}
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

        {/* 4. Selected Skill Information Panel */}
        <div
          aria-live="polite"
          className={`mt-6 rounded-2xl border border-white/[0.09] bg-[#0B1026]/70 p-6 backdrop-blur-md transition-all delay-200 duration-700 sm:p-7 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: activeSkillCategory?.accent ?? '#48C6FF',
                    boxShadow: `0 0 12px ${activeSkillCategory?.accent ?? '#48C6FF'}`,
                  }}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
                  {activeSkillCategory?.label}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] ${
                    STATUS_BADGE_CLASSES[activeSkill.status]
                  }`}
                >
                  {activeSkill.status}
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-xl font-bold text-white sm:text-2xl">
                {activeSkill.name}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {activeSkill.description}
              </p>
            </div>

            <div className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              {connectedIds.size - 1} Connected{' '}
              {connectedIds.size - 1 === 1 ? 'Star' : 'Stars'}
            </div>
          </div>
        </div>

        {/* 5. Closing Statement */}
        <p
          className={`mt-14 text-center font-display text-lg font-medium tracking-[-0.01em] text-slate-300 sm:mt-16 sm:text-xl transition-all delay-300 duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          &ldquo;The universe of technology is always expanding.{' '}
          <span className="bg-gradient-to-r from-orbit-blue to-orbit-violet bg-clip-text font-semibold text-transparent">
            So am I.
          </span>
          &rdquo;
        </p>
      </div>
    </section>
  );
}
