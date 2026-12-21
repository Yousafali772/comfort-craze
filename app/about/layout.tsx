import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Comfort Craze',
  description: 'Comfort Craze crafts made-to-order luxury sofas in Pakistan with premium materials, custom sizes and fabrics, and a 10-year warranty.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Comfort Craze | Comfort Craze',
    description: 'Comfort Craze crafts made-to-order luxury sofas in Pakistan with premium materials, custom sizes and fabrics, and a 10-year warranty.',
    url: '/about',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
