import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'M|R Walls Pre-Production Drawing Checker',
  description: 'Quality check for pre-production drawings before manager review',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
