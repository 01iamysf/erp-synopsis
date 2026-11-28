import Link from 'next/link';
import { getPage } from '@/lib/content';

export default function HomePage() {
  const page = getPage('home')!;

  const exploreCards = [
    {
      target: 'workflow',
      icon: '▤',
      title: 'Understand the workflow',
      description: 'Follow goods, documents and money through the business.',
    },
    {
      target: 'prototype',
      icon: '▦',
      title: 'Step inside the prototype',
      description:
        'Try purchases, sales and payments in a connected workspace.',
    },
    {
      target: 'learning',
      icon: '▥',
      title: 'Build your understanding',
      description:
        'Learn the business, accounting and engineering behind ERP.',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 sm:px-10">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-center gap-10 lg:gap-16 py-12 lg:py-20">
        <div>
          <div className="mb-5 text-[11px] font-extrabold tracking-[1.6px] text-brand">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400 align-middle" />
            PRODUCT BLUEPRINT · VERSION 1.0
          </div>
          <h1 className="mb-6 text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.12] tracking-tight">
            One business.
            <br />
            One connected <em className="not-italic text-brand">flow.</em>
          </h1>
          <p className="max-w-xl text-base sm:text-[17px] leading-relaxed text-slate-500 dark:text-slate-400">
            {page.intro}
          </p>
          <div className="my-7 flex flex-wrap gap-3">
            <Link
              href="/prototype"
              className="inline-flex items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Launch interactive prototype
            </Link>
            <Link
              href="/workflow"
              className="inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-5 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Explore the blueprint
            </Link>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded bg-blue-50 dark:bg-[#21375d] px-2 py-1 text-[11px] font-semibold text-brand dark:text-blue-300">
              Interactive prototype
            </span>
            <span>Fictional data. Real workflow thinking.</span>
          </div>
        </div>

        {/* Connected Business Diagram */}
        <div
          aria-label="Connected business workflow"
          className="rounded-xl border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6 shadow-lg"
        >
          <div className="mb-6 flex items-center justify-between text-[10px] tracking-[1.3px] text-slate-500 dark:text-slate-400">
            <span>THE CONNECTED BUSINESS</span>
            <span className="rounded border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2 py-0.5 tracking-normal">
              Proposed workflow
            </span>
          </div>

          <div className="flex items-center justify-center">
            <Link
              href="/workflow#section-3"
              className="grid w-[46%] grid-cols-[32px_1fr] gap-x-2.5 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] p-3 text-slate-900 dark:text-slate-100 hover:border-brand hover:no-underline"
            >
              <span className="row-span-2 grid h-8 w-8 place-items-center rounded-md bg-blue-50 dark:bg-[#21375d] text-lg text-brand dark:text-blue-300">
                ▤
              </span>
              <b className="text-[13px]">Purchase</b>
              <small className="col-start-2 text-[10px] text-slate-500 dark:text-slate-400">
                Order &amp; receive
              </small>
            </Link>
            <span className="h-px w-5 bg-slate-200 dark:bg-[#2b3b50]" />
            <Link
              href="/prototype/inventory"
              className="grid w-[46%] grid-cols-[32px_1fr] gap-x-2.5 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] p-3 text-slate-900 dark:text-slate-100 hover:border-brand hover:no-underline"
            >
              <span className="row-span-2 grid h-8 w-8 place-items-center rounded-md bg-blue-50 dark:bg-[#21375d] text-lg text-brand dark:text-blue-300">
                ▦
              </span>
              <b className="text-[13px]">Inventory</b>
              <small className="col-start-2 text-[10px] text-slate-500 dark:text-slate-400">
                Track every unit
              </small>
            </Link>
          </div>

          <div className="mx-auto my-6 flex w-[85%] items-center gap-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-[#21375d] px-5 py-4">
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/icons/mark.svg`}
              alt=""
              width={38}
              height={38}
            />
            <div>
              <strong className="block text-base font-bold">TradeFlow ERP</strong>
              <small className="block text-[11px] text-slate-500 dark:text-slate-300">
                One shared source of information
              </small>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <Link
              href="/prototype/sales"
              className="grid w-[46%] grid-cols-[32px_1fr] gap-x-2.5 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] p-3 text-slate-900 dark:text-slate-100 hover:border-brand hover:no-underline"
            >
              <span className="row-span-2 grid h-8 w-8 place-items-center rounded-md bg-blue-50 dark:bg-[#21375d] text-lg text-brand dark:text-blue-300">
                ▧
              </span>
              <b className="text-[13px]">Sales</b>
              <small className="col-start-2 text-[10px] text-slate-500 dark:text-slate-400">
                Invoice &amp; deliver
              </small>
            </Link>
            <span className="h-px w-5 bg-slate-200 dark:bg-[#2b3b50]" />
            <Link
              href="/prototype/payments"
              className="grid w-[46%] grid-cols-[32px_1fr] gap-x-2.5 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] p-3 text-slate-900 dark:text-slate-100 hover:border-brand hover:no-underline"
            >
              <span className="row-span-2 grid h-8 w-8 place-items-center rounded-md bg-blue-50 dark:bg-[#21375d] text-lg text-brand dark:text-blue-300">
                ₹
              </span>
              <b className="text-[13px]">Payments</b>
              <small className="col-start-2 text-[10px] text-slate-500 dark:text-slate-400">
                Collect &amp; reconcile
              </small>
            </Link>
          </div>

          <div className="mt-6 text-center text-[11px] text-slate-500 dark:text-slate-400">
            Connected records <span className="mx-1.5">·</span> Traceable activity{' '}
            <span className="mx-1.5">·</span> Clear decisions
          </div>
        </div>
      </div>

      {/* Project Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 dark:border-[#2b3b50] py-6">
        <div>
          <small className="mb-1 block text-[9px] tracking-[1.3px] text-slate-500 dark:text-slate-400">
            DESIGNED FOR
          </small>
          <strong className="text-xs font-semibold">
            Wholesale &amp; distribution
          </strong>
        </div>
        <div>
          <small className="mb-1 block text-[9px] tracking-[1.3px] text-slate-500 dark:text-slate-400">
            INITIAL MARKET
          </small>
          <strong className="text-xs font-semibold">
            Indian small &amp; medium businesses
          </strong>
        </div>
        <div>
          <small className="mb-1 block text-[9px] tracking-[1.3px] text-slate-500 dark:text-slate-400">
            PLANNED PLATFORMS
          </small>
          <strong className="text-xs font-semibold">Web + desktop</strong>
        </div>
        <div>
          <small className="mb-1 block text-[9px] tracking-[1.3px] text-slate-500 dark:text-slate-400">
            PRODUCT STAGE
          </small>
          <strong className="text-xs font-semibold">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400 align-middle" />
            Concept &amp; prototype
          </strong>
        </div>
      </div>

      {/* Explore Section */}
      <section className="border-b border-slate-200 dark:border-[#2b3b50] py-14">
        <div className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="mb-3 text-[11px] font-extrabold tracking-[1.6px] text-brand">
              EXPLORE THE PRODUCT
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              A blueprint you can actually use.
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Understand the idea. Follow the workflow.
            <br />
            Try it for yourself.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {exploreCards.map((card) => (
            <Link
              key={card.target}
              href={`/${card.target}`}
              className="group rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-7 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:no-underline"
            >
              <span className="mb-5 grid h-10 w-10 place-items-center rounded-lg bg-blue-50 dark:bg-[#21375d] text-2xl text-brand dark:text-blue-300">
                {card.icon}
              </span>
              <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                {card.title}
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {card.description}
              </p>
              <span className="text-[13px] font-semibold text-brand dark:text-blue-400 group-hover:underline">
                Explore {card.target}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Dashboard Teaser */}
      <section className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 border-b border-slate-200 dark:border-[#2b3b50] py-14">
        <div>
          <div className="mb-4 text-[11px] font-extrabold tracking-[1.6px] text-brand">
            LESS GUESSWORK. MORE VISIBILITY.
          </div>
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            The whole business,
            <br />
            in one workspace.
          </h2>
          <p className="mb-6 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            A shared demonstration store connects every screen. Post a sale, then
            see stock and customer dues update together.
          </p>
          <Link
            href="/prototype"
            className="inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 hover:no-underline"
          >
            Open the workspace
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6">
          <div className="mb-4 flex items-center justify-between">
            <strong className="text-base font-bold">Meridian Electricals</strong>
            <span className="rounded bg-blue-50 dark:bg-[#21375d] px-2 py-1 text-[11px] font-semibold text-brand dark:text-blue-300">
              Fictional demo
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 py-4">
            <div className="border-r border-slate-200 dark:border-[#2b3b50]">
              <small className="block text-xs text-slate-500 dark:text-slate-400">
                Purchase
              </small>
              <strong className="mt-1 block text-xl font-bold">100 units</strong>
            </div>
            <div className="border-r border-slate-200 dark:border-[#2b3b50]">
              <small className="block text-xs text-slate-500 dark:text-slate-400">
                Sell
              </small>
              <strong className="mt-1 block text-xl font-bold">30 units</strong>
            </div>
            <div>
              <small className="block text-xs text-slate-500 dark:text-slate-400">
                Remaining
              </small>
              <strong className="mt-1 block text-xl font-bold">70 units</strong>
            </div>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2.5 border-t border-slate-200 dark:border-[#2b3b50] py-3.5 text-sm">
            <span className="text-slate-600 dark:text-slate-300">
              Accepted goods receipt
            </span>
            <b className="text-emerald-600 dark:text-emerald-400">+100</b>
            <span className="text-slate-600 dark:text-slate-300">
              Posted sales invoice
            </span>
            <b>−30</b>
            <span className="text-slate-600 dark:text-slate-300">
              Traceable available stock
            </span>
            <b>70</b>
          </div>
          <small className="block text-xs text-slate-500 dark:text-slate-400">
            Illustrative workflow · not live dashboard figures
          </small>
        </div>
      </section>

      {/* Prose Sections */}
      {page.sections.map((section) => (
        <section
          key={section.title}
          className="border-b border-slate-200 dark:border-[#2b3b50] py-14"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            {section.title}
          </h2>
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-slate-500 dark:text-slate-400">
            {section.text}
          </p>
          {section.items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {section.items.map((raw) => {
                const [label, text] = raw.split('|');
                return (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-5"
                  >
                    <h3 className="mb-2 text-lg font-bold">{label}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ))}

      {/* Bottom CTA */}
      <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 py-12">
        <div>
          <h2 className="mb-1 text-2xl font-bold tracking-tight">
            Make the next decision an informed one.
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review the scope, risks and proposed path to a customer pilot.
          </p>
        </div>
        <Link
          href="/presentation"
          className="inline-flex items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          Start management presentation
        </Link>
      </section>
    </div>
  );
}
