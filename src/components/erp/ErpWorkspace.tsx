'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import demoSeed from '../../../data/prototype/demo-data.json';
import type {
  ErpState,
  ModuleKey,
  Party,
  Payment,
  Product,
  PurchaseBill,
  PurchaseOrder,
  RoleName,
  SalesDocument,
} from '@/types/erp';
import * as store from '@/lib/erp/store';
import * as tx from '@/lib/erp/transactions';
import { onHand } from '@/lib/erp/inventory';
import { trialBalance } from '@/lib/erp/accounting';
import { inventoryRows, money, summary, total } from '@/lib/erp/analytics';
import { ensure } from '@/lib/erp/validation';
import { useAppUI } from '@/components/AppProvider';
import {
  Badge,
  downloadFile,
  ErpButton,
  MetricCard,
  Modal,
  PageHeading,
  Panel,
} from './ErpUi';
import { ErpTable, type TableColumn } from './ErpTable';
import {
  AdjustmentModal,
  BillModal,
  CompanyPrefsModal,
  DocumentModal,
  DocumentViewModal,
  PartyModal,
  PartyViewModal,
  PaymentModal,
  ProductModal,
  QuoteStatusModal,
  ReceiptModal,
  ReturnModal,
  todayIST,
} from './ErpModals';

import { ERP_MODULES, ROLES } from '@/lib/erp/constants';

type ActiveModal =
  | { kind: 'product'; id?: string }
  | { kind: 'product-view'; product: Product & { stock: number } }
  | { kind: 'party'; partyType: 'customers' | 'suppliers'; id?: string }
  | { kind: 'party-view'; partyType: 'customers' | 'suppliers'; party: Party }
  | { kind: 'document'; docType: 'purchases' | 'quotations' | 'sales' }
  | {
      kind: 'doc-view';
      doc: SalesDocument | PurchaseOrder | PurchaseBill;
      purchase?: boolean;
    }
  | { kind: 'receipt' }
  | { kind: 'bill' }
  | { kind: 'payment' }
  | { kind: 'payment-receipt'; payment: Payment }
  | { kind: 'return'; incoming: boolean }
  | { kind: 'adjustment' }
  | { kind: 'quote-status'; quote: SalesDocument }
  | { kind: 'ledger'; accountName: string }
  | { kind: 'company-prefs' }
  | null;

interface ErpContextValue {
  state: ErpState | null;
  role: RoleName;
  setRole: (r: RoleName) => void;
  warning: string;
  runOp: (label: string, op: (draft: ErpState) => unknown) => void;
  resetDemo: () => void;
  importDemoBackup: (text: string) => void;
  openModal: (m: ActiveModal) => void;
  printInvoice: (doc: SalesDocument) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpShell');
  return ctx;
}

export function ErpShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { openSearch, toggleTheme, toggleFullscreen, toast } = useAppUI();
  const [state, setState] = useState<ErpState | null>(null);
  const [role, setRoleState] = useState<RoleName>('Administrator');
  const [warning, setWarning] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [printDoc, setPrintDoc] = useState<SalesDocument | null>(null);

  useEffect(() => {
    const initial = store.initializeWithSeed(demoSeed);
    setState(initial);
    setWarning(store.storageWarning());
    try {
      const saved = window.sessionStorage.getItem('tradeflow.role') as RoleName;
      if (saved && Object.prototype.hasOwnProperty.call(ROLES, saved)) {
        setRoleState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setRole = useCallback((nextRole: RoleName) => {
    setRoleState(nextRole);
    try {
      window.sessionStorage.setItem('tradeflow.role', nextRole);
    } catch {
      // ignore
    }
  }, []);

  const refresh = useCallback(() => {
    setState(store.snapshot());
    setWarning(store.storageWarning());
  }, []);

  const runOp = useCallback(
    (label: string, op: (draft: ErpState) => unknown) => {
      try {
        store.transact(label, op);
        refresh();
        toast(store.storageWarning() || `${label} saved.`);
      } catch (err) {
        toast((err as Error).message);
      }
    },
    [refresh, toast]
  );

  const resetDemo = useCallback(() => {
    if (
      window.confirm(
        'Reset all fictional ERP records to the original dataset?'
      )
    ) {
      store.reset();
      refresh();
      toast('Original demonstration data restored.');
    }
  }, [refresh, toast]);

  const importDemoBackup = useCallback(
    (text: string) => {
      store.importBackup(text);
      refresh();
      toast('Demo backup restored.');
    },
    [refresh, toast]
  );

  const printInvoice = useCallback((doc: SalesDocument) => {
    setPrintDoc(doc);
    window.setTimeout(() => {
      document.body.classList.add('print-invoice-mode');
      window.print();
      document.body.classList.remove('print-invoice-mode');
      setPrintDoc(null);
    }, 60);
  }, []);

  const activeModuleKey: ModuleKey = useMemo(() => {
    const seg = pathname.replace(/\/$/, '').split('/').pop() || 'dashboard';
    const found = ERP_MODULES.find((m) => m.key === seg);
    return found ? found.key : 'dashboard';
  }, [pathname]);

  const activeModuleLabel =
    ERP_MODULES.find((m) => m.key === activeModuleKey)?.label || 'Dashboard';

  const allowed = ROLES[role];

  return (
    <ErpContext.Provider
      value={{
        state,
        role,
        setRole,
        warning,
        runOp,
        resetDemo,
        importDemoBackup,
        openModal: setModal,
        printInvoice,
      }}
    >
      <div className="erp-shell-container flex min-h-screen">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="no-print fixed inset-0 z-20 bg-black/45 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`no-print fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-navy text-[#d8e3f3] transition-transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } ${desktopCollapsed ? 'md:-translate-x-full' : 'md:translate-x-0'}`}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 px-5 py-6 text-xl font-extrabold text-white hover:no-underline"
          >
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/icons/mark.svg`}
              alt=""
              width={32}
              height={32}
            />
            <span>
              TradeFlow <span className="font-normal">ERP</span>
              <small className="mt-1 block text-[8px] font-semibold tracking-[2px] text-[#92a3bb]">
                BUSINESS WORKSPACE
              </small>
            </span>
          </Link>

          <div className="mx-4 mb-5 flex items-center gap-2.5 rounded-lg border border-navy-border px-3 py-3">
            <span className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#30405a] text-[10px] font-bold text-[#cfdef3]">
              ME
            </span>
            <div className="min-w-0">
              <strong className="block truncate text-[11px] text-white">
                {state?.company.name ?? 'Meridian Electricals'}
              </strong>
              <small className="block text-[9px] text-[#91a2b9]">
                Fictional demo company
              </small>
            </div>
          </div>

          <nav
            aria-label="Prototype modules"
            className="flex-1 overflow-y-auto px-3 space-y-0.5"
          >
            {ERP_MODULES.map((m) => {
              if (allowed && !allowed.includes(m.key)) return null;
              const isActive = activeModuleKey === m.key;
              return (
                <Link
                  key={m.key}
                  href={`/prototype/${m.key}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-xs transition-colors hover:no-underline ${
                    isActive
                      ? 'bg-brand text-white font-semibold'
                      : 'text-[#9eafc6] hover:bg-navy-hover hover:text-white'
                  }`}
                >
                  <span className="w-5 text-center text-base">{m.glyph}</span>
                  <span>{m.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-navy-border px-6 py-3.5 text-[11px]">
            <small className="block text-[8px] tracking-[1px] text-[#8194b0]">
              THEBACKENDS · PROTOTYPE v1.0
            </small>
            <Link
              href="/support"
              className="mt-1.5 block text-[#a6b5ca] hover:text-white"
            >
              Help &amp; support
            </Link>
            <Link
              href="/presentation"
              className="mt-1 block text-[#a6b5ca] hover:text-white"
            >
              Return to presentation
            </Link>
            <Link
              href="/"
              className="mt-1 block text-[#a6b5ca] hover:text-white"
            >
              Exit prototype
            </Link>
          </div>
        </aside>

        {/* Main Column */}
        <div
          className={`flex min-w-0 flex-1 flex-col transition-all ${
            desktopCollapsed ? 'md:ml-0' : 'md:ml-60'
          }`}
        >
          <header className="no-print flex h-16 items-center gap-3.5 border-b border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-4 sm:px-7">
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={() => {
                if (window.innerWidth < 768) {
                  setSidebarOpen((v) => !v);
                } else {
                  setDesktopCollapsed((v) => !v);
                }
              }}
              className="inline-grid h-9 w-9 place-items-center rounded-md text-xl hover:bg-blue-50 dark:hover:bg-[#21375d]"
            >
              ☰
            </button>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              Workspace <span className="mx-2 text-slate-300">/</span>{' '}
              <strong className="font-medium text-slate-900 dark:text-slate-100">
                {activeModuleLabel}
              </strong>
            </span>

            <div className="ml-auto flex items-center gap-2 sm:gap-4 text-[11px] text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search blueprint"
                className="inline-grid h-8 w-8 place-items-center rounded-md text-lg text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
              >
                ⌕
              </button>
              <span className="hidden sm:inline">
                FY {state?.company.year ?? '2026–27'}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="inline-grid h-8 w-8 place-items-center rounded-md text-lg text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
              >
                ◐
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Fullscreen"
                className="inline-grid h-8 w-8 place-items-center rounded-md text-lg text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-[#21375d]"
              >
                ⛶
              </button>
              <span className="inline-grid h-8 w-8 place-items-center rounded-lg bg-blue-50 dark:bg-[#30405a] text-[10px] font-bold text-brand dark:text-blue-200">
                AD
              </span>
            </div>
          </header>

          <div className="no-print flex items-center justify-between border-b border-slate-200 dark:border-[#2b3b50] bg-blue-50 dark:bg-[#21375d] px-4 sm:px-7 py-2 text-[11px] text-brand dark:text-blue-300">
            <span>Interactive Prototype — Demonstration Data Only</span>
            <button
              type="button"
              onClick={resetDemo}
              className="font-semibold hover:underline"
            >
              Reset demo
            </button>
          </div>

          <main
            id="main"
            aria-live="polite"
            className="mx-auto w-full max-w-[1600px] flex-1 p-5 sm:p-7"
          >
            {children}
          </main>

          <footer className="no-print flex flex-col sm:flex-row justify-between gap-1 border-t border-slate-200 dark:border-[#2b3b50] px-5 sm:px-7 py-4 text-[10px] text-slate-500 dark:text-slate-400">
            <span>
              Single-browser simulation · No real authentication or tax filing
            </span>
            <span>All amounts in INR</span>
          </footer>
        </div>
      </div>

      {/* Printable Invoice Sheet */}
      {printDoc && state && (
        <article className="print-invoice-sheet hidden p-8 text-black">
          <h1 className="text-2xl font-bold">{state.company.name}</h1>
          <h2 className="mb-3 text-base font-semibold">
            Demonstration Invoice — Not a Valid Tax Invoice
          </h2>
          <p className="mb-1 text-sm">
            {printDoc.id} · {printDoc.status} · {printDoc.date} · Due{' '}
            {printDoc.due}
          </p>
          <p className="mb-4 text-sm">
            Customer:{' '}
            {state.customers.find((c) => c.id === printDoc.customer)?.name ||
              printDoc.customer}
          </p>
          <table className="mb-4 w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100">
                {[
                  'Product',
                  'Quantity',
                  'Rate',
                  'Discount',
                  'Tax',
                  'Amount',
                ].map((h) => (
                  <th key={h} className="border border-slate-300 p-2 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {printDoc.items.map((l) => (
                <tr key={l.product}>
                  <td className="border border-slate-300 p-2">
                    {state.products.find((p) => p.id === l.product)?.name ||
                      l.product}
                  </td>
                  <td className="border border-slate-300 p-2">{l.quantity}</td>
                  <td className="border border-slate-300 p-2">
                    {money(l.rate)}
                  </td>
                  <td className="border border-slate-300 p-2">
                    {money(l.discount)}
                  </td>
                  <td className="border border-slate-300 p-2">
                    {money(l.tax)}
                  </td>
                  <td className="border border-slate-300 p-2">
                    {money(l.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="font-bold">Total: {money(printDoc.total)}</p>
          <p className="text-sm">
            Balance: {money(tx.balance(state, printDoc, true))}
          </p>
        </article>
      )}

      {/* Active Modals */}
      {state && modal?.kind === 'product' && (
        <ProductModal
          state={state}
          productId={modal.id}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {modal?.kind === 'product-view' && (
        <Modal
          open
          title={modal.product.name}
          onClose={() => setModal(null)}
        >
          <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">
            {modal.product.sku} · {modal.product.category} ·{' '}
            {modal.product.unit}
          </p>
          <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">
            Available {modal.product.stock} · Reorder {modal.product.reorder} ·
            HSN {modal.product.hsn || 'Not entered'} · Illustrative tax{' '}
            {modal.product.taxRate}%
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {modal.product.description || 'No extra description.'}
          </p>
        </Modal>
      )}
      {state && modal?.kind === 'party' && (
        <PartyModal
          state={state}
          partyType={modal.partyType}
          partyId={modal.id}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'party-view' && (
        <PartyViewModal
          state={state}
          partyType={modal.partyType}
          party={modal.party}
          onClose={() => setModal(null)}
        />
      )}
      {state && modal?.kind === 'document' && (
        <DocumentModal
          state={state}
          docType={modal.docType}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'doc-view' && (
        <DocumentViewModal
          state={state}
          doc={modal.doc}
          purchase={modal.purchase}
          onPrintInvoice={printInvoice}
          onClose={() => setModal(null)}
        />
      )}
      {state && modal?.kind === 'receipt' && (
        <ReceiptModal
          state={state}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'bill' && (
        <BillModal
          state={state}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'payment' && (
        <PaymentModal
          state={state}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {modal?.kind === 'payment-receipt' && (
        <Modal
          open
          title={modal.payment.id}
          onClose={() => setModal(null)}
        >
          <h3 className="mb-2 text-base font-bold">
            Demonstration payment receipt
          </h3>
          <p className="mb-1 text-sm text-slate-600 dark:text-slate-300">
            {modal.payment.date} · {modal.payment.direction} ·{' '}
            {modal.payment.reference}
          </p>
          <p className="mb-1 text-sm font-semibold">
            {money(modal.payment.amount)} · {modal.payment.mode}
          </p>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            {modal.payment.notes || 'No reference note.'}
          </p>
          <ErpButton
            variant="primary"
            onClick={() => {
              setModal(null);
              window.setTimeout(() => window.print(), 50);
            }}
          >
            Print
          </ErpButton>
        </Modal>
      )}
      {state && modal?.kind === 'return' && (
        <ReturnModal
          state={state}
          incoming={modal.incoming}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'adjustment' && (
        <AdjustmentModal
          state={state}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {modal?.kind === 'quote-status' && (
        <QuoteStatusModal
          quote={modal.quote}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
      {state && modal?.kind === 'ledger' && (
        <Modal
          open
          title={modal.accountName}
          onClose={() => setModal(null)}
        >
          <ErpTable
            name="ledger"
            dateFilter
            rows={state.journal.filter(
              (j) =>
                j.debit === modal.accountName || j.credit === modal.accountName
            )}
            columns={[
              { label: 'Date', value: (r) => r.date },
              { label: 'Reference', value: (r) => r.reference },
              { label: 'Debit account', value: (r) => r.debit },
              { label: 'Credit account', value: (r) => r.credit },
              {
                label: 'Amount',
                value: (r) => money(r.amount),
                sort: (r) => r.amount,
              },
            ]}
          />
        </Modal>
      )}
      {state && modal?.kind === 'company-prefs' && (
        <CompanyPrefsModal
          state={state}
          onClose={() => setModal(null)}
          onRun={runOp}
        />
      )}
    </ErpContext.Provider>
  );
}

export function ErpModuleView({ module }: { module: ModuleKey }) {
  const {
    state,
    role,
    setRole,
    warning,
    runOp,
    resetDemo,
    importDemoBackup,
    openModal,
    printInvoice,
  } = useErp();
  const { toast } = useAppUI();
  const [paymentTab, setPaymentTab] = useState('All payments');
  const [reportType, setReportType] = useState('Sales');

  if (!state) {
    return (
      <div className="py-12">
        <h1 className="text-2xl font-bold">Opening your workspace…</h1>
        <p className="mt-2 text-sm text-slate-500">
          Loading fictional demonstration records.
        </p>
      </div>
    );
  }

  const allowed = ROLES[role];
  if (allowed && !allowed.includes(module)) {
    return (
      <PageHeading
        title="Module hidden for this role"
        description="Switch to Administrator in Users & permissions to explore this screen."
      />
    );
  }

  const partyName = (type: 'customers' | 'suppliers' | 'products', id: string) =>
    state[type].find((r) => r.id === id)?.name || id;

  const openReceiptOrToast = () => {
    const hasOpen = state.orders.some((o) =>
      o.items.some((l) => {
        const used = state.receipts
          .filter((r) => r.order === o.id && r.product === l.product)
          .reduce((n, r) => n + r.quantity, 0);
        return used < l.quantity;
      })
    );
    if (!hasOpen) {
      toast('No open order quantities. Create a purchase order first.');
      return;
    }
    openModal({ kind: 'receipt' });
  };

  const openBillOrToast = () => {
    const hasUnbilled = state.receipts.some(
      (r) => !state.bills.some((b) => b.receipt === r.id)
    );
    if (!hasUnbilled) {
      toast('No unbilled receipts. Receive goods first.');
      return;
    }
    openModal({ kind: 'bill' });
  };

  const openReturnOrToast = (incoming: boolean) => {
    const hasEligible = incoming
      ? state.invoices
          .filter((i) => i.posted)
          .some((d) =>
            d.items.some((l) => {
              const ret = state.salesReturns
                .filter((r) => r.reference === d.id && r.product === l.product)
                .reduce((n, r) => n + r.quantity, 0);
              return ret < l.quantity;
            })
          )
      : state.bills.some((d) => {
          const ret = state.purchaseReturns
            .filter((r) => r.reference === d.id && r.product === d.product)
            .reduce((n, r) => n + r.quantity, 0);
          return ret < d.quantity;
        });

    if (!hasEligible) {
      toast('There are no eligible original document quantities.');
      return;
    }
    openModal({ kind: 'return', incoming });
  };

  const invoiceColumns: TableColumn<SalesDocument>[] = [
    { label: 'Invoice', value: (r) => r.id },
    { label: 'Customer', value: (r) => partyName('customers', r.customer) },
    { label: 'Date', value: (r) => r.date },
    { label: 'Total', value: (r) => money(r.total), sort: (r) => r.total },
    {
      label: 'Balance',
      value: (r) => (r.posted ? money(tx.balance(state, r, true)) : '—'),
      sort: (r) => (r.posted ? tx.balance(state, r, true) : 0),
    },
    {
      label: 'Status',
      value: (r) => r.status,
      render: (r) => (
        <Badge variant={r.posted ? 'success' : 'draft'}>{r.status}</Badge>
      ),
    },
  ];

  const renderModule = () => {
    switch (module) {
      case 'dashboard': {
        const m = summary(state, todayIST());
        const months = [
          '2026-06',
          '2026-07',
          '2026-08',
          '2026-09',
          '2026-10',
          '2026-11',
        ];
        const monthLabels = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
        const amounts = months.map((mo) => ({
          sale: total(
            state.invoices.filter((i) => i.posted && i.date.startsWith(mo)),
            'total'
          ),
          purchase: total(
            state.bills.filter((b) => b.date.startsWith(mo)),
            'total'
          ),
        }));
        const maxBar = Math.max(
          1,
          ...amounts.flatMap((a) => [a.sale, a.purchase])
        );
        const lowProducts = state.products.filter(
          (p) => onHand(state, p.id) <= p.reorder
        );
        const recentInvoices = state.invoices
          .filter((i) => i.posted)
          .slice(-5)
          .reverse();

        return (
          <>
            <PageHeading
              title="Business overview"
              description="A connected view of your fictional business."
              actions={
                !allowed ? (
                  <>
                    <ErpButton
                      onClick={() =>
                        openModal({ kind: 'document', docType: 'purchases' })
                      }
                    >
                      New purchase
                    </ErpButton>
                    <ErpButton
                      variant="primary"
                      onClick={() =>
                        openModal({ kind: 'document', docType: 'sales' })
                      }
                    >
                      New sale
                    </ErpButton>
                  </>
                ) : undefined
              }
            />

            <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MetricCard
                label="Today’s sales"
                value={money(m.today)}
                caption="Posted invoice totals"
              />
              <MetricCard
                label="Monthly sales"
                value={money(m.month)}
                caption="Posted invoice totals"
              />
              <MetricCard
                label="Customer outstanding"
                value={money(m.receivables)}
                caption="Net of payments and returns"
              />
              <MetricCard
                label="Inventory value"
                value={money(m.valuation)}
                caption="Fixed standard cost"
              />
              <MetricCard
                label="Total purchases"
                value={money(m.purchases)}
                caption="Billed, net of returns"
              />
              <MetricCard
                label="Payments received"
                value={money(m.received)}
                caption="Net of customer refunds"
              />
              <MetricCard
                label="Supplier outstanding"
                value={money(m.payables)}
                caption="Net of payments and returns"
              />
              <MetricCard
                label="Low-stock products"
                value={m.low}
                caption="At or below reorder level"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5">
              <Panel title="Sales & purchases · demo period">
                <div
                  aria-label="Monthly posted sales and billed purchases"
                  className="no-print flex h-48 items-end gap-4 border-b border-slate-200 dark:border-[#2b3b50] pt-5 pb-6"
                >
                  {amounts.map((a, idx) => (
                    <div
                      key={months[idx]}
                      className="relative flex h-full flex-1 items-end justify-center gap-1"
                    >
                      <div
                        style={{ height: `${(a.sale / maxBar) * 100}%` }}
                        title={`${months[idx]} sales ${money(a.sale)}`}
                        className="min-h-[2px] w-4 rounded-t bg-brand"
                      />
                      <div
                        style={{ height: `${(a.purchase / maxBar) * 100}%` }}
                        title={`${months[idx]} purchases ${money(a.purchase)}`}
                        className="min-h-[2px] w-4 rounded-t bg-blue-300 dark:bg-blue-400/60"
                      />
                      <small className="absolute -bottom-5 text-[10px] text-slate-500">
                        {monthLabels[idx]}
                      </small>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex gap-4 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-2 w-2 rounded-xs bg-brand" />
                    Sales
                  </span>
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-2 w-2 rounded-xs bg-blue-300" />
                    Purchases
                  </span>
                </div>
              </Panel>

              <Panel
                title="Stock needs attention"
                action={
                  <Badge variant="warning">{lowProducts.length} products</Badge>
                }
              >
                {lowProducts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    All products are above their reorder levels.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-[#2b3b50]">
                    {lowProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <small className="text-[10px] text-slate-500">
                            {p.sku}
                          </small>
                        </div>
                        <Badge variant="warning">
                          {onHand(state, p.id)} left
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            <Panel title="Recent invoices">
              <ErpTable
                name="recent invoices"
                columns={invoiceColumns}
                rows={recentInvoices}
                actions={(r) => (
                  <ErpButton
                    onClick={() => openModal({ kind: 'doc-view', doc: r })}
                  >
                    View
                  </ErpButton>
                )}
              />
            </Panel>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <Panel title="Recent payments">
                <div className="divide-y divide-slate-200 dark:divide-[#2b3b50]">
                  {state.payments
                    .slice(-5)
                    .reverse()
                    .map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-medium">{p.reference}</div>
                          <small className="text-[10px] text-slate-500">
                            {p.date} · {p.direction}
                          </small>
                        </div>
                        <strong>{money(p.amount)}</strong>
                      </div>
                    ))}
                </div>
              </Panel>

              <Panel title="Recent activity">
                <div className="divide-y divide-slate-200 dark:divide-[#2b3b50]">
                  {state.activity
                    .slice(-5)
                    .reverse()
                    .map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <span>
                          {a.label} {a.reference}
                        </span>
                        <small className="text-[10px] text-slate-500">
                          {a.date}
                        </small>
                      </div>
                    ))}
                </div>
              </Panel>
            </div>

            {!allowed && (
              <Panel title="Quick actions">
                <div className="flex flex-wrap gap-2.5">
                  <ErpButton onClick={() => openModal({ kind: 'product' })}>
                    Add product
                  </ErpButton>
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'party', partyType: 'customers' })
                    }
                  >
                    Add customer
                  </ErpButton>
                  <ErpButton onClick={() => openModal({ kind: 'payment' })}>
                    Receive payment
                  </ErpButton>
                </div>
              </Panel>
            )}
          </>
        );
      }

      case 'products': {
        const rows = inventoryRows(state);
        return (
          <>
            <PageHeading
              title="Products"
              description="Maintain your product catalog and standard costs."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() => openModal({ kind: 'product' })}
                >
                  Add product
                </ErpButton>
              }
            />
            <ErpTable
              name="products"
              filter
              rows={rows}
              columns={[
                { label: 'Product', value: (r) => r.name },
                { label: 'SKU', value: (r) => r.sku },
                { label: 'Category', value: (r) => r.category },
                { label: 'Unit', value: (r) => r.unit },
                {
                  label: 'Cost',
                  value: (r) => money(r.cost),
                  sort: (r) => r.cost,
                },
                {
                  label: 'Selling price',
                  value: (r) => money(r.price),
                  sort: (r) => r.price,
                },
                { label: 'Available', value: (r) => r.stock },
                { label: 'Status', value: (r) => r.status },
              ]}
              actions={(r) => (
                <>
                  <ErpButton
                    onClick={() => openModal({ kind: 'product', id: r.id })}
                  >
                    Edit
                  </ErpButton>
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'product-view', product: r })
                    }
                  >
                    View
                  </ErpButton>
                </>
              )}
            />
          </>
        );
      }

      case 'customers':
      case 'suppliers': {
        const incoming = module === 'customers';
        const rows = state[module].map((p) => {
          const docs = (
            incoming ? state.invoices.filter((i) => i.posted) : state.bills
          ).filter(
            (d) =>
              (incoming
                ? (d as SalesDocument).customer
                : (d as PurchaseBill).supplier) === p.id
          );
          const amount = total(docs, 'total');
          const outstanding = docs.reduce(
            (n, d) => n + tx.balance(state, d, incoming),
            0
          );
          return {
            ...p,
            total: amount,
            outstanding,
            settled: amount - outstanding,
          };
        });

        return (
          <>
            <PageHeading
              title={incoming ? 'Customers' : 'Suppliers'}
              description="Fictional contacts, transaction history and open balances."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() => openModal({ kind: 'party', partyType: module })}
                >
                  {incoming ? 'Add customer' : 'Add supplier'}
                </ErpButton>
              }
            />
            <ErpTable
              name={module}
              filter
              rows={rows}
              columns={[
                { label: 'Name', value: (r) => r.name },
                { label: 'Phone', value: (r) => r.phone },
                { label: 'City', value: (r) => r.city },
                { label: 'GSTIN', value: (r) => r.gstin },
                {
                  label: incoming ? 'Sales' : 'Purchases',
                  value: (r) => money(r.total),
                  sort: (r) => r.total,
                },
                {
                  label: 'Settled / adjusted',
                  value: (r) => money(r.settled),
                  sort: (r) => r.settled,
                },
                {
                  label: 'Outstanding',
                  value: (r) => money(r.outstanding),
                  sort: (r) => r.outstanding,
                },
                { label: 'Status', value: (r) => r.status },
              ]}
              actions={(r) => (
                <>
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'party', partyType: module, id: r.id })
                    }
                  >
                    Edit
                  </ErpButton>
                  <ErpButton
                    onClick={() =>
                      openModal({
                        kind: 'party-view',
                        partyType: module,
                        party: r,
                      })
                    }
                  >
                    Profile
                  </ErpButton>
                </>
              )}
            />
          </>
        );
      }

      case 'purchases':
        return (
          <>
            <PageHeading
              title="Purchase orders"
              description="Orders record intent. They do not add stock or supplier dues."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() =>
                    openModal({ kind: 'document', docType: 'purchases' })
                }
                >
                  Create purchase order
                </ErpButton>
              }
            />
            <ErpTable
              name="purchase orders"
              dateFilter
              rows={state.orders}
              columns={[
                { label: 'Order', value: (r) => r.id },
                { label: 'Date', value: (r) => r.date },
                {
                  label: 'Supplier',
                  value: (r) => partyName('suppliers', r.supplier),
                },
                {
                  label: 'Ordered units',
                  value: (r) => total(r.items, 'quantity'),
                },
                {
                  label: 'Received units',
                  value: (r) =>
                    state.receipts
                      .filter((rec) => rec.order === r.id)
                      .reduce((n, rec) => n + rec.quantity, 0),
                },
                {
                  label: 'Total',
                  value: (r) => money(r.total),
                  sort: (r) => r.total,
                },
              ]}
              actions={(r) => (
                <>
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'doc-view', doc: r, purchase: true })
                    }
                  >
                    View
                  </ErpButton>
                  <ErpButton onClick={openReceiptOrToast}>Receive</ErpButton>
                </>
              )}
            />
          </>
        );

      case 'goods-receipt':
        return (
          <>
            <PageHeading
              title="Goods receipts"
              description="Accept partial deliveries against open purchase order lines."
              actions={
                <ErpButton variant="primary" onClick={openReceiptOrToast}>
                  Receive goods
                </ErpButton>
              }
            />
            <ErpTable
              name="goods receipts"
              dateFilter
              rows={state.receipts}
              columns={[
                { label: 'Receipt', value: (r) => r.id },
                { label: 'Order', value: (r) => r.order },
                { label: 'Date', value: (r) => r.date },
                {
                  label: 'Product',
                  value: (r) => partyName('products', r.product),
                },
                { label: 'Accepted', value: (r) => r.quantity },
                {
                  label: 'Bill',
                  value: (r) =>
                    state.bills.find((b) => b.receipt === r.id)?.id ||
                    'Unbilled',
                },
              ]}
            />
          </>
        );

      case 'purchase-bills':
        return (
          <>
            <PageHeading
              title="Purchase bills"
              description="Record a supplier bill for an accepted receipt, without adding stock twice."
              actions={
                <ErpButton variant="primary" onClick={openBillOrToast}>
                  Record bill
                </ErpButton>
              }
            />
            <ErpTable
              name="purchase bills"
              dateFilter
              rows={state.bills}
              columns={[
                { label: 'Bill', value: (r) => r.id },
                { label: 'Receipt', value: (r) => r.receipt },
                { label: 'Date', value: (r) => r.date },
                {
                  label: 'Supplier',
                  value: (r) => partyName('suppliers', r.supplier),
                },
                {
                  label: 'Total',
                  value: (r) => money(r.total),
                  sort: (r) => r.total,
                },
                {
                  label: 'Outstanding',
                  value: (r) => money(tx.balance(state, r, false)),
                  sort: (r) => tx.balance(state, r, false),
                },
              ]}
              actions={(r) => (
                <ErpButton
                  onClick={() =>
                    openModal({ kind: 'doc-view', doc: r, purchase: true })
                  }
                >
                  View
                </ErpButton>
              )}
            />
          </>
        );

      case 'inventory':
        return (
          <>
            <PageHeading
              title="Inventory"
              description="Every quantity change is linked to a source. Valuation uses fixed standard cost."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() => openModal({ kind: 'adjustment' })}
                >
                  Stock adjustment
                </ErpButton>
              }
            />
            <div className="mb-6">
              <ErpTable
                name="inventory"
                rows={inventoryRows(state)}
                columns={[
                  { label: 'Product', value: (p) => p.name },
                  { label: 'SKU', value: (p) => p.sku },
                  {
                    label: 'Opening',
                    value: (p) =>
                      state.movements
                        .filter(
                          (m) =>
                            m.product === p.id && m.reference.startsWith('OPEN')
                        )
                        .reduce((n, m) => n + m.quantity, 0),
                  },
                  {
                    label: 'Received',
                    value: (p) =>
                      state.receipts
                        .filter((r) => r.product === p.id)
                        .reduce((n, r) => n + r.quantity, 0),
                  },
                  {
                    label: 'Sold',
                    value: (p) =>
                      state.invoices
                        .filter((i) => i.posted)
                        .flatMap((i) => i.items)
                        .filter((l) => l.product === p.id)
                        .reduce((n, l) => n + l.quantity, 0),
                  },
                  {
                    label: 'Damaged returns',
                    value: (p) =>
                      state.salesReturns
                        .filter(
                          (r) =>
                            r.product === p.id && r.condition === 'Damaged'
                        )
                        .reduce((n, r) => n + r.quantity, 0),
                  },
                  { label: 'Available', value: (p) => p.stock },
                  {
                    label: 'Value',
                    value: (p) => money(p.value),
                    sort: (p) => p.value,
                  },
                  {
                    label: 'Stock status',
                    value: (p) =>
                      p.stock === 0
                        ? 'Out of stock'
                        : p.stock <= p.reorder
                          ? 'Low stock'
                          : 'Available',
                  },
                ]}
              />
            </div>

            <Panel title="Stock movement ledger">
              <ErpTable
                name="stock movements"
                dateFilter
                rows={state.movements.slice().reverse()}
                columns={[
                  { label: 'Date', value: (r) => r.date },
                  { label: 'Source', value: (r) => r.reference },
                  {
                    label: 'Product',
                    value: (r) => partyName('products', r.product),
                  },
                  { label: 'Quantity change', value: (r) => r.quantity },
                ]}
              />
            </Panel>
          </>
        );

      case 'quotations':
        return (
          <>
            <PageHeading
              title="Quotations"
              description="Quotes do not change stock. Convert to a draft invoice when ready."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() =>
                    openModal({ kind: 'document', docType: 'quotations' })
                  }
                >
                  New quotation
                </ErpButton>
              }
            />
            <ErpTable
              name="quotations"
              filter
              rows={state.quotes}
              columns={[
                { label: 'Quotation', value: (r) => r.id },
                {
                  label: 'Customer',
                  value: (r) => partyName('customers', r.customer),
                },
                { label: 'Date', value: (r) => r.date },
                { label: 'Valid until', value: (r) => r.due },
                {
                  label: 'Total',
                  value: (r) => money(r.total),
                  sort: (r) => r.total,
                },
                { label: 'Status', value: (r) => r.status },
              ]}
              actions={(r) => (
                <>
                  <ErpButton
                    onClick={() => openModal({ kind: 'doc-view', doc: r })}
                  >
                    View
                  </ErpButton>
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'quote-status', quote: r })
                    }
                  >
                    Status
                  </ErpButton>
                  <ErpButton
                    onClick={() =>
                      runOp('Quotation converted to invoice draft', (s) =>
                        tx.convertQuote(s, { quote: r.id, date: todayIST() })
                      )
                    }
                  >
                    Convert
                  </ErpButton>
                </>
              )}
            />
          </>
        );

      case 'sales':
        return (
          <>
            <PageHeading
              title="Sales invoices"
              description="Save a draft, review it, then post to update stock and customer dues."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() =>
                    openModal({ kind: 'document', docType: 'sales' })
                  }
                >
                  New invoice
                </ErpButton>
              }
            />
            <ErpTable
              name="sales invoices"
              filter
              dateFilter
              rows={state.invoices.slice().reverse()}
              columns={invoiceColumns}
              actions={(r) => (
                <>
                  <ErpButton
                    onClick={() => openModal({ kind: 'doc-view', doc: r })}
                  >
                    Preview
                  </ErpButton>
                  {!r.posted ? (
                    <ErpButton
                      variant="primary"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Post ${r.id}? This changes fictional demonstration records.`
                          )
                        ) {
                          runOp(`Post ${r.id}`, (s) =>
                            tx.postInvoice(s, { invoice: r.id })
                          );
                        }
                      }}
                    >
                      Post
                    </ErpButton>
                  ) : (
                    <ErpButton onClick={() => printInvoice(r)}>Print</ErpButton>
                  )}
                </>
              )}
            />
          </>
        );

      case 'sales-returns':
      case 'purchase-returns': {
        const incoming = module === 'sales-returns';
        return (
          <>
            <PageHeading
              title={incoming ? 'Sales returns' : 'Purchase returns'}
              description={
                incoming
                  ? 'Credit notes adjust customer balances. Damaged items do not become available stock.'
                  : 'Debit notes adjust supplier balances and remove stock.'
              }
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() => openReturnOrToast(incoming)}
                >
                  Create return
                </ErpButton>
              }
            />
            <ErpTable
              name={incoming ? 'sales returns' : 'purchase returns'}
              dateFilter
              rows={incoming ? state.salesReturns : state.purchaseReturns}
              columns={[
                { label: 'Note', value: (r) => r.id },
                { label: 'Date', value: (r) => r.date },
                { label: 'Original', value: (r) => r.reference },
                {
                  label: 'Product',
                  value: (r) => partyName('products', r.product),
                },
                { label: 'Quantity', value: (r) => r.quantity },
                { label: 'Condition', value: (r) => r.condition },
                {
                  label: 'Adjustment',
                  value: (r) => money(r.total),
                  sort: (r) => r.total,
                },
                { label: 'Reason', value: (r) => r.reason },
              ]}
            />
          </>
        );
      }

      case 'payments': {
        const filteredPayments = state.payments
          .filter(
            (p) =>
              paymentTab === 'All payments' ||
              (paymentTab === 'Refunds'
                ? p.refund
                : p.direction ===
                  (paymentTab === 'Payment received'
                    ? 'receipt'
                    : 'disbursement'))
          )
          .slice()
          .reverse();

        return (
          <>
            <PageHeading
              title="Payments"
              description="Allocate receipts, supplier payments and refunds to eligible documents."
              actions={
                <ErpButton
                  variant="primary"
                  onClick={() => openModal({ kind: 'payment' })}
                >
                  Record payment
                </ErpButton>
              }
            />
            <label className="mb-4 block max-w-xs text-xs font-semibold">
              Payment view
              <select
                value={paymentTab}
                onChange={(e) => setPaymentTab(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3 py-2 text-xs font-normal"
              >
                {[
                  'All payments',
                  'Payment received',
                  'Payment made',
                  'Refunds',
                ].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <ErpTable
              name="payments"
              dateFilter
              rows={filteredPayments}
              columns={[
                { label: 'Payment', value: (r) => r.id },
                { label: 'Date', value: (r) => r.date },
                { label: 'Direction', value: (r) => r.direction },
                { label: 'Document', value: (r) => r.reference },
                {
                  label: 'Amount',
                  value: (r) => money(r.amount),
                  sort: (r) => r.amount,
                },
                { label: 'Mode', value: (r) => r.mode },
                { label: 'Notes', value: (r) => r.notes },
              ]}
              actions={(r) => (
                <ErpButton
                  onClick={() =>
                    openModal({ kind: 'payment-receipt', payment: r })
                  }
                >
                  Receipt
                </ErpButton>
              )}
            />
          </>
        );
      }

      case 'accounting': {
        const balances = trialBalance(state);
        const debits = total(balances, 'debit');
        const credits = total(balances, 'credit');

        return (
          <>
            <PageHeading
              title="Accounting"
              description="Simplified educational double entry. Not suitable for statutory reporting."
              actions={
                <ErpButton onClick={() => window.print()}>
                  Print ledger
                </ErpButton>
              }
            />

            <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard label="Total debits" value={money(debits)} />
              <MetricCard label="Total credits" value={money(credits)} />
              <MetricCard
                label="Difference"
                value={money(debits - credits)}
                caption="Must be zero"
              />
            </div>

            <Panel title="Chart of accounts & ledger balances">
              <ErpTable
                name="account balances"
                rows={balances}
                columns={[
                  { label: 'Account', value: (r) => r.name },
                  {
                    label: 'Debit',
                    value: (r) => money(r.debit),
                    sort: (r) => r.debit,
                  },
                  {
                    label: 'Credit',
                    value: (r) => money(r.credit),
                    sort: (r) => r.credit,
                  },
                  {
                    label: 'Net debit / (credit)',
                    value: (r) => money(r.debit - r.credit),
                    sort: (r) => r.debit - r.credit,
                  },
                ]}
                actions={(r) => (
                  <ErpButton
                    onClick={() =>
                      openModal({ kind: 'ledger', accountName: r.name })
                    }
                  >
                    Ledger
                  </ErpButton>
                )}
              />
            </Panel>

            <Panel title="Journal entries & vouchers">
              <ErpTable
                name="journal"
                dateFilter
                rows={state.journal.slice().reverse()}
                columns={[
                  { label: 'Date', value: (r) => r.date },
                  { label: 'Voucher reference', value: (r) => r.reference },
                  { label: 'Debit account', value: (r) => r.debit },
                  { label: 'Credit account', value: (r) => r.credit },
                  {
                    label: 'Amount',
                    value: (r) => money(r.amount),
                    sort: (r) => r.amount,
                  },
                ]}
              />
            </Panel>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each row represents equal debit and credit amounts. GRN credits
              goods received not invoiced; bills transfer that balance to
              payables. Cost of goods sold uses the fixed standard cost. Tax is
              illustrative and tracked separately from sales.
            </p>
          </>
        );
      }

      case 'reports': {
        const m = summary(state, todayIST());
        const reportOptions = [
          'Sales',
          'Purchases',
          'Inventory',
          'Customer outstanding',
          'Supplier outstanding',
          'Payment history',
          'Gross profit',
          'Stock movements',
        ];

        const renderReportTable = () => {
          switch (reportType) {
            case 'Sales':
              return (
                <ErpTable
                  name="sales"
                  dateFilter
                  rows={state.invoices.filter((i) => i.posted)}
                  columns={invoiceColumns}
                />
              );
            case 'Purchases':
              return (
                <ErpTable
                  name="purchases"
                  dateFilter
                  rows={state.bills}
                  columns={[
                    { label: 'Bill', value: (r) => r.id },
                    { label: 'Date', value: (r) => r.date },
                    {
                      label: 'Supplier',
                      value: (r) => partyName('suppliers', r.supplier),
                    },
                    {
                      label: 'Total',
                      value: (r) => money(r.total),
                      sort: (r) => r.total,
                    },
                  ]}
                />
              );
            case 'Inventory':
              return (
                <ErpTable
                  name="inventory"
                  rows={inventoryRows(state)}
                  columns={[
                    { label: 'Product', value: (r) => r.name },
                    { label: 'Available', value: (r) => r.stock },
                    {
                      label: 'Value',
                      value: (r) => money(r.value),
                      sort: (r) => r.value,
                    },
                  ]}
                />
              );
            case 'Customer outstanding':
            case 'Supplier outstanding': {
              const inc = reportType === 'Customer outstanding';
              const rows = (
                inc ? state.invoices.filter((i) => i.posted) : state.bills
              ).map((d) => ({
                id: d.id,
                party: inc
                  ? (d as SalesDocument).customer
                  : (d as PurchaseBill).supplier,
                balance: tx.balance(state, d, inc),
              }));
              return (
                <ErpTable
                  name={reportType.toLowerCase()}
                  rows={rows}
                  columns={[
                    { label: 'Reference', value: (r) => r.id },
                    {
                      label: 'Party',
                      value: (r) =>
                        partyName(inc ? 'customers' : 'suppliers', r.party),
                    },
                    {
                      label: 'Outstanding',
                      value: (r) => money(r.balance),
                      sort: (r) => r.balance,
                    },
                  ]}
                />
              );
            }
            case 'Payment history':
              return (
                <ErpTable
                  name="payment history"
                  dateFilter
                  rows={state.payments}
                  columns={[
                    { label: 'Payment', value: (r) => r.id },
                    { label: 'Date', value: (r) => r.date },
                    { label: 'Direction', value: (r) => r.direction },
                    { label: 'Document', value: (r) => r.reference },
                    {
                      label: 'Amount',
                      value: (r) => money(r.amount),
                      sort: (r) => r.amount,
                    },
                  ]}
                />
              );
            case 'Gross profit': {
              const gpRows = state.invoices
                .filter((i) => i.posted)
                .map((i) => {
                  const returned = state.salesReturns.filter(
                    (r) => r.reference === i.id
                  );
                  const net = i.base - total(returned, 'base');
                  const cost =
                    i.items.reduce((n, l) => n + l.cost * l.quantity, 0) -
                    returned.reduce((n, r) => {
                      const prodCost =
                        state.products.find((p) => p.id === r.product)?.cost ||
                        0;
                      return n + prodCost * r.quantity;
                    }, 0);
                  return { id: i.id, date: i.date, net, cost, profit: net - cost };
                });
              return (
                <ErpTable
                  name="gross profit"
                  dateFilter
                  rows={gpRows}
                  columns={[
                    { label: 'Invoice', value: (r) => r.id },
                    { label: 'Date', value: (r) => r.date },
                    {
                      label: 'Net revenue',
                      value: (r) => money(r.net),
                      sort: (r) => r.net,
                    },
                    {
                      label: 'Net COGS',
                      value: (r) => money(r.cost),
                      sort: (r) => r.cost,
                    },
                    {
                      label: 'Gross profit',
                      value: (r) => money(r.profit),
                      sort: (r) => r.profit,
                    },
                  ]}
                />
              );
            }
            default:
              return (
                <ErpTable
                  name="stock movements"
                  dateFilter
                  rows={state.movements}
                  columns={[
                    { label: 'Date', value: (r) => r.date },
                    { label: 'Source', value: (r) => r.reference },
                    {
                      label: 'Product',
                      value: (r) => partyName('products', r.product),
                    },
                    { label: 'Quantity', value: (r) => r.quantity },
                  ]}
                />
              );
          }
        };

        return (
          <>
            <PageHeading
              title="Reports"
              description="All reports use the same posted documents and stock ledger."
              actions={
                <ErpButton onClick={() => window.print()}>
                  Print report
                </ErpButton>
              }
            />

            <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MetricCard
                label="Net sales (excl. tax)"
                value={money(m.revenue)}
              />
              <MetricCard
                label="Gross profit"
                value={money(m.grossProfit)}
                caption="Before operating costs / variance"
              />
              <MetricCard label="Inventory value" value={money(m.valuation)} />
              <MetricCard
                label="Customer outstanding"
                value={money(m.receivables)}
              />
            </div>

            <label className="mb-4 block max-w-xs text-xs font-semibold">
              Report
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-3 py-2 text-xs font-normal"
              >
                {reportOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            {renderReportTable()}

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Summary cards are all-time; date filters apply to the selected
              report table. Gross profit excludes operating expenses, damage
              losses and purchase price variance.
            </p>
          </>
        );
      }

      case 'users': {
        const matrixModules: ModuleKey[] = [
          'products',
          'purchases',
          'goods-receipt',
          'sales',
          'payments',
          'accounting',
          'reports',
          'settings',
        ];
        const roleRows = (Object.keys(ROLES) as RoleName[]).map((rName) => ({
          name: rName,
        }));

        return (
          <>
            <PageHeading
              title="Users & permissions"
              description="Frontend-only role simulation. No real authentication or access-control security."
            />

            <Panel title="Try a role">
              <label className="block max-w-xs text-xs font-semibold">
                Current demo role
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleName)}
                  className="mt-1.5 w-full rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#101a29] px-3 py-2 text-xs font-normal"
                >
                  {(Object.keys(ROLES) as RoleName[]).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Menus change to illustrate responsibilities. Data remains
                accessible in the browser. Sales staff should use drafts;
                production posting permissions require server enforcement.
              </p>
            </Panel>

            <ErpTable
              name="permission matrix"
              rows={roleRows}
              columns={[
                { label: 'Fictional role', value: (r) => r.name },
                ...matrixModules.map((mod) => ({
                  label: mod,
                  value: (r: { name: RoleName }) =>
                    !ROLES[r.name] || ROLES[r.name]?.includes(mod)
                      ? 'Visible'
                      : 'Hidden',
                })),
              ]}
            />
          </>
        );
      }

      case 'settings':
        return (
          <>
            <PageHeading
              title="Settings"
              description="Preferences and backup tools for fictional demonstration data."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Panel title="Company information">
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
                  {state.company.name} · FY {state.company.year ?? '2026–27'} ·
                  INR
                </p>
                <ErpButton
                  onClick={() => openModal({ kind: 'company-prefs' })}
                >
                  Edit company preferences
                </ErpButton>
              </Panel>

              <Panel title="Backup & restore">
                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                  Export or restore this browser’s demonstration records. Import
                  replaces all current demo data after validation.
                </p>
                <div className="mb-4">
                  <ErpButton
                    onClick={() =>
                      downloadFile(
                        'tradeflow-demo-backup.json',
                        JSON.stringify(state, null, 2),
                        'application/json'
                      )
                    }
                  >
                    Export backup
                  </ErpButton>
                </div>
                <label className="block text-xs font-semibold">
                  Import demonstration backup
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        ensure(
                          file.size <= 5000000,
                          'Backup exceeds 5 MB.'
                        );
                        const text = await file.text();
                        if (
                          window.confirm(
                            'Replace current demo data with this backup?'
                          )
                        ) {
                          importDemoBackup(text);
                        }
                      } catch (err) {
                        toast(`Import rejected: ${(err as Error).message}`);
                      } finally {
                        e.target.value = '';
                      }
                    }}
                    className="mt-1.5 block w-full text-xs font-normal file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand"
                  />
                </label>
              </Panel>

              <Panel title="Demo assumptions">
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  INR; whole units; fixed standard cost; configurable
                  illustrative tax per line; one receipt line per purchase bill;
                  no tax filing, actual money transfer or concurrent users.
                </p>
              </Panel>

              <Panel title="Reset demonstration">
                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                  Restore the supplied fictional company and all original
                  records. Learning progress and theme are separate.
                </p>
                <ErpButton onClick={resetDemo}>Reset demo data</ErpButton>
              </Panel>
            </div>
          </>
        );
    }
  };

  return (
    <div>
      {warning && (
        <p className="mb-4 border-l-4 border-brand bg-blue-50 dark:bg-[#21375d] p-3.5 text-xs">
          {warning}
        </p>
      )}
      {role !== 'Administrator' && (
        <div className="mb-5 rounded-md border border-slate-200 dark:border-[#2b3b50] bg-white dark:bg-[#182538] px-4 py-2.5 text-xs">
          Simulated role: <strong>{role}</strong> · Frontend visibility only
        </div>
      )}
      {renderModule()}
    </div>
  );
}
