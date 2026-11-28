'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Chapter } from '@/types/content';

const LETTERS = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(65 + i)
);

export function GlossaryClient({ chapters }: { chapters: Chapter[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [letter, setLetter] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(chapters.map((c) => c.category))),
    [chapters]
  );

  const allTerms = useMemo(() => {
    const items = chapters.flatMap((c) =>
      c.terms.map((t) => ({
        term: t.term,
        definition: t.definition,
        chapterId: c.id,
        chapterTitle: c.title,
        category: c.category,
        example: c.example,
        module: c.module,
      }))
    );
    return items.sort((a, b) =>
      a.term.localeCompare(b.term, undefined, { sensitivity: 'base' })
    );
  }, [chapters]);

  const visibleTerms = useMemo(() => {
    const q = query.toLowerCase().trim();
    return allTerms.filter((t) => {
      if (category && t.category !== category) return false;
      if (letter && !t.term.toUpperCase().startsWith(letter)) return false;
      if (q) {
        const hay = `${t.term} ${t.definition} ${t.category} ${t.example} ${t.module}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allTerms, query, category, letter]);

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-9 pt-7 pb-16">
      <header className="max-w-3xl pb-10">
        <div className="mb-3.5 text-[11px] font-extrabold tracking-[1.6px] text-brand">
          THE ERP FIELD GUIDE
        </div>
        <h1 className="mb-5 text-3xl sm:text-4xl font-bold tracking-tight">
          Clear words. Better understanding.
        </h1>
        <p className="max-w-2xl text-base sm:text-[17px] leading-relaxed text-slate-500 dark:text-slate-400">
          Search the same definitions used in the learning guide. Each term links
          back to its chapter and practical business example.
        </p>
      </header>

      <div className="mb-5 flex flex-col sm:flex-row sm:items-end gap-4">
        <label className="flex-1 text-sm font-semibold">
          Search terms
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a term or definition"
            className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3 py-2.5 text-sm font-normal focus:border-brand focus:outline-none"
          />
        </label>

        <label className="sm:w-56 text-sm font-semibold">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3 py-2.5 text-sm font-normal focus:border-brand focus:outline-none"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="Filter by initial" className="my-5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setLetter('')}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
            letter === ''
              ? 'border-brand bg-brand text-white'
              : 'border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          All
        </button>
        {LETTERS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLetter(l)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              letter === l
                ? 'border-brand bg-brand text-white'
                : 'border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {l}
          </button>
        ))}
      </nav>

      <p role="status" className="mb-5 text-sm text-slate-500 dark:text-slate-400">
        {visibleTerms.length} terms found
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleTerms.map((item) => (
          <article
            key={`${item.term}-${item.chapterId}`}
            className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-5"
          >
            <div>
              <small className="text-xs font-semibold text-brand dark:text-blue-400">
                {item.category}
              </small>
              <h2 className="my-2 text-xl font-bold">{item.term}</h2>
              <p className="mb-3 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                {item.definition}
              </p>
              <details className="text-[13px]">
                <summary className="cursor-pointer font-medium text-slate-700 dark:text-slate-300">
                  Practical context
                </summary>
                <p className="mt-2 text-slate-500 dark:text-slate-400">
                  {item.example}
                </p>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Used in {item.module}.
                </p>
              </details>
            </div>

            <Link
              href={`/learning#chapter-${item.chapterId}`}
              className="mt-4 block text-[13px] font-medium text-brand dark:text-blue-400 hover:underline"
            >
              Related concepts: {item.chapterTitle}
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
