export type RecordStatus = 'Active' | 'Inactive';

export interface CompanySettings {
  name: string;
  year?: string;
  currency?: string;
  invoicePrefix?: string;
  notifications?: boolean;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  cost: number;
  price: number;
  category: string;
  unit: string;
  taxRate: number;
  reorder: number;
  hsn: string;
  description: string;
  status: RecordStatus;
}

export interface Party {
  id: string;
  name: string;
  phone: string;
  gstin: string;
  city: string;
  address: string;
  terms: string;
  status: RecordStatus;
}

export interface DocumentLine {
  product: string;
  quantity: number;
  rate: number;
  cost: number;
  discount: number;
  taxRate: number;
  base: number;
  tax: number;
  total: number;
}

export interface DocumentLineInput {
  product: string;
  quantity: number;
  rate?: number;
  discount?: number;
  taxRate?: number;
}

export interface PurchaseOrder {
  id: string;
  date: string;
  supplier: string;
  reference: string;
  terms: string;
  items: DocumentLine[];
  base: number;
  tax: number;
  total: number;
}

export interface GoodsReceipt {
  id: string;
  date: string;
  order: string;
  supplier: string;
  product: string;
  quantity: number;
  cost: number;
  base: number;
  tax: number;
  total: number;
}

export interface PurchaseBill extends GoodsReceipt {
  receipt: string;
  reference: string;
}

export type QuoteStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
export type InvoiceStatus = 'Draft' | 'Posted';

export interface SalesDocument {
  id: string;
  date: string;
  due: string;
  customer: string;
  items: DocumentLine[];
  base: number;
  tax: number;
  total: number;
  posted: boolean;
  status: string;
  quote: string | null;
}

export type PaymentDirection =
  | 'receipt'
  | 'disbursement'
  | 'customer-refund'
  | 'supplier-refund';

export type PaymentMode = 'Cash' | 'Bank transfer' | 'UPI';

export interface Payment {
  id: string;
  date: string;
  reference: string;
  party: string;
  amount: number;
  direction: PaymentDirection;
  refund: boolean;
  mode: PaymentMode;
  notes: string;
}

export type ReturnCondition = 'Good' | 'Damaged';

export interface ReturnNote {
  id: string;
  date: string;
  reference: string;
  product: string;
  quantity: number;
  base: number;
  tax: number;
  total: number;
  condition: ReturnCondition;
  reason: string;
}

export interface StockMovement {
  product: string;
  quantity: number;
  reference: string;
  date: string;
}

export interface JournalEntry {
  date: string;
  reference: string;
  debit: string;
  credit: string;
  amount: number;
}

export interface StockAdjustment {
  id: string;
  date: string;
  product: string;
  quantity: number;
  reason: string;
}

export interface ActivityEntry {
  id: string;
  date: string;
  label: string;
  reference: string;
}

export interface ErpState {
  version: number;
  company: CompanySettings;
  products: Product[];
  customers: Party[];
  suppliers: Party[];
  orders: PurchaseOrder[];
  receipts: GoodsReceipt[];
  bills: PurchaseBill[];
  quotes: SalesDocument[];
  invoices: SalesDocument[];
  payments: Payment[];
  salesReturns: ReturnNote[];
  purchaseReturns: ReturnNote[];
  movements: StockMovement[];
  journal: JournalEntry[];
  adjustments: StockAdjustment[];
  activity: ActivityEntry[];
}

export interface AccountBalance {
  name: string;
  debit: number;
  credit: number;
}

export interface InventoryRow extends Product {
  stock: number;
  value: number;
}

export interface SummaryMetrics {
  today: number;
  month: number;
  revenue: number;
  purchases: number;
  received: number;
  receivables: number;
  payables: number;
  valuation: number;
  low: number;
  grossProfit: number;
  stock: number;
}

export type RoleName =
  | 'Administrator'
  | 'Owner'
  | 'Manager'
  | 'Sales Executive'
  | 'Purchase Executive'
  | 'Warehouse Executive'
  | 'Accountant';

export type ModuleKey =
  | 'dashboard'
  | 'products'
  | 'customers'
  | 'suppliers'
  | 'purchases'
  | 'goods-receipt'
  | 'purchase-bills'
  | 'inventory'
  | 'quotations'
  | 'sales'
  | 'sales-returns'
  | 'purchase-returns'
  | 'payments'
  | 'accounting'
  | 'reports'
  | 'users'
  | 'settings';
