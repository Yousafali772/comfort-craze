import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Comfort Craze Blog',
  description: 'Sofa buying guides, fabric and care tips, and living-room ideas from Comfort Craze Pakistan.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Comfort Craze Blog | Comfort Craze',
    description: 'Sofa buying guides, fabric and care tips, and living-room ideas from Comfort Craze Pakistan.',
    url: '/blog',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
