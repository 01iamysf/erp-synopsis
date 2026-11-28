import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { buildSearchIndex } from '@/lib/content';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: {
    default: 'Overview · TradeFlow ERP',
    template: '%s · TradeFlow ERP',
  },
  description:
    'TradeFlow ERP by TheBackends: a product blueprint and fictional interactive business demonstration.',
  icons: {
    icon: `${basePath}/icons/mark.svg`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchIndex = buildSearchIndex();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#f6f8fb] dark:bg-[#101a29] font-sans text-[#172033] dark:text-[#e5edf8] antialiased">
        <a
          href="#main"
          className="no-print absolute -top-24 left-4 z-50 rounded-md bg-white dark:bg-[#182538] px-4 py-3 text-sm font-semibold text-brand shadow-md focus:top-3"
        >
          Skip to content
        </a>
        <AppProvider searchIndex={searchIndex}>{children}</AppProvider>
      </body>
    </html>
  );
}
