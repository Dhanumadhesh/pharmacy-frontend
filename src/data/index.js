// All demo records. Dates are generated relative to "today" so the demo never goes stale.
import { medicines } from './medicines.js';
import { addDays, toDateKey } from '../utils/format.js';
import { allocateFEFO, lineTotal, isExpired } from '../utils/inventory.js';

let seed = 42;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
const inDays = (n) => toDateKey(addDays(n));

const suppliers = [
  ['Deccan Medical Distributors', 'Ramesh Iyer', 'Hyderabad', 'Active'],
  ['Konkan Pharma Wholesale', 'Sneha Patil', 'Mumbai', 'Active'],
  ['Gangetic Healthcare Supply', 'Amit Verma', 'Lucknow', 'Active'],
  ['Coromandel Drug House', 'Lakshmi Narayan', 'Chennai', 'Active'],
  ['Aravalli Surgicals', 'Vikram Rathore', 'Jaipur', 'Inactive'],
  ['Eastern Lifeline Agencies', 'Debjani Sen', 'Kolkata', 'Active'],
].map(([name, contact, city, status], i) => ({
  id: `sup-${i + 1}`, name, contact, city, status,
  phone: `98${String(45012300 + i * 7919).slice(0, 8)}`,
  email: `orders@supplier${i + 1}.example`,
  gstin: `27ABCDE${1230 + i}F1Z${i}`,
}));

// Stock scenarios per medicine index so every status appears in the demo.
const scenarios = {
  1: [[-20, 18], [45, 40], [400, 150]],
  3: [[22, 14], [210, 18]],
  4: [[-5, 12]],
  6: [[55, 90], [300, 260]],
  9: [[18, 25], [75, 30]],
  12: [[-48, 9], [150, 22]],
  15: [[28, 8], [330, 6]],
  16: [],
  20: [[84, 11], [260, 9]],
  22: [[-2, 4], [120, 5]],
};
let batchNo = 0;
const batches = medicines.flatMap((m, i) => {
  const plan = scenarios[i] ?? [[int(100, 260), int(m.reorderLevel, m.reorderLevel * 2)], [int(300, 700), int(m.reorderLevel, m.reorderLevel * 2)]];
  return plan.map(([days, quantity]) => {
    batchNo += 1;
    return {
      id: `bat-${batchNo}`,
      batchNo: `${m.genericName.slice(0, 3).toUpperCase()}${2400 + batchNo}`,
      medicineId: m.id,
      supplierId: suppliers[(i + batchNo) % 4].id,
      mfgDate: inDays(days - 720),
      expiryDate: inDays(days),
      quantity,
      purchasePrice: Math.round(m.mrp * 0.68 * 100) / 100,
      sellingPrice: m.mrp,
      rack: `${'ABCD'[i % 4]}-${(i % 6) + 1}`,
    };
  });
});

const employees = [
  ['Priya Sharma', 'ADMIN', 'Owner & Pharmacist', 'Full day', 'Active'],
  ['Arjun Mehta', 'STAFF', 'Pharmacist', 'Morning', 'Active'],
  ['Fatima Shaikh', 'STAFF', 'Pharmacist', 'Evening', 'Active'],
  ['Rahul Nair', 'STAFF', 'Billing Assistant', 'Morning', 'Active'],
  ['Kavya Reddy', 'STAFF', 'Store Assistant', 'Evening', 'Active'],
  ['Sanjay Gupta', 'STAFF', 'Billing Assistant', 'Night', 'Inactive'],
].map(([name, role, designation, shift, status], i) => ({
  id: `emp-${i + 1}`, name, role, designation, shift, status,
  email: `${name.split(' ')[0].toLowerCase()}@greenleaf.example`,
  phone: `98765${String(43210 + i * 111)}`,
  address: 'Pune, Maharashtra',
  joinedOn: inDays(-900 + i * 120),
}));

const customers = ['Walk-in customer', 'Walk-in customer', 'Walk-in customer', 'Meera Joshi', 'Imran Khan', 'Anil Deshpande', 'Rosy Thomas'];
const sellers = employees.filter((e) => e.role === 'STAFF' && e.status === 'Active');
const inStock = medicines.filter((m) => batches.some((b) => b.medicineId === m.id && b.quantity > 0 && !isExpired(b)));

const now = new Date();
const stamps = [];
for (let day = 29; day >= 0; day -= 1) {
  const count = day === 0 ? 9 : int(5, 12);
  for (let n = 0; n < count; n += 1) {
    const at = addDays(-day);
    if (day === 0) {
      // Today's sales fall between midnight and now, never in the future.
      const midnight = new Date(now).setHours(0, 0, 0, 0);
      at.setTime(midnight + (now - midnight) * ((n + 1) / (count + 1)));
    } else at.setHours(int(9, 20), int(0, 59), 0, 0);
    stamps.push(at);
  }
}
stamps.sort((a, b) => a - b);

const sales = stamps.map((at, i) => {
  const chosen = [...new Set(Array.from({ length: int(1, 3) }, () => pick(inStock)))];
  const items = chosen.flatMap((m) => {
    const qty = ['Tablet', 'Capsule'].includes(m.form) ? int(1, 3) * 10 : int(1, 2);
    const result = allocateFEFO(batches, m.id, Math.min(qty, 4 + int(0, 26)));
    // Historic lines reference current batches without changing present stock.
    return result.lines.map((l) => ({ ...l, medicineId: m.id, name: m.name }));
  });
  // The signed-in demo staff member (emp-2) gets a larger share of sales.
  const seller = rand() < 0.45 ? sellers[0] : pick(sellers);
  return {
    id: `sale-${i + 1}`,
    invoiceNo: `INV-${String(10231 + i)}`,
    date: at.toISOString(),
    customer: pick(customers),
    paymentMethod: pick(['Cash', 'Cash', 'UPI', 'UPI', 'Card']),
    staffId: seller.id,
    staffName: seller.name,
    items,
    total: lineTotal(items),
  };
}).filter((s) => s.items.length);

const purchases = Array.from({ length: 26 }, (_, i) => {
  const daysAgo = i < 2 ? 0 : (i - 1) * 2;
  const m = medicines[(i * 5) % medicines.length];
  const quantity = int(5, 20) * 10;
  const unitCost = Math.round(m.mrp * 0.68 * 100) / 100;
  return {
    id: `pur-${i + 1}`,
    orderNo: `PO-${5126 - i}`,
    date: inDays(-daysAgo),
    supplierId: suppliers[i % 4].id,
    medicineId: m.id,
    quantity,
    unitCost,
    total: Math.round(quantity * unitCost * 100) / 100,
    status: i === 0 || i === 3 ? 'Ordered' : 'Received',
  };
});

const adjustments = [
  { id: 'adj-1', date: inDays(-3), batchId: 'bat-6', type: 'Damaged', change: -4, reason: 'Strip damaged in storage', by: 'Priya Sharma' },
  { id: 'adj-2', date: inDays(-9), batchId: 'bat-2', type: 'Count correction', change: 6, reason: 'Monthly physical count', by: 'Priya Sharma' },
];

const auditLogs = [
  [0, 'Priya Sharma', 'Signed in', 'Auth', 'Demo session'],
  [0, 'Arjun Mehta', 'Created invoice', 'Sales', sales.at(-1).invoiceNo],
  [0, 'Priya Sharma', 'Raised purchase order', 'Purchases', purchases[0].orderNo],
  [1, 'Fatima Shaikh', 'Updated profile', 'Profile', 'Phone number'],
  [3, 'Priya Sharma', 'Adjusted stock', 'Inventory', '-4 units (Damaged)'],
  [5, 'Priya Sharma', 'Edited medicine', 'Catalogue', 'Telmiva 40 reorder level'],
  [9, 'Priya Sharma', 'Adjusted stock', 'Inventory', '+6 units (Count correction)'],
  [12, 'Priya Sharma', 'Deactivated employee', 'Employees', 'Sanjay Gupta'],
].map(([d, user, action, module, details], i) => ({
  id: `log-${i + 1}`,
  date: new Date(d === 0 ? now - (i + 1) * 60000 * 7 : addDays(-d)).toISOString(),
  user, action, module, details,
}));

const settings = {
  pharmacyName: 'GreenLeaf Pharmacy',
  licenseNo: 'MH-PZ1-204518',
  gstin: '27AAGCG1234K1Z5',
  phone: '9876501234',
  email: 'hello@greenleaf.example',
  address: '14 Karve Road, Pune 411004',
  gstRate: 12,
  expiringSoonDays: 90,
  invoiceFooter: 'Thank you. Medicines once sold are returnable only as per store policy.',
};

export const seedData = { medicines, batches, suppliers, purchases, sales, employees, adjustments, auditLogs, settings, readNotifications: [] };
