import Image from 'next/image';

export function BentoGrid() {
  const projects = [
    {
      id: 1,
      title: 'EcoTrack',
      description: 'Environmental tracking & monitoring platform',
      category: 'AI & Data Visualization',
      image: '/3d-models/eco-track.png',
      github: 'https://github.com/innocentgaming/ecotracknew',
      vercel: 'https://ecotracknew.vercel.app/',
    },
    {
      id: 2,
      title: 'ScamShield AI',
      description: 'AI-powered cybersecurity threat detection',
      category: 'AI & Cybersecurity',
      image: '/3d-models/scamshield.png',
      github: 'https://github.com/innocentgaming/scamshield-ai',
      vercel: 'https://scamshield-ai-frontend-42jy.onrender.com/',
    },
    {
      id: 3,
      title: 'MediStock',
      description: 'Healthcare inventory management system',
      category: 'Full-Stack Web App',
      image: '/3d-models/medistock.png',
      github: 'https://github.com/innocentgaming/legal',
      vercel: 'https://medistock-web-l55h.onrender.com/',
    },
    {
      id: 4,
      title: 'Virtual 5',
      description: '5G & virtual reality integration',
      category: 'Immersive Tech',
      image: '/3d-models/virtual5.png',
      github: 'https://github.com/innocentgaming/promptWars-G-virtual6',
      vercel: 'https://virtual5.vercel.app/',
    },
  ];

  return (
    <section id="projects" className="py-24 md:py-32 bg-card">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            My Best Projects
          </h2>
          <p className="text-[var(--muted-color)] text-lg max-w-2xl mx-auto">
            Curated portfolio showcasing innovative web applications and AI integrations
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map(project => (
            <article 
              key={project.id}
              className="group rounded-2xl overflow-hidden bg-[var(--card-color, #fff)] transition-all duration-300 hover:shadow-2xl hover:shadow-[0_0_40px_rgba(0,0,0,0.3)] cursor-pointer"
              onMouseEnter={() => {
                // Could add scaling/transform effect
              }}
            >
              {/* Image/Placeholder */}
              <div className="aspect-square w-full rounded-t-2xl overflow-hidden bg-gradient-to-b from-accent/10 to-transparent">
                <Image
                  src={project.image}
                  alt={project.title}
                  width={400}
                  height={400}
                  className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              
              {/* Content */}
              <div className="p-6 flex flex-col min-h-full">
                <h3 className="font-display text-2xl font-bold mb-2">
                  {project.title}
                </h3>
                <p className="text-[var(--muted-color)] text-sm mb-4 flex-1">
                  {project.description}
                </p>
                
                {/* Category badge */}
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-4" style="background: var(--accent-color, #00ff88)/20; color: var(--accent-color);">
                  {project.category}
                </span>
                
                {/* Tech tags */}
                <div className="flex flex-wrap gap-2">
                  {project.category.split(' & ').map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded border border-white/10 text-xs text-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                {/* CTA links */}
                <div className="mt-6 flex gap-2">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2 rounded bg-dark text-white text-sm font-medium hover:bg-[var(--accent-color)] text-[var(--accent-color)] transition-colors"
                  >
                    GitHub
                  </a>
                  <a
                    href={project.vercel}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2 rounded border border-white/20 text-white text-sm font-medium hover:bg-dark transition-colors"
                  >
                    Demo
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}