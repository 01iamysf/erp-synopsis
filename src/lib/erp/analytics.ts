import type { ErpState, InventoryRow, SummaryMetrics } from '../../types/erp.ts';
import { onHand } from './inventory.ts';
import { balance } from './transactions.ts';

export const money = (value: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value / 100);

export const total = <T>(rows: T[], key: keyof T): number =>
  rows.reduce((n, r) => n + Number(r[key] || 0), 0);

export function accountNet(s: ErpState, name: string): number {
  return s.journal.reduce(
    (n, j) =>
      n + (j.debit === name ? j.amount : 0) - (j.credit === name ? j.amount : 0),
    0
  );
}

export function summary(
  s: ErpState,
  today = new Date().toISOString().slice(0, 10)
): SummaryMetrics {
  const invoices = s.invoices.filter((i) => i.posted);
  const revenue = total(invoices, 'base') - total(s.salesReturns, 'base');
  return {
    today: total(
      invoices.filter((i) => i.date === today),
      'total'
    ),
    month: total(
      invoices.filter((i) => i.date.slice(0, 7) === today.slice(0, 7)),
      'total'
    ),
    revenue,
    purchases: total(s.bills, 'total') - total(s.purchaseReturns, 'total'),
    received:
      total(
        s.payments.filter((p) => p.direction === 'receipt'),
        'amount'
      ) -
      total(
        s.payments.filter((p) => p.direction === 'customer-refund'),
        'amount'
      ),
    receivables: invoices.reduce((n, i) => n + balance(s, i, true), 0),
    payables: s.bills.reduce((n, b) => n + balance(s, b, false), 0),
    valuation: s.products.reduce((n, p) => n + onHand(s, p.id) * p.cost, 0),
    low: s.products.filter((p) => onHand(s, p.id) <= p.reorder).length,
    grossProfit: revenue - accountNet(s, 'Cost of goods sold'),
    stock: s.products.reduce((n, p) => n + onHand(s, p.id), 0),
  };
}

export function inventoryRows(s: ErpState): InventoryRow[] {
  return s.products.map((p) => ({
    ...p,
    stock: onHand(s, p.id),
    value: onHand(s, p.id) * p.cost,
  }));
}
