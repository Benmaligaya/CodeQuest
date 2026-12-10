import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Space_Grotesk, Syne } from 'next/font/google';
import './globals.css';
import { getAllCourses } from '@/lib/content/loader';
import { ProgressProvider } from '@/context/ProgressContext';
import { TopHud } from '@/components/hud/TopHud';
import { WelcomeModal } from '@/components/modals/WelcomeModal';
import { PwaRegistrar } from '@/components/pwa/PwaRegistrar';

const displayFont = Syne({
  weight: ['600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-display',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

const sansFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const viewport: Viewport = {
  themeColor: '#0c0e12',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Bitward — Interactive Coding Chronicles',
  description:
    'Interactive browser-based coding tracks with Python 3 (Pyodide) and live HTML/CSS/JS sandboxes.',
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Bitward',
  },
  icons: {
    icon: `${basePath}/icons/icon-192.png`,
    apple: `${basePath}/icons/apple-touch-icon.png`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const courses = getAllCourses();

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${monoFont.variable} ${sansFont.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <PwaRegistrar />
        <ProgressProvider courses={courses}>
          <TopHud />
          <WelcomeModal />
          <main className="flex-1 flex flex-col">{children}</main>
        </ProgressProvider>
      </body>
    </html>
  );
}
