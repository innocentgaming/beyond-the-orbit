import Image from 'next/image';

export function AboutSection() {
  return (
    <section id="about" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Every Universe Has a Beginning.
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            My professional journey started with a passion for building and creating. As a third-year Computer Engineering student at GH Raisoni College of Engineering & Management, Pune, I've dedicated myself to exploring the vast universe of technology.
          </p>
        </div>
        
        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Professional Portrait */}
          <div className="relative">
            <Image
              src="/user_uploaded/media_1797989979351_6e0e4230.jpg"
              alt="Aditya Yadav - Professional Portrait"
              width={400}
              height={500}
              className="rounded-2xl object-cover border border-orange/30 hover:shadow-orbit/glow transition-all duration-300"
              loading="lazy"
            />
            {/* Orbital graphic overlay */}
            <div className="absolute -inset-2 bg-orange/5 rounded-3xl opacity-70 animate-spin-slow border-2 border-black/5" />
          </div>
          
          {/* Right: Animated Story */}
          <div>
            <p className="font-display text-orange-400 text-sm mb-6 tracking-wider">
              EDUCATION
            </p>
            <h3 className="font-display text-2xl font-bold mb-4">
              Third-Year Computer Engineering Student
            </h3>
            <p className="text-orbit/text md:text-orange-400 mb-4">
              <strong>College:</strong> GH Raisoni College of Engineering & Management, Pune
            </p>
            <p className="text-orbit/text md:text-orange-400 mb-4">
              <strong>Graduation:</strong> 2028
            </p>
            <p className="text-orbit/text md:text-orange-400 mb-4">
              <strong>CGPA:</strong> 8.0
            </p>
            
            <p className="font-display text-orange-400 text-sm mb-6 tracking-wider">
              TECHNOLOGY JOURNEY
            </p>
            <p className="text-orbit/text md:text-orange-400 mb-4">
              My journey began with a curiosity for how things work. From learning data structures and algorithms to diving deep into full-stack development, each concept became a star in my personal constellation. I've always believed that every problem solved is a milestone reached in the expanding universe of technology.
            </p>
            
            <p className="text-orbit/text md:text-orange-400 mb-4">
              <strong>Learning Focus:</strong> Artificial Intelligence and Machine Learning, Competitive Programming, Software Development
            </p>
            
            <p className="text-orbit/text md:text-orange-400">
              <strong>Future Ambition:</strong> To become a skilled software engineer who builds innovative solutions that push the boundaries of what's possible, exploring new worlds of technology every day.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}