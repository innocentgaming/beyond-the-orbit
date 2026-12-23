import Image from 'next/image';

export function Footer() {
  return (
    <footer id="contact" className="py-24 bg-dark text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-16">
          {/* Left column - Brand */}
          <div>
            <a href="#home" className="font-display text-2xl font-bold tracking-wider" style="color: var(--accent-color, #00ff88);">
              Aditya Yadav
            </a>
            <p className="text-[var(--muted-color)] mt-4 leading-relaxed">
              Creative Developer · Building immersive web experiences with 3D, AI, and modern technologies.
            </p>
          </div>
          
          {/* Middle columns */}
          <div>
            <h4 className="font-display font-bold mb-4">Projects</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="https://github.com/innocentgaming" className="hover:text-[var(--accent-color)] transition-colors">GitHub</a>
              </li>
              <li>
                <a href="https://ecotracknew.vercel.app/" className="hover:text-[var(--accent-color)] transition-colors">EcoTrack</a>
              </li>
              <li>
                <a href="https://scamshield-ai-frontend-42jy.onrender.com/" className="hover:text-[var(--accent-color)] transition-colors">ScamShield AI</a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-bold mb-4">Connect</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="https://www.linkedin.com/in/aditya-yadav-cse17/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-color)] transition-colors">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="mailto:aadiyadav1706@gmail.com" className="hover:text-[var(--accent-color)] transition-colors">
                  Email
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom section */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[var(--muted-color)] text-sm">
            2026 Aditya Yadav. All rights reserved.
          </p>
          <div className="flex gap-4">
            {/* Social links would go here */}
          </div>
        </div>
      </div>
    </footer>
  );
}