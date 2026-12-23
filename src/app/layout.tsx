import type {Metadata} from 'next';
import {
  AUTHOR_NAME,
  TAB_TITLE_TEMPLATE,
} from '@/components/site/page-shell/constants';
import {ThemeScript} from '@/components/ui/theme/ThemeScript';
import {cormorant, geistMono, geistSans, sourceSerif} from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: {default: AUTHOR_NAME, template: TAB_TITLE_TEMPLATE},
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
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
