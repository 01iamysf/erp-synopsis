import type { ErpState, RecordStatus } from '../../types/erp.ts';
import { ensure, integer, label, nextId, record } from './validation.ts';
import { move } from './inventory.ts';
import { journal, date } from './transactions.ts';

export function saveProduct(
  s: ErpState,
  input: {
    id?: string;
    name: string;
    sku: string;
    cost: number;
    price: number;
    category?: string;
    unit?: string;
    taxRate?: number;
    reorder?: number;
    opening?: number;
    hsn?: string;
    description?: string;
    status?: string;
    date?: string;
  }
): string {
  const old = input.id ? record(s.products, input.id, 'product') : null;
  const name = label(input.name);
  const sku = label(input.sku, 'SKU').toUpperCase();
  ensure(
    !s.products.some((p) => p.id !== input.id && p.sku === sku),
    'SKU must be unique.'
  );
  const cost = integer(input.cost, 'Standard cost', 1, 999999999);
  ensure(
    !old || old.cost === cost,
    'Standard cost is fixed after creation in this demo.'
  );
  const status: RecordStatus = input.status === 'Inactive' ? 'Inactive' : 'Active';
  const row = {
    id: old?.id || nextId('PR', s.products),
    name,
    sku,
    cost,
    price: integer(input.price, 'Selling price', 1, 999999999),
    category: label(input.category || 'General', 'Category'),
    unit: label(input.unit || 'pcs', 'Unit'),
    taxRate: integer(input.taxRate || 0, 'Tax percentage', 0, 100),
    reorder: integer(input.reorder || 0, 'Reorder level', 0, 100000),
    hsn: String(input.hsn || '').slice(0, 20),
    description: String(input.description || '').slice(0, 300),
    status,
  };
  if (old) {
    Object.assign(old, row);
  } else {
    const quantity = integer(input.opening || 0, 'Opening quantity', 0, 100000);
    s.products.push(row);
    if (quantity) {
      const day = date(input.date);
      move(s, row.id, quantity, 'OPEN-' + row.id, day);
      journal(
        s,
        day,
        'OPEN-' + row.id,
        'Inventory',
        'Opening equity',
        quantity * cost
      );
    }
  }
  return row.id;
}

export function saveParty(
  s: ErpState,
  input: {
    id?: string;
    name: string;
    phone?: string;
    gstin?: string;
    city?: string;
    address?: string;
    terms?: string;
    status?: string;
  },
  type: 'customers' | 'suppliers'
): string {
  ensure(['customers', 'suppliers'].includes(type), 'Invalid party type.');
  const rows = s[type];
  const old = input.id ? record(rows, input.id, 'party') : null;
  const status: RecordStatus = input.status === 'Inactive' ? 'Inactive' : 'Active';
  const row = {
    id: old?.id || nextId(type === 'customers' ? 'CU' : 'SU', rows),
    name: label(input.name),
    phone: String(input.phone || '').slice(0, 25),
    gstin: String(input.gstin || '').toUpperCase().slice(0, 20),
    city: String(input.city || '').slice(0, 90),
    address: String(input.address || '').slice(0, 200),
    terms: String(input.terms || '30 days').slice(0, 90),
    status,
  };
  if (old) Object.assign(old, row);
  else rows.push(row);
  return row.id;
}
