import { useEffect, useRef, useState } from 'react';
import { ThreeDUniverse } from "@/components/three-d/ThreeDUniverse";

export function HeroSection() {
  return (
    <section id="home" className="min-h-screen relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-orbit/cosmos">
        {/* Animated nebula background */}
        <div className="absolute inset-0">
          <div className="absolute -top-4 -left-4 w-64 h-64 bg-purple-500/30 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-1/2 right-1/4 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/3 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl" />
        </div>
      </div>
      
      <ThreeDUniverse />
      
      {/* Hero content overlay */}
      <div className="relative z-10 text-center px-4 max-w-4xl w-full">
        <div className="inline-block mb-8 animate-float">
          <span className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-wider bg-gradient-to-r from-orange-500 to-violet-600 bg-clip-text text-transparent">
            ADITYA YADAV
          </span>
        </div>
        
        <h1 className="font-display text-5xl md:text-7xl lg:text-9xl font-black leading-none mb-6">
          BEYOND THE ORBIT.
        </h1>
        
        <p className="text-orbit/text md:text-orange-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
          Computer Engineering student. Developer. Problem solver. Exploring the universe of technology, one idea at a time.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#projects" className="px-8 py-4 bg-orbit/accent text-dark font-bold rounded-full hover:bg-orbit/violet transition-colors shadow-lg shadow-orbit/glow">
            EXPLORE MY UNIVERSE
          </a>
          <a href="https://github.com/innocentgaming" target="_blank" rel="noopener noreferrer" className="px-8 py-4 border border-orange-400/30 text-orange-400 font-bold rounded-full hover:bg-orbit/violet transition-colors">
            VIEW GITHUB
          </a>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <div className="w-6 h-6 rounded-full border-2 border-orange-400/30 animate-bounce" />
        </div>
      </div>
    </section>
  );
}