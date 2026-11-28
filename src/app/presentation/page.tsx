import type { Metadata } from 'next';
import { getSlides } from '@/lib/content';
import { SiteHeader } from '@/components/SiteHeader';
import { PresentationDeck } from '@/components/PresentationDeck';

export const metadata: Metadata = {
  title: 'Presentation',
  description:
    'TradeFlow ERP management presentation deck by TheBackends.',
};

export default function PresentationPage() {
  const slides = getSlides();
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PresentationDeck slides={slides} />
      </main>
    </>
  );
}
