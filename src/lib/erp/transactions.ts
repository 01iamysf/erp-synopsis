import type {
  DocumentLine,
  DocumentLineInput,
  ErpState,
  PaymentDirection,
  PaymentMode,
  PurchaseBill,
  ReturnCondition,
  SalesDocument,
} from '../../types/erp.ts';
import { ensure, integer, record, nextId } from './validation.ts';
import { move, onHand } from './inventory.ts';
import { entry } from './accounting.ts';

export const sum = <T>(rows: T[], key: keyof T): number =>
  rows.reduce((n, row) => n + Number(row[key] || 0), 0);

export const journal = (
  s: ErpState,
  dateStr: string,
  ref: string,
  debit: string,
  credit: string,
  amount: number
): void => {
  if (amount > 0) entry(s, dateStr, ref, debit, credit, amount);
  if (amount < 0) entry(s, dateStr, ref, credit, debit, -amount);
};

export function date(value: unknown): string {
  ensure(
    typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value,
    'Enter a valid date.'
  );
  return value;
}

export function lines(
  s: ErpState,
  inputs: DocumentLineInput[],
  purchase = false
): DocumentLine[] {
  ensure(
    Array.isArray(inputs) && inputs.length > 0 && inputs.length <= 30,
    'Add 1 to 30 items.'
  );
  const seen = new Set<string>();
  return inputs.map((input) => {
    const product = record(s.products, input.product, 'product');
    ensure(
      product.status !== 'Inactive',
      'Inactive products cannot be used in new documents.'
    );
    ensure(!seen.has(product.id), 'Combine repeated products into one line.');
    seen.add(product.id);
    const quantity = integer(input.quantity, 'Quantity', 1, 100000);
    const rate = integer(
      input.rate ?? (purchase ? product.cost : product.price),
      'Rate',
      1,
      999999999
    );
    const gross = integer(quantity * rate, 'Line amount', 1, 999999999999);
    const discount = integer(input.discount ?? 0, 'Line discount', 0, gross - 1);
    const taxRate = integer(
      input.taxRate ?? product.taxRate ?? 0,
      'Illustrative tax percentage',
      0,
      100
    );
    const base = gross - discount;
    const tax = Math.round((base * taxRate) / 100);
    return {
      product: product.id,
      quantity,
      rate,
      cost: product.cost,
      discount,
      taxRate,
      base,
      tax,
      total: base + tax,
    };
  });
}

export function totals(items: DocumentLine[]): {
  base: number;
  tax: number;
  total: number;
} {
  return {
    base: sum(items, 'base'),
    tax: sum(items, 'tax'),
    total: sum(items, 'total'),
  };
}

export function createOrder(
  s: ErpState,
  input: {
    supplier: string;
    date: string;
    reference?: string;
    terms?: string;
    items: DocumentLineInput[];
  }
): string {
  record(s.suppliers, input.supplier, 'supplier');
  const items = lines(s, input.items, true);
  const row = {
    id: nextId('PO', s.orders),
    date: date(input.date),
    supplier: input.supplier,
    reference: String(input.reference || '').slice(0, 90),
    terms: String(input.terms || '30 days').slice(0, 90),
    items,
    ...totals(items),
  };
  s.orders.push(row);
  return row.id;
}

export function receiveGoods(
  s: ErpState,
  input: {
    order: string;
    product: string;
    quantity: number;
    date: string;
  }
): string {
  const order = record(s.orders, input.order, 'purchase order');
  const original = record(
    order.items.map((l) => ({ ...l, id: l.product })),
    input.product,
    'order line'
  );
  const received = s.receipts
    .filter((r) => r.order === order.id && r.product === original.product)
    .reduce((n, r) => n + r.quantity, 0);
  const quantity = integer(
    input.quantity,
    'Accepted quantity',
    1,
    original.quantity - received
  );
  const id = nextId('GRN', s.receipts);
  const day = date(input.date);
  const share = (key: 'base' | 'tax') =>
    Math.round((original[key] * (received + quantity)) / original.quantity) -
    Math.round((original[key] * received) / original.quantity);
  const base = share('base');
  const tax = share('tax');
  const row = {
    id,
    date: day,
    order: order.id,
    supplier: order.supplier,
    product: original.product,
    quantity,
    cost: original.cost,
    base,
    tax,
    total: base + tax,
  };
  s.receipts.push(row);
  move(s, row.product, quantity, id, day);
  journal(
    s,
    day,
    id,
    'Inventory',
    'Goods received not invoiced',
    quantity * row.cost
  );
  return id;
}

export function recordBill(
  s: ErpState,
  input: {
    receipt: string;
    date: string;
    reference?: string;
  }
): string {
  const receipt = record(s.receipts, input.receipt, 'goods receipt');
  ensure(
    !s.bills.some((b) => b.receipt === receipt.id),
    'A bill already exists for this receipt.'
  );
  const id = nextId('BILL', s.bills);
  const day = date(input.date);
  s.bills.push({
    ...receipt,
    id,
    receipt: receipt.id,
    date: day,
    reference: String(input.reference || '').slice(0, 90),
  });
  const cost = receipt.quantity * receipt.cost;
  journal(s, day, id, 'Goods received not invoiced', 'Trade payables', cost);
  journal(s, day, id, 'Purchase price variance', 'Trade payables', receipt.base - cost);
  journal(s, day, id, 'Input tax (illustrative)', 'Trade payables', receipt.tax);
  return id;
}

export function createSale(
  s: ErpState,
  input: {
    customer: string;
    date: string;
    due?: string;
    items: DocumentLineInput[];
  },
  quotation = false
): string {
  record(s.customers, input.customer, 'customer');
  const items = lines(s, input.items);
  const rows = quotation ? s.quotes : s.invoices;
  const row: SalesDocument = {
    id: nextId(quotation ? 'QT' : 'INV', rows),
    date: date(input.date),
    due: date(input.due || input.date),
    customer: input.customer,
    items,
    ...totals(items),
    posted: false,
    status: 'Draft',
    quote: null,
  };
  ensure(
    row.due >= row.date,
    'Due or validity date cannot precede the document date.'
  );
  rows.push(row);
  return row.id;
}

export function postInvoice(s: ErpState, input: { invoice: string }): void {
  const invoice = record(s.invoices, input.invoice, 'invoice');
  ensure(!invoice.posted, 'This invoice has already been posted.');
  for (const line of invoice.items) {
    ensure(
      onHand(s, line.product) >= line.quantity,
      'Insufficient stock. Receive goods before posting.'
    );
  }
  const day = invoice.date;
  for (const line of invoice.items) {
    move(s, line.product, -line.quantity, invoice.id, day);
    journal(
      s,
      day,
      invoice.id,
      'Cost of goods sold',
      'Inventory',
      line.quantity * line.cost
    );
  }
  journal(s, day, invoice.id, 'Trade receivables', 'Sales', invoice.base);
  journal(
    s,
    day,
    invoice.id,
    'Trade receivables',
    'Output tax (illustrative)',
    invoice.tax
  );
  invoice.posted = true;
  invoice.status = 'Posted';
}

export function convertQuote(
  s: ErpState,
  input: { quote: string; date: string }
): string {
  const quote = record(s.quotes, input.quote, 'quotation');
  ensure(
    !['Rejected', 'Expired'].includes(quote.status),
    'Rejected or expired quotations cannot be converted.'
  );
  ensure(
    !s.invoices.some((i) => i.quote === quote.id),
    'This quotation has already been converted.'
  );
  const day = date(input.date);
  ensure(
    day <= quote.due,
    'Quotation has expired. Create a new quotation.'
  );
  const id = nextId('INV', s.invoices);
  s.invoices.push({
    ...structuredClone(quote),
    id,
    date: day,
    due: day,
    quote: quote.id,
    posted: false,
    status: 'Draft',
  });
  quote.status = 'Accepted';
  return id;
}

export function balance(
  s: ErpState,
  doc: SalesDocument | PurchaseBill,
  incoming = true
): number {
  const returns = incoming ? s.salesReturns : s.purchaseReturns;
  const credits = returns
    .filter((r) => r.reference === doc.id)
    .reduce((n, r) => n + r.total, 0);
  const payments = s.payments
    .filter((p) => p.reference === doc.id)
    .reduce((n, p) => n + (p.refund ? -p.amount : p.amount), 0);
  return doc.total - credits - payments;
}

export function recordPayment(
  s: ErpState,
  input: {
    direction: PaymentDirection;
    reference: string;
    amount: number;
    date: string;
    mode: PaymentMode;
    notes?: string;
  }
): string {
  ensure(
    ['receipt', 'disbursement', 'customer-refund', 'supplier-refund'].includes(
      input.direction
    ),
    'Choose a valid payment direction.'
  );
  const incoming = ['receipt', 'customer-refund'].includes(input.direction);
  const refund = input.direction.endsWith('refund');
  const doc = incoming
    ? record(s.invoices, input.reference, 'posted document')
    : record(s.bills, input.reference, 'posted document');
  ensure(!incoming || (doc as SalesDocument).posted, 'Post the invoice first.');
  const amount = integer(input.amount, 'Payment amount', 1, 999999999999);
  const available = balance(s, doc, incoming) * (refund ? -1 : 1);
  ensure(
    amount <= available,
    refund
      ? 'Refund exceeds the available credit balance.'
      : 'Payment exceeds the outstanding balance. Advances are not supported.'
  );
  const id = nextId('PAY', s.payments);
  const day = date(input.date);
  ensure(day >= doc.date, 'Payment date cannot precede the document.');
  ensure(
    ['Cash', 'Bank transfer', 'UPI'].includes(input.mode),
    'Choose a payment mode.'
  );
  s.payments.push({
    id,
    date: day,
    reference: doc.id,
    party: incoming ? (doc as SalesDocument).customer : (doc as PurchaseBill).supplier,
    amount,
    direction: input.direction,
    refund,
    mode: input.mode,
    notes: String(input.notes || '').slice(0, 200),
  });
  const cash = input.mode === 'Cash' ? 'Cash' : 'Bank';
  const debit = incoming ? cash : 'Trade payables';
  const credit = incoming ? 'Trade receivables' : cash;
  journal(s, day, id, debit, credit, refund ? -amount : amount);
  return id;
}

export function createReturn(
  s: ErpState,
  input: {
    reference: string;
    product: string;
    quantity: number;
    condition: ReturnCondition;
    reason: string;
    date: string;
  },
  incoming = true
): string {
  const doc = incoming
    ? record(s.invoices, input.reference, 'original document')
    : record(s.bills, input.reference, 'original document');
  ensure(
    !incoming || (doc as SalesDocument).posted,
    'Only posted invoices can be returned.'
  );
  const line = incoming
    ? record(
        (doc as SalesDocument).items.map((l) => ({ ...l, id: l.product })),
        input.product,
        'original product'
      )
    : (doc as PurchaseBill);
  ensure(line.product === input.product, 'Product does not belong to this bill.');
  const rows = incoming ? s.salesReturns : s.purchaseReturns;
  const returned = rows
    .filter((r) => r.reference === doc.id && r.product === line.product)
    .reduce((n, r) => n + r.quantity, 0);
  const quantity = integer(
    input.quantity,
    'Return quantity',
    1,
    line.quantity - returned
  );
  ensure(
    ['Good', 'Damaged'].includes(input.condition),
    'Choose the returned item condition.'
  );
  ensure(String(input.reason || '').trim().length > 0, 'Enter a return reason.');
  const id = nextId(incoming ? 'CN' : 'DN', rows);
  const day = date(input.date);
  ensure(day >= doc.date, 'Return date cannot precede the original document.');
  const share = (key: 'base' | 'tax') =>
    Math.round((line[key] * (returned + quantity)) / line.quantity) -
    Math.round((line[key] * returned) / line.quantity);
  const base = share('base');
  const tax = share('tax');
  const cost = quantity * line.cost;
  if (incoming) {
    const accepted = input.condition === 'Good';
    move(s, line.product, accepted ? quantity : 0, id, day);
    journal(s, day, id, 'Sales returns', 'Trade receivables', base);
    journal(s, day, id, 'Output tax (illustrative)', 'Trade receivables', tax);
    journal(
      s,
      day,
      id,
      accepted ? 'Inventory' : 'Damage loss',
      'Cost of goods sold',
      cost
    );
  } else {
    move(s, line.product, -quantity, id, day);
    journal(s, day, id, 'Trade payables', 'Inventory', cost);
    journal(s, day, id, 'Trade payables', 'Purchase price variance', base - cost);
    journal(s, day, id, 'Trade payables', 'Input tax (illustrative)', tax);
  }
  rows.push({
    id,
    date: day,
    reference: doc.id,
    product: line.product,
    quantity,
    base,
    tax,
    total: base + tax,
    condition: input.condition,
    reason: String(input.reason).slice(0, 200),
  });
  return id;
}

export function adjustStock(
  s: ErpState,
  input: {
    product: string;
    quantity: number;
    date: string;
    reason: string;
  }
): string {
  const product = record(s.products, input.product, 'product');
  const quantity = integer(
    input.quantity,
    'Adjustment quantity',
    -100000,
    100000
  );
  ensure(quantity !== 0, 'Adjustment must change stock.');
  ensure(String(input.reason || '').trim().length > 0, 'A reason is required.');
  const id = nextId('ADJ', s.adjustments);
  const day = date(input.date);
  move(s, product.id, quantity, id, day);
  s.adjustments.push({
    id,
    date: day,
    product: product.id,
    quantity,
    reason: String(input.reason).slice(0, 200),
  });
  journal(s, day, id, 'Inventory', 'Stock adjustments', quantity * product.cost);
  return id;
}
