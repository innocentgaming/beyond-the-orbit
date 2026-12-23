'use client';

import { useEffect, useRef } from 'react';

type CursorVariant = 'default' | 'link' | 'button' | 'project' | 'drag' | 'scroll' | 'text';

const INTERACTIVE_SELECTOR =
  '[data-cursor="project"], .project-card, [data-cursor="drag"], .cursor-drag, [data-cursor="scroll"], [data-cursor="cta"], [data-cursor="button"], button, [role="button"], a[href], [data-cursor="link"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

function resolveCursorState(target: HTMLElement | null): {
  variant: CursorVariant;
  label: string;
} {
  if (!target) return { variant: 'default', label: '' };

  // Preserve native cursor & accessibility inside form inputs
  if (target.closest(TEXT_INPUT_SELECTOR)) {
    return { variant: 'text', label: '' };
  }

  // Priority-ordered lookup prevents flickering across nested spans/icons
  const projectEl = target.closest<HTMLElement>('[data-cursor="project"], .project-card');
  if (projectEl) {
    return {
      variant: 'project',
      label: projectEl.dataset.cursorLabel || 'VIEW PROJECT',
    };
  }

  const dragEl = target.closest<HTMLElement>('[data-cursor="drag"], .cursor-drag');
  if (dragEl) {
    return {
      variant: 'drag',
      label: dragEl.dataset.cursorLabel || 'DRAG',
    };
  }

  const scrollEl = target.closest<HTMLElement>('[data-cursor="scroll"]');
  if (scrollEl) {
    return {
      variant: 'scroll',
      label: scrollEl.dataset.cursorLabel || 'SCROLL',
    };
  }

  const buttonEl = target.closest<HTMLElement>(
    '[data-cursor="cta"], [data-cursor="button"], button, [role="button"]'
  );
  if (buttonEl) {
    return {
      variant: 'button',
      label: buttonEl.dataset.cursorLabel || '',
    };
  }

  const linkEl = target.closest<HTMLElement>('a[href], [data-cursor="link"]');
  if (linkEl) {
    const anchor = linkEl as HTMLAnchorElement;
    const label =
      linkEl.dataset.cursorLabel ||
      (anchor.hasAttribute?.('download') ? 'PDF' : '');
    return { variant: 'link', label };
  }

  return { variant: 'default', label: '' };
}

export function OrbitCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Enable strictly on fine-pointer desktop devices (disabled on touch/mobile)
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
    progressCircle.style.strokeDashoffset = `${circumference * 0.92}`;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let variant: CursorVariant = 'default';
    let label = '';
    let activeMagnetic: HTMLElement | null = null;
    let scrollTimer: number | null = null;
    let rafId = 0;

    const applyState = (nextVariant: CursorVariant, nextLabel: string) => {
      if (variant === nextVariant && label === nextLabel) return;
      variant = nextVariant;
      label = nextLabel;
      ring.dataset.variant = nextVariant;
      dot.dataset.variant = nextVariant;
      labelEl.textContent = nextLabel;
      labelEl.dataset.visible = nextLabel ? 'true' : 'false';

      // Hide custom cursor smoothly over native text inputs
      if (nextVariant === 'text') {
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      } else if (visible) {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
    };

    const resetMagnetic = () => {
      if (!activeMagnetic) return;
      activeMagnetic.style.transform = '';
      activeMagnetic = null;
    };

    const updateMagnetic = (target: HTMLElement | null, clientX: number, clientY: number) => {
      if (reducedMotion.matches) {
        resetMagnetic();
        return;
      }
      const mag = target?.closest<HTMLElement>('[data-magnetic]');
      if (!mag) {
        resetMagnetic();
        return;
      }
      if (activeMagnetic && activeMagnetic !== mag) {
        activeMagnetic.style.transform = '';
      }
      activeMagnetic = mag;
      const rect = mag.getBoundingClientRect();
      const relX = clientX - (rect.left + rect.width / 2);
      const relY = clientY - (rect.top + rect.height / 2);
      const pullX = Math.max(-8, Math.min(8, relX * 0.14));
      const pullY = Math.max(-6, Math.min(6, relY * 0.18));
      mag.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
    };

    const updateScrollProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      const displayProgress = docHeight > 40 ? progress : 0.1;
      progressCircle.style.strokeDashoffset = `${circumference * (1 - displayProgress)}`;

      // Subtle scroll-active glow feedback
      ring.dataset.scrolling = 'true';
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        ring.dataset.scrolling = 'false';
      }, 220);
    };

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
      }

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (reducedMotion.matches) {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const { variant: nextVariant, label: nextLabel } = resolveCursorState(target);
      applyState(nextVariant, nextLabel);
      updateMagnetic(target, e.clientX, e.clientY);
    };

    const handleDown = () => {
      ring.dataset.pressed = 'true';
      dot.dataset.pressed = 'true';
    };

    const handleUp = () => {
      ring.dataset.pressed = 'false';
      dot.dataset.pressed = 'false';
    };

    const handleLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      resetMagnetic();
    };

    const handleEnter = () => {
      visible = true;
      if (variant !== 'text') {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
    };

    const handleBlur = () => {
      resetMagnetic();
      ring.dataset.pressed = 'false';
      dot.dataset.pressed = 'false';
    };

    const handlePointerMediaChange = () => {
      if (!finePointer.matches) {
        document.body.classList.remove('orbit-cursor-active');
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      } else {
        document.body.classList.add('orbit-cursor-active');
      }
    };

    const handleReducedMotionChange = () => {
      if (reducedMotion.matches) resetMagnetic();
    };

    // Silky rAF trailing loop (zero CSS transform transition conflict)
    const render = () => {
      const ease = reducedMotion.matches ? 1 : 0.15;
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(render);
    };

    updateScrollProgress();
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    window.addEventListener('blur', handleBlur);
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    finePointer.addEventListener('change', handlePointerMediaChange);
    reducedMotion.addEventListener('change', handleReducedMotionChange);
    rafId = window.requestAnimationFrame(render);

    // Silence unused selector lint while documenting supported selectors
    void INTERACTIVE_SELECTOR;

    return () => {
      window.cancelAnimationFrame(rafId);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      resetMagnetic();
      document.body.classList.remove('orbit-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      finePointer.removeEventListener('change', handlePointerMediaChange);
      reducedMotion.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden overflow-hidden md:block"
    >
      {/* Trailing orbital reticle ring with scroll-progress arc & contextual label */}
      <div
        ref={ringRef}
        data-variant="default"
        data-pressed="false"
        data-scrolling="false"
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
            stroke="rgba(148, 163, 184, 0.24)"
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
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
        <span ref={labelRef} data-visible="false" className="orbit-cursor-label" />
      </div>

      {/* Crisp glowing center dot */}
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
