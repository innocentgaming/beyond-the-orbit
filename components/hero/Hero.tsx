import { useEffect } from 'react';
import Lenis from '@studio-freestudio/lenis';
import { MouseTracker } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/fiber';

export function Hero() {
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

  return (
    <section id="home" className="min-h-screen bg-dark bg-gradient-to-b from-dark via-card to-dark">
      <div className="max-w-7xl mx-auto px-6 py-24 relative">
        {/* Floating 3D element */}
        <div className="absolute top-20 right-20 -translate-y-1/2 flex items-center">
          <div className="w-64 h-64 rounded-2xl bg-gradient-to-br from-accent to-emerald-600/30 backdrop-blur-lg border border-white/10 shadow-2xl shadow-[0_0_30px_rgba(0,255,136,0.2)]" />
        </div>
        
        {/* Kinetic Typography */}
        <div className="text-center mb-12">
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6" style="color: var(--accent-color, #00ff88);">
            Hello, I'm{' '}
            <span className="relative">
              <span className="block">Aditya Yadav</span>
              <span className="absolute inset-0 opacity-0 transform translate-x-1/2">Creative Developer</span>
            </span>
          </h1>
          
          <p className="text-[var(--muted-color, #6b6b80)] text-lg max-w-2xl mx-auto leading-relaxed">
            Building immersive web experiences with modern technologies, 3D assets, and AI-powered interactions.
          </p>
        </div>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
          <a href="#projects" className="px-8 py-4 bg-accent text-dark font-bold rounded-full hover:bg-emerald-500 transition-colors">
            View Projects
          </a>
          <a href="https://github.com/innocentgaming" className="px-8 py-4 border border-white/20 text-white rounded-full hover:bg-dark transition-colors">
            GitHub
          </a>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted/50">
          <div className="w-6 h-6 rounded-full border-2 border-white/20 animate-bounce" />
        </div>
      </div>
    </section>
  );
}