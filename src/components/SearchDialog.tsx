'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setPreviewText(null);
      setActiveIndex(-1);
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
      .map((row) => {
        const titleLower = row.title.toLowerCase();
        const textLower = row.text.toLowerCase();
        if (!titleLower.includes(q) && !textLower.includes(q)) return null;

        let score = 1;
        if (titleLower === q) score = 4;
        else if (titleLower.startsWith(q)) score = 3;
        else if (titleLower.includes(q)) score = 2;

        return { row, score };
      })
      .filter(
        (item): item is { row: SearchEntry; score: number } => item !== null
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((item) => item.row);
  }, [query, searchIndex]);

  const scrollToItem = (index: number) => {
    if (index >= 0) {
      window.requestAnimationFrame(() => {
        itemRefs.current[index]?.scrollIntoView({
          block: 'nearest',
        });
      });
    }
  };

  const getHref = (row: SearchEntry) =>
    row.anchor ? `${row.path}#${row.anchor}` : row.path;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = activeIndex < results.length - 1 ? activeIndex + 1 : -1;
      setActiveIndex(next);
      setPreviewText(next >= 0 ? results[next].title : null);
      scrollToItem(next);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = activeIndex > -1 ? activeIndex - 1 : results.length - 1;
      setActiveIndex(prev);
      setPreviewText(prev >= 0 ? results[prev].title : null);
      scrollToItem(prev);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (target) {
        onClose();
        router.push(getHref(target));
      }
    }
  };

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
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results-listbox"
            aria-activedescendant={
              activeIndex >= 0 ? `search-option-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            value={previewText ?? query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPreviewText(null);
              setActiveIndex(-1);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Try inventory, payments or roadmap…"
            autoComplete="off"
            className="mt-2 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101a29] px-3.5 py-2.5 text-sm font-normal text-slate-900 dark:text-slate-100 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </label>

        <div
          id="search-results-listbox"
          role="listbox"
          aria-live="polite"
          className="mt-4 max-h-[46vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700"
        >
          {query.trim() !== '' && results.length === 0 && (
            <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
              No matching pages or terms.
            </p>
          )}
          {results.map((row, idx) => {
            const href = getHref(row);
            const isSelected = idx === activeIndex;
            return (
              <Link
                key={`${href}-${idx}`}
                id={`search-option-${idx}`}
                role="option"
                aria-selected={isSelected}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={href}
                onClick={onClose}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`block rounded-md px-3 py-3 transition-colors hover:no-underline ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-[#21375d] ring-1 ring-inset ring-brand/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-brand dark:text-blue-300">
                    {row.title}
                  </span>
                  {isSelected && (
                    <span className="text-[11px] font-medium text-brand dark:text-blue-300">
                      ↵ Open
                    </span>
                  )}
                </div>
                <small className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                  {row.text.slice(0, 130)}
                </small>
              </Link>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[10px]">
              ↑
            </kbd>{' '}
            <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[10px]">
              ↓
            </kbd>{' '}
            to select ·{' '}
            <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[10px]">
              Enter
            </kbd>{' '}
            to open
          </span>
          <span>
            <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[10px]">
              Esc
            </kbd>{' '}
            to close
          </span>
        </div>
      </div>
    </div>
  );
}
