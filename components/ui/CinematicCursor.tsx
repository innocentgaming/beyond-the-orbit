'use client';

import { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'interactive' | 'action' | 'scene';

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Cinematic Orbital Custom Cursor
 * - Crisp center dot (instant tracking) + smooth lagging reticle ring
 * - Differentiates hover states: default, interactive links, primary CTAs, 3D scene
 * - Live SVG scroll-progress arc around the outer ring (ready for full multi-section portfolio)
 * - Pointer-fine / desktop only; automatically disabled on touch & reduced-motion
 */
export function CinematicCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let pressed = false;
    let variant: CursorVariant = 'default';
    let currentLabel = '';
    let smoothProgress = 0;

    const getInteractiveState = (el: EventTarget | null): { variant: CursorVariant; label: string } => {
      if (!(el instanceof Element)) return { variant: 'default', label: '' };

      const customEl = el.closest('[data-cursor]');
      if (customEl) {
        const type = customEl.getAttribute('data-cursor') as CursorVariant | null;
        const label = customEl.getAttribute('data-cursor-label') || '';
        return { variant: type || 'interactive', label };
      }

      const linkOrBtn = el.closest('a, button, [role="button"]');
      if (linkOrBtn) {
        const text = (linkOrBtn.textContent || '').trim().toUpperCase();
        if (linkOrBtn.hasAttribute('download')) {
          return { variant: 'action', label: 'CV' };
        }
        if (text.includes('EXPLORE')) {
          return { variant: 'action', label: 'GO' };
        }
        if (text.includes('PROJECT')) {
          return { variant: 'action', label: 'WORK' };
        }
        return { variant: 'interactive', label: '' };
      }

      if (el.closest('canvas')) {
        return { variant: 'scene', label: '' };
      }

      return { variant: 'default', label: '' };
    };

    const applyVariantStyles = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const label = labelRef.current;
      if (!dot || !ring || !label) return;

      const scaleBase =
        variant === 'action'
          ? 1.55
          : variant === 'interactive'
            ? 1.32
            : variant === 'scene'
              ? 1.08
              : 1.0;
      const scale = pressed ? scaleBase * 0.78 : scaleBase;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.opacity = visible ? '1' : '0';

      if (variant === 'action') {
        ring.style.borderColor = 'rgba(72, 198, 255, 0.85)';
        ring.style.backgroundColor = 'rgba(72, 198, 255, 0.1)';
        ring.style.boxShadow = '0 0 28px rgba(72, 198, 255, 0.35), inset 0 0 14px rgba(139, 92, 246, 0.25)';
      } else if (variant === 'interactive') {
        ring.style.borderColor = 'rgba(139, 92, 246, 0.75)';
        ring.style.backgroundColor = 'rgba(139, 92, 246, 0.08)';
        ring.style.boxShadow = '0 0 20px rgba(139, 92, 246, 0.28)';
      } else if (variant === 'scene') {
        ring.style.borderColor = 'rgba(72, 198, 255, 0.38)';
        ring.style.backgroundColor = 'rgba(5, 8, 22, 0.12)';
        ring.style.boxShadow = '0 0 16px rgba(72, 198, 255, 0.12)';
      } else {
        ring.style.borderColor = 'rgba(226, 232, 240, 0.32)';
        ring.style.backgroundColor = 'transparent';
        ring.style.boxShadow = '0 0 10px rgba(72, 198, 255, 0.1)';
      }

      dot.style.opacity = visible ? (currentLabel ? '0' : '1') : '0';
      const dotScale = pressed ? 0.6 : variant === 'action' ? 0.5 : 1;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;

      if (currentLabel) {
        label.textContent = currentLabel;
        label.style.opacity = visible ? '1' : '0';
        label.style.transform = `translate(-50%, -50%) scale(${1 / scale})`;
      } else {
        label.style.opacity = '0';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
      }
      const next = getInteractiveState(e.target);
      variant = next.variant;
      currentLabel = next.label;
    };

    const onPointerDown = () => {
      pressed = true;
    };

    const onPointerUp = () => {
      pressed = false;
    };

    const onMouseLeave = () => {
      visible = false;
    };

    const onMouseEnter = () => {
      visible = true;
    };

    const tick = () => {
      // Smooth spring-like lag on outer ring
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      // Scroll progress (0..1) — scales naturally as more sections are added
      const docHeight = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
      );
      const targetProgress = docHeight > 8 ? window.scrollY / docHeight : 0;
      smoothProgress += (targetProgress - smoothProgress) * 0.12;

      if (progressCircleRef.current) {
        // Show subtle minimum 12% orbital arc on single-screen hero, full arc on scroll
        const displayProgress = docHeight > 8 ? Math.max(0.08, smoothProgress) : 0.22;
        const offset = RING_CIRCUMFERENCE * (1 - displayProgress);
        progressCircleRef.current.style.strokeDashoffset = `${offset}`;
      }

      applyVariantStyles();
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Outer Magnetic Reticle Ring + Orbital Progress Arc */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] h-11 w-11 rounded-full border transition-[border-color,background-color,box-shadow,opacity] duration-200 will-change-transform"
        style={{ opacity: 0, transform: 'translate3d(-100px,-100px,0)' }}
      >
        <svg
          className="absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 44 44"
        >
          <defs>
            <linearGradient id="orbit-cursor-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#48C6FF" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <circle
            ref={progressCircleRef}
            cx="22"
            cy="22"
            r={RING_RADIUS}
            fill="none"
            stroke="url(#orbit-cursor-grad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE * 0.78}
          />
        </svg>

        <span
          ref={labelRef}
          className="absolute left-1/2 top-1/2 whitespace-nowrap font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-orbit-blue transition-opacity duration-150"
          style={{ opacity: 0 }}
        />
      </div>

      {/* Inner Crisp Orbit Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-orbit-blue shadow-[0_0_12px_#48C6FF,0_0_24px_rgba(72,198,255,0.65)] transition-opacity duration-150 will-change-transform"
        style={{ opacity: 0, transform: 'translate3d(-100px,-100px,0)' }}
      />
    </>
  );
}
