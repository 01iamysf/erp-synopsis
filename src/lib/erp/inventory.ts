import type { ErpState } from '../../types/erp.ts';
import { ensure } from './validation.ts';

export function onHand(state: ErpState, product: string): number {
  return state.movements.reduce(
    (total, row) => total + (row.product === product ? row.quantity : 0),
    0
  );
}

export function move(
  state: ErpState,
  product: string,
  quantity: number,
  reference: string,
  date: string
): void {
  ensure(
    onHand(state, product) + quantity >= 0,
    'Insufficient stock for this posting.'
  );
  state.movements.push({ product, quantity, reference, date });
}
