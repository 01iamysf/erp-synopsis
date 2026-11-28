import type { Metadata } from 'next';
import { getChapters } from '@/lib/content';
import { LearningGuide } from '@/components/LearningGuide';

export const metadata: Metadata = {
  title: 'Learning Guide',
  description:
    'Fourteen practical chapters, from wholesale basics to production engineering. Read, practice and test your understanding.',
};

export default function LearningPage() {
  const chapters = getChapters();
  return <LearningGuide chapters={chapters} />;
}
