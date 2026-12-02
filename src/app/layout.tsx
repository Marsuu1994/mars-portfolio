import type {Metadata} from 'next';
import {
  Cormorant_Garamond,
  Geist,
  Geist_Mono,
  Source_Serif_4,
} from 'next/font/google';
import './globals.css';

const geistSans = Geist({variable: '--font-geist-sans', subsets: ['latin']});
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});
const sourceSerif = Source_Serif_4({
  variable: '--font-source-serif',
  subsets: ['latin'],
  // Its optical sizes, as the mockups load it: larger text is set tighter
  axes: ['opsz'],
});
/** Only for About's role word "code artist" */
const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: '600',
  style: 'italic',
});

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
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
