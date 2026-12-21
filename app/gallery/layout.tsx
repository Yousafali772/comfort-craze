import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sofa Gallery',
  description: 'See Comfort Craze handcrafted sofas and furniture in real living spaces across Pakistan.',
  alternates: { canonical: '/gallery' },
  openGraph: {
    title: 'Sofa Gallery | Comfort Craze',
    description: 'See Comfort Craze handcrafted sofas and furniture in real living spaces across Pakistan.',
    url: '/gallery',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
