import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Returns & Exchanges' };

export default function ReturnsPage() {
  return (
    <InfoPage
      title="Returns & Exchanges"
      intro="If something is not right with your order, here is how we handle it."
      sections={[
        {
          heading: 'Damaged or faulty items',
          body: [
            'If your sofa arrives damaged, faulty, or different from what you ordered, contact us within 7 days of delivery with your order number and photos. We will repair, replace, or refund the item.',
          ],
        },
        {
          heading: 'Change of mind',
          body: [
            'In-stock items can be returned within 14 days of delivery if they are unused and in their original condition. Return transport is arranged with our team and its cost is deducted from the refund unless the item was faulty.',
            'Customized and made-to-order pieces are crafted to your chosen fabric, size, and finish, so they cannot be returned for change of mind. This does not affect your rights if the item is faulty or not as ordered.',
          ],
        },
        {
          heading: 'How to start a return',
          body: [
            'Contact us with your order number and the reason for the return. Do not send anything back before we confirm the pickup, so your sofa is collected safely.',
          ],
        },
        {
          heading: 'Refunds',
          body: [
            'Once the returned item reaches us and is checked, refunds are made to the original payment method. Cash on Delivery orders are refunded by bank transfer.',
          ],
        },
      ]}
    />
  );
}
