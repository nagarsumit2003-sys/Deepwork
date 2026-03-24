import type {Metadata, Viewport} from 'next';
import './globals.css'; // Global styles
import { BottomNav } from '@/components/bottom-nav';
import { PwaRegister } from '@/components/pwa-register';

export const metadata: Metadata = {
  title: 'DeepSelf - Personal Life OS',
  description: 'Track, measure & execute the 90-day transformation plan',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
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
  themeColor: '#ffffff',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-gray-50 text-gray-900 font-sans antialiased">
        <PwaRegister />
        <div className="max-w-md mx-auto bg-white min-h-screen relative shadow-xl overflow-hidden flex flex-col">
          <main className="flex-1 overflow-y-auto pb-20">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
