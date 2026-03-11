import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import '@fontsource/rubik/400.css';
import '@fontsource/rubik/700.css';
import ApolloWrapper from './apollo-provider';
import AppProviders from './app-providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Kind Presence',
  description: 'Kind Presence Web App',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ApolloWrapper>
          <AppProviders>{children}</AppProviders>
        </ApolloWrapper>
      </body>
    </html>
  );
}
