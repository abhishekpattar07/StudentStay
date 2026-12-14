import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MobilePillNav } from '@/components/MobilePillNav';

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'StudentStay – Find your stay. Focus on your future.',
  description:
    'India-wide 100% free student accommodation discovery platform for PGs and hostels near colleges and coaching hubs.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${manrope.variable} ${inter.variable} min-h-screen bg-[#FFF8F0] font-sans text-[#202124] antialiased`}
      >
        <AuthProvider>
          <AppProvider>
            <Suspense
              fallback={
                <div className="h-16 border-b border-[#EDE4DA] bg-white" />
              }
            >
              <Navbar />
            </Suspense>
            <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-6">
              <Suspense
                fallback={
                  <div className="p-8 text-center text-sm text-[#727272]">
                    Loading...
                  </div>
                }
              >
                {children}
              </Suspense>
            </main>
            <Suspense fallback={null}>
              <Footer />
            </Suspense>
            <Suspense fallback={null}>
              <MobilePillNav />
            </Suspense>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
