'use client';

import { FormEvent, useState } from 'react';

const EMAIL = 'aadiyadav1706@gmail.com';
const GITHUB_URL = 'https://github.com/innocentgaming';
const LINKEDIN_URL = 'https://www.linkedin.com/in/aditya-yadav-cse17/';
const RESUME_URL = '/assets/Aditya-Yadav-Resume.pdf';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentNote, setSentNote] = useState('');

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Signal from ${name.trim() || 'Portfolio Visitor'} — Beyond the Orbit`
    );
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSentNote('Opening your email client with the prepared signal.');
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#03040A] pb-16 pt-24 sm:pt-28 lg:pt-32"
    >
      {/* Subtle orbital saffron ring framing the closing Contact signal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FF9F45]/[0.16] shadow-[0_0_90px_rgba(255,159,69,0.06)] sm:h-[680px] sm:w-[680px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7FB4FF]/[0.1] sm:h-[520px] sm:w-[520px]"
      />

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
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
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

            <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Pune, India · Open to Software Engineering Roles
            </p>
          </div>

          {/* Signal Form */}
          <form
            onSubmit={handleSubmit}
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
              data-magnetic
              data-cursor="cta"
              data-cursor-label="SEND"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF9F45] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#03040A] transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              <span>Transmit Signal</span>
              <span aria-hidden="true">→</span>
            </button>

            {sentNote && (
              <p className="mt-3 text-center font-mono text-[10px] text-[#7FB4FF]">
                {sentNote}
              </p>
            )}
          </form>
        </div>

        {/* Minimal Footer */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
          <span>ADITYA YADAV · BEYOND THE ORBIT</span>
          <a href="#hero" className="text-slate-400 transition hover:text-[#FF9F45]">
            Back to Orbit ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
