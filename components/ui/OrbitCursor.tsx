'use client';

import { useEffect, useRef } from 'react';

type CursorVariant = 'default' | 'interactive' | 'cta' | 'pressed';

function getCursorLabel(el: HTMLElement | null): string {
  if (!el) return '';
  const explicit = el.dataset.cursorLabel;
  if (explicit) return explicit;
  if (el.tagName === 'A') {
    const anchor = el as HTMLAnchorElement;
    if (anchor.hasAttribute('download')) return 'PDF';
    if (anchor.target === '_blank') return 'OPEN';
    return 'GO';
  }
  return '';
}

export function OrbitCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Only enable on desktop devices with a fine pointer (never on touch/mobile)
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const progressCircle = progressCircleRef.current;
    const labelEl = labelRef.current;
    if (!dot || !ring || !progressCircle || !labelEl) return;

    document.body.classList.add('orbit-cursor-active');

    const circumference = 2 * Math.PI * 22; // r = 22 inside 52x52 SVG
    progressCircle.style.strokeDasharray = `${circumference}`;
    progressCircle.style.strokeDashoffset = `${circumference}`;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let pressed = false;
    let variant: CursorVariant = 'default';
    let label = '';
    let rafId = 0;

    const setVariant = (next: CursorVariant, nextLabel = '') => {
      if (variant === next && label === nextLabel) return;
      variant = next;
      label = nextLabel;
      ring.dataset.variant = next;
      dot.dataset.variant = next;
      labelEl.textContent = nextLabel;
      labelEl.style.opacity = nextLabel ? '1' : '0';
    };

    const updateScrollProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      // Show a subtle baseline arc (~8%) even on single-screen hero so progress ring is alive
      const displayProgress = docHeight > 40 ? progress : 0.08;
      progressCircle.style.strokeDashoffset = `${circumference * (1 - displayProgress)}`;
    };

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>(
        'a, button, [role="button"], [data-cursor]'
      );

      if (pressed) {
        setVariant('pressed', interactive ? getCursorLabel(interactive) : '');
      } else if (interactive) {
        const isCta = interactive.dataset.cursor === 'cta';
        setVariant(isCta ? 'cta' : 'interactive', getCursorLabel(interactive));
      } else {
        setVariant('default', '');
      }
    };

    const handleDown = () => {
      pressed = true;
      ring.dataset.pressed = 'true';
      dot.dataset.pressed = 'true';
    };

    const handleUp = () => {
      pressed = false;
      ring.dataset.pressed = 'false';
      dot.dataset.pressed = 'false';
    };

    const handleLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const handleEnter = () => {
      visible = true;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    const ease = reducedMotion.matches ? 1 : 0.16;
    const render = () => {
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      rafId = window.requestAnimationFrame(render);
    };

    updateScrollProgress();
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove('orbit-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden overflow-hidden md:block"
    >
      {/* Trailing cinematic orbital reticle ring with scroll-progress arc */}
      <div
        ref={ringRef}
        data-variant="default"
        data-pressed="false"
        style={{ opacity: 0 }}
        className="orbit-cursor-ring"
      >
        <svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          className="orbit-cursor-svg -rotate-90"
        >
          <circle
            cx="26"
            cy="26"
            r="22"
            fill="none"
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth="1"
          />
          <circle
            ref={progressCircleRef}
            cx="26"
            cy="26"
            r="22"
            fill="none"
            stroke="url(#orbitCursorGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="orbitCursorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#48C6FF" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
        <span ref={labelRef} className="orbit-cursor-label" />
      </div>

      {/* Crisp center tracking dot */}
      <div
        ref={dotRef}
        data-variant="default"
        data-pressed="false"
        style={{ opacity: 0 }}
        className="orbit-cursor-dot"
      />
    </div>
  );
}
