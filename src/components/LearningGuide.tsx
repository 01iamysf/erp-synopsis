'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Chapter } from '@/types/content';
import { useAppUI } from './AppProvider';

const STORAGE_KEY = 'tradeflow.learning.v1';

interface LearningProgressState {
  complete: string[];
  bookmarks: string[];
  ready: string[];
}

const RESOURCE_LINKS: Record<string, string> = {
  'Next.js Docs': 'https://nextjs.org/docs',
  'TypeScript Handbook': 'https://www.typescriptlang.org/docs/',
  'Tailwind CSS': 'https://tailwindcss.com/docs',
  'PostgreSQL / MySQL': 'https://dev.mysql.com/doc/',
  'Tally Help': 'https://help.tallysolutions.com/',
  'GST portal': 'https://www.gst.gov.in/',
  AccountingCoach: 'https://www.accountingcoach.com/',
  OWASP: 'https://owasp.org/',
  'GitHub Actions': 'https://docs.github.com/en/actions',
  'GitHub Pages': 'https://docs.github.com/en/pages',
};

const READINESS_ITEMS = [
  'Explain the complete purchase-to-payment flow',
  'Reconcile stock and accounts for a partial receipt and return',
  'Distinguish revenue, cash and profit',
  'Review tax rules with a qualified accountant',
  'Design transactions, constraints and idempotency',
  'Test roles and company isolation on the server',
  'Demonstrate a backup restoration',
  'Validate the MVP and acceptance criteria with pilot users',
];

export function LearningGuide({ chapters }: { chapters: Chapter[] }) {
  const { toast } = useAppUI();
  const [progress, setProgress] = useState<LearningProgressState>({
    complete: [],
    bookmarks: [],
    ready: [],
  });
  const [search, setSearch] = useState('');
  const [quizSelections, setQuizSelections] = useState<Record<number, number>>(
    {}
  );
  const [quizFeedback, setQuizFeedback] = useState<
    Record<number, { correct: boolean; text: string }>
  >({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          ['complete', 'bookmarks', 'ready'].every((k) =>
            Array.isArray(parsed[k])
          )
        ) {
          setProgress(parsed);
        }
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  const toggleItem = (
    type: keyof LearningProgressState,
    value: string
  ): void => {
    setProgress((prev) => {
      const exists = prev[type].includes(value);
      const next: LearningProgressState = {
        ...prev,
        [type]: exists
          ? prev[type].filter((v) => v !== value)
          : [...prev[type], value],
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        toast('Learning progress is available in this tab only.');
      }
      return next;
    });
  };

  const filteredChapters = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return chapters;
    return chapters.filter((c) => {
      const haystack = [
        c.title,
        c.level,
        c.category,
        c.module,
        c.example,
        c.exercise,
        ...c.terms.map((t) => `${t.term} ${t.definition}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [chapters, search]);

  const completedCount = progress.complete.length;

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-9 pt-7 pb-16">
      <div className="mb-7 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="text-brand dark:text-blue-400 hover:underline">
          Overview
        </Link>
        <span>/</span>
        <span>Learning guide</span>
      </div>

      <header className="max-w-3xl pb-10">
        <div className="mb-3.5 text-[11px] font-extrabold tracking-[1.6px] text-brand">
          LEARN THE BUSINESS. THEN BUILD THE SOFTWARE.
        </div>
        <h1 className="mb-5 text-3xl sm:text-4xl font-bold tracking-tight">
          Your foundation for building ERP.
        </h1>
        <p className="mb-5 max-w-2xl text-base sm:text-[17px] leading-relaxed text-slate-500 dark:text-slate-400">
          Fourteen practical chapters, from wholesale basics to production
          engineering. Read, practice and test your understanding.
        </p>
        <div className="flex items-center gap-4 text-sm">
          <progress
            max={chapters.length}
            value={completedCount}
            className="h-2 w-56 accent-brand"
          />
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            {completedCount} of {chapters.length} complete
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-8 lg:gap-14">
        <aside className="no-print md:sticky md:top-28 self-start md:border-r border-slate-200 dark:border-[#2b3b50] md:pr-5 md:max-h-[calc(100vh-140px)] md:overflow-y-auto">
          <label className="mb-4 block text-xs font-semibold">
            Find a lesson
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chapters and terms"
              className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-2 text-xs font-normal focus:border-brand focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap md:block gap-x-4 gap-y-1">
            {chapters.map((c) => (
              <a
                key={c.id}
                href={`#chapter-${c.id}`}
                className="block py-1.5 text-[13px] text-slate-500 dark:text-slate-400 hover:text-brand"
              >
                {c.title}
              </a>
            ))}
            <a
              href="#resources"
              className="block py-1.5 text-[13px] text-slate-500 dark:text-slate-400 hover:text-brand"
            >
              Learning resources
            </a>
            <a
              href="#readiness"
              className="block py-1.5 text-[13px] text-slate-500 dark:text-slate-400 hover:text-brand"
            >
              Readiness checklist
            </a>
          </div>
        </aside>

        <div>
          {filteredChapters.map((c) => {
            const idStr = String(c.id);
            const isBookmarked = progress.bookmarks.includes(idStr);
            const isComplete = progress.complete.includes(idStr);
            const feedback = quizFeedback[c.id];

            return (
              <section
                key={c.id}
                id={`chapter-${c.id}`}
                className="mb-6 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-extrabold tracking-[1.6px] text-brand">
                    CHAPTER {c.id} · {c.level}
                  </span>
                  <button
                    type="button"
                    aria-pressed={isBookmarked}
                    onClick={() => toggleItem('bookmarks', idStr)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isBookmarked
                        ? 'border-blue-300 bg-blue-50 dark:bg-[#21375d] text-brand dark:text-blue-300'
                        : 'border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                </div>

                <h2 className="mb-4 text-2xl font-bold tracking-tight">
                  {c.title}
                </h2>

                <p className="mb-4 border-l-4 border-brand bg-blue-50 dark:bg-[#21375d] p-4 text-sm text-slate-900 dark:text-slate-100">
                  {c.example}
                </p>

                <p className="mb-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-slate-100">
                    Why this matters in TradeFlow:
                  </strong>{' '}
                  These concepts guide the {c.module.toLowerCase()} workflow. Use
                  them to describe requirements, interpret records and check that
                  the software matches the business.
                </p>

                <details className="border-y border-slate-200 dark:border-[#2b3b50] py-3.5">
                  <summary className="cursor-pointer text-sm font-semibold">
                    Explore {c.terms.length} concepts
                  </summary>
                  <dl className="mt-3 divide-y divide-slate-200 dark:divide-[#2b3b50]">
                    {c.terms.map((t) => (
                      <div
                        key={t.term}
                        className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-2 sm:gap-4 py-3 text-sm"
                      >
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">
                          {t.term}
                        </dt>
                        <dd className="text-slate-500 dark:text-slate-400">
                          {t.definition}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>

                <div className="py-5 text-sm">
                  <strong className="font-semibold">Put it into practice</strong>
                  <p className="my-2 text-slate-500 dark:text-slate-400">
                    {c.exercise}
                  </p>
                  <small className="text-xs text-slate-500 dark:text-slate-400">
                    Related module: {c.module}
                  </small>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const chosen = quizSelections[c.id];
                    if (chosen === undefined) return;
                    const correct = chosen === c.quiz.answer;
                    setQuizFeedback((prev) => ({
                      ...prev,
                      [c.id]: {
                        correct,
                        text: `${correct ? 'Correct. ' : 'Try again. '}${c.quiz.explanation}`,
                      },
                    }));
                  }}
                  className="rounded-md bg-[#f6f8fb] dark:bg-[#101a29] p-4"
                >
                  <fieldset className="mb-3.5">
                    <legend className="mb-3 text-sm font-semibold">
                      {c.quiz.question}
                    </legend>
                    <div className="space-y-2">
                      {c.quiz.options.map((opt, idx) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 text-sm font-normal cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`quiz-${c.id}`}
                            value={idx}
                            checked={quizSelections[c.id] === idx}
                            onChange={() =>
                              setQuizSelections((prev) => ({
                                ...prev,
                                [c.id]: idx,
                              }))
                            }
                            required
                            className="h-4 w-4 accent-brand"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <button
                    type="submit"
                    className="rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Check answer
                  </button>

                  {feedback && (
                    <p
                      aria-live="polite"
                      className={`mt-3 text-sm font-medium ${
                        feedback.correct
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {feedback.text}
                    </p>
                  )}
                </form>

                <label className="mt-5 flex items-center gap-2.5 text-sm font-normal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isComplete}
                    onChange={() => toggleItem('complete', idStr)}
                    className="h-4 w-4 accent-brand"
                  />
                  <span>I have read this chapter and completed the exercise</span>
                </label>
              </section>
            );
          })}

          {/* Learning Resources */}
          <section
            id="resources"
            className="mb-6 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6"
          >
            <h2 className="mb-2 text-2xl font-bold tracking-tight">
              Learn from the source
            </h2>
            <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
              Use official documentation for current software behavior. Tax and
              accounting rules need professional review before production use.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(RESOURCE_LINKS).map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-slate-200 dark:border-[#2b3b50] px-4 py-2.5 text-sm font-medium text-brand dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800"
                >
                  {label} ↗
                </a>
              ))}
            </div>
          </section>

          {/* Readiness Checklist */}
          <section
            id="readiness"
            className="rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6"
          >
            <h2 className="mb-4 text-2xl font-bold tracking-tight">
              Ready to begin production engineering?
            </h2>
            <div className="space-y-3">
              {READINESS_ITEMS.map((item, idx) => {
                const idxStr = String(idx);
                return (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 text-sm font-normal cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={progress.ready.includes(idxStr)}
                      onChange={() => toggleItem('ready', idxStr)}
                      className="h-4 w-4 accent-brand"
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
