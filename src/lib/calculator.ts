export interface RevenueInput {
  customers: number;
  price: number;
  newCustomers: number;
  setup: number;
  expenses: number;
}

export interface RevenueOutput {
  mrr: number;
  arr: number;
  setupRevenue: number;
  total: number;
  remaining: number;
}

export function calculateRevenue({
  customers,
  price,
  newCustomers,
  setup,
  expenses,
}: RevenueInput): RevenueOutput {
  const mrr = customers * price;
  const arr = customers * price * 12;
  const setupRevenue = newCustomers * setup;
  const total = mrr + setupRevenue;
  const remaining = total - expenses;
  return { mrr, arr, setupRevenue, total, remaining };
}
