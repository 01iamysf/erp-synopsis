'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  const [openDropdown, setOpenDropdown] = useState<
    'business' | 'resources' | null
  >(null);
  const navRef = useRef<HTMLElement>(null);

  // Close dropdowns and mobile menu when route changes
  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  // Close open dropdown on outside click or Escape key
  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdown]);

  const isBusinessActive = BUSINESS_LINKS.some(
    (l) => l.href === normalizedPath
  );
  const isResourceActive = ['/glossary', '/documentation', '/presentation'].includes(
    normalizedPath
  );

  const closeAll = () => {
    setOpenDropdown(null);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-4 sm:px-8">
      <Link
        href="/"
        onClick={closeAll}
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
        ref={navRef}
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
              onClick={closeAll}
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

        {/* Business Dropdown */}
        <div className="relative w-full lg:w-auto">
          <button
            type="button"
            aria-expanded={openDropdown === 'business'}
            aria-haspopup="menu"
            onClick={() =>
              setOpenDropdown((prev) =>
                prev === 'business' ? null : 'business'
              )
            }
            className={`inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              isBusinessActive || openDropdown === 'business'
                ? 'text-brand dark:text-blue-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <span>Business</span>
            <span
              className={`inline-block transition-transform duration-150 ${
                openDropdown === 'business' ? 'rotate-180' : ''
              }`}
            >
              ⌄
            </span>
          </button>

          {openDropdown === 'business' && (
            <div
              role="menu"
              className="mt-2 lg:absolute lg:left-0 lg:top-8 z-30 min-w-56 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-2 shadow-xl"
            >
              {BUSINESS_LINKS.map((link) => {
                const active = normalizedPath === link.href;
                return (
                  <Link
                    key={link.href}
                    role="menuitem"
                    href={link.href}
                    onClick={closeAll}
                    className={`block rounded-md px-3 py-2 text-sm transition-colors hover:no-underline ${
                      active
                        ? 'bg-blue-50 dark:bg-[#21375d] font-semibold text-brand dark:text-blue-300'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-brand'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Resources Dropdown */}
        <div className="relative w-full lg:w-auto">
          <button
            type="button"
            aria-expanded={openDropdown === 'resources'}
            aria-haspopup="menu"
            onClick={() =>
              setOpenDropdown((prev) =>
                prev === 'resources' ? null : 'resources'
              )
            }
            className={`inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              isResourceActive || openDropdown === 'resources'
                ? 'text-brand dark:text-blue-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <span>Resources</span>
            <span
              className={`inline-block transition-transform duration-150 ${
                openDropdown === 'resources' ? 'rotate-180' : ''
              }`}
            >
              ⌄
            </span>
          </button>

          {openDropdown === 'resources' && (
            <div
              role="menu"
              className="mt-2 lg:absolute lg:left-0 lg:top-8 z-30 min-w-56 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-2 shadow-xl"
            >
              {RESOURCE_LINKS.map((link) => {
                const active = normalizedPath === link.href;
                return (
                  <Link
                    key={link.href}
                    role="menuitem"
                    href={link.href}
                    onClick={closeAll}
                    className={`block rounded-md px-3 py-2 text-sm transition-colors hover:no-underline ${
                      active
                        ? 'bg-blue-50 dark:bg-[#21375d] font-semibold text-brand dark:text-blue-300'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-brand'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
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
          onClick={closeAll}
          className="inline-flex items-center justify-center rounded-md bg-brand px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-brand-hover hover:no-underline"
        >
          Launch demo
        </Link>
        <button
          type="button"
          onClick={() => {
            setOpenDropdown(null);
            setMobileOpen((o) => !o);
          }}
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
