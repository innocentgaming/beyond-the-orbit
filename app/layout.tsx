import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { OrbitCursor } from '@/components/ui/OrbitCursor';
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
  metadataBase: new URL('https://beyond-the-orbit-hazel.vercel.app'),
  alternates: {
    canonical: '/',
  },
  title: 'ADITYA — BEYOND THE ORBIT | Portfolio',
  description:
    'Aditya Yadav — Computer Engineering student in Pune building web and AI projects, including MediLink CARE.',
  openGraph: {
    title: 'ADITYA — BEYOND THE ORBIT',
    description:
      'Computer Engineering Student | Developer | Problem Solver. Every idea begins somewhere. Mine begins beyond the orbit.',
    url: 'https://beyond-the-orbit-hazel.vercel.app',
    siteName: 'ADITYA — BEYOND THE ORBIT',
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'ADITYA — BEYOND THE ORBIT',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ADITYA — BEYOND THE ORBIT',
    description:
      'Computer Engineering Student | Developer | Problem Solver. Every idea begins somewhere. Mine begins beyond the orbit.',
    images: ['/opengraph-image'],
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
        <a
          href="#hero"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-full focus:bg-[#FF9F45] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#03040A] focus:outline-none"
        >
          Skip to content
        </a>
        <OrbitCursor />
        {children}
      </body>
    </html>
  );
}
