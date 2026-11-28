'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { SearchEntry } from '@/types/content';

export function SearchDialog({
  open,
  onClose,
  searchIndex,
}: {
  open: boolean;
  onClose: () => void;
  searchIndex: SearchEntry[];
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return searchIndex
      .filter((row) => `${row.title} ${row.text}`.toLowerCase().includes(q))
      .slice(0, 30);
  }, [query, searchIndex]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 p-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-dialog-title"
        className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#182538] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="search-dialog-title" className="text-xl font-bold tracking-tight">
            Search the blueprint
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-grid h-9 w-9 place-items-center rounded-md text-2xl text-slate-500 hover:bg-blue-50 dark:hover:bg-slate-800"
          >
            ×
          </button>
        </div>

        <label className="block text-sm font-semibold">
          Search pages and learning terms
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try inventory, payments or roadmap…"
            autoComplete="off"
            className="mt-2 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101a29] px-3.5 py-2.5 text-sm font-normal text-slate-900 dark:text-slate-100 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </label>

        <div aria-live="polite" className="mt-4 max-h-[50vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700">
          {query.trim() !== '' && results.length === 0 && (
            <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
              No matching pages or terms.
            </p>
          )}
          {results.map((row, idx) => {
            const href = row.anchor ? `${row.path}#${row.anchor}` : row.path;
            return (
              <Link
                key={`${href}-${idx}`}
                href={href}
                onClick={onClose}
                className="block py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 px-2 rounded-md"
              >
                <span className="font-semibold text-brand dark:text-blue-400">
                  {row.title}
                </span>
                <small className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                  {row.text.slice(0, 130)}
                </small>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
