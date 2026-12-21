import type {Metadata} from 'next';
import {cormorant, geistMono, geistSans, sourceSerif} from './fonts';
import {PageSkeleton} from '@/components/site/page-shell/PageSkeleton';
import {ThemeScript} from '@/components/ui/theme/ThemeScript';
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
      // ThemeScript may set data-theme before React starts
      suppressHydrationWarning
    >
      <head>
        {/* The theme picked on an earlier page of this tab, before the first paint */}
        <ThemeScript />
      </head>
      <body className="font-sans antialiased">
        {/* Every page sits on the same skeleton: fireworks, header, sheet */}
        <PageSkeleton>{children}</PageSkeleton>
      </body>
    </html>
  );
}
