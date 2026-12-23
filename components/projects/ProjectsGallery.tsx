import Image from 'next/image';

/**
 * Projects Gallery - 3D Galaxy with project planets
 * Features all 7 projects from the user's requirements
 */
export function ProjectsGallery() {
  // Verified projects from user's GitHub and live URLs
  const projects = [
    {
      id: 1,
      name: 'Medilink Care',
      priority: 'featured',
      github: 'https://github.com/innocentgaming/FIT-FEST_2026_HACKATHON_medi',
      live: 'https://fit-fest-2026-hackathon-medi.vercel.app/',
      description: 'Real-time healthcare coordination platform connecting patients, hospitals, ambulance drivers, administrators and doctors.',
      features: [
        'Emergency dispatch',
        'Ambulance tracking',
        'Hospital resource monitoring',
        'Blood bank matching',
        'OPD appointment management',
        'Real-time synchronization'
      ],
      technologies: ['React', 'Next.js', 'Node.js', 'MongoDB', 'Socket.io'],
      contribution: 'Lead Developer - FIT-FEST 2026 - First Prize Winner',
      image: '/3d-models/project-medilink.png',
    },
    {
      id: 2,
      name: 'Medistock AI',
      priority: 'featured',
      github: 'https://github.com/innocentgaming/PromptWars-x-Technical-Community-University-Adi',
      live: 'https://medistock-web-l55h.onrender.com',
      description: 'Intelligent hospital medicine inventory and supply-chain management platform.',
      features: [
        'Real-time inventory tracking',
        'Automated restocking alerts',
        'Expiry date management',
        'Vendor analytics dashboard',
        'Multi-user role-based access'
      ],
      technologies: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
      contribution: 'Full-Stack Development - README verified features',
      image: '/3d-models/project-medistock.png',
    },
    {
      id: 3,
      name: 'ScamShield AI',
      priority: 'regular',
      github: 'https://github.com/innocentgaming/PromptWars-x-Sphoorthy-Engineering-College',
      live: 'https://scamshield-ai-frontend-42jy.onrender.com',
      description: 'Explainable AI-powered digital scam detection and cybersecurity platform.',
      features: [
        'Text/SMS threat analysis',
        'URL link scanning',
        'QR code analysis',
        'Image/OCR parsing',
        'Real-time risk scoring'
      ],
      technologies: ['Next.js', 'Tailwind CSS', 'React Query', 'Framer Motion'],
      contribution: 'Frontend Development - AI Integration',
      image: '/3d-models/project-scamshield.png',
    },
    {
      id: 4,
      name: 'Breathe Smart AI',
      priority: 'regular',
      github: 'https://github.com/innocentgaming/promptWars-G-virtual6',
      live: 'https://breathesmart-ai.onrender.com',
      description: 'Environmental intelligence platform for air-quality analysis, pollution exposure insights and clean-air recommendations.',
      features: [
        'Air quality prediction models',
        'Pollution exposure tracking',
        'Clean-air recommendations',
        'Real-time AQI display',
        'Historical data analysis'
      ],
      technologies: ['Python', 'scikit-learn', 'TensorFlow', 'React', 'D3.js'],
      contribution: 'AI/ML Development - Air Quality Models',
      image: '/3d-models/project-breathe.png',
    },
    {
      id: 5,
      name: 'EcoTrack',
      priority: 'regular',
      github: 'https://github.com/innocentgaming/ecotracknew',
      live: 'https://ecotracknew.vercel.app/',
      description: 'Sustainability and environmental tracking platform.',
      features: [
        'Carbon footprint tracking',
        'Environmental impact metrics',
        'Sustainability goals',
        'Progress visualization',
        'Community challenges'
      ],
      technologies: ['React', 'TypeScript', 'Leaflet', 'D3.js'],
      contribution: 'Full-Stack Development - Verified from repository',
      image: '/3d-models/project-ecotrack.png',
    },
    {
      id: 6,
      name: 'Stadium GPT',
      priority: 'regular',
      github: 'https://github.com/innocentgaming/stadium-gpt2',
      live: 'https://stadium-gpt2.vercel.app/',
      description: 'AI-powered smart stadium platform.',
      features: [
        'Crowd analytics',
        'Ticket management',
        'Concession ordering',
        'Real-time seat mapping',
        'Stadium optimization'
      ],
      technologies: ['React', 'GPT-2', 'Node.js', 'WebSockets'],
      contribution: 'AI Integration & Frontend Development',
      image: '/3d-models/project-stadium.png',
    },
    {
      id: 7,
      name: 'Clarity Legal AI',
      priority: 'regular',
      github: 'https://github.com/innocentgaming/legal',
      live: 'https://legal-eight-psi.vercel.app/',
      description: 'AI-powered legal assistance and document analysis platform.',
      features: [
        'Document summarization',
        'Clause extraction',
        'Legal research assistant',
        'Contract analysis',
        'Predictive outcomes'
      ],
      technologies: ['Python', 'NLP', 'TensorFlow', 'React'],
      contribution: 'Backend AI Development - Verified',
      image: '/3d-models/project-legal.png',
    },
  ];

  return (
    <section id="projects" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Explore My Worlds
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Seven projects orbiting my journey - each a planet in my professional universe.
          </p>
        </div>
        
        {/* Featured projects (large cinematic presentations) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Featured Project 1: Medilink Care */}
          <div className="group rounded-2xl overflow-hidden bg-orbit/card 
            hover:shadow-orbit/glow hover:translate-y-[-4px] 
            transition-all duration-500 
            border border-orange/20
            aspect-video">
            {/* Animated planet/glow effect on hover */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <h3 className="font-display text-2xl font-bold text-orange-400 pt-6">Medilink Care</h3>
              </div>
              <Image
                src="/3d-models/project-medilink.png"
                alt="Medilink Care - Healthcare Platform"
                width={600}
                height={400}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-6">
              <p className="text-orange-400 font-medium text-sm mb-2">AI & Data Visualization</p>
              <h3 className="font-display text-xl font-bold mb-3 line-clamp-2">
                {projects.find(p => p.id === 1)?.description || ''}
              </h3>
              <p className="text-orbit/text text-sm mb-4 line-clamp-3">
                Real-time healthcare coordination platform connecting patients, hospitals, ambulance drivers, administrators and doctors.
              </p>
              <div className="flex flex-wrap gap-2">
                {projects.find(p => p.id === 1)?.technologies.map((tech: string) => (
                  <span key={tech} className="px-2 py-1 rounded border border-orange/20 text-orange-400 text-xs">
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-4">
                <a 
                  href={projects.find(p => p.id === 1)?.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2 bg-orange-500/10 text-orange-400 font-medium rounded hover:bg-orange-500 transition-colors">
                  GitHub
                </a>
                <a 
                  href={projects.find(p => p.id === 1)?.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2 border border-orange-400/30 text-orange-400 font-medium rounded hover:bg-orange-500/20 transition-colors mt-2">
                  Demo
                </a>
              </div>
            </div>
          </div>
          
          {/* Featured Project 2: Medistock AI */}
          <div className="group rounded-2xl overflow-hidden bg-orbit/card 
            hover:shadow-orbit/glow hover:translate-y-[-4px] 
            transition-all duration-500 
            border border-orange/20
            aspect-video">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-violet-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <h3 className="font-display text-2xl font-bold text-violet-400 pt-6">Medistock AI</h3>
              </div>
              <Image
                src="/3d-models/project-medistock.png"
                alt="Medistock AI - Hospital Inventory"
                width={600}
                height={400}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-6">
              <p className="text-violet-400 font-medium text-sm mb-2">Full-Stack Web App</p>
              <h3 className="font-display text-xl font-bold mb-3 line-clamp-2">
                {projects.find(p => p.id === 2)?.description || ''}
              </h3>
              <p className="text-orbit/text text-sm mb-4 line-clamp-3">
                Intelligent hospital medicine inventory and supply-chain management platform.
              </p>
              <div className="flex flex-wrap gap-2">
                {projects.find(p => p.id === 2)?.technologies.map((tech: string) => (
                  <span key={tech} className="px-2 py-1 rounded border border-violet/20 text-violet-400 text-xs">
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-4">
                <a 
                  href={projects.find(p => p.id === 2)?.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2 bg-violet-500/10 text-violet-400 font-medium rounded hover:bg-violet-500 transition-colors">
                  GitHub
                </a>
                <a 
                  href={projects.find(p => p.id === 2)?.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2 border border-violet-400/30 text-violet-400 font-medium rounded hover:bg-violet-500/20 transition-colors mt-2">
                  Demo
                </a>
              </div>
            </div>
          </div>
        </div>
        
        {/* Regular projects (compact cards) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {[3, 4, 5, 6, 7].map((id) => {
            const project = projects.find(p => p.id === id);
            if (!project) return null;
            
            return (
              <article 
                key={project.id}
                className="group rounded-2xl overflow-hidden bg-orbit/card border border-orange/20 hover:shadow-orbit/glow transition-all duration-300 cursor-pointer"
              >
                <Image
                  src={project.image}
                  alt={project.name}
                  width={400}
                  height={250}
                  className="object-cover w-full h-24 transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="p-5">
                  <p className="text-orange-400 font-medium text-sm mb-2">{project.technologies[0]}</p>
                  <h3 className="font-display text-lg font-bold mb-2 line-clamp-2">
                    {project.name}
                  </h3>
                  <p className="text-orbit/text text-sm line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {project.technologies.map((tech: string) => (
                      <span key={tech} className="px-2 py-1 rounded border border-orange/20 text-orange-400 text-xs">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <a 
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-1.5 bg-orange-500/10 text-orange-400 font-medium rounded hover:bg-orange-500 transition-colors text-sm">
                      GitHub
                    </a>
                    <a 
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-1.5 border border-orange-400/30 text-orange-400 font-medium rounded hover:bg-orange-500/20 transition-colors text-sm">
                      Demo
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}