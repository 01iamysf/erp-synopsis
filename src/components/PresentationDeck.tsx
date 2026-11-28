'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { Slide } from '@/types/content';
import { useAppUI } from './AppProvider';

export function PresentationDeck({ slides }: { slides: Slide[] }) {
  const { toggleFullscreen } = useAppUI();
  const [position, setPosition] = useState(0);

  const show = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
      setPosition(clamped);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${clamped + 1}`);
      }
    },
    [slides.length]
  );

  useEffect(() => {
    const hashNum = Number(window.location.hash.slice(1)) - 1;
    if (Number.isInteger(hashNum) && hashNum >= 0 && hashNum < slides.length) {
      setPosition(hashNum);
    }
  }, [slides.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        show(position + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        show(position - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [position, show]);

  const currentSlide = slides[position];

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-10 py-7">
      <div className="no-print flex items-center justify-between text-xs">
        <Link
          href="/proposal"
          className="font-medium text-brand dark:text-blue-400 hover:underline"
        >
          Exit presentation
        </Link>
        <span className="hidden sm:inline tracking-[2px] text-slate-500 dark:text-slate-400">
          THEBACKENDS / TRADEFLOW ERP
        </span>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          Fullscreen
        </button>
      </div>

      <section className="min-h-[62vh] py-14 sm:px-10 flex flex-col justify-center">
        <div className="mb-5 text-[11px] font-extrabold tracking-[1.6px] text-brand">
          PRODUCT BLUEPRINT · MANAGEMENT PRESENTATION
        </div>
        <h1 className="mb-4 max-w-4xl text-3xl sm:text-5xl font-bold tracking-tight">
          {currentSlide.title}
        </h1>
        <h2 className="mb-5 text-xl sm:text-2xl font-semibold text-brand dark:text-blue-400">
          {currentSlide.kicker}
        </h2>
        <p className="max-w-3xl text-lg sm:text-2xl leading-relaxed text-slate-500 dark:text-slate-400">
          {currentSlide.text}
        </p>

        {position === 5 && (
          <div className="my-6 flex flex-wrap gap-2.5">
            {['Purchase', 'Inventory', 'Sales', 'Payments', 'Accounting'].map(
              (step) => (
                <span
                  key={step}
                  className="rounded-md bg-blue-50 dark:bg-[#21375d] px-5 py-3.5 text-sm font-medium text-slate-900 dark:text-slate-100"
                >
                  {step}
                </span>
              )
            )}
          </div>
        )}

        {position === 7 && (
          <div className="my-6">
            <Link
              href="/prototype"
              className="inline-flex items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Open interactive prototype
            </Link>
          </div>
        )}

        {position === 8 && (
          <div className="my-6 flex flex-wrap gap-2.5">
            {['100 received', '30 sold', '70 remain'].map((stat) => (
              <span
                key={stat}
                className="rounded-md bg-blue-50 dark:bg-[#21375d] px-5 py-3.5 text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                {stat}
              </span>
            ))}
          </div>
        )}

        <small className="mt-10 block text-xs text-slate-500 dark:text-slate-400">
          Concept and demonstration only · not production software
        </small>
      </section>

      <div className="no-print flex flex-wrap items-center gap-4 border-t border-slate-200 dark:border-[#2b3b50] pt-5">
        <button
          type="button"
          onClick={() => show(position - 1)}
          disabled={position === 0}
          className="rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-4 py-2 text-sm font-semibold disabled:opacity-50"
        >
          Previous
        </button>

        <label className="flex flex-1 items-center gap-3 text-sm font-semibold min-w-[220px]">
          <span>Slide</span>
          <select
            value={position}
            onChange={(e) => show(Number(e.target.value))}
            className="w-full max-w-lg rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3 py-2 text-sm font-normal"
          >
            {slides.map((s, idx) => (
              <option key={s.title} value={idx}>
                {idx + 1}. {s.title}
              </option>
            ))}
          </select>
        </label>

        <span className="text-sm text-slate-500 dark:text-slate-400">
          {position + 1} / {slides.length}
        </span>

        <button
          type="button"
          onClick={() => show(position + 1)}
          disabled={position === slides.length - 1}
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <progress
        max={slides.length}
        value={position + 1}
        className="no-print mt-6 h-1 w-full accent-brand"
      />
    </div>
  );
}
