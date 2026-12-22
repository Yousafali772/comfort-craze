import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about Comfort Craze sofa orders, customisation, delivery in Rawalpindi and Islamabad, payments including JazzCash, EasyPaisa and Cash on Delivery, and warranty.',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'Frequently Asked Questions | Comfort Craze',
    description: 'Answers about Comfort Craze sofa orders, customisation, delivery in Rawalpindi and Islamabad, payments including JazzCash, EasyPaisa and Cash on Delivery, and warranty.',
    url: '/faq',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
