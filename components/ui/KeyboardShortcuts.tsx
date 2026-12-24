'use client';

import { useEffect, useState } from 'react';

const CHAPTER_MAP: Record<string, { id: string; label: string }> = {
  '1': { id: 'hero', label: '01 · Hero' },
  '2': { id: 'about', label: '02 · About' },
  '3': { id: 'skills', label: '03 · Skills' },
  '4': { id: 'projects', label: '04 · Projects' },
  '5': { id: 'achievements', label: '05 · Achievements' },
  '6': { id: 'contact', label: '06 · Contact' },
};

const SECRET_WORD = 'orbit';

export function KeyboardShortcuts() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [easterToast, setEasterToast] = useState(false);

  useEffect(() => {
    let buffer = '';
    let toastTimer: number | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isInput || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape' && helpOpen) {
        setHelpOpen(false);
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setHelpOpen((prev) => !prev);
        return;
      }

      const chapter = CHAPTER_MAP[e.key];
      if (chapter) {
        const el = document.getElementById(chapter.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        window.dispatchEvent(new CustomEvent('bto:toggle-sound'));
      }

      if (/^[a-z]$/i.test(e.key)) {
        buffer = (buffer + e.key.toLowerCase()).slice(-SECRET_WORD.length);
        if (buffer === SECRET_WORD) {
          buffer = '';
          setEasterToast(true);
          if (toastTimer !== null) window.clearTimeout(toastTimer);
          toastTimer = window.setTimeout(() => setEasterToast(false), 3800);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (toastTimer !== null) window.clearTimeout(toastTimer);
    };
  }, [helpOpen]);

  return (
    <>
      {easterToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-[#FF9F45]/60 bg-[#03040A]/95 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF9F45] shadow-[0_0_32px_rgba(255,159,69,0.3)] backdrop-blur-md"
        >
          Transmission received · Go beyond. Build the future.
        </div>
      )}

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          onClick={() => setHelpOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03040A]/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#060812] p-6 text-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF9F45]">
                Mission Control · Shortcuts
              </p>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close shortcuts"
                className="font-mono text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 font-mono text-xs">
              <li className="flex justify-between">
                <span className="text-slate-400">Jump to chapter</span>
                <kbd className="rounded border border-white/15 px-2 py-0.5 text-[#F4F1EA]">1 – 6</kbd>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Toggle ambient audio</span>
                <kbd className="rounded border border-white/15 px-2 py-0.5 text-[#F4F1EA]">M</kbd>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Show/hide this panel</span>
                <kbd className="rounded border border-white/15 px-2 py-0.5 text-[#F4F1EA]">?</kbd>
              </li>
              <li className="flex justify-between">
                <span className="text-slate-400">Close overlays</span>
                <kbd className="rounded border border-white/15 px-2 py-0.5 text-[#F4F1EA]">Esc</kbd>
              </li>
            </ul>
            <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[9.5px] text-slate-500">
              Tip: try typing the secret word from the title.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
