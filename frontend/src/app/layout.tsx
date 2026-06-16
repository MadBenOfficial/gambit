import type { Metadata } from 'next';
import { Archivo_Black, Inter, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const display = Archivo_Black({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Spline_Sans_Mono({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GAMBIT - the collaborative heist-planning table',
  description:
    'GAMBIT is a collaborative heist-planning table on GenLayer. Operatives co-author one ordered multi-step caper, then an AI Mastermind simulates the whole plan end to end under validator consensus and rules whether the job pulls off, the odds, and the exact step where it breaks.',
  openGraph: {
    title: 'GAMBIT',
    description:
      'Co-author one ordered caper plan. An on-chain AI Mastermind simulates the whole job end to end under validator consensus and calls the odds and the breaking point.',
    type: 'website',
    images: ['/gambit/gambit-board.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GAMBIT',
    description:
      'A collaborative heist-planning table. Co-author the caper, let the AI Mastermind run the whole job under consensus.',
    images: ['/gambit/gambit-board.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
