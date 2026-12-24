'use client';

import { FormEvent, useState } from 'react';

const EMAIL = 'aadiyadav1706@gmail.com';
const GITHUB_URL = 'https://github.com/innocentgaming';
const LINKEDIN_URL = 'https://www.linkedin.com/in/aditya-yadav-cse17/';
const RESUME_URL = '/assets/Aditya-Yadav-Resume.pdf';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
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
    window.requestAnimationFrame(() => {
      setPulseActive(true);
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus('error');
      setFeedback('Please fill in your name, email, and message before transmitting.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    setStatus('sending');
    setFeedback('');
    triggerSignalPulse();

    const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
          }),
        });
        if (!res.ok) throw new Error('Delivery failed');
        setStatus('success');
        setFeedback('Signal delivered. Thank you for reaching out.');
        setName('');
        setEmail('');
        setMessage('');
      } catch {
        setStatus('error');
        setFeedback('Could not deliver via endpoint. Please use the email address directly.');
      }
      return;
    }

    // Fallback: open pre-filled email draft via the visitor's email client
    const subject = encodeURIComponent(
      `Signal from ${trimmedName} — Beyond the Orbit`
    );
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setStatus('success');
    setFeedback('Signal prepared — opening your email client to send.');
  };

  const ringCircumference = 2 * Math.PI * 300;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#03040A] pb-16 pt-24 sm:pt-28 lg:pt-32"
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

          {/* Outer faint orbital guide */}
          <circle
            cx="340"
            cy="340"
            r="300"
            fill="none"
            stroke="rgba(255,159,69,0.14)"
            strokeWidth="1.2"
          />

          {/* Signal pulse arc that travels around and closes the circle on send */}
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

          {/* Inner cool blue station orbit */}
          <circle
            cx="340"
            cy="340"
            r="225"
            fill="none"
            stroke="rgba(127,180,255,0.1)"
            strokeDasharray="4 10"
          />

          {/* Minimal orbital station silhouette */}
          <g transform="translate(340 42) rotate(-8)" opacity="0.72">
            <rect x="-46" y="-2" width="92" height="4" rx="2" fill="#F4F1EA" fillOpacity="0.65" />
            <rect x="-12" y="-7" width="24" height="14" rx="3" fill="#080B16" stroke="#7FB4FF" strokeWidth="1.2" />
            <rect x="-42" y="-14" width="12" height="28" rx="1" fill="#7FB4FF" fillOpacity="0.28" stroke="#7FB4FF" strokeWidth="0.9" />
            <rect x="30" y="-14" width="12" height="28" rx="1" fill="#7FB4FF" fillOpacity="0.28" stroke="#7FB4FF" strokeWidth="0.9" />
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
            SEND A <span className="text-[#FF9F45]">SIGNAL.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#F4F1EA]/80 sm:text-[15px]">
            &ldquo;The next mission could be ours. Send a signal.&rdquo;
          </p>
        </div>

        {/* Main 2-column layout */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.15fr]">
          {/* Direct Channels */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/[0.1] bg-[#060812]/90 p-7 sm:p-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#7FB4FF]">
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
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-slate-200 transition hover:border-[#7FB4FF]/50 hover:text-[#F4F1EA]"
                >
                  <span>GitHub</span>
                  <span className="text-[#7FB4FF]">github.com/innocentgaming ↗</span>
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="OPEN"
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-slate-200 transition hover:border-[#7FB4FF]/50 hover:text-[#F4F1EA]"
                >
                  <span>LinkedIn</span>
                  <span className="text-[#7FB4FF]">/in/aditya-yadav-cse17 ↗</span>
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
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400"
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
                  className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-600 focus:border-[#FF9F45] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400"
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
                  className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-600 focus:border-[#FF9F45] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400"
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
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/[0.1] bg-[#03040A] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-slate-600 focus:border-[#FF9F45] focus:outline-none"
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
                  status === 'error' ? 'text-rose-400' : 'text-[#7FB4FF]'
                }`}
              >
                {feedback}
              </p>
            )}
          </form>
        </div>

        {/* Minimal Footer */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
          <span>ADITYA YADAV · BEYOND THE ORBIT</span>
          <a href="#hero" className="text-slate-400 transition hover:text-[#FF9F45]">
            Back to Orbit ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
