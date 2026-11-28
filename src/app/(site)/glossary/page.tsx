import type { Metadata } from 'next';
import { getChapters } from '@/lib/content';
import { GlossaryClient } from '@/components/GlossaryClient';

export const metadata: Metadata = {
  title: 'Glossary',
  description:
    'Search the same definitions used in the learning guide. Each term links back to its chapter and practical business example.',
};

export default function GlossaryPage() {
  const chapters = getChapters();
  return <GlossaryClient chapters={chapters} />;
}
