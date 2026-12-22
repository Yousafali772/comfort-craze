import './globals.css';
import type { Metadata } from 'next';
import { Poppins, Playfair_Display } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/hooks/use-auth';
import { CartProvider } from '@/hooks/use-cart';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://comfortcraze.online'),
  title: {
    default: 'Comfort Craze | Luxury Sofas Crafted for Modern Living',
    template: '%s | Comfort Craze',
  },
  description: 'Experience timeless comfort with handcrafted luxury sofas designed exclusively for elegant living spaces in Pakistan. Premium materials, 10-year warranty, and customizable options.',
  keywords: ['luxury sofas Pakistan', 'handcrafted furniture Pakistan', 'custom sofas Pakistan', 'L shape sofas', 'chesterfield', 'sectional sofas', 'premium furniture Pakistan', 'Comfort Craze Pakistan', 'Modern Sofas Rawalpindi', 'Modern Sofas Islamabad', 'Furniture Rawalpindi', 'Furniture Islamabad', 'Furniture Pakistan'],
  authors: [{ name: 'Comfort Craze' }],
  creator: 'Comfort Craze',
  publisher: 'Comfort Craze',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: 'https://comfortcraze.online',
    siteName: 'Comfort Craze',
    title: 'Comfort Craze | Luxury Sofas Crafted for Modern Living',
    description: 'Experience timeless comfort with handcrafted luxury sofas designed exclusively for elegant living spaces in Pakistan.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Comfort Craze Luxury Sofas Pakistan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Comfort Craze | Luxury Sofas Crafted for Modern Living',
    description: 'Experience timeless comfort with handcrafted luxury sofas designed exclusively for elegant living spaces in Pakistan.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/',
  },
  verification: {
    google: 'oJXN6YILgz93ZQAL91ZfgLhB_QvQUpB2gkH_sv9_fUk',
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FurnitureStore',
  name: 'Comfort Craze',
  url: 'https://comfortcraze.online',
  logo: 'https://comfortcraze.online/og-image.jpg',
  telephone: '+92 336 901 1164',
  email: 'hello@comfortcraze.pk',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lahore',
    addressRegion: 'Punjab',
    postalCode: '54000',
    addressCountry: 'PK',
  },
  areaServed: 'PK',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} ${playfair.variable}`}>
      <body className="font-poppins bg-background text-text antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <AuthProvider>
          <CartProvider>
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow">{children}</main>
              <Footer />
            </div>
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#16352A',
                  color: '#fff',
                  borderRadius: '12px',
                },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
