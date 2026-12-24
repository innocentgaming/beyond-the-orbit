'use client';

import type { ProjectItem } from '@/data/projects';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
  compact?: boolean;
}

/**
 * Distinct illustrative cosmic/UI preview visuals for each project.
 * Explicitly labeled as "Illustrative Preview" so they are never misrepresented
 * as captured production screenshots.
 */
export function ProjectVisual({
  project,
  className = '',
  compact = false,
}: ProjectVisualProps) {
  const { visualKey, accent, secondaryAccent } = project;

  return (
    <div
      className={`relative overflow-hidden bg-[#070d20] ${className}`}
      aria-hidden="true"
    >
      {/* Subtle radial ambient glow unique to each project */}
      <div
        className="absolute -left-10 -top-10 h-44 w-44 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ backgroundColor: accent }}
      />
      <div
        className="absolute -bottom-12 -right-10 h-48 w-48 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-35"
        style={{ backgroundColor: secondaryAccent }}
      />

      {/* Delicate grid backdrop */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Domain-specific illustrative SVG artwork */}
      <svg
        viewBox="0 0 400 240"
        className="relative z-10 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.035]"
      >
        {visualKey === 'medilink' && (
          <g>
            {/* Coordinated clinic & emergency heartbeat arcs */}
            <circle cx="200" cy="120" r="78" fill="none" stroke={accent} strokeOpacity="0.18" strokeDasharray="4 6" />
            <circle cx="200" cy="120" r="50" fill="none" stroke={secondaryAccent} strokeOpacity="0.28" />
            <polyline
              points="40,126 120,126 142,126 158,86 176,158 196,74 214,142 228,118 248,126 360,126"
              fill="none"
              stroke={accent}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              [105, 68],
              [295, 72],
              [118, 178],
              [288, 172],
            ].map(([x, y], i) => (
              <g key={i}>
                <line x1={x} y1={y} x2="200" y2="120" stroke={accent} strokeOpacity="0.22" strokeWidth="1" />
                <circle cx={x} cy={y} r="6" fill="#0B1026" stroke={accent} strokeWidth="1.5" />
                <circle cx={x} cy={y} r="2" fill="#ffffff" />
              </g>
            ))}
            <rect x="188" y="108" width="24" height="24" rx="6" fill="#050816" stroke={accent} strokeWidth="1.5" />
            <path d="M200 114v12M194 120h12" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {visualKey === 'medistock' && (
          <g>
            {/* Inventory shelf bars + orbital exchange arc */}
            <path d="M72 162 Q200 28 328 162" fill="none" stroke={secondaryAccent} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 5" />
            <rect x="64" y="92" width="272" height="104" rx="12" fill="rgba(11,16,38,0.75)" stroke="rgba(148,163,184,0.22)" />
            {[
              { w: 148, y: 114, c: accent },
              { w: 108, y: 138, c: secondaryAccent },
              { w: 176, y: 162, c: '#38bdf8' },
            ].map((bar, i) => (
              <g key={i}>
                <rect x="88" y={bar.y} width="204" height="10" rx="5" fill="rgba(148,163,184,0.12)" />
                <rect x="88" y={bar.y} width={bar.w} height="10" rx="5" fill={bar.c} fillOpacity="0.78" />
                <circle cx="308" cy={bar.y + 5} r="4" fill={bar.c} />
              </g>
            ))}
            <circle cx="200" cy="64" r="10" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.5" />
            <circle cx="200" cy="64" r="3" fill="#ffffff" />
          </g>
        )}

        {visualKey === 'scamshield' && (
          <g>
            {/* Protective hexagonal shield + threat scan rings */}
            <circle cx="200" cy="120" r="82" fill="none" stroke={accent} strokeOpacity="0.16" strokeDasharray="3 7" />
            <circle cx="200" cy="120" r="62" fill="none" stroke={secondaryAccent} strokeOpacity="0.22" />
            <path
              d="M200 54 L252 74 V122 C252 154 229 178 200 190 C171 178 148 154 148 122 V74 Z"
              fill="rgba(11,16,38,0.82)"
              stroke={accent}
              strokeWidth="2"
            />
            <path
              d="M200 72 L236 86 V120 C236 144 220 162 200 172 C180 162 164 144 164 120 V86 Z"
              fill={accent}
              fillOpacity="0.14"
              stroke={secondaryAccent}
              strokeWidth="1"
            />
            <path d="M186 121 L196 131 L216 109" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {visualKey === 'breathesmart' && (
          <g>
            {/* Atmospheric AQI concentric waves */}
            {[86, 66, 46].map((r, i) => (
              <circle
                key={r}
                cx="200"
                cy="120"
                r={r}
                fill="none"
                stroke={i === 1 ? secondaryAccent : accent}
                strokeOpacity={0.22 + i * 0.14}
                strokeWidth={i === 2 ? 2 : 1.2}
                strokeDasharray={i === 0 ? '6 6' : undefined}
              />
            ))}
            <path d="M88 128 Q138 92 200 120 T312 112" fill="none" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
            <path d="M96 146 Q150 112 206 136 T304 128" fill="none" stroke={secondaryAccent} strokeWidth="1.5" strokeOpacity="0.55" />
            <circle cx="200" cy="120" r="14" fill={accent} fillOpacity="0.24" stroke={accent} strokeWidth="1.5" />
            <circle cx="200" cy="120" r="4" fill="#ffffff" />
          </g>
        )}

        {visualKey === 'ecotrack' && (
          <g>
            {/* Orbital carbon gauge + habit progression bars */}
            <circle cx="152" cy="120" r="56" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="8" />
            <circle
              cx="152"
              cy="120"
              r="56"
              fill="none"
              stroke={accent}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="240 360"
              transform="rotate(-90 152 120)"
            />
            <path d="M152 94 C170 106 172 130 152 146 C132 130 134 106 152 94 Z" fill={accent} fillOpacity="0.24" stroke={accent} strokeWidth="1.5" />
            {[
              { x: 244, h: 46 },
              { x: 266, h: 72 },
              { x: 288, h: 58 },
              { x: 310, h: 92 },
            ].map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={166 - b.h}
                width="13"
                height={b.h}
                rx="4"
                fill={i === 3 ? accent : secondaryAccent}
                fillOpacity={0.45 + i * 0.14}
              />
            ))}
          </g>
        )}

        {visualKey === 'stadiumgpt' && (
          <g>
            {/* Smart stadium orbital bowl geometry */}
            <ellipse cx="200" cy="124" rx="116" ry="58" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="1.5" />
            <ellipse cx="200" cy="124" rx="84" ry="40" fill="rgba(11,16,38,0.8)" stroke={secondaryAccent} strokeOpacity="0.55" strokeWidth="1.5" />
            <ellipse cx="200" cy="124" rx="44" ry="20" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1.2" />
            <line x1="200" y1="104" x2="200" y2="144" stroke={secondaryAccent} strokeOpacity="0.55" strokeWidth="1" />
            {[
              [112, 86],
              [288, 86],
              [112, 162],
              [288, 162],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="4.5" fill={accent} />
                <line x1={x} y1={y} x2="200" y2="124" stroke={accent} strokeOpacity="0.18" strokeDasharray="3 4" />
              </g>
            ))}
          </g>
        )}

        {visualKey === 'clarity' && (
          <g>
            {/* Structured legal document synthesis cards */}
            <rect x="108" y="48" width="128" height="144" rx="10" fill="rgba(11,16,38,0.88)" stroke="rgba(148,163,184,0.28)" />
            {[74, 94, 114, 134, 154].map((y, i) => (
              <rect
                key={y}
                x="128"
                y={y}
                width={i === 0 ? 54 : i === 4 ? 62 : 88}
                height="6"
                rx="3"
                fill={i === 0 ? accent : 'rgba(148,163,184,0.35)'}
              />
            ))}
            <rect x="206" y="88" width="96" height="82" rx="10" fill="#050816" stroke={secondaryAccent} strokeWidth="1.5" />
            <circle cx="232" cy="116" r="10" fill={secondaryAccent} fillOpacity="0.22" stroke={secondaryAccent} strokeWidth="1.4" />
            <circle cx="232" cy="116" r="3" fill="#ffffff" />
            <rect x="250" y="112" width="36" height="5" rx="2.5" fill={accent} fillOpacity="0.8" />
            <rect x="222" y="138" width="64" height="5" rx="2.5" fill="rgba(148,163,184,0.35)" />
            <rect x="222" y="150" width="46" height="5" rx="2.5" fill="rgba(148,163,184,0.25)" />
          </g>
        )}
      </svg>

      {/* Honest preview label */}
      {!compact && (
        <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full border border-white/10 bg-[#050816]/75 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.2em] text-slate-400 backdrop-blur-sm">
          Illustrative Preview
        </span>
      )}
    </div>
  );
}
