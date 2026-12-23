export function ContactSection() {
  return (
    <section id="contact" className="py-24 md:py-32 bg-orbit/subtle">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Let's Build Something Beyond Ordinary.
          </h2>
          <p className="text-orbit/text md:text-orange-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Ready to create something extraordinary? Let's connect and explore the universe of possibilities together.
          </p>
        </div>
        
        {/* Contact info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Contact details */}
          <div>
            <p className="font-display text-orange-400 text-sm font-medium mb-4">Contact Information</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-orange-400 mt-0.5" fill="none" stroke="currentColor">
                  <path d="M3 4h13a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  <path d="M16 4h2a2 2 0 012 2v2" />
                  <rect x="8" y="2" width="6" height="4" rx="1" />
                </svg>
                <div>
                  <p className="font-display text-orbit/text font-medium">Email</p>
                  <a href="mailto:aadiyadav1706@gmail.com" className="text-orange-400 hover:underline hover:text-orange-300 transition-colors">
                    aadiyadav1706@gmail.com
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-orange-400 mt-0.5" fill="none" stroke="currentColor">
                  <path d="M3 4h13a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  <path d="M5.05 4.95a2 2 0 112.83 2.83L7 6.59l-1.41 1.42a2 2 0 01-2.83-2.83L4.17 7.59l1.41-1.41a2 2 0 012.83 2.83z" />
                  <circle cx="3" cy="3" r="1" />
                </svg>
                <div>
                  <p className="font-display text-orbit/text font-medium">GitHub</p>
                  <a href="https://github.com/innocentgaming" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline hover:text-orange-300 transition-colors">
                    https://github.com/innocentgaming
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-orange-400 mt-0.5" fill="none" stroke="currentColor">
                  <path d="M3 4h13a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  <path d="M5.05 4.95a2 2 0 112.83 2.83L7 6.59l-1.41 1.42a2 2 0 01-2.83-2.83L4.17 7.59l1.41-1.41a2 2 0 012.83 2.83z" />
                  <circle cx="3" cy="3" r="1" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <div>
                  <p className="font-display text-orbit/text font-medium">LinkedIn</p>
                  <a href="https://www.linkedin.com/in/aditya-yadav-cse17/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline hover:text-orange-300 transition-colors">
                    https://www.linkedin.com/in/aditya-yadav-cse17/
                  </a>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-orange-400 mt-0.5" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="15 3 21 8 16 13 19 16 12 21" />
                  <polyline points="9 3 3 8 4 9" />
                </svg>
                <div>
                  <p className="font-display text-orbit/text font-medium">LeetCode</p>
                  <a href="https://leetcode.com/u/KG49OQE1aP/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline hover:text-orange-300 transition-colors">
                    https://leetcode.com/u/KG49OQE1aP/
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          {/* Contact form placeholder */}
          <div>
            <p className="font-display text-orange-400 text-sm font-medium mb-4">Send a Message</p>
            <form className="space-y-4">
              <div>
                <label htmlName="name" className="text-orbit/text text-sm mb-1">Name</label>
                <input 
                  type="text" 
                  name="name" 
                  className="w-full bg-orbit/card border border-orange/30 rounded-lg p-3 text-orbit/text focus:outline-none focus:border-orange-400 transition-colors"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlName="email" className="text-orbit/text text-sm mb-1">Email</label>
                <input 
                  type="email" 
                  name="email" 
                  className="w-full bg-orbit/card border border-orange/30 rounded-lg p-3 text-orbit/text focus:outline-none focus:border-orange-400 transition-colors"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label htmlName="message" className="text-orbit/text text-sm mb-1">Message</label>
                <textarea 
                  name="message" 
                  rows="4" 
                  className="w-full bg-orbit/card border border-orange/30 rounded-lg p-3 text-orbit/text focus:outline-none focus:border-orange-400 transition-colys resize-none"
                  placeholder="Your message here..."
                ></textarea>
              </div>
              <button 
                type="submit" 
                className="w-full px-6 py-3 bg-orange-500/20 text-orange-400 font-medium rounded hover:bg-orange-500/30 transition-colors text-lg">
                Send Message
              </button>
            </form>
          </div>
        </div>
        
        {/* Social links footer */}
        <div className="pt-8 border-t border-orange/20 flex flex-col md:flex-row justify-center gap-6">
          <a href="mailto:aadiyadav1706@gmail.com" className="text-orange-400 hover:text-orange-300 transition-colors text-sm">
            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor">
              <circle cx="3" cy="3" r="1" />
              <path d="M5 8h8m-9 4h6" />
            </svg>
            Email
          </a>
          <a href="https://github.com/innocentgaming" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 transition-colors text-sm">
            <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 7.36 8.207 5.801.599.084.824.022.824.022s-.824.03-.824-.022C7 21.673 3.626 16 3 16 0 5.373 0 0 0 0z" />
              <path d="M12 8a4 4 0 100-8 4 4 0 000 8z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
}