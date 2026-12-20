import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Service"
      intro="The terms that apply when you shop with Comfort Craze."
      sections={[
        {
          heading: 'Orders',
          body: [
            'An order is confirmed when we accept it and send you an order confirmation. If an item is unavailable or a price was listed in error, we will contact you before dispatch and refund any payment taken.',
          ],
        },
        {
          heading: 'Prices and payment',
          body: [
            'Prices are shown in Pakistani Rupees (PKR). We accept the payment methods shown at checkout, including Cash on Delivery where available.',
          ],
        },
        {
          heading: 'Custom orders',
          body: [
            'Customized pieces are made to your specifications. Please check sizes, fabric, and colours carefully before confirming, as changes may not be possible once crafting has started.',
          ],
        },
        {
          heading: 'Delivery, returns, and warranty',
          body: [
            'Delivery times and charges are described in our Shipping Policy. Returns are covered by our Returns & Exchanges page, and product cover is described on our Warranty page.',
          ],
        },
      ]}
    />
  );
}
