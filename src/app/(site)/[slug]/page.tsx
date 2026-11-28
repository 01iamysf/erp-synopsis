import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CONTENT_SLUGS, getPage, ROUTES } from '@/lib/content';
import { PrintButton } from '@/components/PrintButton';
import { RevenueCalculator } from '@/components/RevenueCalculator';

export function generateStaticParams() {
  return CONTENT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const route = ROUTES[`/${slug}`];
  const page = getPage(slug);
  if (!route || !page) return {};
  return {
    title: route.title,
    description: page.intro,
  };
}

export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!CONTENT_SLUGS.includes(slug as (typeof CONTENT_SLUGS)[number])) {
    notFound();
  }
  const route = ROUTES[`/${slug}`];
  const page = getPage(slug);
  if (!route || !page) {
    notFound();
  }

  const isWorkflow = slug === 'workflow';
  const isProposal = slug === 'proposal';
  const isBusiness = slug === 'business';
  const isRoadmap = slug === 'roadmap';

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-9 pt-7 pb-16">
      <div className="no-print mb-7 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="text-brand dark:text-blue-400 hover:underline">
          Overview
        </Link>
        <span>/</span>
        <span>{route.title}</span>
      </div>

      <header className="max-w-3xl pb-10">
        <div className="mb-3.5 text-[11px] font-extrabold tracking-[1.6px] text-brand">
          {page.eyebrow}
        </div>
        <h1 className="mb-5 text-3xl sm:text-4xl font-bold tracking-tight">
          {page.title}
        </h1>
        <p className="max-w-2xl text-base sm:text-[17px] leading-relaxed text-slate-500 dark:text-slate-400">
          {page.intro}
        </p>
        {isProposal && <PrintButton label="Print project proposal" />}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-8 lg:gap-14">
        <aside className="no-print md:sticky md:top-28 self-start md:border-r border-slate-200 dark:border-[#2b3b50] md:pr-5 md:max-h-[calc(100vh-140px)] md:overflow-y-auto flex flex-wrap md:block gap-x-4 gap-y-1">
          <small className="hidden md:block mb-3.5 text-[10px] tracking-[1px] text-slate-500 dark:text-slate-400">
            ON THIS PAGE
          </small>
          {page.sections.map((section, i) => (
            <a
              key={section.title}
              href={`#section-${i + 1}`}
              className="block py-1.5 text-[13px] text-slate-500 dark:text-slate-400 hover:text-brand"
            >
              {section.title}
            </a>
          ))}
          <Link
            href="/prototype"
            className="mt-2 block py-1.5 text-[13px] font-semibold text-brand dark:text-blue-400 hover:underline"
          >
            Launch interactive demo
          </Link>
        </aside>

        <div>
          {page.sections.map((section, i) => {
            const detailGrid = section.items.length > 0 && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.items.map((raw) => {
                  const [label, text] = raw.split('|');
                  return (
                    <div
                      key={label}
                      className="rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-4"
                    >
                      <strong className="text-sm font-semibold">{label}</strong>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400 break-words">
                        {text}
                      </p>
                    </div>
                  );
                })}
              </div>
            );

            return (
              <section
                key={section.title}
                id={`section-${i + 1}`}
                className="mb-8 border-b border-slate-200 dark:border-[#2b3b50] pb-7 pt-2"
              >
                {isWorkflow ? (
                  <details open={i === 0} className="group">
                    <summary className="mb-3.5 flex cursor-pointer list-none items-center text-xl font-semibold">
                      <span className="mr-3 inline-grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 dark:bg-[#21375d] text-sm font-bold text-brand dark:text-blue-300">
                        {i + 1}
                      </span>
                      <span>{section.title}</span>
                    </summary>
                    <p className="leading-relaxed text-slate-500 dark:text-slate-400">
                      {section.text}
                    </p>
                    {detailGrid}
                  </details>
                ) : (
                  <>
                    <h2 className="mb-3.5 text-2xl font-bold tracking-tight">
                      {section.title}
                    </h2>
                    <p className="leading-relaxed text-slate-500 dark:text-slate-400">
                      {section.text}
                    </p>
                    {detailGrid}
                  </>
                )}
              </section>
            );
          })}

          {isBusiness && <RevenueCalculator />}

          {isRoadmap && (
            <section className="mb-6 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6">
              <h2 className="mb-3 text-2xl font-bold tracking-tight">
                First complete production milestone
              </h2>
              <p className="mb-3 leading-relaxed text-slate-500 dark:text-slate-400">
                Create one product, supplier and customer. Order and receive 100
                units. Sell 30, collect a partial payment, show 70 remaining and
                the correct outstanding balance. Reconcile balanced journals.
              </p>
              <p className="leading-relaxed text-slate-500 dark:text-slate-400">
                MVP excludes manufacturing, payroll, advanced AI, complex
                warehouses, full mobile applications, live Tally synchronization
                and automatic GST filing.
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
