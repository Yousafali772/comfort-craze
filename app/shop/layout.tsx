import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop Luxury Sofas & Furniture in Pakistan',
  description: 'Browse handcrafted luxury sofas, accent chairs and furniture made to order in Pakistan. Custom sizes and fabrics, 10-year warranty, Pakistan-wide delivery.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Shop Luxury Sofas & Furniture in Pakistan | Comfort Craze',
    description: 'Browse handcrafted luxury sofas, accent chairs and furniture made to order in Pakistan. Custom sizes and fabrics, 10-year warranty, Pakistan-wide delivery.',
    url: '/shop',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
