import { useState } from 'react';
import { Download, Ban } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Card from '../../components/common/Card.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import Badge from '../../components/common/Badge.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import BarsChart from '../../components/dashboard/Charts.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { daysUntil } from '../../utils/inventory.js';
import { expiryBuckets } from '../../utils/analytics.js';
import { downloadCsv } from '../../utils/csv.js';
import { formatDate, formatMoney, formatMoneyShort, toDateKey } from '../../utils/format.js';

export default function Expiry() {
  const { batches, medicineById, add } = useData();
  const toast = useToast();
  const audit = useAudit();
  const user = useCurrentUser();
  const [view, setView] = useState('90');
  const [dispose, setDispose] = useState(null);

  const all = batches.filter((b) => b.quantity > 0).map((b) => ({ ...b, medicine: medicineById[b.medicineId]?.name ?? '', days: daysUntil(b.expiryDate), value: b.quantity * b.purchasePrice }));
  const inView = (key) => all.filter((b) => (key === 'expired' ? b.days <= 0 : b.days > 0 && b.days <= Number(key)));
  const rows = inView(view);
  const buckets = expiryBuckets(batches);

  const columns = [
    { key: 'medicine', header: 'Medicine', render: (b) => <MedicineCell medicine={medicineById[b.medicineId]} sub={`Batch ${b.batchNo}`} /> },
    { key: 'expiryDate', header: 'Expiry', render: (b) => formatDate(b.expiryDate) },
    { key: 'days', header: 'Risk', render: (b) => <Badge tone={b.days <= 30 ? 'danger' : 'warning'}>{b.days <= 0 ? 'Expired' : `${b.days} days`}</Badge> },
    { key: 'quantity', header: 'Units', align: 'right' },
    { key: 'value', header: 'Value at cost', align: 'right', render: (b) => formatMoney(b.value) },
    { key: 'action', header: 'Suggested action', sortable: false, render: (b) => b.days <= 0
      ? <button className="btn btn-sm btn-danger-outline" onClick={() => setDispose(b)}><Ban size={14} /> Write off</button>
      : <span className="muted">{b.days <= 30 ? 'Return or prioritise' : b.days <= 60 ? 'Sell first (FEFO)' : 'Monitor'}</span> },
  ];

  const writeOff = () => {
    add('adjustments', { date: toDateKey(), batchId: dispose.id, type: 'Expired disposal', change: -dispose.quantity, reason: 'Written off from expiry page', by: user.name });
    audit('Wrote off expired stock', 'Inventory', `${dispose.batchNo}: ${dispose.quantity} units`);
    toast.success(`Batch ${dispose.batchNo} written off.`);
  };

  return (
    <>
      <PageHeader title="Expiry & Stock Risk" subtitle="Act on stock before it becomes a loss">
        <button className="btn" disabled={!rows.length} onClick={() => { downloadCsv('expiry-report.csv', [{ key: 'medicine', header: 'Medicine' }, { key: 'batchNo', header: 'Batch' }, { key: 'expiryDate', header: 'Expiry' }, { key: 'quantity', header: 'Units' }, { header: 'Value', value: (b) => b.value.toFixed(2) }], rows); toast.success('CSV downloaded.'); }}><Download size={16} /> Export CSV</button>
      </PageHeader>
      <Card title="Value at risk" subtitle="Purchase cost of stock by time to expiry">
        <BarsChart money height={200} label="Stock value by expiry window" data={buckets} series={[{ key: 'value', name: 'Value at cost', color: '#b45309' }]} />
        <p className="muted small">Total at risk: {formatMoneyShort(buckets.reduce((s, b) => s + b.value, 0))}</p>
      </Card>
      <Tabs active={view} onChange={setView} tabs={[['expired', 'Expired'], ['30', 'Within 30 days'], ['60', 'Within 60 days'], ['90', 'Within 90 days']].map(([value, label]) => ({ value, label, count: inView(value).length }))} />
      <DataTable key={view} rows={rows} columns={columns} initialSort={{ key: 'days', dir: 'asc' }} searchKeys={['medicine', 'batchNo']} searchPlaceholder="Search medicine or batch" emptyText="No batches fall in this window." />
      {dispose && <ConfirmDialog title="Write off expired batch?" confirmLabel="Write off" onConfirm={writeOff} onClose={() => setDispose(null)}
        message={`${dispose.quantity} units of ${dispose.medicine} (batch ${dispose.batchNo}) will be set to zero.`} />}
    </>
  );
}
