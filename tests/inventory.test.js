import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateFEFO, batchStatus, expiringWithin, summariseMedicines } from '../src/utils/inventory.js';

const today = '2026-06-15';
const b = (id, expiryDate, quantity) => ({ id, batchNo: id, medicineId: 'm', expiryDate, quantity, sellingPrice: 10 });
const batches = [b('late', '2027-01-01', 10), b('old', '2026-06-01', 50), b('today', today, 5), b('soon', '2026-07-01', 4)];

test('FEFO takes the earliest valid expiry first and spills over', () => {
  const r = allocateFEFO(batches, 'm', 6, today);
  assert.deepEqual(r.lines.map((l) => [l.batchId, l.quantity]), [['soon', 4], ['late', 2]]);
});
test('expired and expiring-today stock is never allocated', () => {
  const r = allocateFEFO(batches, 'm', 15, today);
  assert.equal(r.ok, false);
  assert.match(r.error, /only 14/);
  assert.match(allocateFEFO([batches[1]], 'm', 1, today).error, /expired/i);
});
test('rejects non-positive and fractional quantities', () => {
  for (const q of [0, -1, 1.5]) assert.equal(allocateFEFO(batches, 'm', q, today).ok, false);
});
test('statuses and expiry windows', () => {
  assert.equal(batchStatus(batches[2], 90, today), 'expired');
  assert.equal(batchStatus(batches[3], 90, today), 'expiring');
  assert.equal(batchStatus(batches[0], 90, today), 'available');
  assert.equal(expiringWithin(batches, 30, today), 1);
});
test('inactive batches and medicines do not count as sellable stock', () => {
  const inactiveBatch = { ...b('inactive', '2027-01-01', 10), status: 'Inactive' };
  assert.equal(batchStatus(inactiveBatch, 90, today), 'inactive');
  assert.equal(allocateFEFO([inactiveBatch], 'm', 1, today).ok, false);
  const [summary] = summariseMedicines([{ id: 'm', status: 'Inactive', reorderLevel: 1 }], [batches[0]], 90, today);
  assert.equal(summary.stock, 0);
});
