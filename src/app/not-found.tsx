import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-6 py-24">
        <div className="mb-4 text-[11px] font-extrabold tracking-[1.6px] text-brand">
          TRADEFLOW ERP / 404
        </div>
        <h1 className="mb-5 text-4xl font-bold tracking-tight">
          This page is off the map.
        </h1>
        <p className="mb-7 text-base text-slate-500 dark:text-slate-400">
          Use the blueprint navigation to find your next step.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          Return to overview
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
