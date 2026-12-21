import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Comfort Craze',
  description: 'Contact Comfort Craze for sofa orders, custom sizes and delivery questions anywhere in Pakistan. Call or WhatsApp +92 336 901 1164.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Comfort Craze | Comfort Craze',
    description: 'Contact Comfort Craze for sofa orders, custom sizes and delivery questions anywhere in Pakistan. Call or WhatsApp +92 336 901 1164.',
    url: '/contact',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
