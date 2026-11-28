'use client';

import React, { useMemo, useState } from 'react';
import { calculateRevenue } from '@/lib/calculator';

const formatInr = (paise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);

export function RevenueCalculator() {
  const [customers, setCustomers] = useState('25');
  const [price, setPrice] = useState('999');
  const [newCustomers, setNewCustomers] = useState('3');
  const [setup, setSetup] = useState('5000');
  const [expenses, setExpenses] = useState('20000');

  const computed = useMemo(() => {
    const c = Number(customers);
    const p = Number(price);
    const nc = Number(newCustomers);
    const s = Number(setup);
    const ex = Number(expenses);

    if (
      [c, p, nc, s, ex].some(
        (v) => Number.isNaN(v) || v < 0 || v > 10000000
      ) ||
      !Number.isInteger(c) ||
      !Number.isInteger(nc)
    ) {
      return null;
    }

    return calculateRevenue({
      customers: c,
      price: Math.round(p * 100),
      newCustomers: nc,
      setup: Math.round(s * 100),
      expenses: Math.round(ex * 100),
    });
  }, [customers, price, newCustomers, setup, expenses]);

  const fields = [
    {
      name: 'customers',
      label: 'Paying customers',
      step: '1',
      value: customers,
      set: setCustomers,
    },
    {
      name: 'price',
      label: 'Monthly subscription (₹)',
      step: '0.01',
      value: price,
      set: setPrice,
    },
    {
      name: 'new',
      label: 'New customers this month',
      step: '1',
      value: newCustomers,
      set: setNewCustomers,
    },
    {
      name: 'setup',
      label: 'One-time setup fee (₹)',
      step: '0.01',
      value: setup,
      set: setSetup,
    },
    {
      name: 'expenses',
      label: 'Monthly operating expenses (₹)',
      step: '0.01',
      value: expenses,
      set: setExpenses,
    },
  ];

  return (
    <section
      id="revenue-calculator"
      className="mb-6 rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] p-6"
    >
      <h2 className="mb-2 text-2xl font-bold tracking-tight">
        Explore a revenue scenario
      </h2>
      <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
        Monthly scenario. Amounts in INR. Sample assumptions only.
      </p>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {fields.map((f) => (
          <label key={f.name} className="block text-sm font-semibold">
            {f.label}
            <input
              name={f.name}
              type="number"
              min={0}
              max={10000000}
              step={f.step}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              required
              className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-3 py-2 text-sm font-normal focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </label>
        ))}
      </form>

      <div aria-live="polite" className="mt-6">
        {!computed ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            Enter non-negative values within the shown limits.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Monthly recurring revenue', val: computed.mrr },
              { label: 'Annual recurring revenue', val: computed.arr },
              { label: 'Setup revenue this month', val: computed.setupRevenue },
              { label: 'Total monthly illustration', val: computed.total },
              { label: 'After entered expenses', val: computed.remaining },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-200 dark:border-[#2b3b50] bg-slate-50/70 dark:bg-[#101a29] p-4"
              >
                <small className="block text-xs text-slate-500 dark:text-slate-400">
                  {item.label}
                </small>
                <strong className="mt-1.5 block text-2xl font-bold tracking-tight">
                  {formatInr(item.val)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
