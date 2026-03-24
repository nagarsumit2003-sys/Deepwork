import type {Metadata, Viewport} from 'next';
import './globals.css'; // Global styles
import { BottomNav } from '@/components/bottom-nav';
import { PwaRegister } from '@/components/pwa-register';
import { Playfair_Display, Outfit } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
});

export const metadata: Metadata = {
  title: 'DeepSelf - Personal Life OS',
  description: 'Track, measure & execute the 90-day transformation plan',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'DeepSelf',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#050505',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${playfair.variable} ${outfit.variable}`}>
      <body suppressHydrationWarning className="bg-[#050505] text-gray-100 font-sans antialiased">
        <PwaRegister />
        <div className="max-w-md mx-auto min-h-screen relative shadow-2xl overflow-hidden flex flex-col bg-[#0a0a0a]">
          {/* Ambient Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#E8621A] opacity-10 blur-[100px] pointer-events-none rounded-full" />
          
          <main className="flex-1 overflow-y-auto pb-20 relative z-10">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
