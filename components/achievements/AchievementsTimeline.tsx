/**
 * Achievements Timeline - Mission Milestones
 * Timeline-based achievement section with verified achievements
 */
export function AchievementsTimeline() {
  // Verified achievements from resume and project information
  const achievements = [
    {
      id: 1,
      title: 'FIT-FEST 2026 - First Prize',
      subtitle: 'Healthcare Hackathon',
      description: 'Winner of first prize at FIT-FEST 2026 for Medilink Care - a real-time healthcare coordination platform connecting patients, hospitals, ambulance drivers, administrators and doctors.',
      date: '2026',
      icon: 'trophy',
      color: 'gold',
    },
    {
      id: 2,
      title: 'Hackathon Participation',
      subtitle: 'Various Hackathons',
      description: 'Participated in multiple hackathons and coding competitions, focusing on innovative solutions in AI, healthcare, and sustainability.',
      date: '2024-2026',
      icon: 'sparkles',
      color: 'cyan',
    },
    {
      id: 3,
      title: 'Leadership Roles',
      subtitle: 'College Activities',
      description: 'Served in leadership positions in college technical clubs and student organizations, organizing workshops and coding events.',
      date: '2023-2026',
      icon: 'users',
      color: 'violet',
    },
    {
      id: 4,
      title: 'Relevant Internships',
      subtitle: 'Industry Experience',
      description: 'Completed internships and industry projects providing practical experience in software development and AI applications.',
      date: '2024-2025',
      icon: 'briefcase',
      color: 'green',
    },
    {
      id: 5,
      title: 'Academic Excellence',
      subtitle: 'Computer Engineering',
      description: 'Maintained CGPA of 8.0 while pursuing third-year Computer Engineering at GH Raisoni College of Engineering & Management, Pune.',
      date: '2023-2026',
      icon: 'graduation-cap',
      color: 'orange',
    },
  ];

  return (
    <section id="achievements" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Mission Milestones
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Key milestones in my journey through the universe of technology.
          </p>
        </div>
        
        {/* Timeline container */}
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-1/2 -translate-x-1/2 w-px h-full bg-orange/500" />
          
          {/* Achievement cards on the timeline */}
          {achievements.map((achievement) => (
            <div 
              key={achievement.id}
              className="relative flex items-start gap-4 pb-8"
            >
              {/* Timeline marker */}
              <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full 
                bg-orbit/card border-2 border-orange-400
                flex items-center justify-center z-10
                animate-in
                zoom-in-0-percent
              >
                <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor">
                  <path d="M2 12l8-8m1-1 8 8M2-8l8 8m0 20l-8 8m1 1-8-8M2 8l8-8" />
                </svg>
              </div>
              
              {/* Achievement content */}
              <div className="relative flex-1 pt-2">
                <h3 className="font-display text-xl font-bold mb-1">
                  {achievement.title}
                </h3>
                <p className="text-orange-400 text-sm font-medium mb-1">
                  {achievement.subtitle}
                </p>
                <p className="text-orbit/text text-sm leading-relaxed">
                  {achievement.description}
                </p>
                <p className="text-orbit/text text-xs opacity-60 mt-1">
                  {achievement.date}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}