'use client';

import { FormEvent, useState } from 'react';

const EMAIL = 'aadiyadav1706@gmail.com';
const GITHUB_URL = 'https://github.com/innocentgaming';
const LINKEDIN_URL = 'https://www.linkedin.com/in/aditya-yadav-cse17/';
const RESUME_URL = '/assets/Aditya-Yadav-Resume.pdf';

type FormStatus = 'idle' | 'sending' | 'prepared' | 'sent' | 'error';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [feedback, setFeedback] = useState('');
  const [pulseActive, setPulseActive] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = EMAIL;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const triggerSignalPulse = () => {
    setPulseActive(false);
    window.requestAnimationFrame(() => setPulseActive(true));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const tName = name.trim();
    const tEmail = email.trim();
    const tSubject = subject.trim();
    const tMessage = message.trim();

    if (!tName || !tEmail || !tSubject || !tMessage) {
      setStatus('error');
      setFeedback('Please fill in your name, email, subject, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tEmail)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    triggerSignalPulse();
    const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;

    if (endpoint) {
      setStatus('sending');
      setFeedback('');
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: tName,
            email: tEmail,
            subject: tSubject,
            message: tMessage,
          }),
        });
        if (!res.ok) throw new Error('Delivery failed');
        setStatus('sent');
        setFeedback('Message delivered. Thank you for reaching out.');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } catch {
        setStatus('error');
        setFeedback('Could not deliver via form endpoint. Please email directly.');
      }
      return;
    }

    const encSubject = encodeURIComponent(tSubject);
    const encBody = encodeURIComponent(
      `Name: ${tName}\nEmail: ${tEmail}\n\n${tMessage}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${encSubject}&body=${encBody}`;
    setStatus('prepared');
    setFeedback('Email draft opened in your mail client — click send there to deliver.');
  };

  const ringCircumference = 2 * Math.PI * 300;
  const year = new Date().getFullYear();

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-20 w-full overflow-hidden bg-gradient-to-b from-[#03040A]/45 via-[#03040A]/62 to-[#03040A]/80 pb-16 pt-24 sm:pt-28 lg:pt-32"
    >
      {/* Orbital space-station backdrop & closing saffron ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 680 680"
          className="h-[560px] w-[560px] sm:h-[700px] sm:w-[700px]"
        >
          <defs>
            <filter id="signalGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle
            cx="340"
            cy="340"
            r="300"
            fill="none"
            stroke="rgba(255,159,69,0.14)"
            strokeWidth="1.2"
          />

          <circle
            cx="340"
            cy="340"
            r="300"
            fill="none"
            stroke="#FF9F45"
            strokeWidth={pulseActive ? '2.6' : '1.4'}
            strokeLinecap="round"
            transform="rotate(-90 340 340)"
            strokeDasharray={ringCircumference}
            strokeDashoffset={pulseActive ? 0 : ringCircumference * 0.78}
            filter={pulseActive ? 'url(#signalGlow)' : undefined}
            style={{
              transition:
                'stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1), stroke-width 0.3s ease',
            }}
          />

          <circle
            cx="340"
            cy="340"
            r="225"
            fill="none"
            stroke="rgba(72,198,255,0.1)"
            strokeDasharray="4 10"
          />

          <g transform="translate(340 42) rotate(-8)" opacity="0.72">
            <rect x="-46" y="-2" width="92" height="4" rx="2" fill="#F4F1EA" fillOpacity="0.65" />
            <rect x="-12" y="-7" width="24" height="14" rx="3" fill="#080B16" stroke="#48C6FF" strokeWidth="1.2" />
            <rect x="-42" y="-14" width="12" height="28" rx="1" fill="#48C6FF" fillOpacity="0.28" stroke="#48C6FF" strokeWidth="0.9" />
            <rect x="30" y="-14" width="12" height="28" rx="1" fill="#48C6FF" fillOpacity="0.28" stroke="#48C6FF" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="2.5" fill="#FF9F45" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-6 sm:px-10">
        {/* Heading */}
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#FF9F45]">
            06 / CONTACT SIGNAL
          </p>
          <h2
            id="contact-heading"
            className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl lg:text-6xl"
          >
            THE NEXT MISSION{' '}
            <span className="block text-[#FF9F45]">COULD BE OURS.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#F4F1EA]/80 sm:text-[15px]">
            Send a signal — open to software development internships, collaborations, and conversations.
          </p>
        </div>

        {/* Main 2-column layout */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.15fr]">
          {/* Direct Channels */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/[0.1] bg-[#060812]/90 p-7 sm:p-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#48C6FF]">
                / Direct Transmission
              </p>

              <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Email
                </p>
                <p className="mt-1 break-all font-mono text-xs text-[#F4F1EA] sm:text-sm">
                  {EMAIL}
                </p>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="button"
                  data-cursor-label={copied ? 'COPIED' : 'COPY'}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#FF9F45]/45 bg-[#FF9F45]/10 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF9F45] transition hover:bg-[#FF9F45] hover:text-[#03040A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
                >
                  {copied ? 'Copied to clipboard ✓' : 'Copy Email'}
                </button>
              </div>

              <div className="mt-6 space-y-2.5 font-mono text-xs">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="GITHUB"
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-slate-200 transition hover:border-[#48C6FF]/50 hover:text-[#F4F1EA]"
                >
                  <span>GitHub</span>
                  <span className="text-[#48C6FF]">github.com/innocentgaming ↗</span>
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="OPEN"
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-slate-200 transition hover:border-[#48C6FF]/50 hover:text-[#F4F1EA]"
                >
                  <span>LinkedIn</span>
                  <span className="text-[#48C6FF]">/in/aditya-yadav-cse17 ↗</span>
                </a>
                <a
                  href={RESUME_URL}
                  download="Aditya-Yadav-Resume.pdf"
                  data-cursor="cta"
                  data-cursor-label="PDF"
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-slate-200 transition hover:border-[#FF9F45]/50 hover:text-[#F4F1EA]"
                >
                  <span>Resume</span>
                  <span className="text-[#FF9F45]">Download PDF ↓</span>
                </a>
              </div>
            </div>

            <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
              Pune, India · Open to software development internships
            </p>
          </div>

          {/* Signal Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl border border-white/[0.1] bg-[#060812]/90 p-7 sm:p-8"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#FF9F45]">
              / Transmit Message
            </p>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#FF9F45] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#FF9F45] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship, project collaboration, or hello"
                  className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#FF9F45] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the project, role, or idea..."
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/[0.12] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#FF9F45] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              data-magnetic
              data-cursor="cta"
              data-cursor-label="SEND"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF9F45] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#03040A] transition hover:opacity-90 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              <span>{status === 'sending' ? 'Transmitting...' : 'Transmit Signal'}</span>
              <span aria-hidden="true">→</span>
            </button>

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-3 text-center font-mono text-[10px] ${
                  status === 'error' ? 'text-rose-400' : 'text-[#48C6FF]'
                }`}
              >
                {feedback}
              </p>
            )}
          </form>
        </div>

        {/* Footer */}
        <footer className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 sm:flex-row sm:text-left">
          <div>
            <p className="text-[#F4F1EA]">ADITYA — BEYOND THE ORBIT.</p>
            <p className="mt-1 text-[#FF9F45]">Go beyond. Build the future.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#48C6FF]"
            >
              GitHub
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#48C6FF]"
            >
              LinkedIn
            </a>
            <span>© {year}</span>
            <a href="#hero" className="text-[#F4F1EA] transition hover:text-[#FF9F45]">
              Back to Orbit ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
