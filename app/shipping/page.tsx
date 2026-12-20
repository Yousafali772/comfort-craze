import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Shipping Policy' };

export default function ShippingPage() {
  return (
    <InfoPage
      title="Shipping Policy"
      intro="How and when your Comfort Craze sofa reaches your home."
      sections={[
        {
          heading: 'Delivery areas',
          body: [
            'We currently deliver across Pakistan. International shipping may be available for bulk orders; please contact our sales team before ordering.',
          ],
        },
        {
          heading: 'Delivery times',
          body: [
            'In-stock items are typically delivered within 2–3 weeks. Made-to-order and customized pieces typically take 4–6 weeks, because each one is crafted for you.',
            'These are estimates. If your order is delayed, we will contact you with an updated date.',
          ],
        },
        {
          heading: 'Delivery charges',
          body: [
            'Shipping is free on orders above Rs 50,000. For smaller orders, the delivery charge is shown at checkout before you pay.',
          ],
        },
        {
          heading: 'White-glove delivery',
          body: [
            'Our delivery team will unpack and position your sofa where you want it, assemble it if needed, and remove the packaging.',
            'Please check your sofa at delivery. If anything is damaged or wrong, tell the delivery team and contact us the same day so we can put it right.',
          ],
        },
      ]}
    />
  );
}
