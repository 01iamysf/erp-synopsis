export function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export function label(value: unknown, field = 'Name'): string {
  ensure(
    typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 90,
    field + ' must contain 1 to 90 characters.'
  );
  return value.trim();
}

export function integer(
  value: unknown,
  field: string,
  minimum = 1,
  maximum = 1000000
): number {
  ensure(
    typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value >= minimum &&
      value <= maximum,
    field + ' must be a whole number between ' + minimum + ' and ' + maximum + '.'
  );
  return value;
}

export function paise(value: unknown): number {
  const amount = String(value).trim();
  ensure(
    /^\d{1,7}(\.\d{1,2})?$/.test(amount),
    'Enter a positive amount with up to two decimal places.'
  );
  const [rupees, fraction = ''] = amount.split('.');
  return integer(
    Number(rupees) * 100 + Number(fraction.padEnd(2, '0')),
    'Paise',
    1,
    999999999
  );
}

export function record<T extends { id: string }>(
  rows: T[],
  id: string | undefined,
  title: string
): T {
  const row = rows.find((item) => item.id === id);
  ensure(row, 'Select a valid ' + title + '.');
  return row;
}

export function nextId(prefix: string, rows: unknown[]): string {
  return prefix + '-' + String(rows.length + 1).padStart(3, '0');
}

export function lineTotal(quantity: number, price: number): number {
  return integer(quantity * price, 'Line total in paise', 1, 999999999999);
}
