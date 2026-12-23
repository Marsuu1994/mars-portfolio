import type {Metadata} from 'next';
import {SITE_NAME, TAB_TITLE_TEMPLATE} from './constants';
import {cormorant, geistMono, geistSans, sourceSerif} from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: {default: SITE_NAME, template: TAB_TITLE_TEMPLATE},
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
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
