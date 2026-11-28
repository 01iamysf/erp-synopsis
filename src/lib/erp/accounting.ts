import type { AccountBalance, ErpState } from '../../types/erp.ts';
import { integer } from './validation.ts';

export function entry(
  state: ErpState,
  date: string,
  reference: string,
  debit: string,
  credit: string,
  amount: number
): void {
  integer(amount, 'Entry in paise', 1, 999999999999);
  state.journal.push({ date, reference, debit, credit, amount });
}

export function trialBalance(state: ErpState): AccountBalance[] {
  const accounts = new Map<string, AccountBalance>();
  for (const line of state.journal) {
    for (const side of ['debit', 'credit'] as const) {
      const name = line[side];
      const balance = accounts.get(name) || { name, debit: 0, credit: 0 };
      balance[side] += line.amount;
      accounts.set(name, balance);
    }
  }
  return Array.from(accounts.values());
}
