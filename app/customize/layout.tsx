import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customize Your Sofa',
  description: 'Design your own sofa with Comfort Craze: choose size, fabric, colour and layout, made to order in Pakistan with a 10-year warranty.',
  alternates: { canonical: '/customize' },
  openGraph: {
    title: 'Customize Your Sofa | Comfort Craze',
    description: 'Design your own sofa with Comfort Craze: choose size, fabric, colour and layout, made to order in Pakistan with a 10-year warranty.',
    url: '/customize',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
