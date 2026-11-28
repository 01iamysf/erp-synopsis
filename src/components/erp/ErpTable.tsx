'use client';

import React, { useMemo, useState } from 'react';
import { downloadFile, ErpButton } from './ErpUi';

export interface TableColumn<T> {
  label: string;
  value: (row: T) => string | number;
  sort?: (row: T) => string | number;
  render?: (row: T) => React.ReactNode;
}

export function exportCsv<T>(
  name: string,
  columns: TableColumn<T>[],
  rows: T[]
): void {
  const escapeCell = (v: unknown) =>
    '"' +
    String(v ?? '')
      .replace(/^[=+\-@\t\r]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const lines = [
    columns.map((c) => escapeCell(c.label)).join(','),
    ...rows.map((r) => columns.map((c) => escapeCell(c.value(r))).join(',')),
  ].join('\r\n');
  downloadFile(name, '\uFEFF' + lines, 'text/csv;charset=utf-8');
}

export function ErpTable<T extends object>({
  columns,
  rows,
  name = 'records',
  filter = false,
  dateFilter = false,
  actions,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  name?: string;
  filter?: boolean;
  dateFilter?: boolean;
  actions?: (row: T) => React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sortIdx, setSortIdx] = useState('');
  const [direction, setDirection] = useState(1);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const meta = (r: T) =>
    r as { category?: string; status?: string; date?: string };

  const categories = useMemo(() => {
    if (!filter) return [];
    return Array.from(
      new Set(
        rows
          .map((r) => meta(r).category || meta(r).status || '')
          .filter(Boolean)
      )
    );
  }, [rows, filter]);

  const visible = useMemo(() => {
    const q = query.toLowerCase().trim();
    const filtered = rows.filter((r) => {
      const m = meta(r);
      const matchesQuery =
        !q ||
        columns.some((c) =>
          String(c.value(r) ?? '')
            .toLowerCase()
            .includes(q)
        );
      const matchesCat =
        !category || (m.category || m.status || '') === category;
      const matchesFrom = !from || (m.date ? m.date >= from : true);
      const matchesTo = !to || (m.date ? m.date <= to : true);
      return matchesQuery && matchesCat && matchesFrom && matchesTo;
    });

    if (sortIdx !== '') {
      const col = columns[Number(sortIdx)];
      if (col) {
        filtered.sort((a, b) => {
          const av = col.sort ? col.sort(a) : col.value(a);
          const bv = col.sort ? col.sort(b) : col.value(b);
          const cmp =
            typeof av === 'number' && typeof bv === 'number'
              ? av - bv
              : String(av).localeCompare(String(bv));
          return direction * cmp;
        });
      }
    }
    return filtered;
  }, [rows, columns, query, category, from, to, sortIdx, direction]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = visible.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="no-print mb-3.5 flex flex-wrap items-end gap-3">
        <label className="w-full sm:w-auto sm:flex-1 sm:max-w-xs text-[11px] font-semibold">
          Search records
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${name}`}
            aria-label={`Search ${name}`}
            className="mt-1 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-1.5 text-xs font-normal focus:border-brand focus:outline-none"
          />
        </label>

        {filter && categories.length > 0 && (
          <label className="w-full sm:w-auto text-[11px] font-semibold">
            Filter
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="mt-1 w-full sm:w-44 rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-1.5 text-xs font-normal"
            >
              <option value="">All statuses / categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}

        {dateFilter && (
          <>
            <label className="text-[11px] font-semibold">
              From
              <input
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(1);
                }}
                className="mt-1 block rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-1.5 text-xs font-normal"
              />
            </label>
            <label className="text-[11px] font-semibold">
              To
              <input
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(1);
                }}
                className="mt-1 block rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-1.5 text-xs font-normal"
              />
            </label>
          </>
        )}

        <label className="text-[11px] font-semibold">
          Sort by
          <select
            aria-label="Sort by"
            value={sortIdx}
            onChange={(e) => setSortIdx(e.target.value)}
            className="mt-1 block rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-2.5 py-1.5 text-xs font-normal"
          >
            <option value="">Original order</option>
            {columns.map((c, idx) => (
              <option key={c.label} value={String(idx)}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <ErpButton onClick={() => setDirection((d) => d * -1)}>Reverse</ErpButton>

        <div className="sm:ml-auto">
          <ErpButton onClick={() => exportCsv(`${name}.csv`, columns, visible)}>
            Export CSV
          </ErpButton>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538]">
        {visible.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            <strong className="block text-slate-800 dark:text-slate-200">
              No matching records
            </strong>
            <p className="mt-1">
              Create a demonstration record or change the filters.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse whitespace-nowrap text-left text-xs">
            <thead>
              <tr className="bg-[#f6f8fb] dark:bg-[#101a29] text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {columns.map((c) => (
                  <th key={c.label} scope="col" className="px-4 py-3">
                    {c.label}
                  </th>
                ))}
                {actions && (
                  <th scope="col" className="no-print px-4 py-3">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#2b3b50]">
              {pagedRows.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  {columns.map((c) => (
                    <td key={c.label} className="px-4 py-3">
                      {c.render ? c.render(row) : c.value(row)}
                    </td>
                  ))}
                  {actions && (
                    <td className="no-print px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {visible.length > 0 && (
        <div className="no-print my-3.5 flex items-center justify-end gap-3.5 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {visible.length} records · Page {safePage} of {totalPages}
          </span>
          <ErpButton
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </ErpButton>
          <ErpButton
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </ErpButton>
        </div>
      )}
    </div>
  );
}
