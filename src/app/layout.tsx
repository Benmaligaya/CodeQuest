import type { Metadata } from 'next';
import { JetBrains_Mono, Press_Start_2P, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getAllCourses } from '@/lib/content/loader';
import { ProgressProvider } from '@/context/ProgressContext';
import { TopHud } from '@/components/hud/TopHud';
import { WelcomeModal } from '@/components/modals/WelcomeModal';

const pixelFont = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

const sansFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'CodéQuest — 16-Bit Pixel Coding Sanctuary',
  description: 'A personal-use retro RPG learn-to-code platform powered by Pyodide & sandboxed previews.',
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
      className={`${pixelFont.variable} ${monoFont.variable} ${sansFont.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <ProgressProvider courses={courses}>
          <TopHud />
          <WelcomeModal />
          <main className="flex-1 flex flex-col">{children}</main>
        </ProgressProvider>
      </body>
    </html>
  );
}
