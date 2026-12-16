import type {Metadata} from 'next';
import {LineGlowFilter} from '@/components/site/drawings/common/LineGlowFilter';
import {cormorant, geistMono, geistSans, sourceSerif} from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mars Chu',
  description: 'Full-stack product engineer.',
};

export default function RootLayout({
  children,
}: Readonly<{children: React.ReactNode}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} ${cormorant.variable}`}
    >
      <body className="font-sans antialiased">
        <LineGlowFilter />
        {children}
      </body>
    </html>
  );
}
