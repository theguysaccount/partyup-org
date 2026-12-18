import type { Metadata } from 'next';
import { Geist, Geist_Mono, Newsreader } from 'next/font/google';
import Script from 'next/script';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { fecDataset } from '@/lib/fec-data';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const newsreader = Newsreader({
  variable: '--font-editorial',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://partyup.org'),
  title: {
    default: 'PARTYUP.ORG — Complete Political Party Infrastructure & Official FEC Registry',
    template: '%s | PARTYUP.ORG',
  },
  description: `Search ${fecDataset.summary.totalCommittees} active 2026 FEC party committees, compare 50-state ballot access rules, and prepare Form 1, EIN, and bylaws packets.`,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'PARTYUP.ORG',
    url: 'https://partyup.org/',
    title: 'PARTYUP.ORG — Complete Political Party Infrastructure',
    description:
      'Independent parties. Shared infrastructure. Official 2026 FEC party records, 56-jurisdiction authorities, statutory tools, and honest filing handoffs.',
    images: [
      {
        url: 'https://partyup.org/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'PARTYUP.ORG — Complete Political Party Infrastructure',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PARTYUP.ORG — Complete Political Party Infrastructure',
    description: `Live 2026 FEC party registry (${fecDataset.summary.totalCommittees} committees), 50-state ballot access matrix, 10-step Start-a-Party wizard, contribution limits, and 9-tab organizer workspace.`,
    images: ['https://partyup.org/opengraph-image'],
  },
  alternates: {
    types: {
      'text/plain': 'https://partyup.org/llms.txt',
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#0b1220]">
        <SiteHeader />
        <div className="flex-1 flex flex-col">{children}</div>
        <SiteFooter />
        <Script
          src="https://rsio.org/vital.js"
          data-site="partyup.org"
          strategy="afterInteractive"
        />
        <Script
          src="https://rsio-capi.cuelayer.workers.dev/p.js?site=partyup.org"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
