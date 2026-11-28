import type { ErpState } from '../../types/erp.ts';
import { ensure } from './validation.ts';
import { onHand } from './inventory.ts';

export const STORAGE_KEY = 'tradeflow.demo.v1';

let current: ErpState;
let original: ErpState;
let warning = '';

const collections = [
  'products',
  'customers',
  'suppliers',
  'orders',
  'receipts',
  'bills',
  'quotes',
  'invoices',
  'payments',
  'salesReturns',
  'purchaseReturns',
  'movements',
  'journal',
  'adjustments',
  'activity',
] as const;

export function validateState(s: unknown): ErpState {
  ensure(
    s &&
      typeof s === 'object' &&
      (s as ErpState).version === 1 &&
      typeof (s as ErpState).company === 'object' &&
      (s as ErpState).company !== null,
    'Unsupported backup version or company settings.'
  );
  const state = s as ErpState;
  ensure(
    typeof state.company.name === 'string' && state.company.name.length <= 90,
    'Invalid company name.'
  );
  for (const key of collections) {
    const list = state[key];
    ensure(
      Array.isArray(list) && list.length <= 20000,
      'Invalid ' + key + ' collection.'
    );
    const ids = new Set<string>();
    for (const row of list) {
      ensure(
        row && typeof row === 'object' && !Array.isArray(row),
        'Invalid record in ' + key
      );
      if (!['movements', 'journal'].includes(key)) {
        const rec = row as { id?: unknown };
        ensure(
          typeof rec.id === 'string' && !ids.has(rec.id),
          'Duplicate or missing record ID.'
        );
        ids.add(rec.id);
      }
    }
  }
  const numeric = new Set([
    'amount',
    'total',
    'base',
    'tax',
    'cost',
    'price',
    'rate',
    'quantity',
    'discount',
    'taxRate',
    'reorder',
  ]);
  const walk = (v: unknown, key = ''): void => {
    if (numeric.has(key)) {
      ensure(
        typeof v === 'number' &&
          Number.isSafeInteger(v) &&
          Math.abs(v) <= 999999999999,
        'Invalid numeric value: ' + key
      );
    }
    if (typeof v === 'string') {
      ensure(v.length <= 1000, 'Text field too long.');
    }
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        ensure(
          !['__proto__', 'constructor', 'prototype'].includes(k),
          'Unsafe backup key.'
        );
        walk(x, k);
      }
    }
  };
  walk(state);
  for (const p of state.products) {
    ensure(
      typeof p.name === 'string' &&
        typeof p.sku === 'string' &&
        p.cost > 0 &&
        p.price > 0 &&
        p.reorder >= 0,
      'Invalid product.'
    );
    ensure(onHand(state, p.id) >= 0, 'Negative stock in backup.');
  }
  for (const row of state.movements) {
    ensure(
      state.products.some((p) => p.id === row.product) &&
        typeof row.reference === 'string',
      'Invalid stock reference.'
    );
  }
  for (const j of state.journal) {
    ensure(
      j.amount > 0 &&
        typeof j.debit === 'string' &&
        typeof j.credit === 'string' &&
        typeof j.reference === 'string',
      'Invalid journal entry.'
    );
  }
  for (const doc of [...state.orders, ...state.quotes, ...state.invoices]) {
    ensure(
      Array.isArray(doc.items) && doc.items.length > 0,
      'Missing document items.'
    );
    ensure(
      doc.items.every(
        (l) =>
          state.products.some((p) => p.id === l.product) &&
          l.quantity > 0 &&
          l.base >= 0 &&
          l.tax >= 0 &&
          l.total === l.base + l.tax
      ),
      'Invalid document line.'
    );
    ensure(
      doc.total === doc.items.reduce((n, l) => n + l.total, 0),
      'Document totals do not match.'
    );
  }
  for (const r of state.receipts) {
    ensure(
      state.orders.some((o) => o.id === r.order),
      'Unknown purchase order.'
    );
  }
  for (const b of state.bills) {
    ensure(
      state.receipts.some((r) => r.id === b.receipt),
      'Unknown receipt.'
    );
  }
  for (const p of state.payments) {
    ensure(
      [...state.invoices, ...state.bills].some((d) => d.id === p.reference) &&
        p.amount > 0,
      'Invalid payment reference.'
    );
  }
  return state;
}

export function initializeWithSeed(seed: unknown): ErpState {
  original = validateState(structuredClone(seed));
  current = structuredClone(original);
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) current = validateState(JSON.parse(raw));
    } catch {
      warning =
        'Saved data could not be read. Original demonstration data has been loaded.';
    }
  }
  return snapshot();
}

function persist(next: ErpState): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      warning = '';
    } catch {
      warning =
        'Browser storage is unavailable or full. Changes work in this tab but may not survive reload.';
    }
  }
  current = next;
}

export function transact<T>(
  label: string,
  operation: (draft: ErpState) => T
): T {
  const next = structuredClone(current);
  const result = operation(next);
  next.activity.push({
    id: 'ACT-' + (next.activity.length + 1),
    date: new Date().toISOString().slice(0, 10),
    label,
    reference: typeof result === 'string' ? result : '',
  });
  validateState(next);
  persist(next);
  return result;
}

export function snapshot(): ErpState {
  return structuredClone(current);
}

export function storageWarning(): string {
  return warning;
}

export function reset(): void {
  persist(structuredClone(original));
}

export function importBackup(text: string): void {
  ensure(text.length < 5000000, 'Backup is too large.');
  persist(validateState(JSON.parse(text)));
}
