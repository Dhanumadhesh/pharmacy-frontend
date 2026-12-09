import { batchStatus, daysUntil } from './inventory.js';

export function buildNotifications(summaries, batches, soonDays) {
  const names = Object.fromEntries(summaries.map((m) => [m.id, m.name]));
  const list = [];
  for (const b of batches) {
    const status = batchStatus(b, soonDays);
    if (status === 'expired')
      list.push({ id: `exp-${b.id}`, type: 'Expired', tone: 'danger', title: `${names[b.medicineId]} batch ${b.batchNo} has expired`, text: `${b.quantity} units in rack ${b.rack} must be removed from sale.` });
    else if (status === 'expiring' && daysUntil(b.expiryDate) <= 30)
      list.push({ id: `soon-${b.id}`, type: 'Expiring', tone: 'warning', title: `${names[b.medicineId]} batch ${b.batchNo} expires in ${daysUntil(b.expiryDate)} days`, text: `${b.quantity} units. Sell first (FEFO) or return to supplier.` });
  }
  for (const m of summaries) {
    if (m.stockStatus !== 'in')
      list.push({ id: `low-${m.id}`, type: 'Low stock', tone: m.stockStatus === 'out' ? 'danger' : 'warning', title: `${m.name} is ${m.stockStatus === 'out' ? 'out of stock' : 'running low'}`, text: `${m.stock} sellable units; reorder level ${m.reorderLevel}.` });
  }
  return list.sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'danger' ? -1 : 1));
}
