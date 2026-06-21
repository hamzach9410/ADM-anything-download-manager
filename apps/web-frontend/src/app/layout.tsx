import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Core Downloader | Control Center',
  description: 'Enterprise-grade concurrent TCP range request downloader engine UI dashboard.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen antialiased dark`}
    >
      <body className="min-h-screen bg-[#0f131d] text-[#dfe2f1] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
