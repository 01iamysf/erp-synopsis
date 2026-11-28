'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppUI } from './AppProvider';

const MAIN_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/workflow', label: 'Workflow' },
  { href: '/features', label: 'Features' },
  { href: '/learning', label: 'Learning' },
  { href: '/architecture', label: 'Architecture' },
  { href: '/roadmap', label: 'Roadmap' },
];

const BUSINESS_LINKS = [
  { href: '/business', label: 'Business' },
  { href: '/platforms', label: 'Web & Desktop' },
  { href: '/support', label: 'Implementation & Support' },
  { href: '/proposal', label: 'Management Proposal' },
];

const RESOURCE_LINKS = [
  { href: '/glossary', label: 'Glossary' },
  { href: '/learning#resources', label: 'Learning resources' },
  { href: '/documentation', label: 'Documentation' },
  { href: '/presentation', label: 'Presentation mode' },
];

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function SiteHeader() {
  const pathname = usePathname();
  const normalizedPath =
    pathname === '/' ? '/' : pathname.replace(/\/$/, '');
  const { openSearch, toggleTheme } = useAppUI();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-4 sm:px-8">
      <Link
        href="/"
        className="flex items-center gap-2.5 whitespace-nowrap text-xl font-extrabold leading-tight text-slate-900 dark:text-slate-100 hover:no-underline"
      >
        <img src={`${basePath}/icons/mark.svg`} alt="" width={34} height={34} />
        <span>
          TradeFlow<span className="font-normal"> ERP</span>
          <small className="mt-1 block text-[9px] font-semibold tracking-[2px] text-slate-500 dark:text-slate-400">
            BY THEBACKENDS
          </small>
        </span>
      </Link>

      <nav
        aria-label="Main navigation"
        className={`${
          mobileOpen
            ? 'flex flex-col lg:flex-row absolute top-20 left-0 right-0 border-b border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-5 gap-4 shadow-lg'
            : 'hidden lg:flex'
        } lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none flex-1 items-start lg:items-center justify-center gap-5 text-sm font-medium`}
      >
        {MAIN_LINKS.map((item) => {
          const active = normalizedPath === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className={`transition-colors hover:text-brand ${
                active
                  ? 'text-brand dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.label}
            </Link>
          );
        })}

        <details className="group relative">
          <summary className="cursor-pointer list-none text-slate-500 dark:text-slate-400 hover:text-brand select-none">
            Business <span className="ml-1">⌄</span>
          </summary>
          <div className="mt-2 lg:absolute lg:left-0 lg:top-7 z-30 min-w-56 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-2.5 shadow-xl">
            {BUSINESS_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </details>

        <details className="group relative">
          <summary className="cursor-pointer list-none text-slate-500 dark:text-slate-400 hover:text-brand select-none">
            Resources <span className="ml-1">⌄</span>
          </summary>
          <div className="mt-2 lg:absolute lg:left-0 lg:top-7 z-30 min-w-56 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-2.5 shadow-xl">
            {RESOURCE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </details>
      </nav>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search website"
          title="Search (Ctrl+K)"
          className="hidden sm:inline-grid h-9 w-9 place-items-center rounded-md text-xl text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
        >
          ⌕
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="inline-grid h-9 w-9 place-items-center rounded-md text-xl text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
        >
          ◐
        </button>
        <Link
          href="/prototype"
          className="inline-flex items-center justify-center rounded-md bg-brand px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          Launch demo
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          className="inline-grid lg:hidden h-9 w-9 place-items-center rounded-md text-xl text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
        >
          ☰
        </button>
      </div>
    </header>
  );
}
