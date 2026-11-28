'use client';

import React, { useMemo, useState } from 'react';
import type {
  ErpState,
  Party,
  PaymentDirection,
  PaymentMode,
  PurchaseBill,
  PurchaseOrder,
  ReturnCondition,
  SalesDocument,
} from '@/types/erp';
import * as tx from '@/lib/erp/transactions';
import { saveParty, saveProduct } from '@/lib/erp/masters';
import { money, total } from '@/lib/erp/analytics';
import { ensure, paise } from '@/lib/erp/validation';
import { ErpButton, Modal } from './ErpUi';
import { ErpTable, type TableColumn } from './ErpTable';

export const todayIST = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

const inputCls =
  'mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-3 py-2 text-xs font-normal text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:border-brand focus:outline-none';

function DialogActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200 dark:border-[#2b3b50] pt-4">
      <ErpButton onClick={onClose}>Cancel</ErpButton>
      <ErpButton type="submit" variant="primary">
        Save
      </ErpButton>
    </div>
  );
}

export function ProductModal({
  state,
  productId,
  onClose,
  onRun,
}: {
  state: ErpState;
  productId?: string;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const existing = state.products.find((p) => p.id === productId);
  const [error, setError] = useState('');

  return (
    <Modal
      open
      title={productId ? 'Edit product' : 'Add product'}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const v = Object.fromEntries(fd.entries());
            const title = productId ? 'Edit product' : 'Add product';
            onRun(title, (s) =>
              saveProduct(s, {
                id: productId,
                name: String(v.name || ''),
                sku: String(v.sku || ''),
                category: String(v.category || ''),
                unit: String(v.unit || ''),
                cost: existing ? existing.cost : paise(v.cost),
                price: paise(v.price),
                hsn: String(v.hsn || ''),
                taxRate: Number(v.taxRate || 0),
                opening: Number(v.opening || 0),
                reorder: Number(v.reorder || 0),
                status: String(v.status || 'Active'),
                description: String(v.description || ''),
                date: todayIST(),
              })
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Fictional data only. Standard cost and opening stock are fixed after
          creation; use an inventory adjustment to change quantities.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Product name
            <input
              name="name"
              defaultValue={existing?.name ?? ''}
              required
              maxLength={200}
              className={inputCls}
            />
          </label>
          <label>
            SKU
            <input
              name="sku"
              defaultValue={existing?.sku ?? ''}
              required
              maxLength={200}
              className={inputCls}
            />
            <small className="mt-1 block text-[11px] font-normal text-slate-500">
              Unique Stock Keeping Unit
            </small>
          </label>
          <label>
            Category
            <input
              name="category"
              defaultValue={existing?.category ?? 'Lighting'}
              required
              className={inputCls}
            />
          </label>
          <label>
            Unit
            <input
              name="unit"
              defaultValue={existing?.unit ?? 'pcs'}
              required
              className={inputCls}
            />
          </label>
          <label>
            Standard cost (₹)
            <input
              name="cost"
              type="number"
              step=".01"
              min=".01"
              defaultValue={existing ? existing.cost / 100 : 100}
              disabled={!!existing}
              required
              className={inputCls}
            />
          </label>
          <label>
            Selling price (₹)
            <input
              name="price"
              type="number"
              step=".01"
              min=".01"
              defaultValue={existing ? existing.price / 100 : 150}
              required
              className={inputCls}
            />
          </label>
          <label>
            HSN (illustrative)
            <input
              name="hsn"
              defaultValue={existing?.hsn ?? ''}
              className={inputCls}
            />
          </label>
          <label>
            Illustrative tax %
            <input
              name="taxRate"
              type="number"
              min={0}
              max={100}
              defaultValue={existing?.taxRate ?? 0}
              required
              className={inputCls}
            />
          </label>
          <label>
            Opening quantity
            <input
              name="opening"
              type="number"
              min={0}
              defaultValue={0}
              disabled={!!existing}
              required
              className={inputCls}
            />
          </label>
          <label>
            Reorder level
            <input
              name="reorder"
              type="number"
              min={0}
              defaultValue={existing?.reorder ?? 10}
              required
              className={inputCls}
            />
          </label>
          <label>
            Status
            <select
              name="status"
              defaultValue={existing?.status ?? 'Active'}
              className={inputCls}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
          <label>
            Description
            <input
              name="description"
              defaultValue={existing?.description ?? ''}
              className={inputCls}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3.5 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function PartyModal({
  state,
  partyType,
  partyId,
  onClose,
  onRun,
}: {
  state: ErpState;
  partyType: 'customers' | 'suppliers';
  partyId?: string;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const existing = state[partyType].find((p) => p.id === partyId);
  const [error, setError] = useState('');
  const labelSingular = partyType === 'customers' ? 'customer' : 'supplier';
  const title = `${partyId ? 'Edit ' : 'Add '}${labelSingular}`;

  return (
    <Modal open title={title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const v = Object.fromEntries(fd.entries());
            onRun(title, (s) =>
              saveParty(
                s,
                {
                  id: partyId,
                  name: String(v.name || ''),
                  phone: String(v.phone || ''),
                  gstin: String(v.gstin || ''),
                  city: String(v.city || ''),
                  address: String(v.address || ''),
                  terms: String(v.terms || ''),
                  status: String(v.status || 'Active'),
                },
                partyType
              )
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Use invented contacts only. Opening balances and credit limits belong
          to the planned production scope.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Name
            <input
              name="name"
              defaultValue={existing?.name ?? ''}
              required
              className={inputCls}
            />
          </label>
          <label>
            Phone
            <input
              name="phone"
              defaultValue={existing?.phone ?? ''}
              className={inputCls}
            />
          </label>
          <label>
            GSTIN (fictional)
            <input
              name="gstin"
              defaultValue={existing?.gstin ?? ''}
              className={inputCls}
            />
          </label>
          <label>
            City
            <input
              name="city"
              defaultValue={existing?.city ?? ''}
              className={inputCls}
            />
          </label>
          <label>
            Address
            <input
              name="address"
              defaultValue={existing?.address ?? ''}
              className={inputCls}
            />
          </label>
          <label>
            Payment terms
            <input
              name="terms"
              defaultValue={existing?.terms ?? '30 days'}
              className={inputCls}
            />
          </label>
          <label>
            Status
            <select
              name="status"
              defaultValue={existing?.status ?? 'Active'}
              className={inputCls}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3.5 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

interface LineDraft {
  key: number;
  product: string;
  quantity: string;
  rate: string;
  discount: string;
  taxRate: string;
}

export function DocumentModal({
  state,
  docType,
  onClose,
  onRun,
}: {
  state: ErpState;
  docType: 'purchases' | 'quotations' | 'sales';
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const isPurchase = docType === 'purchases';
  const isQuote = docType === 'quotations';
  const activeProducts = state.products.filter((p) => p.status !== 'Inactive');
  const activeParties = (isPurchase ? state.suppliers : state.customers).filter(
    (p) => p.status !== 'Inactive'
  );
  const firstProd = activeProducts[0];

  const [rows, setRows] = useState<LineDraft[]>(() =>
    firstProd
      ? [
          {
            key: 1,
            product: firstProd.id,
            quantity: '1',
            rate: String((isPurchase ? firstProd.cost : firstProd.price) / 100),
            discount: '0',
            taxRate: String(firstProd.taxRate),
          },
        ]
      : []
  );
  const [seq, setSeq] = useState(2);
  const [error, setError] = useState('');

  const addLine = () => {
    if (!firstProd) return;
    setRows((prev) => [
      ...prev,
      {
        key: seq,
        product: firstProd.id,
        quantity: '1',
        rate: String((isPurchase ? firstProd.cost : firstProd.price) / 100),
        discount: '0',
        taxRate: String(firstProd.taxRate),
      },
    ]);
    setSeq((n) => n + 1);
  };

  const updateRow = (key: number, patch: Partial<LineDraft>) => {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, ...patch } : r))
    );
  };

  const previewText = useMemo(() => {
    try {
      const parsed = rows.map((r) => ({
        product: r.product,
        quantity: Number(r.quantity),
        rate: paise(r.rate),
        discount: r.discount === '0' || r.discount === '' ? 0 : paise(r.discount),
        taxRate: Number(r.taxRate),
      }));
      const items = tx.lines(state, parsed, isPurchase);
      const t = tx.totals(items);
      return `Taxable value ${money(t.base)} · Tax ${money(t.tax)} · Total ${money(t.total)}`;
    } catch (e) {
      return (e as Error).message;
    }
  }, [rows, state, isPurchase]);

  const title = isPurchase
    ? 'Create purchase order'
    : isQuote
      ? 'Create quotation'
      : 'Create sales draft';

  return (
    <Modal open title={title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const v = Object.fromEntries(fd.entries());
            const items = rows.map((r) => ({
              product: r.product,
              quantity: Number(r.quantity),
              rate: paise(r.rate),
              discount:
                r.discount === '0' || r.discount === '' ? 0 : paise(r.discount),
              taxRate: Number(r.taxRate),
            }));
            onRun(title, (s) =>
              isPurchase
                ? tx.createOrder(s, {
                    supplier: String(v.supplier || ''),
                    date: String(v.date || ''),
                    reference: String(v.reference || ''),
                    terms: String(v.terms || '30 days'),
                    items,
                  })
                : tx.createSale(
                    s,
                    {
                      customer: String(v.customer || ''),
                      date: String(v.date || ''),
                      due: String(v.due || ''),
                      items,
                    },
                    isQuote
                  )
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            {isPurchase ? 'Supplier' : 'Customer'}
            <select
              name={isPurchase ? 'supplier' : 'customer'}
              defaultValue={activeParties[0]?.id ?? ''}
              required
              className={inputCls}
            >
              {activeParties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>

          {isPurchase ? (
            <>
              <label>
                Supplier reference
                <input name="reference" className={inputCls} />
              </label>
              <label>
                Payment terms
                <input
                  name="terms"
                  defaultValue="30 days"
                  required
                  className={inputCls}
                />
              </label>
            </>
          ) : (
            <label>
              {isQuote ? 'Valid until' : 'Due date'}
              <input
                name="due"
                type="date"
                defaultValue={todayIST()}
                required
                className={inputCls}
              />
            </label>
          )}
        </div>

        {/* Line Editor */}
        <div className="my-5 rounded-md border border-slate-200 dark:border-[#2b3b50] bg-[#f6f8fb] dark:bg-[#101a29] p-4">
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            Whole units. Discount is a total amount per line. Tax percentages
            are illustrative, not verified GST rates.
          </p>

          <div className="space-y-3">
            {rows.map((r) => (
              <div
                key={r.key}
                className="grid grid-cols-2 sm:grid-cols-[2fr_0.7fr_1fr_1fr_0.8fr_auto] items-end gap-2"
              >
                <label className="col-span-2 sm:col-span-1 text-[11px] font-semibold">
                  Product
                  <select
                    value={r.product}
                    onChange={(e) => {
                      const pid = e.target.value;
                      const prod = state.products.find((p) => p.id === pid);
                      updateRow(r.key, {
                        product: pid,
                        rate: prod
                          ? String((isPurchase ? prod.cost : prod.price) / 100)
                          : r.rate,
                        taxRate: prod ? String(prod.taxRate) : r.taxRate,
                      });
                    }}
                    className={inputCls}
                  >
                    {activeProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} · {p.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-[11px] font-semibold">
                  Quantity
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={r.quantity}
                    onChange={(e) =>
                      updateRow(r.key, { quantity: e.target.value })
                    }
                    className={inputCls}
                  />
                </label>

                <label className="text-[11px] font-semibold">
                  Rate ₹
                  <input
                    type="number"
                    step=".01"
                    min=".01"
                    value={r.rate}
                    onChange={(e) => updateRow(r.key, { rate: e.target.value })}
                    className={inputCls}
                  />
                </label>

                <label className="text-[11px] font-semibold">
                  Line discount ₹
                  <input
                    type="number"
                    step=".01"
                    min={0}
                    value={r.discount}
                    onChange={(e) =>
                      updateRow(r.key, { discount: e.target.value })
                    }
                    className={inputCls}
                  />
                </label>

                <label className="text-[11px] font-semibold">
                  Tax %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={r.taxRate}
                    onChange={(e) =>
                      updateRow(r.key, { taxRate: e.target.value })
                    }
                    className={inputCls}
                  />
                </label>

                <ErpButton
                  onClick={() =>
                    setRows((prev) => prev.filter((x) => x.key !== r.key))
                  }
                >
                  ×
                </ErpButton>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <ErpButton onClick={addLine}>Add item</ErpButton>
          </div>

          <div
            aria-live="polite"
            className="mt-4 rounded-md bg-blue-50 dark:bg-[#21375d] p-3 text-sm font-medium"
          >
            {previewText}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function ReceiptModal({
  state,
  onClose,
  onRun,
}: {
  state: ErpState;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [error, setError] = useState('');
  const options: { value: string; label: string }[] = [];
  state.orders.forEach((o) =>
    o.items.forEach((l) => {
      const used = state.receipts
        .filter((r) => r.order === o.id && r.product === l.product)
        .reduce((n, r) => n + r.quantity, 0);
      if (used < l.quantity) {
        const pName =
          state.products.find((p) => p.id === l.product)?.name || l.product;
        options.push({
          value: `${o.id}|${l.product}`,
          label: `${o.id} · ${pName} · ${l.quantity - used} remaining`,
        });
      }
    })
  );

  return (
    <Modal open title="Receive accepted goods" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const [order, product] = String(fd.get('line') || '').split('|');
            onRun('Receive accepted goods', (s) =>
              tx.receiveGoods(s, {
                order,
                product,
                quantity: Number(fd.get('quantity')),
                date: String(fd.get('date') || ''),
              })
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Receive one order line at a time. Partial receipts are supported.
          Accepted goods increase stock; supplier dues start only when a bill is
          recorded.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Purchase order line
            <select
              name="line"
              defaultValue={options[0]?.value ?? ''}
              required
              className={inputCls}
            >
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Accepted quantity
            <input
              name="quantity"
              type="number"
              min={1}
              defaultValue={1}
              required
              className={inputCls}
            />
          </label>
          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function BillModal({
  state,
  onClose,
  onRun,
}: {
  state: ErpState;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [error, setError] = useState('');
  const unbilled = state.receipts.filter(
    (r) => !state.bills.some((b) => b.receipt === r.id)
  );

  return (
    <Modal open title="Record purchase bill" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            onRun('Record purchase bill', (s) =>
              tx.recordBill(s, {
                receipt: String(fd.get('receipt') || ''),
                date: String(fd.get('date') || ''),
                reference: String(fd.get('reference') || ''),
              })
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Accepted receipt
            <select
              name="receipt"
              defaultValue={unbilled[0]?.id ?? ''}
              required
              className={inputCls}
            >
              {unbilled.map((r) => {
                const sName =
                  state.suppliers.find((s) => s.id === r.supplier)?.name ||
                  r.supplier;
                return (
                  <option key={r.id} value={r.id}>
                    {r.id} · {sName} · {money(r.total)}
                  </option>
                );
              })}
            </select>
          </label>
          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>
          <label>
            Supplier bill reference
            <input name="reference" className={inputCls} />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function PaymentModal({
  state,
  onClose,
  onRun,
}: {
  state: ErpState;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [direction, setDirection] = useState<PaymentDirection>('receipt');
  const [error, setError] = useState('');

  const incoming = ['receipt', 'customer-refund'].includes(direction);
  const refund = direction.endsWith('refund');
  const eligibleDocs = useMemo(() => {
    const source = incoming
      ? state.invoices.filter((i) => i.posted)
      : state.bills;
    return source.filter(
      (doc) => tx.balance(state, doc, incoming) * (refund ? -1 : 1) > 0
    );
  }, [state, incoming, refund]);

  return (
    <Modal open title="Record payment" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            onRun('Record payment', (s) =>
              tx.recordPayment(s, {
                direction,
                reference: String(fd.get('reference') || ''),
                amount: paise(fd.get('amount')),
                date: String(fd.get('date') || ''),
                mode: String(fd.get('mode') || 'Bank transfer') as PaymentMode,
                notes: String(fd.get('notes') || ''),
              })
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Allocate to one eligible document. Overpayments and advances are
          rejected. Returns may create a credit balance that can be refunded.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Direction
            <select
              name="direction"
              value={direction}
              onChange={(e) =>
                setDirection(e.target.value as PaymentDirection)
              }
              className={inputCls}
            >
              <option value="receipt">Payment received</option>
              <option value="disbursement">Payment made</option>
              <option value="customer-refund">Refund to customer</option>
              <option value="supplier-refund">Refund from supplier</option>
            </select>
          </label>

          <label>
            Allocate to document
            <select name="reference" required className={inputCls}>
              {eligibleDocs.map((doc) => {
                const partyId = incoming
                  ? (doc as SalesDocument).customer
                  : (doc as PurchaseBill).supplier;
                const partyName =
                  (incoming ? state.customers : state.suppliers).find(
                    (p) => p.id === partyId
                  )?.name || partyId;
                const bal = Math.abs(tx.balance(state, doc, incoming));
                return (
                  <option key={doc.id} value={doc.id}>
                    {doc.id} · {partyName} · {money(bal)}
                  </option>
                );
              })}
            </select>
          </label>

          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>

          <label>
            Amount (₹)
            <input
              name="amount"
              type="number"
              step=".01"
              min=".01"
              required
              className={inputCls}
            />
          </label>

          <label>
            Mode
            <select
              name="mode"
              defaultValue="Bank transfer"
              className={inputCls}
            >
              <option value="Bank transfer">Bank transfer</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
            </select>
          </label>

          <label>
            Reference / notes
            <input name="notes" className={inputCls} />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function ReturnModal({
  state,
  incoming,
  onClose,
  onRun,
}: {
  state: ErpState;
  incoming: boolean;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [error, setError] = useState('');
  const options: { value: string; label: string }[] = [];

  if (incoming) {
    state.invoices
      .filter((i) => i.posted)
      .forEach((doc) =>
        doc.items.forEach((l) => {
          const returned = state.salesReturns
            .filter((r) => r.reference === doc.id && r.product === l.product)
            .reduce((n, r) => n + r.quantity, 0);
          if (returned < l.quantity) {
            const pName =
              state.products.find((p) => p.id === l.product)?.name || l.product;
            options.push({
              value: `${doc.id}|${l.product}`,
              label: `${doc.id} · ${pName} · ${l.quantity - returned} eligible`,
            });
          }
        })
      );
  } else {
    state.bills.forEach((doc) => {
      const returned = state.purchaseReturns
        .filter((r) => r.reference === doc.id && r.product === doc.product)
        .reduce((n, r) => n + r.quantity, 0);
      if (returned < doc.quantity) {
        const pName =
          state.products.find((p) => p.id === doc.product)?.name || doc.product;
        options.push({
          value: `${doc.id}|${doc.product}`,
          label: `${doc.id} · ${pName} · ${doc.quantity - returned} eligible`,
        });
      }
    });
  }

  const title = incoming ? 'Create sales return' : 'Create purchase return';

  return (
    <Modal open title={title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const [reference, product] = String(fd.get('line') || '').split(
              '|'
            );
            onRun(title, (s) =>
              tx.createReturn(
                s,
                {
                  reference,
                  product,
                  quantity: Number(fd.get('quantity')),
                  condition: String(
                    fd.get('condition') || 'Good'
                  ) as ReturnCondition,
                  date: String(fd.get('date') || ''),
                  reason: String(fd.get('reason') || ''),
                },
                incoming
              )
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          {incoming
            ? 'A credit note reduces customer dues. Good items return to stock; damaged items go to damage loss. A credit balance can be refunded through Payments.'
            : 'A debit note reduces supplier dues and removes available stock. A credit balance can be settled through Payments.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Original document line
            <select
              name="line"
              defaultValue={options[0]?.value ?? ''}
              required
              className={inputCls}
            >
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Return quantity
            <input
              name="quantity"
              type="number"
              min={1}
              defaultValue={1}
              required
              className={inputCls}
            />
          </label>
          <label>
            Item condition
            <select name="condition" defaultValue="Good" className={inputCls}>
              <option value="Good">Good</option>
              <option value="Damaged">Damaged</option>
            </select>
          </label>
          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>
          <label className="sm:col-span-2">
            Return reason
            <input name="reason" required className={inputCls} />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function AdjustmentModal({
  state,
  onClose,
  onRun,
}: {
  state: ErpState;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [error, setError] = useState('');

  return (
    <Modal open title="Adjust inventory" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            onRun('Adjust inventory', (s) =>
              tx.adjustStock(s, {
                product: String(fd.get('product') || ''),
                quantity: Number(fd.get('quantity')),
                date: String(fd.get('date') || ''),
                reason: String(fd.get('reason') || ''),
              })
            );
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Enter a signed whole quantity. Use a negative quantity for damage or
          shortages. Every adjustment creates a stock movement and a balanced
          educational entry.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Product
            <select
              name="product"
              defaultValue={state.products[0]?.id ?? ''}
              required
              className={inputCls}
            >
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity change
            <input
              name="quantity"
              type="number"
              defaultValue={-1}
              required
              className={inputCls}
            />
          </label>
          <label>
            Document date
            <input
              name="date"
              type="date"
              defaultValue={todayIST()}
              required
              className={inputCls}
            />
          </label>
          <label>
            Reason
            <input name="reason" required className={inputCls} />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function QuoteStatusModal({
  quote,
  onClose,
  onRun,
}: {
  quote: SalesDocument;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  return (
    <Modal open title="Update quotation status" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const status = String(fd.get('status') || 'Draft');
          onRun('Update quotation status', (s) => {
            const target = s.quotes.find((q) => q.id === quote.id);
            if (target) target.status = status;
          });
          onClose();
        }}
      >
        <label className="block text-xs font-semibold">
          Status
          <select
            name="status"
            defaultValue={quote.status}
            className={inputCls}
          >
            {['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function CompanyPrefsModal({
  state,
  onClose,
  onRun,
}: {
  state: ErpState;
  onClose: () => void;
  onRun: (title: string, op: (draft: ErpState) => unknown) => void;
}) {
  const [error, setError] = useState('');

  return (
    <Modal open title="Update company preferences" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const fd = new FormData(e.currentTarget);
            const nameVal = String(fd.get('name') || '').trim();
            const yearVal = String(fd.get('year') || '').slice(0, 20);
            const notifications = fd.get('notifications') === 'Enabled';
            ensure(
              nameVal.length > 0 && nameVal.length <= 90,
              'Company name must contain 1 to 90 characters.'
            );
            onRun('Update company preferences', (s) => {
              s.company = {
                ...s.company,
                name: nameVal,
                year: yearVal,
                notifications,
              };
            });
            onClose();
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Invented information only. INR, standard costing and INV numbering are
          fixed to keep the teaching model consistent.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <label>
            Fictional company name
            <input
              name="name"
              defaultValue={state.company.name}
              required
              className={inputCls}
            />
          </label>
          <label>
            Financial year label
            <input
              name="year"
              defaultValue={state.company.year ?? '2026–27'}
              required
              className={inputCls}
            />
          </label>
          <label>
            Show stock notifications
            <select
              name="notifications"
              defaultValue={
                state.company.notifications !== false ? 'Enabled' : 'Disabled'
              }
              className={inputCls}
            >
              <option value="Enabled">Enabled</option>
              <option value="Disabled">Disabled</option>
            </select>
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </Modal>
  );
}

export function DocumentViewModal({
  state,
  doc,
  purchase = false,
  onPrintInvoice,
  onClose,
}: {
  state: ErpState;
  doc: SalesDocument | PurchaseOrder | PurchaseBill;
  purchase?: boolean;
  onPrintInvoice?: (doc: SalesDocument) => void;
  onClose: () => void;
}) {
  const partyId = purchase
    ? (doc as PurchaseOrder | PurchaseBill).supplier
    : (doc as SalesDocument).customer;
  const partyName =
    (purchase ? state.suppliers : state.customers).find((p) => p.id === partyId)
      ?.name || partyId;

  const lines =
    'items' in doc
      ? doc.items
      : [
          {
            product: doc.product,
            quantity: doc.quantity,
            base: doc.base,
            tax: doc.tax,
            total: doc.total,
          },
        ];

  type LineRow = (typeof lines)[number];
  const cols: TableColumn<LineRow>[] = [
    {
      label: 'Product',
      value: (r) =>
        state.products.find((p) => p.id === r.product)?.name || r.product,
    },
    { label: 'Quantity', value: (r) => r.quantity },
    { label: 'Taxable value', value: (r) => money(r.base), sort: (r) => r.base },
    { label: 'Tax', value: (r) => money(r.tax), sort: (r) => r.tax },
    { label: 'Total', value: (r) => money(r.total), sort: (r) => r.total },
  ];

  return (
    <Modal open title={doc.id} onClose={onClose}>
      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
        Date {doc.date} · {partyName}
      </p>
      <ErpTable columns={cols} rows={lines} name="document lines" />
      <div className="mt-4 flex items-center justify-between">
        <strong className="text-sm font-bold">Total {money(doc.total)}</strong>
        {!purchase && onPrintInvoice && 'items' in doc && (
          <ErpButton
            variant="primary"
            onClick={() => {
              onClose();
              onPrintInvoice(doc as SalesDocument);
            }}
          >
            Print invoice
          </ErpButton>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Demonstration document only. Not a valid tax invoice.
      </p>
    </Modal>
  );
}

export function PartyViewModal({
  state,
  partyType,
  party,
  onClose,
}: {
  state: ErpState;
  partyType: 'customers' | 'suppliers';
  party: Party;
  onClose: () => void;
}) {
  const incoming = partyType === 'customers';
  const docs = (
    incoming ? state.invoices.filter((i) => i.posted) : state.bills
  ).filter(
    (d) =>
      (incoming ? (d as SalesDocument).customer : (d as PurchaseBill).supplier) ===
      party.id
  );
  const docIds = new Set(docs.map((d) => d.id));
  const payments = state.payments.filter((p) => docIds.has(p.reference));

  return (
    <Modal open title={party.name} onClose={onClose}>
      <p className="mb-1 text-xs text-slate-500 dark:text-slate-400">
        {party.phone} · {party.city} · {party.address}
      </p>
      <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
        Terms: {party.terms}
      </p>

      <h3 className="mb-3 text-sm font-bold">Documents and outstanding</h3>
      <ErpTable
        name="party documents"
        rows={docs}
        columns={[
          { label: 'Reference', value: (d) => d.id },
          { label: 'Date', value: (d) => d.date },
          { label: 'Total', value: (d) => money(d.total), sort: (d) => d.total },
          {
            label: 'Outstanding',
            value: (d) => money(tx.balance(state, d, incoming)),
            sort: (d) => tx.balance(state, d, incoming),
          },
        ]}
      />

      <h3 className="mt-6 mb-3 text-sm font-bold">Payment history</h3>
      <ErpTable
        name="party payments"
        rows={payments}
        columns={[
          { label: 'Payment', value: (p) => p.id },
          { label: 'Document', value: (p) => p.reference },
          { label: 'Date', value: (p) => p.date },
          {
            label: 'Amount',
            value: (p) => money(p.amount),
            sort: (p) => p.amount,
          },
          { label: 'Direction', value: (p) => p.direction },
        ]}
      />

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        These document and payment histories form the party subledger. Returns
        and refunds are reflected in the outstanding balance.
      </p>
    </Modal>
  );
}
