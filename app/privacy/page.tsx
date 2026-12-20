import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      intro="What information we collect, why, and the choices you have."
      sections={[
        {
          heading: 'Information we collect',
          body: [
            'When you order or create an account, we collect your name, phone number, email address, and delivery address. When you contact us or join our newsletter, we collect the details you send us.',
          ],
        },
        {
          heading: 'How we use it',
          body: [
            'We use your information to process and deliver orders, provide customer support, and, only if you subscribed, send newsletter emails. We do not sell your personal information.',
          ],
        },
        {
          heading: 'Payments',
          body: [
            'Card and wallet payments are processed by our payment providers. We do not store your full card number on this website.',
          ],
        },
        {
          heading: 'Your choices',
          body: [
            'You can ask us to correct or delete your personal information, and you can unsubscribe from the newsletter at any time by contacting us.',
          ],
        },
      ]}
    />
  );
}
