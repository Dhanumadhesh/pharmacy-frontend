// Pure business rules. The backend must enforce the same rules again later.
import { toDateKey } from './format.js';

const DAY = 86400000;
export const daysUntil = (expiry, today = toDateKey()) =>
  Math.round((Date.parse(`${expiry}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY);

/** A batch counts as expired on its expiry date (conservative). */
export const isExpired = (batch, today) => daysUntil(batch.expiryDate, today) <= 0;

export function batchStatus(batch, soonDays = 90, today) {
  if (batch.status === 'Inactive' || batch.status === 'INACTIVE') return 'inactive';
  if (batch.quantity <= 0) return 'depleted';
  if (isExpired(batch, today)) return 'expired';
  return daysUntil(batch.expiryDate, today) <= soonDays ? 'expiring' : 'available';
}

/** Non-expired batches with stock, earliest expiry first (FEFO order). */
export const sellableBatches = (batches, medicineId, today) =>
  batches
    .filter((b) => b.medicineId === medicineId && b.status !== 'Inactive' && b.status !== 'INACTIVE' && b.quantity > 0 && !isExpired(b, today))
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate) || a.batchNo.localeCompare(b.batchNo));

export const sellableQty = (batches, medicineId, today) =>
  sellableBatches(batches, medicineId, today).reduce((sum, b) => sum + b.quantity, 0);

/** Split a requested quantity across batches, earliest expiry first. */
export function allocateFEFO(batches, medicineId, qty, today) {
  if (!Number.isInteger(qty) || qty <= 0) return { ok: false, error: 'Quantity must be a whole number above zero.', lines: [] };
  const available = sellableQty(batches, medicineId, today);
  if (qty > available) {
    const hasExpired = batches.some((b) => b.medicineId === medicineId && b.quantity > 0 && isExpired(b, today));
    const error =
      available === 0
        ? hasExpired ? 'Only expired stock remains. Expired medicines cannot be sold.' : 'This medicine is out of stock.'
        : `Insufficient stock: only ${available} sellable unit(s) available.`;
    return { ok: false, error, lines: [] };
  }
  let remaining = qty;
  const lines = [];
  for (const b of sellableBatches(batches, medicineId, today)) {
    if (!remaining) break;
    const take = Math.min(remaining, b.quantity);
    lines.push({ batchId: b.id, batchNo: b.batchNo, expiryDate: b.expiryDate, quantity: take, unitPrice: b.sellingPrice });
    remaining -= take;
  }
  return { ok: true, lines };
}

export const lineTotal = (lines) => Math.round(lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0) * 100) / 100;

/** One summary row per medicine, used by dashboards, lists and alerts. */
export function summariseMedicines(medicines, batches, soonDays = 90, today) {
  return medicines.map((m) => {
    const own = batches.filter((b) => b.medicineId === m.id && b.quantity > 0);
    const sellable = m.status === 'Inactive' || m.status === 'INACTIVE' ? [] : sellableBatches(batches, m.id, today);
    const stock = sellable.reduce((s, b) => s + b.quantity, 0);
    const expiredQty = own.filter((b) => isExpired(b, today)).reduce((s, b) => s + b.quantity, 0);
    const next = sellable[0];
    return {
      ...m,
      stock,
      expiredQty,
      nextExpiry: next?.expiryDate ?? null,
      price: next?.sellingPrice ?? m.mrp,
      stockStatus: stock === 0 ? 'out' : stock <= m.reorderLevel ? 'low' : 'in',
      expiringSoon: sellable.some((b) => daysUntil(b.expiryDate, today) <= soonDays),
    };
  });
}

/** Number of distinct medicines with sellable stock expiring within `days`. */
export const expiringWithin = (batches, days, today) =>
  new Set(
    batches.filter((b) => b.status !== 'Inactive' && b.status !== 'INACTIVE' && b.quantity > 0 && !isExpired(b, today) && daysUntil(b.expiryDate, today) <= days).map((b) => b.medicineId),
  ).size;
