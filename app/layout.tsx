import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/ToastProvider';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AAVASA Hotels | India, Beautifully Stayed.',
  description:
    'India, Beautifully Stayed. Discover royal palaces, peaceful hill retreats, and coastal beach resorts across India.',
  openGraph: {
    title: 'AAVASA Hotels | India, Beautifully Stayed.',
    description:
      'India, Beautifully Stayed. Discover royal palaces, peaceful hill retreats, and coastal beach resorts across India.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AAVASA Hotels | India, Beautifully Stayed.',
    description:
      'India, Beautifully Stayed. Discover royal palaces, peaceful hill retreats, and coastal beach resorts across India.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F8F6F0] text-[#242724]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
