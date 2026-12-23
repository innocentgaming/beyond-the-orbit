import { useEffect, useRef, useState } from 'react';
import Lenis from '@studio-freestudio/lenis';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cursorRef = useRef(null);
  
  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
    });
    
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    
    return () => {
      lenis.stop();
    };
  }, []);
  
  useEffect(() => {
    // Initialize glowing orbit cursor
    cursorRef.current = document.querySelector('.orbit-cursor') || document.createElement('div');
    if (!cursorRef.current.parentNode) {
      const cursor = document.createElement('div');
      cursor.className = 'orbit-cursor';
      cursor.style.cssText = `
        width: 28px;
        height: 28px;
        background: var(--accent-color, #48C6FF);
        border-radius: 50%;
        position: fixed;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s;
        box-shadow: 0 0 20px rgba(72, 198, 255, 0.4);
      `;
      document.body.appendChild(cursor);
      cursorRef.current = cursor;
    }
    
    // Move cursor with mouse
    document.addEventListener('mousemove', (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px';
        cursorRef.current.style.top = e.clientY + 'px';
      }
    });
    
    // Change cursor on hover of interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .hover-orbit');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (cursorRef.current) {
          cursorRef.current.style.width = '40px';
          cursorRef.current.style.height = '40px';
          cursorRef.current.style.boxShadow = '0 0 30px rgba(72, 198, 255, 0.6)';
        }
      });
      el.addEventListener('mouseleave', () => {
        if (cursorRef.current) {
          cursorRef.current.style.width = '28px';
          cursorRef.current.style.height = '28px';
          cursorRef.current.style.boxShadow = '0 0 20px rgba(72, 198, 255, 0.4)';
        }
      });
    });
    
    return () => {
      document.removeEventListener('mousemove', () => {});
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', () => {});
        el.removeEventListener('mouseleave', () => {});
      });
    };
  }, []);
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-orbit/subtle backdrop-blur-md border-b border-orbit/border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <a href="#home" className="font-display text-2xl font-bold tracking-wider" style="color: var(--accent-color, #48C6FF);">
          ADITYA
        </a>
        
        <nav className="hidden md:flex items-center gap-8">
          <a href="#home" className="text-orbit/text md:text-orange-400 hover:transition-colors">Home</a>
          <a href="#about" className="text-orbit/text md:text-orange-400 hover:transition-colors">About</a>
          <a href="#projects" className="text-orbit/text md:text-orange-400 hover:transition-colors">Projects</a>
          <a href="#achievements" className="text-orbit/text md:text-orange-400 hover:transition-colors">Achievements</a>
          <a href="#contact" className="text-orbit/text md:text-orange-400 hover:transition-colors">Contact</a>
        </nav>
        
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden text-orbit/text md:hidden p-2 rounded hover:bg-orbit/accent transition-colors"
        >
          ☰
        </button>
      </div>
      
      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/90 flex flex-col items-center justify-center gap-8 pt-20">
          <a href="#home" className="text-orbit/text-2xl font-bold">Home</a>
          <a href="#about" className="text-orbit/text-2xl font-bold">About</a>
          <a href="#projects" className="text-orbit/text-2xl font-bold">Projects</a>
          <a href="#achievements" className="text-orbit/text-2xl font-bold">Achievements</a>
          <a href="#contact" className="text-orbit/text-2xl font-bold">Contact</a>
        </div>
      )}
    </header>
  );
}