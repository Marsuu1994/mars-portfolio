import type {Metadata} from 'next';
import {cormorant, geistMono, geistSans, sourceSerif} from './fonts';
import {RoutedPageSkeleton} from '@/components/site/page-shell/RoutedPageSkeleton';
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
        {/* Every page sits on the same skeleton: fireworks, header, sheet */}
        <RoutedPageSkeleton>{children}</RoutedPageSkeleton>
      </body>
    </html>
  );
}
