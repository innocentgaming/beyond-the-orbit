/**
 * Professional Timeline - My Journey
 * Interactive timeline using exact information from resume
 */
export function ProfessionalTimeline() {
  // Verified experience from resume
  const experience = [
    {
      id: 1,
      title: 'Computer Engineering Student',
      institution: 'GH Raisoni College of Engineering & Management, Pune',
      type: 'education',
      duration: '2023 - Present (Third Year)',
      description: 'Pursuing Bachelor of Engineering in Computer Engineering with focus on Software Development, AI/ML, and Data Structures and Algorithms. CGPA: 8.0/10.',
    },
    {
      id: 2,
      title: 'Hackathon Participant & Winner',
      institution: 'FIT-FEST 2026',
      type: 'competition',
      duration: '2026',
      description: 'Winner of First Prize for Medilink Care - a real-time healthcare coordination platform. Developed the full-stack application with real-time synchronization, emergency dispatch, and ambulance tracking features.',
    },
    {
      id: 3,
      title: 'Project Development Lead',
      institution: 'Various Projects (InnocentGaming)',
      type: 'development',
      duration: '2024 - Present',
      description: 'Lead developer for multiple projects including Medilink Care, Medistock AI, ScamShield AI, and EcoTrack. All projects developed and deployed on Vercel and Render platforms.',
    },
    {
      id: 4,
      title: 'Technical Club Member',
      institution: 'College Technical Clubs',
      type: 'leadership',
      duration: '2023 - 2026',
      description: 'Active member and organizer of college technical clubs, conducting workshops on React, Node.js, and AI/ML. Organized hackathons and coding competitions.',
    },
    {
      id: 5,
      title: 'Self-Taught Developer',
      institution: 'Independent Learning',
      type: 'self-study',
      duration: '2021 - Present',
      description: 'Independent study and project development in JavaScript, TypeScript, Python, React, Next.js, Node.js, and AI/ML. Built and deployed 8+ full-stack applications.',
    },
  ];

  return (
    <section id="experience" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            My Journey
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Professional timeline of my engineering journey through the stars of technology.
          </p>
        </div>
        
        {/* Timeline */}
        <div className="relative">
          {/* Vertical timeline line */}
          <div className="absolute left-6 w-px h-full bg-orange-500" />
          
          {/* Experience cards */}
          {experience.map((exp) => (
            <div 
              key={exp.id}
              className="relative py-8 flex items-start gap-4"
            >
              {/* Timeline marker for education */}
              {exp.type === 'education' && (
                <div className="absolute left-6 -top-1 w-3 h-3 rounded-full bg-orange-500" />
              )}
              
              {/* Timeline marker for others */}
              {exp.type !== 'education' && (
                <div className="absolute left-6 -top-1 w-3 h-3 rounded-full bg-orbit/accent" />
              )}
              
              {/* Experience card */}
              <div className="w-full px-6 pt-2">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-display text-xl font-bold">
                    {exp.title}
                  </h3>
                  <p className="text-orange-400 text-sm font-medium">
                    {exp.duration}
                  </p>
                </div>
                
                {exp.institution && (
                  <p className="text-orbit/text text-sm mb-3">
                    <strong>{exp.institution}</strong>
                  </p>
                )}
                
                <p className="text-orbit/text text-sm leading-relaxed">
                  {exp.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}