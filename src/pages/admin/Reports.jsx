import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import BarsChart from '../../components/dashboard/Charts.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { dailyTotals, sum } from '../../utils/analytics.js';
import { downloadCsv } from '../../utils/csv.js';
import { addDays, formatMoney, formatMoneyShort, toDateKey } from '../../utils/format.js';

export default function Reports() {
  const { sales, purchases, summaries, batches, medicineById } = useData();
  const toast = useToast();
  const [report, setReport] = useState('top');
  const [days, setDays] = useState(30);
  const since = toDateKey(addDays(1 - days));
  const periodSales = sales.filter((s) => toDateKey(s.date) >= since);
  const lines = periodSales.flatMap((s) => s.items);
  const revenue = sum(periodSales, (s) => s.total);
  const bought = sum(purchases.filter((p) => p.date >= since && p.status !== 'Cancelled'), (p) => p.total);

  const top = summaries.map((m) => {
    const own = lines.filter((l) => l.medicineId === m.id);
    return { id: m.id, name: m.name, category: m.category, units: sum(own, (l) => l.quantity), revenue: sum(own, (l) => l.quantity * l.unitPrice) };
  }).filter((r) => r.units > 0).sort((a, b) => b.revenue - a.revenue);

  const group = (list, keyOf, valueOf) => Object.entries(list.reduce((acc, x) => ({ ...acc, [keyOf(x)]: (acc[keyOf(x)] ?? 0) + valueOf(x) }), {}))
    .map(([name, value]) => ({ id: name, name, value: Math.round(value) })).sort((a, b) => b.value - a.value);
  const byCategory = group(lines.filter((l) => medicineById[l.medicineId]), (l) => medicineById[l.medicineId].category, (l) => l.quantity * l.unitPrice);
  const byPayment = group(periodSales, (s) => s.paymentMethod, (s) => s.total);
  const valuation = group(batches.filter((b) => b.quantity > 0 && medicineById[b.medicineId]), (b) => medicineById[b.medicineId].category, (b) => b.quantity * b.purchasePrice);

  const money = (key, header) => ({ key, header, align: 'right', render: (r) => formatMoney(r[key]) });
  const reports = {
    top: { label: 'Medicine sales', rows: top, columns: [{ key: 'name', header: 'Medicine' }, { key: 'category', header: 'Category' }, { key: 'units', header: 'Units sold', align: 'right' }, money('revenue', 'Revenue')] },
    category: { label: 'Category sales', rows: byCategory, columns: [{ key: 'name', header: 'Category' }, money('value', 'Revenue')] },
    payment: { label: 'Payment methods', rows: byPayment, columns: [{ key: 'name', header: 'Method' }, money('value', 'Collected')] },
    valuation: { label: 'Stock valuation', rows: valuation, columns: [{ key: 'name', header: 'Category' }, money('value', 'Value at cost (current)')] },
  };
  const current = reports[report];

  return (
    <>
      <PageHeader title="Reports & Analytics" subtitle="Performance for the selected period">
        <select aria-label="Period" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option><option value={14}>Last 14 days</option><option value={30}>Last 30 days</option>
        </select>
        <button className="btn" onClick={() => window.print()}><Printer size={16} /> Print</button>
        <button className="btn btn-primary" disabled={!current.rows.length} onClick={() => { downloadCsv(`${report}-report.csv`, current.columns, current.rows); toast.success('CSV downloaded.'); }}><Download size={16} /> Export CSV</button>
      </PageHeader>
      <div className="print-area">
        <div className="stats stats-3">
          {[['Sales revenue', formatMoneyShort(revenue)], ['Purchase value', formatMoneyShort(bought)], ['Invoices', periodSales.length]].map(([k, v]) => <div className="stat" key={k}><span>{k}</span><strong className="stat-value">{v}</strong></div>)}
        </div>
        <div className="grid grid-2-1">
          <Card title="Daily trend">
            <BarsChart money label="Daily sales and purchases" data={dailyTotals(sales, purchases, days)} series={[{ key: 'sales', name: 'Sales', color: '#0f766e' }, { key: 'purchases', name: 'Purchases', color: '#d97706' }]} />
          </Card>
          <Card title="Revenue by category">
            <BarsChart money layout="vertical" label="Revenue by category" data={byCategory.slice(0, 7)} series={[{ key: 'value', name: 'Revenue', color: '#0f766e' }]} />
          </Card>
        </div>
        <Tabs active={report} onChange={setReport} tabs={Object.entries(reports).map(([value, r]) => ({ value, label: r.label }))} />
        <DataTable key={report} rows={current.rows} columns={current.columns} />
      </div>
    </>
  );
}
