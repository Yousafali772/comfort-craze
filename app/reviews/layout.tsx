import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Reviews',
  description: 'Real reviews from Comfort Craze customers who bought handcrafted sofas in Pakistan.',
  alternates: { canonical: '/reviews' },
  openGraph: {
    title: 'Customer Reviews | Comfort Craze',
    description: 'Real reviews from Comfort Craze customers who bought handcrafted sofas in Pakistan.',
    url: '/reviews',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
