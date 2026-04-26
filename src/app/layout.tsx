import type { Metadata } from 'next';
import ClientProviders from '@/providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Want: Earth',
  description: 'Verified human activity economy built for World Build 3',
};

export const runtime = 'nodejs';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
