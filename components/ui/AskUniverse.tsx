'use client';

import { FormEvent, useState } from 'react';

interface RouteMatch {
  label: string;
  href: string;
  keywords: string[];
  summary: string;
  download?: boolean;
}

const ROUTES: RouteMatch[] = [
  {
    label: 'Projects',
    href: '#projects',
    keywords: ['project', 'projects', 'work', 'demo', 'medilink', 'medistock', 'scamshield', 'breathesmart', 'ecotrack', 'stadiumgpt', 'clarity', 'legal', 'portfolio'],
    summary: 'Jump to Project Universe — 7 deployed projects and case studies.',
  },
  {
    label: 'Skills',
    href: '#skills',
    keywords: ['skill', 'skills', 'stack', 'tech', 'c++', 'python', 'react', 'next', 'typescript', 'javascript', 'mysql', 'mongodb', 'three', 'git', 'ml', 'ai'],
    summary: 'Jump to Skills Constellation — 5 technology clusters and 18 nodes.',
  },
  {
    label: 'Achievements',
    href: '#achievements',
    keywords: ['achievements', 'achievement', 'fit-fest', 'fitfest', 'award', 'prize', 'winner', 'milestone', 'club', 'csi', 'ar/vr', 'hackathon', '7000'],
    summary: 'Jump to Achievements — FIT-FEST 2026 First Prize (MediLink CARE, ₹7,000, Flora Institute of Technology).',
  },
  {
    label: 'Resume',
    href: '/assets/Aditya-Yadav-Resume.pdf',
    keywords: ['resume', 'cv', 'pdf', 'download'],
    summary: 'Download Aditya-Yadav-Resume.pdf.',
    download: true,
  },
  {
    label: 'Contact',
    href: '#contact',
    keywords: ['contact', 'email', 'hire', 'internship', 'reach', 'message', 'linkedin', 'github', 'mail'],
    summary: 'Jump to Contact Signal — email, links, and message form.',
  },
];

/**
 * Local keyword-based portfolio navigator ("Ask my universe").
 * Runs strictly client-side with zero external API calls.
 */
export function AskUniverse() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ found: boolean; message: string; route?: RouteMatch } | null>(null);

  const runSearch = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) {
      setResult(null);
      return;
    }

    const match = ROUTES.find(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.keywords.some((k) => q.includes(k) || k.includes(q))
    );

    if (match) {
      setResult({ found: true, message: match.summary, route: match });
      if (!match.download) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const target = document.querySelector(match.href);
        target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }
    } else {
      setResult({
        found: false,
        message: 'No exact match found. Try one of the topics: Projects, Skills, Achievements, Resume, or Contact.',
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleChip = (route: RouteMatch) => {
    setQuery(route.label);
    setResult({ found: true, message: route.summary, route });
    if (route.download) {
      window.open(route.href, '_blank', 'noopener,noreferrer');
    } else {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = document.querySelector(route.href);
      target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="What do you want to explore?"
          className="w-[calc(100vw-2.5rem)] max-w-xs rounded-2xl border border-white/[0.14] bg-[#060812]/95 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF9F45]">
              What do you want to explore?
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigator"
              className="font-mono text-[10px] text-slate-400 hover:text-[#F4F1EA]"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try Projects, Skills, Achievements..."
              aria-label="Search portfolio sections"
              className="min-w-0 flex-1 rounded-xl border border-white/[0.12] bg-[#03040A] px-3 py-2 text-xs text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#FF9F45] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#FF9F45] px-3 py-2 font-mono text-[10px] font-semibold uppercase text-[#03040A]"
            >
              Go
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => handleChip(route)}
                className="rounded-full border border-white/[0.12] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-200 transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45]"
              >
                {route.label}
              </button>
            ))}
          </div>

          {result && (
            <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-xs text-slate-300">
              <p>{result.message}</p>
              {result.found && result.route && (
                <a
                  href={result.route.href}
                  download={result.route.download ? 'Aditya-Yadav-Resume.pdf' : undefined}
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex font-mono text-[10px] uppercase tracking-[0.18em] text-[#48C6FF] hover:underline"
                >
                  {result.route.download ? 'Download PDF ↓' : `Go to ${result.route.label} →`}
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-cursor="button"
        data-cursor-label="NAVIGATE"
        className="inline-flex items-center gap-2 rounded-full border border-[#FF9F45]/40 bg-[#03040A]/85 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA] backdrop-blur-md transition hover:border-[#FF9F45] hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FF9F45]" aria-hidden="true" />
        <span>Explore</span>
      </button>
    </div>
  );
}
