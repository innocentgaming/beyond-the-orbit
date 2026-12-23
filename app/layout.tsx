import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { CinematicCursor } from '@/components/ui/CinematicCursor';
import '../styles/global.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ADITYA — BEYOND THE ORBIT | Portfolio',
  description:
    'Aditya Yadav — Computer Engineering student, developer, and problem solver exploring the universe of technology.',
  openGraph: {
    title: 'ADITYA — BEYOND THE ORBIT',
    description:
      'Computer Engineering Student | Developer | Problem Solver. Every idea begins somewhere. Mine begins beyond the orbit.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen overflow-x-hidden bg-orbit-bg font-body text-slate-100 antialiased">
        <CinematicCursor />
        {children}
      </body>
    </html>
  );
}
