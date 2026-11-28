'use client';

import React, { useEffect } from 'react';

export function downloadFile(
  name: string,
  text: string,
  type = 'text/plain'
): void {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Badge({
  children,
  variant = 'default',
}: {
  children: React.ReactNode;
  variant?: 'default' | 'warning' | 'success' | 'draft';
}) {
  const styles = {
    default:
      'bg-blue-50 text-brand dark:bg-[#21375d] dark:text-blue-300',
    warning:
      'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    success:
      'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    draft:
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  }[variant];

  return (
    <span
      className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-semibold leading-normal ${styles}`}
    >
      {children}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  caption,
}: {
  label: string;
  value: React.ReactNode;
  caption?: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-4">
      <small className="block text-[11px] text-slate-500 dark:text-slate-400">
        {label}
      </small>
      <strong className="my-1.5 block text-2xl font-bold tracking-tight truncate">
        {value}
      </strong>
      {caption && (
        <span className="block text-[10px] text-slate-500 dark:text-slate-400">
          {caption}
        </span>
      )}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-normal text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="mb-1 text-2xl sm:text-[27px] font-bold tracking-tight">
          {title}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function ErpButton({
  children,
  onClick,
  variant = 'secondary',
  type = 'button',
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
        variant === 'primary'
          ? 'border-brand bg-brand text-white hover:bg-brand-hover'
          : 'border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-grid h-8 w-8 place-items-center rounded-md text-2xl text-slate-500 hover:bg-blue-50 dark:hover:bg-slate-800"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
