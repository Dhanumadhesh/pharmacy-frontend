import { addDays, toDateKey } from './format.js';
import { daysUntil } from './inventory.js';

const sum = (list, fn) => list.reduce((s, x) => s + fn(x), 0);

export function dailyTotals(sales, purchases, days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const d = addDays(i - days + 1);
    const key = toDateKey(d);
    return {
      key,
      name: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      sales: Math.round(sum(sales.filter((s) => toDateKey(s.date) === key), (s) => s.total)),
      purchases: Math.round(sum(purchases.filter((p) => p.date === key && p.status !== 'Cancelled'), (p) => p.total)),
    };
  });
}

export function expiryBuckets(batches) {
  const defs = [['Expired', -Infinity, 0], ['0–30 days', 0, 30], ['31–60 days', 30, 60], ['61–90 days', 60, 90]];
  return defs.map(([name, min, max]) => {
    const list = batches.filter((b) => b.quantity > 0 && daysUntil(b.expiryDate) > min && daysUntil(b.expiryDate) <= max);
    return { name, batches: list.length, units: sum(list, (b) => b.quantity), value: Math.round(sum(list, (b) => b.quantity * b.purchasePrice)) };
  });
}

export function todaySummary(sales, purchases) {
  const today = toDateKey();
  const s = sales.filter((x) => toDateKey(x.date) === today);
  const p = purchases.filter((x) => x.date === today && x.status !== 'Cancelled');
  return { salesCount: s.length, salesAmount: sum(s, (x) => x.total), purchaseCount: p.length, purchaseAmount: sum(p, (x) => x.total) };
}
export { sum };
