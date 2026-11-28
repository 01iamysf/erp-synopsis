import React from 'react';
import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="no-print mx-auto flex max-w-6xl flex-col sm:flex-row items-start justify-between gap-8 border-t border-slate-200 dark:border-[#2b3b50] px-6 sm:px-8 py-10 text-sm">
      <div>
        <strong className="text-slate-900 dark:text-slate-100">TradeFlow ERP</strong>
        <p className="my-1 text-slate-500 dark:text-slate-400">
          Simplifying Business Operations.
        </p>
        <small className="text-xs text-slate-500 dark:text-slate-400">
          A product concept by TheBackends.
        </small>
      </div>

      <div>
        <span className="inline-block rounded bg-blue-50 dark:bg-[#21375d] px-2 py-1 text-[11px] font-semibold text-brand dark:text-blue-300">
          Concept &amp; interactive prototype
        </span>
        <p className="my-1.5 text-slate-500 dark:text-slate-400">
          Built to explain. Designed to validate.
        </p>
        <Link
          href="/proposal"
          className="text-brand dark:text-blue-400 hover:underline"
        >
          Read the management proposal
        </Link>
      </div>

      <a
        href="#main"
        className="sm:self-end text-brand dark:text-blue-400 hover:underline"
      >
        Back to top
      </a>
    </footer>
  );
}
