import type { Metadata } from 'next';
import InfoPage from '@/components/layout/InfoPage';

export const metadata: Metadata = { title: 'Cookie Policy' };

export default function CookiesPage() {
  return (
    <InfoPage
      title="Cookie Policy"
      intro="How this website uses cookies and similar storage."
      sections={[
        {
          heading: 'Essential cookies',
          body: [
            'We use essential storage to keep you signed in, remember your cart, and make checkout work. The site cannot function properly without these.',
          ],
        },
        {
          heading: 'Your control',
          body: [
            'You can clear or block cookies in your browser settings. Blocking essential cookies may stop sign-in and checkout from working.',
          ],
        },
      ]}
    />
  );
}
