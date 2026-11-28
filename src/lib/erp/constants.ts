import type { ModuleKey, RoleName } from '@/types/erp';

export const ERP_MODULES: {
  key: ModuleKey;
  label: string;
  glyph: string;
}[] = [
  { key: 'dashboard', label: 'Dashboard', glyph: '▦' },
  { key: 'products', label: 'Products', glyph: '◇' },
  { key: 'customers', label: 'Customers', glyph: '▫' },
  { key: 'suppliers', label: 'Suppliers', glyph: '▫' },
  { key: 'purchases', label: 'Purchase orders', glyph: '▫' },
  { key: 'goods-receipt', label: 'Goods receipts', glyph: '▫' },
  { key: 'purchase-bills', label: 'Purchase bills', glyph: '▫' },
  { key: 'inventory', label: 'Inventory', glyph: '▥' },
  { key: 'quotations', label: 'Quotations', glyph: '▫' },
  { key: 'sales', label: 'Sales invoices', glyph: '▤' },
  { key: 'sales-returns', label: 'Sales returns', glyph: '▫' },
  { key: 'purchase-returns', label: 'Purchase returns', glyph: '▫' },
  { key: 'payments', label: 'Payments', glyph: '₹' },
  { key: 'accounting', label: 'Accounting', glyph: '≡' },
  { key: 'reports', label: 'Reports', glyph: '▧' },
  { key: 'users', label: 'Users & permissions', glyph: '▫' },
  { key: 'settings', label: 'Settings', glyph: '▫' },
];

export const ROLES: Record<RoleName, ModuleKey[] | null> = {
  Administrator: null,
  Owner: ['dashboard', 'reports', 'accounting', 'users'],
  Manager: null,
  'Sales Executive': [
    'dashboard',
    'products',
    'customers',
    'quotations',
    'sales',
    'sales-returns',
    'users',
  ],
  'Purchase Executive': [
    'dashboard',
    'products',
    'suppliers',
    'purchases',
    'purchase-bills',
    'purchase-returns',
    'users',
  ],
  'Warehouse Executive': [
    'dashboard',
    'products',
    'goods-receipt',
    'inventory',
    'users',
  ],
  Accountant: [
    'dashboard',
    'customers',
    'suppliers',
    'purchase-bills',
    'payments',
    'accounting',
    'reports',
    'users',
  ],
};
