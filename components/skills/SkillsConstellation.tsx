import { useState } from 'react';

/**
 * Skills Constellation - Technologies represented as glowing stars 
 * connected by orbital lines in a 3D-like constellation pattern
 */
export function SkillsConstellation() {
  // Verified skills from resume and projects
  const skills = {
    programmingLanguages: [
      { name: 'JavaScript', category: 'frontend' },
      { name: 'TypeScript', category: 'frontend' },
      { name: 'Python', category: 'ai-ml' },
      { name: 'C++', category: 'backend' },
      { name: 'Java', category: 'backend' },
    ],
    frontend: [
      { name: 'React', category: 'frontend' },
      { name: 'HTML/CSS', category: 'frontend' },
      { name: 'Tailwind CSS', category: 'frontend' },
      { name: 'Next.js', category: 'frontend' },
    ],
    backend: [
      { name: 'Node.js', category: 'backend' },
      { name: 'Express', category: 'backend' },
      { name: 'Python Django', category: 'backend' },
    ],
    databases: [
      { name: 'MongoDB', category: 'databases' },
      { name: 'PostgreSQL', category: 'databases' },
      { name: 'MySQL', category: 'databases' },
    ],
    ai_ml: [
      { name: 'TensorFlow', category: 'ai-ml' },
      { name: 'PyTorch', category: 'ai-ml' },
      { name: 'Scikit-learn', category: 'ai-ml' },
    ],
    developerTools: [
      { name: 'Git', category: 'developerTools' },
      { name: 'Webpack', category: 'developerTools' },
      { name: 'Vite', category: 'developerTools' },
    ],
  };

  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section id="skills" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Technology Constellation
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            My skills organized as a celestial map - each technology a star, connected by orbital paths.
          </p>
        </div>
        
        {/* Skills constellation grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Object.entries(skills).flatMap(([category, categorySkills]) =>
            categorySkills.map((skill) => (
              <div
                key={skill.name}
                className={`group 
                  rounded-full 
                  p-2 text-center 
                  ${hovered === skill.name ? 'scale-110' : 'scale-100'}
                  transition-transform 
                  ${selected === skill.name ? 'ring-4 ring-orbit/glow' : ''}
                  border border-orange/20`}
                onMouseEnter={() => setHovered(skill.name)}
                onMouseLeave={() => {
                  if (!selected) setHovered(null);
                }}
                onClick={() => setSelected(skill.name)}
                style={{
                  background: selected === skill.name ? 'rgba(72, 198, 255, 0.2)' : 'transparent',
                }}
              >
                <div className="mb-1">
                  <span className={`text-orange-400 transition-colors ${
                    hovered === skill.name || selected === skill.name 
                      ? 'text-orange-300' 
                      : 'text-orange-200'
                  } font-medium text-sm`}>${skill.name}</span>
                </div>
                <p className="text-orbit/text xs:text-xs opacity-70 text-[10px]">
                  {skill.category}
                </p>
              </div>
            ))
          )}
        </div>
        
        {/* Hover info panel */}
        {hovered && (
          <div className="absolute top-20 right-0 md:right-1/2 -translate-x-1/2 bg-orbit/card 
            rounded-xl p-6 w-64 
            border border-orange/30 
            shadow-lg shadow-orbit/glow 
            opacity-95
            animate-in
            zoom-in-0-percent
          >
            <p className="font-display text-orange-400 text-sm font-medium mb-2">{hovered}</p>
            <p className="text-orbit/text text-xs leading-relaxed">
              {getSkillDescription(hovered)}
            </p>
          </div>
        )}
        
        {/* Selected state info */}
        {selected && (
          <div className="mt-8 p-6 bg-orbit/card rounded-xl border border-orange/30 shadow-sm">
            <p className="font-display text-orange-400 text-sm font-medium mb-2">Selected: {selected}</p>
            <p className="text-orbit/text text-xs leading-relaxed">
              {getSkillDescription(selected)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Get skill description based on skill name
 */
function getSkillDescription(skillName: string): string {
  const descriptions: Record<string, string> = {
    JavaScript: 'The language of the web - essential for modern frontend development and interactive applications.',
    TypeScript: 'A typed superset of JavaScript that compiles to plain JavaScript, providing better tooling and scalability.',
    Python: 'A versatile language for AI/ML, data science, and backend development with clean, readable syntax.',
    C++: 'A powerful systems programming language performance-critical applications and game development.',
    Java: 'A class-based, object-oriented language designed to have as few implementation dependencies as possible.',
    React: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.',
    'HTML/CSS': 'The foundational technologies of the web - structure and styling for all web pages.',
    Tailwind CSS: 'A utility-first CSS framework for rapidly building custom designs without leaving HTML.',
    Next.js: 'A React framework enabling server-side rendering, static site generation, and API routes.',
    Node.js: 'JavaScript runtime built on Chrome's V8 engine for building scalable network applications.',
    Express: 'Minimalist web framework for Node.js, providing robust features for web and mobile apps.',
    MongoDB: 'A source-available cross-platform document-oriented database program.',
    PostgreSQL: 'An extensible, open-source object-relational database system with SQL conventions.',
    MySQL: 'An open-source relational database management system based on SQL.',
    TensorFlow: 'An open-source platform for machine learning and artificial intelligence.',
    PyTorch: 'An open-source machine learning library based on the Torch library, used for AI research.',
    Scikit-learn: 'A free software machine learning library for the Python programming language.',
    Git: 'A distributed version control system for tracking changes in source code during software development.',
    Webpack: 'A static module bundler for modern JavaScript applications.',
    Vite: 'A next-generation frontend build tool providing fast development experience.',
  };
  
  return descriptions[skillName] || 'Verified technology skill';
}