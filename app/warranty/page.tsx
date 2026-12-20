import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Warranty' };

export default function WarrantyPage() {
  return (
    <InfoPage
      title="Warranty"
      intro="Every Comfort Craze sofa is built to last, and we stand behind it."
      sections={[
        {
          heading: 'What is covered',
          body: [
            'Our 10-year warranty covers structural defects in the frame, foam degeneration beyond normal wear, and mechanism failures on recliner sofas.',
          ],
        },
        {
          heading: 'What is not covered',
          body: [
            'The warranty does not cover normal wear and tear, fabric fading, stains, or damage from misuse, accidents, or unauthorized repairs.',
          ],
        },
        {
          heading: 'How to claim',
          body: [
            'Contact our customer support with your order number and photos of the issue. Our team will assess the problem and either send a technician for repair or arrange a replacement, depending on the nature of the defect.',
          ],
        },
      ]}
    />
  );
}
